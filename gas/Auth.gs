/*
 * 授權碼流程（OIDC authorization code ＋ PKCE S256 ＋ state ＋ nonce）— H1 探針版
 * - state、nonce、code_verifier 由瀏覽器 Web Crypto 產生；後端只存 state 與 nonce 的 SHA-256，單次使用、5 分鐘有效。
 * - 後端以用戶端密鑰（指令碼屬性 OAUTH_CLIENT_SECRET）向 Google 權杖端點交換；不驗 RSA 簽章、不引入 JWT 函式庫。
 * - 探針只回報檢查結果與耗時，不回傳 sub、email、person_id，不寫入人員或稽核分頁。
 */
var PQ_CHALLENGE_TTL_MS = 5 * 60 * 1000;
var PQ_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';

function pqProbeEnabled_(s) { return s.h1_probe_enabled === 'TRUE'; }

function pqSessionsSheet_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('工作階段');
  if (!sh) throw new Error('缺少工作階段分頁，請先執行遷移');
  return sh;
}

function pqAuthChallenge_(payload, ctx) {
  var s = ctx.settings;
  // H1 探針開啟，或上線閘門全部成立，才發 challenge
  if (!pqProbeEnabled_(s) && !pqGate_(s).open) return { __error: 'ERR_NOT_AVAILABLE', message: '登入尚未開放' };
  var bad = PQAuthCore.checkChallengeInput(payload);
  if (bad) return { __error: bad, message: '參數格式錯誤' };
  if (!s.oauth_client_id) return { __error: 'ERR_CONFIG', message: '設定分頁缺 oauth_client_id' };
  var sh = pqSessionsSheet_();
  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    pqPurgeChallenges_(sh);
    var hdr = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    var now = new Date();
    var rec = { record_type: 'challenge', session_hash: pqTagHash_(payload.state), nonce_hash: pqTagHash_(payload.nonce),
      issued_at: now.toISOString(), expires_at: new Date(now.getTime() + PQ_CHALLENGE_TTL_MS).toISOString(), auth_epoch: s.auth_epoch || '1' };
    if (pqFindRow_(sh, hdr, rec.session_hash) > 0) return { __error: 'ERR_STATE_REUSED', message: 'state 已使用過' };
    sh.appendRow(hdr.map(function (h) { return rec[h] === undefined ? '' : rec[h]; }));
  } finally { lock.releaseLock(); }
  return { client_id: s.oauth_client_id, redirect_uri: s.oauth_redirect_uri, expires_in: PQ_CHALLENGE_TTL_MS / 1000, scope: 'openid email' };
}

function pqAuthProbe_(payload, ctx) {
  var s = ctx.settings;
  if (!pqProbeEnabled_(s)) return { __error: 'ERR_NOT_AVAILABLE', message: '登入尚未開放' };
  var bad = PQAuthCore.checkProbeInput(payload);
  if (bad) return { __error: bad, message: '參數格式錯誤' };
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty('OAUTH_CLIENT_SECRET');
  var hmacKey = props.getProperty('PERSON_ID_HMAC_KEY');
  var t = { started: Date.now() };
  var report = { config: { client_id: !!s.oauth_client_id, client_secret: !!secret, hmac_key: !!hmacKey && /^[0-9a-f]{64}$/.test(hmacKey), redirect_uri: s.oauth_redirect_uri } };
  if (!secret) return { __error: 'ERR_CONFIG', message: '指令碼屬性缺 OAUTH_CLIENT_SECRET', data: report };

  // 1. 消耗 state（先消耗再交換：同一 state 不可能成功兩次）
  var sh = pqSessionsSheet_();
  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  var rec;
  try {
    var all = sh.getDataRange().getValues();
    var hdr = all[0];
    var h = pqTagHash_(payload.state);
    var rowIdx = -1;
    for (var i = 1; i < all.length; i++) if (all[i][hdr.indexOf('session_hash')] === h) { rowIdx = i; break; }
    rec = rowIdx > 0 ? pqRowObj_(hdr, all[rowIdx]) : null;
    if (rec) {
      ['issued_at', 'expires_at', 'used_at'].forEach(function (k) { if (rec[k] instanceof Date) rec[k] = rec[k].toISOString(); });
    }
    var why = PQAuthCore.checkChallengeRecord(rec, Date.now(), s.auth_epoch || '1');
    if (why) { report.state = why; return { __error: why, message: 'state 無效', data: report }; }
    sh.getRange(rowIdx + 1, hdr.indexOf('used_at') + 1).setValue(new Date().toISOString());
  } finally { lock.releaseLock(); }
  report.state = 'consumed';
  t.state_ms = Date.now() - t.started;

  // 2. 以授權碼＋PKCE verifier＋用戶端密鑰交換
  var resp = UrlFetchApp.fetch(PQ_TOKEN_ENDPOINT, {
    method: 'post', muteHttpExceptions: true, followRedirects: false,
    payload: { code: payload.code, client_id: s.oauth_client_id, client_secret: secret, redirect_uri: s.oauth_redirect_uri,
      grant_type: 'authorization_code', code_verifier: payload.code_verifier }
  });
  t.exchange_ms = Date.now() - t.started - t.state_ms;
  var status = resp.getResponseCode();
  var body;
  try { body = JSON.parse(resp.getContentText()); } catch (x) { body = {}; }
  report.token_exchange = { http_status: status, ok: status === 200 && typeof body.id_token === 'string', google_error: body.error || null };
  if (!report.token_exchange.ok) { report.timing_ms = t; return { __error: 'ERR_TOKEN_EXCHANGE', message: '授權碼交換失敗', data: report }; }

  // 3. 驗 claims（不驗簽章；見檔頭說明）
  var claims;
  try {
    claims = PQAuthCore.base64UrlJsonPart(body.id_token.split('.')[1], function (b64) {
      return Utilities.newBlob(Utilities.base64DecodeWebSafe(b64)).getDataAsString('UTF-8');
    });
  } catch (x) { return { __error: 'ERR_ID_TOKEN_PARSE', message: 'ID token 無法解析', data: report }; }
  var v = PQAuthCore.validateClaims(claims, { aud: s.oauth_client_id, nonce_hash: rec.nonce_hash, now_sec: Math.floor(Date.now() / 1000) }, pqTagHash_);
  report.claims = v.checks;
  report.claims_ok = v.ok;
  report.scopes = String(body.scope || '').split(' ').filter(function (x) { return x; }).sort();
  // 4. person_id 可計算性（只回布林，不回值）
  if (report.config.hmac_key && v.ok) {
    var sig = Utilities.computeHmacSha256Signature(PQAuthCore.canonicalIssuer(claims.iss) + '|' + claims.sub, hmacKey);
    report.person_id_computable = sig.length === 32;
  } else report.person_id_computable = false;
  // 權杖立即丟棄，不保存、不記錄
  body = null; claims = null;
  t.total_ms = Date.now() - t.started;
  report.timing_ms = t;
  if (!v.ok) return { __error: 'ERR_CLAIMS', message: 'ID token 檢查未通過：' + v.failed.join(','), data: report };
  return report;
}

// 雜湊加前綴，避免試算表把純數字樣式的字串自動轉成數值
function pqTagHash_(s) { return 'sha256:' + pqSha256Hex_(s); }

function pqRowObj_(hdr, row) { var o = {}; hdr.forEach(function (h, i) { o[h] = row[i]; }); return o; }

function pqFindRow_(sh, hdr, hash) {
  var col = hdr.indexOf('session_hash') + 1;
  var n = sh.getLastRow();
  if (n < 2) return -1;
  var vals = sh.getRange(2, col, n - 1, 1).getValues();
  for (var i = 0; i < vals.length; i++) if (vals[i][0] === hash) return i + 2;
  return -1;
}

// 刪除超過 1 日的 challenge 列（只刪 challenge，不碰其他紀錄）
function pqPurgeChallenges_(sh) {
  var all = sh.getDataRange().getValues();
  if (all.length < 2) return;
  var hdr = all[0], ti = hdr.indexOf('record_type'), ei = hdr.indexOf('expires_at');
  var cutoff = Date.now() - 24 * 3600 * 1000;
  for (var i = all.length - 1; i >= 1; i--) {
    var exp = all[i][ei] instanceof Date ? all[i][ei].getTime() : Date.parse(all[i][ei]);
    if (all[i][ti] === 'challenge' && exp < cutoff) sh.deleteRow(i + 1);
  }
}
