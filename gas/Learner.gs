/*
 * 學員端（R1）：登入、告知同意、院內邀請碼、練習、我的資料
 * - 一律先過上線閘門（PQLearnerCore.gateCheck）；任一條件未成立即回 ERR_NOT_AVAILABLE，不讀寫任何個人資料。
 * - 未同意告知書或未持有效邀請碼者，不寫入任何紀錄（只消耗一次性 challenge）。
 * - Google 回傳的 email 只在記憶體中暫態存在，不寫入任何分頁。
 * - 工作階段權杖只存 SHA-256；絕對 60 分、閒置 30 分；auth_epoch 遞增即全部失效。
 * - 練習計分以伺服器端重播為準（不信任瀏覽器結果）。
 */
var PQ_SESSION_TOKEN_RE = /^[0-9a-f]{64}$/;
var PQ_IDEM_RE = /^[A-Za-z0-9_][A-Za-z0-9_-]{7,63}$/;   // 不以 - 開頭：存進試算表時開頭的 - 會被換成全形，重送就比對不到
var PQ_CASE_KEY_RE = /^[A-Za-z0-9_][A-Za-z0-9_-]{0,39}@[0-9]{1,6}$/;

/* ---------- 共用：分頁存取 ---------- */
function pqTbl_(name) {
  var sh = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sh) throw new Error('缺少分頁 ' + name + '，請先執行遷移');
  var v = sh.getDataRange().getValues();
  var hdr = v[0].map(String);
  return { sh: sh, hdr: hdr, rows: v.slice(1), col: function (h) { var i = hdr.indexOf(h); if (i < 0) throw new Error(name + ' 缺欄位 ' + h); return i; } };
}
function pqObj_(t, row) { var o = {}; t.hdr.forEach(function (h, i) { if (h) o[h] = row[i]; }); return o; }
// 文字開頭（略過空白、Tab、換行）是 = + - @ 時換成全形，試算表就不會當成公式。平台寫公式只有建立控制台那一處，用 setFormula，不經過這裡
function pqSafe_(v) {
  if (typeof v !== 'string') return v;
  return v.replace(/^([\s\u0000-\u001f\u200b-\u200f\u2060\ufeff]*)([=+\-@])/, function (all, sp, c) { return sp + { '=': '＝', '+': '＋', '-': '－', '@': '＠' }[c]; });
}
function pqAppend_(t, obj) { t.sh.appendRow(t.hdr.map(function (h) { return obj[h] === undefined ? '' : pqSafe_(obj[h]); })); }
function pqSetCell_(t, rowIdx0, h, v) { t.sh.getRange(rowIdx0 + 2, t.col(h) + 1).setValue(pqSafe_(v)); }
// 排隊寫入。等不到就丟出「忙碌」，由 doPost 統一回 ERR_BUSY（同一局可以原樣再送，不會重複存）
function pqLock_(ms) {
  var lock = LockService.getScriptLock();
  try { lock.waitLock(ms); } catch (e) { var b = new Error('PQ_BUSY'); b.pqBusy = true; throw b; }
  return lock;
}
// 先把寫入真的送進試算表再換下一個人，否則下一個人可能讀到舊的
function pqUnlock_(lock) { try { SpreadsheetApp.flush(); } finally { lock.releaseLock(); } }
function pqStatusCol_(t) { return t.hdr.filter(function (h) { return h.indexOf('狀態') === 0; })[0]; }
function pqIso_(x) { return x instanceof Date ? x.toISOString() : String(x || ''); }
// 試算表會把 YYYY-MM-DD 自動轉為日期；比較前一律正規化回臺灣日期字串
function pqDay_(x) { return x instanceof Date ? PQLearnerCore.ymd(x.getTime()) : String(x || '').slice(0, 10); }

function pqProps_() {
  var p = PropertiesService.getScriptProperties();
  var key = p.getProperty('PERSON_ID_HMAC_KEY') || '';
  return { secret: p.getProperty('OAUTH_CLIENT_SECRET') || '', hmacKey: key, flags: { client_secret: !!p.getProperty('OAUTH_CLIENT_SECRET'), hmac_key: /^[0-9a-f]{64}$/.test(key) } };
}

function pqHmacHex_(text, key) {
  return Utilities.computeHmacSha256Signature(text, key).map(function (b) { var v = (b + 256) % 256; return (v < 16 ? '0' : '') + v.toString(16); }).join('');
}

/* ---------- 已發布病例 ---------- */
// 回傳 {release_id, cases:{key:{c, row}}, servable_case_count}；每份病例於讀取時重新核對核准規則與版本指紋
function pqActiveRelease_(s) {
  var out = { release_id: '', cases: {}, reserved: {}, servable_case_count: 0, rejected: [] };
  var rid = String(s.active_release_id || '').trim();
  if (!rid) return out;
  var rel = pqTbl_('發布');
  var relStatus = pqStatusCol_(rel);
  var relRow = null;
  rel.rows.forEach(function (r) { if (String(r[rel.col('release_id')]) === rid && /已發布/.test(String(r[rel.col(relStatus)]))) relRow = r; });
  if (!relRow) return out;
  out.release_id = rid;
  var keys = String(relRow[rel.col('包含case_id（逗號分隔）')] || '').split(',').map(function (x) { return x.trim(); }).filter(String);
  var cases = pqTbl_('病例'), rv = pqTbl_('審查者');
  var cst = pqStatusCol_(cases);
  var reviewers = {};
  rv.rows.forEach(function (r) { var o = pqObj_(rv, r); if (o.reviewer_id) reviewers[String(o.reviewer_id)] = o; });
  cases.rows.forEach(function (r) {
    var o = pqObj_(cases, r);
    var key = String(o.case_version_key);
    if (keys.indexOf(key) < 0) return;
    // 保留區（RQ-044）：與練習區同一套審查與指紋檢查，但只能經「未見挑戰」取得，從不出現在練習清單
    var reservedPart = String(o['分區(練習/保留)'] || '練習').indexOf('保留') >= 0;
    var why = pqCaseServable_(o, reviewers, s, String(r[cases.col(cst)]), reservedPart ? 'reserved' : 'practice');
    if (why) { out.rejected.push(key + '：' + why); return; }
    if (reservedPart) { out.reserved[key] = { c: JSON.parse(o['內容JSON']), row: o }; return; }
    out.cases[key] = { c: JSON.parse(o['內容JSON']), row: o };
    out.servable_case_count++;
  });
  return out;
}

function pqCaseServable_(o, reviewers, s, status, part) {
  if (!/已核准|已發布/.test(status)) return '狀態不是已核准';
  var zone = String(o['分區(練習/保留)'] || '練習');
  if ((part || 'practice') === 'practice' ? zone.indexOf('練習') < 0 : zone.indexOf('保留') < 0) return part === 'reserved' ? '不在保留區' : '不在練習區';
  if (!o['內容JSON']) return '無內容';
  if (String(o.review_hash) !== 'sha256:' + pqSha256Hex_(String(o['內容JSON']))) return '內容與核准時的版本指紋不符';
  var c = reviewers[String(o.clinical_reviewer_id)] || {}, d = reviewers[String(o.education_reviewer_id)] || {};
  var errs = PQLearnerCore.approvalCheck({
    author: o.author_id, owner: s.platform_owner_name, single_signer: PQLearnerCore.singleSigner(s),
    clinical: { reviewer_id: c.reviewer_id, name: c['姓名'], cats: c['可擔任審查類別'], active: /啟用|TRUE|是/.test(String(c['啟用狀態'])) },
    education: { reviewer_id: d.reviewer_id, name: d['姓名'], cats: d['可擔任審查類別'], active: /啟用|TRUE|是/.test(String(d['啟用狀態'])) }
  });
  if (errs.length) return errs[0];
  var cdef;
  try { cdef = JSON.parse(o['內容JSON']); } catch (e) { return '內容JSON 無法解析'; }
  if (!PQEngine.validateCase(cdef).ok) return '病例結構驗證未通過';
  if (!PQEngine.validateRules(PQEngine.rulesFromCase(cdef)).ok) return '評量規準驗證未通過';
  return null;
}

function pqGate_(s, rel) {
  var p = pqProps_();
  return PQLearnerCore.gateCheck(s, p.flags, rel || pqActiveRelease_(s));
}

/* ---------- 登入 ---------- */
function pqLogin_(payload, ctx) {
  var s = ctx.settings;
  var rel = pqActiveRelease_(s);
  if (!pqGate_(s, rel).open) return { __error: 'ERR_NOT_AVAILABLE', message: '登入尚未開放' };
  var bad = PQAuthCore.checkProbeInput(payload);
  if (bad) return { __error: bad, message: '參數格式錯誤' };
  if (payload.consent_version !== undefined && typeof payload.consent_version !== 'string') return { __error: 'ERR_PAYLOAD', message: '參數格式錯誤' };
  if (payload.invite_code !== undefined && typeof payload.invite_code !== 'string') return { __error: 'ERR_PAYLOAD', message: '參數格式錯誤' };
  var p = pqProps_();

  // 1. 消耗 challenge
  var rec = pqConsumeChallenge_(payload.state, s);
  if (rec.__error) return rec;
  // 2. 交換授權碼（直接向 Google 權杖端點，TLS；不接受瀏覽器提供的 ID token）
  var resp = UrlFetchApp.fetch(PQ_TOKEN_ENDPOINT, {
    method: 'post', muteHttpExceptions: true, followRedirects: false,
    payload: { code: payload.code, client_id: s.oauth_client_id, client_secret: p.secret, redirect_uri: s.oauth_redirect_uri,
      grant_type: 'authorization_code', code_verifier: payload.code_verifier }
  });
  var body;
  try { body = JSON.parse(resp.getContentText()); } catch (x) { body = {}; }
  if (resp.getResponseCode() !== 200 || typeof body.id_token !== 'string') return { __error: 'ERR_TOKEN_EXCHANGE', message: '登入失敗，請重新登入' };
  var claims;
  try {
    claims = PQAuthCore.base64UrlJsonPart(body.id_token.split('.')[1], function (b64) { return Utilities.newBlob(Utilities.base64DecodeWebSafe(b64)).getDataAsString('UTF-8'); });
  } catch (x) { return { __error: 'ERR_ID_TOKEN_PARSE', message: '登入失敗，請重新登入' }; }
  var v = PQAuthCore.validateClaims(claims, { aud: s.oauth_client_id, nonce_hash: rec.nonce_hash, now_sec: Math.floor(Date.now() / 1000) }, pqTagHash_);
  if (!v.ok) return { __error: 'ERR_CLAIMS', message: '登入驗證未通過' };
  var personId = 'p1_' + pqHmacHex_(PQAuthCore.canonicalIssuer(claims.iss) + '|' + claims.sub, p.hmacKey);
  // 授權名單模式（Sean 2026-12-03 裁決取消邀請碼）：email 只在記憶體中與「授權名單」比對，不寫入任何紀錄
  var listMode = String(s.login_mode || '') === '授權名單';
  var listRole = listMode ? pqAuthListRole_(claims, Date.now()) : null;
  var signer = pqSignerOf_(claims, Date.now(), p.hmacKey);   // 規則卡簽核用的不可逆代號；不是可以簽核的人就是空白
  body = null; claims = null;   // 權杖與 email 立即丟棄

  var lock = pqLock_(10000);
  try {
    var ppl = pqTbl_('人員');
    var idx = -1;
    for (var i = 0; i < ppl.rows.length; i++) if (String(ppl.rows[i][ppl.col('person_id')]) === personId) { idx = i; break; }
    var now = Date.now();
    var current = PQLearnerCore.noticeVersion(s);   // 已核准的那一版；閘門 G08 已確認不是空白
    if (idx >= 0) {
      var person = pqObj_(ppl, ppl.rows[idx]);
      if (String(person.account_status) !== 'ACTIVE') return { __error: 'ERR_ACCOUNT_DISABLED', message: '帳號已停用，請洽平台負責人' };
      // 授權名單模式：每次登入都重新比對（名單停用、到期即無法登入），角色以名單為準
      if (listMode) {
        if (!listRole) return { __error: 'ERR_NOT_AUTHORIZED', message: '此 Google 帳號不在授權名單，或授權已停用、到期；請洽藥劑科' };
        if (String(person['角色']) !== listRole) pqSetCell_(ppl, idx, '角色', listRole);
      }
      if (String(person.consent_policy_version) !== current) {
        if (payload.consent_version !== current) return { __error: 'ERR_NEED_CONSENT', message: '告知書已更新，請閱讀並同意後再登入', data: { consent_version: current } };
        pqSetCell_(ppl, idx, 'consent_policy_version', current); pqSetCell_(ppl, idx, '同意版本', current); pqSetCell_(ppl, idx, 'consent_at', new Date(now).toISOString());
      }
      // 既有帳號持「教師｜」邀請碼登入：升級為教師角色（教師角色不等於資料權限；只開教師劇場與匿名彙總）
      if (payload.invite_code && String(person['角色']) !== '管理者') {
        var tcode = PQLearnerCore.normalizeInvite(payload.invite_code, Number(s.invite_code_length || 12));
        var lim = pqInviteRateLimited_(personId, s);
        if (lim) return lim;
        var tr = tcode ? pqRedeemInvite_(tcode, personId, p.hmacKey, now) : false;
        if (!tr) pqInviteFail_(personId);   // 既有帳號誤填舊邀請碼：照常登入，只計失敗次數
        else if (/^(教師|管理者)｜/.test(tr.target)) pqSetCell_(ppl, idx, '角色', tr.target.split('｜')[0]);
      }
      pqSetCell_(ppl, idx, '最近登入日', PQLearnerCore.ymd(now));
      return pqNewSession_(personId, s, person['暱稱'], false, signer);
    }
    // 新使用者：先同意、再驗資格（授權名單或邀請碼）；任一不成立都不寫入任何紀錄
    if (payload.consent_version !== current) return { __error: 'ERR_NEED_CONSENT', message: '請先閱讀並同意告知書', data: { consent_version: current } };
    if (listMode) {
      if (!listRole) return { __error: 'ERR_NOT_AUTHORIZED', message: '此 Google 帳號不在授權名單，或授權已停用、到期；請洽藥劑科' };
      pqAppend_(ppl, { person_id: personId, '角色': listRole, '方案': '進階', '機構代碼': s.org_code || 'TYGH', '首次登入日': PQLearnerCore.ymd(now), '最近登入日': PQLearnerCore.ymd(now),
        '同意版本': current, '暱稱': '', identity_key_version: '1', account_status: 'ACTIVE', consent_at: new Date(now).toISOString(), consent_policy_version: current, deleted_at: '' });
      return pqNewSession_(personId, s, '', true, signer);
    }
    var len = Number(s.invite_code_length || 12);
    var code = PQLearnerCore.normalizeInvite(payload.invite_code || '', len);
    var limited = pqInviteRateLimited_(personId, s);
    if (limited) return limited;
    var redeemed = code ? pqRedeemInvite_(code, personId, p.hmacKey, now) : false;
    if (!redeemed) { pqInviteFail_(personId); return { __error: 'ERR_INVITE_INVALID', message: '邀請碼無效、已使用或已過期' }; }
    pqAppend_(ppl, { person_id: personId, '角色': /^教師｜/.test(String(redeemed.target || '')) ? '教師' : /^管理者｜/.test(String(redeemed.target || '')) ? '管理者' : '學員', '方案': '免費', '機構代碼': s.org_code || 'TYGH', '首次登入日': PQLearnerCore.ymd(now), '最近登入日': PQLearnerCore.ymd(now),
      '同意版本': current, '暱稱': '', identity_key_version: '1', account_status: 'ACTIVE', consent_at: new Date(now).toISOString(), consent_policy_version: current, deleted_at: '' });
    return pqNewSession_(personId, s, '', true, signer);
  } finally { pqUnlock_(lock); }
}

function pqConsumeChallenge_(state, s) {
  var sh = pqSessionsSheet_();
  var lock = pqLock_(5000);
  try {
    var all = sh.getDataRange().getValues();
    var hdr = all[0];
    var h = pqTagHash_(state);
    var rowIdx = -1;
    for (var i = 1; i < all.length; i++) if (all[i][hdr.indexOf('session_hash')] === h) { rowIdx = i; break; }
    var rec = rowIdx > 0 ? pqRowObj_(hdr, all[rowIdx]) : null;
    if (rec) ['issued_at', 'expires_at', 'used_at'].forEach(function (k) { if (rec[k] instanceof Date) rec[k] = rec[k].toISOString(); });
    var why = PQAuthCore.checkChallengeRecord(rec, Date.now(), s.auth_epoch || '1');
    if (why) return { __error: why, message: '登入逾時或已使用，請重新登入' };
    sh.getRange(rowIdx + 1, hdr.indexOf('used_at') + 1).setValue(new Date().toISOString());
    return rec;
  } finally { pqUnlock_(lock); }
}

/* ---------- 邀請碼兌換：一次性、原子（呼叫端已持鎖） ---------- */
function pqRedeemInvite_(code, personId, hmacKey, now) {
  var t = pqTbl_('邀請碼');
  var fp = 'hmac:' + pqHmacHex_('invite|' + code, hmacKey);
  for (var i = 0; i < t.rows.length; i++) {
    var o = pqObj_(t, t.rows[i]);
    if (String(o.code_fingerprint) !== fp) continue;
    if (String(o.status) !== '未使用') return false;
    var exp = o.expires_at instanceof Date ? o.expires_at.getTime() : Date.parse(o.expires_at);
    if (!(exp > now)) { pqSetCell_(t, i, 'status', '已過期'); return false; }
    pqSetCell_(t, i, 'status', '已使用'); pqSetCell_(t, i, 'redeemed_at', new Date(now).toISOString()); pqSetCell_(t, i, 'bound_person_id', personId);
    return { target: String(o['發放對象'] || '') };
  }
  return false;
}

function pqInviteRateLimited_(personId, s) {
  var c = CacheService.getScriptCache();
  var per = Number(c.get('invfail:' + personId) || 0), all = Number(c.get('invfail:global') || 0);
  if (per >= Number(s.invite_fail_limit_per_account || 5)) return { __error: 'ERR_RATE_LIMITED', message: '嘗試次數過多，請 1 小時後再試' };
  if (all >= Number(s.invite_fail_limit_global || 50)) return { __error: 'ERR_RATE_LIMITED', message: '系統暫停兌換邀請碼，請 1 小時後再試' };
  return null;
}
function pqInviteFail_(personId) {
  var c = CacheService.getScriptCache();
  c.put('invfail:' + personId, String(Number(c.get('invfail:' + personId) || 0) + 1), 3600);
  c.put('invfail:global', String(Number(c.get('invfail:global') || 0) + 1), 3600);
}

/* ---------- 工作階段 ---------- */
function pqNewSession_(personId, s, nickname, isNew, signer) {
  var token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').toLowerCase();
  var now = Date.now();
  var exp = now + Number(s.session_minutes || 60) * 60000;
  var t = pqTbl_('工作階段');
  pqAppend_(t, { record_type: 'session', session_hash: pqTagHash_(token), person_id: personId, auth_epoch: s.auth_epoch || '1',
    issued_at: new Date(now).toISOString(), expires_at: new Date(exp).toISOString(), last_seen_at: new Date(now).toISOString(), key_version: '1', consent_scope: 'LEARNER' });
  // 簽核代號只跟著這次登入暫放，不寫進試算表；真的簽核時才寫進「關卡」那一格
  if (signer) CacheService.getScriptCache().put('signer:' + pqTagHash_(token), signer, Math.min(21600, Math.max(60, Number(s.session_minutes || 60) * 60)));
  return { session_token: token, expires_at: new Date(exp).toISOString(), idle_minutes: Number(s.session_idle_minutes || 30), nickname: nickname || '', new_account: !!isNew };
}

// 驗證工作階段；成功回 {person, personId, sessRow}，失敗回 {__error}
function pqRequireSession_(payload, s) {
  if (!payload || typeof payload.session_token !== 'string' || !PQ_SESSION_TOKEN_RE.test(payload.session_token)) return { __error: 'ERR_SESSION', message: '請重新登入' };
  var t = pqTbl_('工作階段');
  var h = pqTagHash_(payload.session_token);
  var idx = -1;
  for (var i = 0; i < t.rows.length; i++) if (t.rows[i][t.col('session_hash')] === h) { idx = i; break; }
  if (idx < 0) return { __error: 'ERR_SESSION', message: '請重新登入' };
  var rec = pqObj_(t, t.rows[idx]);
  var now = Date.now();
  var why = PQLearnerCore.sessionCheck(rec, now, s);
  if (why) return { __error: why, message: '登入已逾時，請重新登入' };
  var ppl = pqTbl_('人員');
  var person = null;
  for (var j = 0; j < ppl.rows.length; j++) if (String(ppl.rows[j][ppl.col('person_id')]) === String(rec.person_id)) { person = pqObj_(ppl, ppl.rows[j]); break; }
  if (!person || String(person.account_status) !== 'ACTIVE') return { __error: 'ERR_ACCOUNT_DISABLED', message: '帳號已停用' };
  var last = rec.last_seen_at instanceof Date ? rec.last_seen_at.getTime() : Date.parse(rec.last_seen_at);
  if (!(now - last < 60000)) pqSetCell_(t, idx, 'last_seen_at', new Date(now).toISOString());
  return { person: person, personId: String(rec.person_id), sessIdx: idx, sessTbl: t };
}

// 包裝：閘門＋工作階段＋本人同意過的告知書版本，再執行 fn。ownData＝登出、匯出、刪除自己的資料：只同意過舊版的人也做得到
function pqWithSession_(fn, ownData) {
  return function (payload, ctx) {
    var s = ctx.settings;
    var rel = pqActiveRelease_(s);
    if (!pqGate_(s, rel).open) return { __error: 'ERR_NOT_AVAILABLE', message: '登入尚未開放' };
    var who = pqRequireSession_(payload, s);
    if (who.__error) return who;
    if (!ownData && !PQLearnerCore.noticeEnough(s, who.person.consent_policy_version)) return { __error: 'ERR_SESSION_CONSENT', message: '告知書已更新，請重新登入並同意後再使用' };
    return fn(payload, ctx, who, rel);
  };
}

var pqLogout_ = pqWithSession_(function (payload, ctx, who) {
  pqSetCell_(who.sessTbl, who.sessIdx, 'revoked_at', new Date().toISOString());
  return { logged_out: true };
}, true);

/* ---------- 練習 ---------- */
function pqMyAttempts_(personId) {
  var t = pqTbl_('嘗試');
  return t.rows.filter(function (r) { return String(r[t.col('person_id')]) === personId; }).map(function (r) { return pqObj_(t, r); });
}

// 遊戲層用的嘗試摘要：{case_key, result, at(ms), stars, confidence}；星等與自評存在 context_snapshot（JSON）
function pqGameAttempts_(mine) {
  return mine.map(function (a) {
    var snap = {};
    try { snap = JSON.parse(String(a.context_snapshot || '{}')) || {}; } catch (e) { snap = {}; }
    var at = a.completed_at instanceof Date ? a.completed_at.getTime() : Date.parse(String(a.completed_at || ''));
    return { case_key: String(a.case_id) + '@' + String(a.version), result: String(a.status || ''), at: isFinite(at) ? at : 0, stars: Number(snap.stars || 0), confidence: Number(snap.confidence || 0) };
  });
}

// 本人登入日（工作階段 issued_at），供 K06
function pqLoginDays_(personId) {
  var t = pqTbl_('工作階段');
  return t.rows.filter(function (r) { return String(r[t.col('person_id')]) === personId && String(r[t.col('record_type')]) === 'session'; })
    .map(function (r) { var v = r[t.col('issued_at')]; var ms = v instanceof Date ? v.getTime() : Date.parse(String(v || '')); return isFinite(ms) ? ms : 0; })
    .filter(function (x) { return x > 0; });
}

var pqGetBootstrap_ = pqWithSession_(function (payload, ctx, who, rel) { return pqGetBootstrapData_(ctx, who, rel); });

function pqGetBootstrapData_(ctx, who, rel) {
  var mine = pqMyAttempts_(who.personId);
  var now = Date.now();
  var today = PQLearnerCore.ymd(now);
  var ga = pqGameAttempts_(mine);
  var cases = Object.keys(rel.cases).sort().map(function (k) {
    var c = rel.cases[k].c;
    var att = ga.filter(function (a) { return a.case_key === k; });
    var best = att.reduce(function (m, a) { return Math.max(m, a.stars); }, 0);
    var rv = PQGame.reviewState(ga, k, now);
    return { case_key: k, title: c.title, station_ids: c.station_ids || [], attempts: att.length, passed: att.some(function (a) { return a.result === 'PASS'; }),
      best_stars: best, review_due: rv.due, review_due_at: rv.due_at ? new Date(rv.due_at).toISOString() : '', streak: rv.streak || 0, node_count: (c.nodes || []).length };
  });
  var bestStars = {};
  cases.forEach(function (c) { bestStars[c.case_key] = c.best_stars; });
  var fl = who.person['首次登入日'];
  var flMs = fl instanceof Date ? fl.getTime() : Date.parse(String(fl || '') + 'T00:00:00+08:00');
  var cards = PQGame.personalCards({ cases: cases, attempts: ga, login_days: pqLoginDays_(who.personId), first_login: isFinite(flMs) ? flMs : 0, now: now });
  return { nickname: who.person['暱稱'] || '', consent_version: String(who.person.consent_policy_version), release_id: rel.release_id, cases: cases,
    role: String(who.person['角色'] || '學員'), unseen: pqUnseenFor_(rel, ga).map(function (u) { var rc = rel.reserved[u.case_key].c; return { case_key: u.case_key, title: rc.title, station_ids: rc.station_ids || [], contrast_type: u.contrast_type }; }),
    task_cards: pqMyTaskCards_(who.personId), features: { share: String(ctx.settings.share_enabled).toUpperCase() === 'TRUE', teacher: /^(教師|管理者)$/.test(String(who.person['角色'])), admin: String(who.person['角色']) === '管理者',
      board: String(ctx.settings.teacher_board_enabled).toUpperCase() === 'TRUE', unseen: String(ctx.settings.unseen_enabled).toUpperCase() !== 'FALSE' },
    duty: PQGame.dutyPlan(cases, ga, bestStars, now, 3), growth: { k04: cards.k04, k05: cards.k05, k06: cards.k06, calibration: PQGame.calibration(ga) },
    game_version: PQGame.GAME_VERSION, star_rule_version: PQGame.STAR_RULE_VERSION,
    daily_cap: Number(ctx.settings.free_daily_attempt_cap || 30), used_today: mine.filter(function (a) { return pqDay_(a['開始日']) === today; }).length };
}

var pqGetPracticeCase_ = pqWithSession_(function (payload, ctx, who, rel) {
  if (typeof payload.case_key !== 'string' || !PQ_CASE_KEY_RE.test(payload.case_key) || !rel.cases[payload.case_key]) return { __error: 'ERR_NOT_FOUND', message: '找不到病例' };
  var row = rel.cases[payload.case_key].row;
  var single = String(row.clinical_reviewer_id) === String(row.education_reviewer_id) || String(row['臨床審查人']) === String(row['教學審查人']) || String(row['臨床審查人']) === String(row.author_id);
  return { case_key: payload.case_key, release_id: rel.release_id, review_mode: single ? 'SINGLE' : 'DUAL', case: PQLearnerCore.learnerCase(rel.cases[payload.case_key].c) };
});

var pqSubmitAttempt_ = pqWithSession_(function (payload, ctx, who, rel) {
  if (typeof payload.case_key !== 'string' || !rel.cases[payload.case_key]) return { __error: 'ERR_NOT_FOUND', message: '找不到病例' };
  return pqSubmitCore_(payload, ctx, who, rel, rel.cases[payload.case_key].c, null);
});

// 練習與未見挑戰共用：伺服器重播計分、重送不重複、每日上限、星等與自評；unseen 為 {contrast_type} 時寫入未見欄位
function pqSubmitCore_(payload, ctx, who, rel, c, unseen) {
  if (typeof payload.idempotency_key !== 'string' || !PQ_IDEM_RE.test(payload.idempotency_key)) return { __error: 'ERR_PAYLOAD', message: '參數格式錯誤' };
  if (!Array.isArray(payload.actions) || payload.actions.length > 200 || payload.actions.some(function (a) { return typeof a !== 'string' || a.length > 40; })) return { __error: 'ERR_PAYLOAD', message: '作答格式錯誤' };
  var lock = pqLock_(10000);
  try {
    if (pqPeople_()[who.personId] !== 'ACTIVE') return { __error: 'ERR_ACCOUNT_DISABLED', message: '這個帳號已經刪除或停用，沒有存' };
    var mine = pqMyAttempts_(who.personId);
    var dup = mine.filter(function (a) { return String(a.idempotency_key) === payload.idempotency_key; })[0];
    if (dup) return pqResendReply_(dup, payload, c);
    var now = Date.now(), today = PQLearnerCore.ymd(now);
    if (mine.filter(function (a) { return pqDay_(a['開始日']) === today; }).length >= Number(ctx.settings.free_daily_attempt_cap || 30)) return { __error: 'ERR_DAILY_CAP', message: '今日練習次數已達上限' };
    var sc = PQEngine.scoreAttempt(c, PQEngine.rulesFromCase(c), { case_id: c.case_id, case_version: c.version, actions: payload.actions });
    if (!sc.ok) return { __error: 'ERR_REPLAY', message: '作答紀錄與病例不符', data: { code: sc.error.code } };
    var score = sc.score;
    var conf = payload.confidence === undefined || payload.confidence === null ? 0 : payload.confidence;
    if (typeof conf !== 'number' || conf !== Math.floor(conf) || conf < 0 || conf > 5) return { __error: 'ERR_PAYLOAD', message: '自評格式錯誤' };
    var st = PQGame.stars(c, payload.actions, score);
    var first = !mine.some(function (a) { return String(a.case_id) === String(c.case_id); });
    var id = 'AT-' + Utilities.getUuid().slice(0, 13);
    var t = pqTbl_('嘗試');
    pqAppend_(t, { attempt_id: id, person_id: who.personId, '角色': '學員', '機構代碼': who.person['機構代碼'], '方案': '免費', case_id: c.case_id, family_id: c.family_id || '', version: c.version,
      '模式': unseen ? '未見挑戰' : '練習', '是否首次': first ? 'TRUE' : 'FALSE', '是否未見': unseen ? 'TRUE' : '', contrast_type: unseen ? unseen.contrast_type : '', '主要站號': (c.station_ids || [])[0] || '', '安全必要項達成': score.required_failed.length === 0 ? 'TRUE' : 'FALSE',
      '觸發安全規則': score.critical_triggered.join(','), '是否完成': score.completed ? 'TRUE' : 'FALSE', '開始日': today, idempotency_key: payload.idempotency_key, release_id: rel.release_id,
      metric_version: '1', purpose: unseen ? 'UNSEEN' : 'PRACTICE', scope: 'STATION', started_at: '', completed_at: new Date(now).toISOString(), status: score.result,
      first_family_exposure: first ? 'TRUE' : 'FALSE', participation_source: 'SELF', eligible_anchor_ids: score.required_passed.concat(score.required_failed).join(','),
      passed_anchor_ids: score.required_passed.join(','), critical_ids: score.critical_triggered.join(','), trace_json: JSON.stringify(payload.actions),
      payload_hash: pqTagHash_(JSON.stringify(payload.actions)), commit_state: 'COMMITTED',
      context_snapshot: JSON.stringify({ stars: st.stars, star_rule: st.rule_version, confidence: conf, helped: st.helped }) });
    return { attempt_id: id, result: score.result, stars: st.stars, star_detail: st, required_passed: score.required_passed, required_failed: score.required_failed, critical_triggered: score.critical_triggered, engine_version: score.engine_version, unseen: !!unseen };
  } finally { pqUnlock_(lock); }
}

// 重送（斷網後再送一次）：同一局、同內容 → 回和第一次一樣的完整報告；同一把鑰匙、不同內容 → 拒收（計畫 9.3）
function pqResendReply_(dup, payload, c) {
  var same = String(dup.case_id) === String(c.case_id) && String(dup.version) === String(c.version) && String(dup.payload_hash) === pqTagHash_(JSON.stringify(payload.actions));
  if (!same) return { __error: 'ERR_IDEM_CONFLICT', message: '這一局已經送出過，內容和第一次不同，沒有存' };
  var sc = PQEngine.scoreAttempt(c, PQEngine.rulesFromCase(c), { case_id: c.case_id, case_version: c.version, actions: payload.actions });
  if (!sc.ok) return { __error: 'ERR_REPLAY', message: '作答紀錄與病例不符', data: { code: sc.error.code } };
  var st = PQGame.stars(c, payload.actions, sc.score);
  return { attempt_id: dup.attempt_id, result: sc.score.result, stars: st.stars, star_detail: st, required_passed: sc.score.required_passed, required_failed: sc.score.required_failed,
    critical_triggered: sc.score.critical_triggered, engine_version: sc.score.engine_version, unseen: String(dup.purpose) === 'UNSEEN', duplicate: true };
}

var pqGetProgress_ = pqWithSession_(function (payload, ctx, who) {
  var mine = pqMyAttempts_(who.personId);
  var ga = pqGameAttempts_(mine);
  return { attempts: mine.map(function (a, i) { return { attempt_id: a.attempt_id, case_id: a.case_id, version: a.version, result: a.status, completed_at: pqIso_(a.completed_at), stars: ga[i].stars, confidence: ga[i].confidence }; }) };
});

/* ---------- 我的資料：匯出、刪除（告知書第五項） ---------- */
var PQ_EXPORT_PERSON = ['person_id', '角色', '方案', '首次登入日', '最近登入日', '暱稱', 'account_status', 'consent_at', 'consent_policy_version'];
var PQ_EXPORT_ATTEMPT = ['attempt_id', 'case_id', 'version', '模式', '開始日', 'completed_at', 'status', 'passed_anchor_ids', 'critical_ids', 'trace_json', 'release_id', 'context_snapshot'];

var pqExportMyData_ = pqWithSession_(function (payload, ctx, who) {
  var pick = function (o, keys) { var r = {}; keys.forEach(function (k) { r[k] = o[k] instanceof Date ? o[k].toISOString() : o[k]; }); return r; };
  return { exported_at: new Date().toISOString(), notice: '本檔為您於藥師里程島的學習紀錄。學習紀錄不作為信賴授權、里程碑等級評定、完訓或任何考核的依據。',
    person: pick(who.person, PQ_EXPORT_PERSON), attempts: pqMyAttempts_(who.personId).map(function (a) { return pick(a, PQ_EXPORT_ATTEMPT); }),
    isles: pqIslesExport_(who.personId) };
}, true);

var pqDeleteMyData_ = pqWithSession_(function (payload, ctx, who) {
  if (payload.confirm !== 'DELETE') return { __error: 'ERR_CONFIRM', message: '請確認刪除' };
  var lock = pqLock_(20000);
  try { return pqDeletePerson_(who.personId, 'SELF'); } finally { pqUnlock_(lock); }
}, true);

// 目前有哪些帳號：{person_id: 狀態}
function pqPeople_() {
  var t = pqTbl_('人員'), pi = t.col('person_id'), si = t.col('account_status'), out = {};
  t.rows.forEach(function (r) { if (r[pi]) out[String(r[pi])] = String(r[si]); });
  return out;
}
function pqTblMaybe_(name) { return SpreadsheetApp.getActive().getSheetByName(name) ? pqTbl_(name) : null; }
// 刪掉一張分頁裡符合的列（由下往上）；分頁不在就略過，不影響其他分頁
function pqDropRows_(name, h, test) {
  var t = pqTblMaybe_(name), n = 0;
  if (!t || t.hdr.indexOf(h) < 0) return 0;
  for (var i = t.rows.length - 1; i >= 0; i--) if (test(String(t.rows[i][t.col(h)]))) { t.sh.deleteRow(i + 2); n++; }
  return n;
}
// 刪除一位使用者的全部資料，呼叫端持鎖。順序很重要：紙島與練習紀錄先刪，「工作階段」「人員」最後刪；
// 中途失敗時，本人還登入得了、還按得到「刪除我的資料」，再按一次就會接著刪完
function pqDeletePerson_(personId, reason) {
  var counts = {}, me = function (x) { return x === personId; };
  var drop = function (x) { counts[x[0]] = pqDropRows_(x[0], x[1], me); };
  pqIslesDelete_(personId, counts);   // 紙島：關卡紀錄（含封存）、摘要、重播分享、便條、帶回工作；簽核列只清空帳號代碼
  PQ_PERSON_ROWS.forEach(drop);
  var sh = pqTblMaybe_('分享');
  if (sh) sh.rows.forEach(function (r, i) { if (me(String(r[sh.col('受領者person_id')]))) pqSetCell_(sh, i, '受領者person_id', ''); });
  var inv = pqTblMaybe_('邀請碼');
  if (inv) for (var i = 0; i < inv.rows.length; i++) if (me(String(inv.rows[i][inv.col('bound_person_id')]))) {
    pqSetCell_(inv, i, 'bound_person_id', ''); pqSetCell_(inv, i, 'status', '已使用（帳號已刪除）');
  }
  [['工作階段', 'person_id'], ['人員', 'person_id']].forEach(drop);
  var au = pqTblMaybe_('稽核');
  if (au) pqAppend_(au, { '時間': new Date().toISOString(), actor: reason, '動作': '刪除使用者資料', '對象': '（不記錄）', '結果': JSON.stringify(counts), action_code: 'DELETE_PERSON', result_code: 'OK', occurred_at: new Date().toISOString(), retention_class: 'AUDIT' });
  return { deleted: counts };
}
var PQ_PERSON_ROWS = [['嘗試', 'person_id'], ['進度', 'person_id'], ['盲評', 'person_id'], ['任務卡', 'person_id'], ['分享', '分享者person_id']];
// 主人已經不在「人員」的列一律清掉（刪除帳號的同時剛好有一局送到，就會留下這種列）。「人員」一個人都沒有時不動，避免誤清
function pqPurgeOrphans_() {
  var people = pqPeople_();
  if (!Object.keys(people).length) return 0;
  var gone = function (x) { return /^p1_/.test(String(x)) && !Object.prototype.hasOwnProperty.call(people, String(x)); };
  return PQ_PERSON_ROWS.concat([['工作階段', 'person_id']]).reduce(function (n, x) { return n + pqDropRows_(x[0], x[1], gone); }, 0) + pqIslesOrphans_(gone);
}

/* ---------- 每日清除（保存期限，告知書第四項） ---------- */
function pqPurgeExpired_() {
  var s = pqSettings_();
  var now = Date.now();
  var keepDays = Number(s.retention_days || 365), logDays = Number(s.log_retention_days || 30);
  var lock = pqLock_(30000);
  var report = { persons: 0, sessions: 0, invites_expired: 0 };
  try {
    var ppl = pqTbl_('人員');
    var stale = ppl.rows.map(function (r) { return pqObj_(ppl, r); }).filter(function (o) {
      var last = Date.parse(pqDay_(o['最近登入日']) + 'T00:00:00+08:00');
      return o.person_id && !isNaN(last) && last < now - keepDays * 86400000;
    });
    stale.forEach(function (o) { pqDeletePerson_(String(o.person_id), 'RETENTION'); report.persons++; });
    var t = pqTbl_('工作階段');
    for (var i = t.rows.length - 1; i >= 0; i--) {
      var o = pqObj_(t, t.rows[i]);
      var issued = o.issued_at instanceof Date ? o.issued_at.getTime() : Date.parse(o.issued_at);
      var keep = o.record_type === 'challenge' ? 86400000 : logDays * 86400000;
      if (!isNaN(issued) && issued < now - keep) { t.sh.deleteRow(i + 2); report.sessions++; }
    }
    var inv = pqTbl_('邀請碼');
    for (var j = 0; j < inv.rows.length; j++) {
      var x = pqObj_(inv, inv.rows[j]);
      var exp = x.expires_at instanceof Date ? x.expires_at.getTime() : Date.parse(x.expires_at);
      if (String(x.status) === '未使用' && exp < now) { pqSetCell_(inv, j, 'status', '已過期'); report.invites_expired++; }
    }
    report.isle_shares = pqIslesPurge_(now);
    report.orphans = pqPurgeOrphans_();
    pqIslesTidy_();   // 把刪除後留下的空白列收掉
  } finally { pqUnlock_(lock); }
  return report;
}

// 授權名單裡現在有效的列（狀態「啟用」、今日在生效日與到期日之間；空白＝不限）
var PQ_LIST_ROLE = { '學員': '學員', '教師': '教師', '機構管理者': '管理者', '平台管理者': '管理者', '管理者': '管理者' };
function pqEmailKey_(x) { return String(x || '').normalize('NFKC').replace(/\s+/g, '').toLowerCase(); }
function pqAuthList_(nowMs) {
  var t = pqTbl_('授權名單'), today = PQLearnerCore.ymd(nowMs);
  var day = function (v) { return v instanceof Date ? PQLearnerCore.ymd(v.getTime()) : String(v || '').trim().slice(0, 10); };
  return t.rows.map(function (r) { return pqObj_(t, r); }).filter(function (o) {
    var from = day(o['生效日']), to = day(o['到期日']);
    return pqEmailKey_(o['電子郵件']) && String(o['狀態']).trim() === '啟用' && !(from && today < from) && !(to && today > to);
  }).map(function (o) { return { email: pqEmailKey_(o['電子郵件']), role: PQ_LIST_ROLE[String(o['角色']).trim()] || '學員' }; });
}
function pqClaimEmail_(claims) { return claims.email_verified === true || claims.email_verified === 'true' ? pqEmailKey_(claims.email) : ''; }
// 登入比對：回傳平台角色；不在名單回 null
function pqAuthListRole_(claims, nowMs) {
  var email = pqClaimEmail_(claims), hit = email ? pqAuthList_(nowMs).filter(function (x) { return x.email === email; })[0] : null;
  return hit ? hit.role : null;
}
// 簽核代號：由後端密鑰和信箱算出來，看得出是不是同一個人，但反推不回信箱
function pqSignerCode_(email, hmacKey) { return 'sg_' + pqHmacHex_('signer|' + email, hmacKey).slice(0, 32); }
function pqSignerOf_(claims, nowMs, hmacKey) {
  var role = pqAuthListRole_(claims, nowMs);
  return role === '教師' || role === '管理者' ? pqSignerCode_(pqClaimEmail_(claims), hmacKey) : '';
}
