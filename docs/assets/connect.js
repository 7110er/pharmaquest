// H1 連通測試頁：只在記憶體保存測試狀態；不寫入任何瀏覽器儲存空間。
const API_VERSION = '1';
const URL_RE = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/;
const AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
const log = [];
let last = null; // 上一次登入探針的 {code, state, verifier}，只在記憶體

const $ = (id) => document.getElementById(id);

function line(out, ok, text) {
  const p = document.createElement('p');
  p.className = ok === true ? 'r-ok' : ok === false ? 'r-bad' : 'r-info';
  p.textContent = (ok === true ? '✓ ' : ok === false ? '✗ ' : '・') + text;
  out.append(p);
  log.push((ok === true ? 'PASS ' : ok === false ? 'FAIL ' : 'INFO ') + text);
  renderReport();
}

function renderReport() {
  const head = [`藥師里程島 H1 回報｜${new Date().toISOString()}`, `瀏覽器：${navigator.userAgent}`, `頁面：${location.origin}${location.pathname}`];
  $('report').value = head.concat(log).join('\n');
}

function backend() {
  const u = $('backend').value.trim();
  if (!URL_RE.test(u)) { $('url-msg').textContent = '網址格式不符：應為 https://script.google.com/macros/s/……/exec'; return null; }
  $('url-msg').textContent = '網址格式正確。';
  return u;
}

function rid() { return b64url(crypto.getRandomValues(new Uint8Array(12))); }
function b64url(bytes) { let s = ''; bytes.forEach((b) => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function rand43() { return b64url(crypto.getRandomValues(new Uint8Array(32))); }
async function s256(text) { return b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))); }

async function call(url, action, payload, rawBody) {
  const t0 = performance.now();
  let res, text;
  try {
    res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', redirect: 'follow', cache: 'no-store',
      body: rawBody !== undefined ? rawBody : JSON.stringify({ api_version: API_VERSION, action, payload, request_id: rid() }) });
    text = await res.text();
  } catch (e) {
    return { ms: Math.round(performance.now() - t0), transport: String(e && e.message || e) };
  }
  const ms = Math.round(performance.now() - t0);
  try { return Object.assign({ ms, http: res.status }, JSON.parse(text)); }
  catch { return { ms, http: res.status, nonJson: text.slice(0, 120) }; }
}

const median = (a) => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2); };

async function testPing() {
  const url = backend(); if (!url) return;
  const out = $('out-ping'); out.replaceChildren();
  log.push('--- 步驟 B 連通測試 ---');
  const local = await fetch('data/public_catalog.json', { cache: 'no-store' }).then((r) => r.json());
  const times = []; let lastData = null;
  for (let i = 1; i <= 5; i++) {
    const r = await call(url, 'publicInfo', {});
    if (r.transport) { line(out, false, `第 ${i} 次：連線失敗（${r.transport}）。常見原因：部署的「存取權」不是「任何人」，或網址不是 /exec。`); return; }
    if (r.nonJson !== undefined) { line(out, false, `第 ${i} 次：回應不是 JSON（HTTP ${r.http}）。常見原因：部署需要登入，或網址錯誤。`); return; }
    times.push(r.ms);
    line(out, r.ok === true, `第 ${i} 次：${r.ok ? '成功' : '失敗 ' + (r.error && r.error.code)}，往返 ${r.ms} ms（後端處理 ${r.server_ms} ms，快取 ${r.data && r.data.cache}）`);
    if (r.ok) lastData = r.data;
  }
  line(out, null, `往返時間中位數 ${median(times)} ms；最慢 ${Math.max(...times)} ms`);
  line(out, median(times) <= 3000, `中位數 ≤ 3000 ms（提示詞 §6 第 3 項門檻）`);
  if (!lastData) return;
  line(out, lastData.catalog_ok === true, `控制台公版資料完整性檢查：${lastData.catalog_ok ? '通過' : '失敗 ' + JSON.stringify(lastData.catalog_errors || []).slice(0, 200)}`);
  line(out, lastData.catalog_digest === local.catalog_digest, `控制台與網站公開目錄一致：後端 ${lastData.catalog_digest}／網站 ${local.catalog_digest}`);
  line(out, lastData.schema_version === '0.6.0', `控制台結構版本：${lastData.schema_version}`);
  line(out, lastData.summary_display_enabled === false, '摘要開關為關閉（學會授權前）');
  line(out, null, `維護模式：${lastData.maintenance_mode ? '開啟（H3 前應為開啟）' : '關閉'}；免費登入：${lastData.free_tier_enabled ? '開啟' : '關閉'}；引擎版本 ${lastData.engine_version}`);
}

async function testNegative() {
  const url = backend(); if (!url) return;
  const out = $('out-neg'); out.replaceChildren();
  log.push('--- 步驟 C 拒絕測試 ---');
  const cases = [
    ['未知動作', () => call(url, 'deleteEverything', {}), 'ERR_UNKNOWN_ACTION'],
    ['非 JSON 內容', () => call(url, null, null, 'this is not json'), 'ERR_BAD_JSON'],
    ['請求過大', () => call(url, 'publicInfo', { pad: 'x'.repeat(9000) }), 'ERR_TOO_LARGE'],
    ['API 版本不符', () => call(url, null, null, JSON.stringify({ api_version: '99', action: 'publicInfo' })), 'ERR_API_VERSION'],
    ['R1 功能尚未開放（login）', () => call(url, 'login', {}), 'ERR_NOT_AVAILABLE'],
    ['未登記的 state 直接送探針', () => call(url, 'authProbe', { state: rand43(), code: '4/0TestCodeOnly', code_verifier: rand43() }), 'ERR_STATE_UNKNOWN']
  ];
  for (const [name, fn, want] of cases) {
    const r = await fn();
    const got = r.error ? r.error.code : (r.transport || r.nonJson ? 'TRANSPORT/NON_JSON' : 'ok');
    line(out, got === want, `${name}：預期 ${want}，實際 ${got}（${r.ms} ms）`);
  }
}

function waitForCode(state) {
  return new Promise((resolve, reject) => {
    const bc = 'BroadcastChannel' in window ? new BroadcastChannel('pharmaquest-oauth') : null;
    const done = (msg) => {
      if (!msg || msg.type !== 'pq-oauth' || msg.state !== state) return;
      cleanup(); resolve(msg);
    };
    const onMsg = (ev) => { if (ev.origin === location.origin) done(ev.data); };
    const timer = setTimeout(() => { cleanup(); reject(new Error('等待 Google 回應逾時（3 分鐘）')); }, 180000);
    function cleanup() { clearTimeout(timer); window.removeEventListener('message', onMsg); if (bc) bc.close(); }
    window.addEventListener('message', onMsg);
    if (bc) bc.onmessage = (ev) => done(ev.data);
  });
}

async function loginFlow({ mismatchNonce = false, label }) {
  const url = backend(); if (!url) return null;
  const out = $('out-login');
  log.push(`--- 步驟 D ${label} ---`);
  const popup = window.open('about:blank', 'pq-oauth', 'width=480,height=640');
  if (!popup) { line(out, false, '瀏覽器擋住彈出視窗；請允許本網站的彈出視窗後重試。'); return null; }
  const state = rand43(), nonce = rand43(), verifier = rand43();
  const ch = await call(url, 'authChallenge', { state, nonce });
  if (!ch.ok) { popup.close(); line(out, false, `${label}：authChallenge 失敗 ${ch.error ? ch.error.code + ' ' + ch.error.message : ch.transport || ch.nonJson}`); return null; }
  line(out, true, `${label}：authChallenge 成功（${ch.ms} ms）；redirect_uri ${ch.data.redirect_uri === location.origin + location.pathname.replace(/connect\.html$/, '') + 'oauth-callback.html' ? '與本站相符' : '與本站不符：' + ch.data.redirect_uri}`);
  const q = new URLSearchParams({ client_id: ch.data.client_id, redirect_uri: ch.data.redirect_uri, response_type: 'code', scope: 'openid email',
    state, nonce: mismatchNonce ? rand43() : nonce, code_challenge: await s256(verifier), code_challenge_method: 'S256', prompt: 'select_account' });
  popup.location.href = `${AUTH_ENDPOINT}?${q}`;
  let msg;
  try { msg = await waitForCode(state); } catch (e) { line(out, false, `${label}：${e.message}`); return null; }
  if (msg.error) { line(out, false, `${label}：Google 回傳錯誤 ${msg.error}`); return null; }
  line(out, true, `${label}：收到授權碼（state 相符）`);
  const r = await call(url, 'authProbe', { code: msg.code, state, code_verifier: verifier });
  return { r, code: msg.code, state, verifier };
}

function showProbe(out, label, r, expectOk) {
  const d = r.data || {};
  const pass = expectOk ? r.ok === true : r.ok === false;
  line(out, pass, `${label}：${r.ok ? '通過' : '拒絕 ' + (r.error && r.error.code)}（往返 ${r.ms} ms；後端 ${r.server_ms} ms）`);
  if (d.config) line(out, d.config.client_secret && d.config.hmac_key, `設定：client_id ${d.config.client_id ? '有' : '缺'}、client_secret ${d.config.client_secret ? '有' : '缺'}、HMAC 金鑰 ${d.config.hmac_key ? '有' : '缺或格式錯'}`);
  if (d.token_exchange) line(out, d.token_exchange.ok, `授權碼交換：HTTP ${d.token_exchange.http_status}${d.token_exchange.google_error ? '，Google 錯誤 ' + d.token_exchange.google_error : ''}`);
  if (d.claims) line(out, null, `ID token 檢查：${Object.entries(d.claims).map(([k, v]) => `${k}=${v ? '✓' : '✗'}`).join('、')}`);
  if (d.scopes) line(out, null, `取得範圍：${d.scopes.join(' ')}`);
  if (d.person_id_computable !== undefined) line(out, null, `person_id 可計算：${d.person_id_computable}`);
  if (d.timing_ms) line(out, null, `後端分段耗時：state ${d.timing_ms.state_ms} ms、交換 ${d.timing_ms.exchange_ms} ms、合計 ${d.timing_ms.total_ms} ms`);
  return pass;
}

async function testLogin() {
  const out = $('out-login');
  const res = await loginFlow({ label: '正常登入探針' });
  if (!res) return;
  showProbe(out, '正常登入探針', res.r, true);
  last = { code: res.code, state: res.state, verifier: res.verifier };
  $('btn-replay').disabled = false; $('btn-reuse').disabled = false;
}

async function testReplay() {
  const url = backend(); if (!url || !last) return;
  const out = $('out-login');
  log.push('--- 步驟 D 重送同一組授權碼與 state ---');
  const r = await call(url, 'authProbe', { code: last.code, state: last.state, code_verifier: last.verifier });
  line(out, r.error && r.error.code === 'ERR_STATE_USED', `重送同一組：預期 ERR_STATE_USED，實際 ${r.error ? r.error.code : 'ok'}`);
}

async function testReuseCode() {
  const url = backend(); if (!url || !last) return;
  const out = $('out-login');
  log.push('--- 步驟 D 舊授權碼配新 state ---');
  const state = rand43();
  const ch = await call(url, 'authChallenge', { state, nonce: rand43() });
  if (!ch.ok) { line(out, false, `authChallenge 失敗 ${ch.error && ch.error.code}`); return; }
  const r = await call(url, 'authProbe', { code: last.code, state, code_verifier: last.verifier });
  const ge = r.data && r.data.token_exchange && r.data.token_exchange.google_error;
  line(out, r.error && r.error.code === 'ERR_TOKEN_EXCHANGE', `舊授權碼再交換：預期 ERR_TOKEN_EXCHANGE（Google 應回 invalid_grant），實際 ${r.error ? r.error.code : 'ok'}${ge ? '／' + ge : ''}`);
}

async function testNonce() {
  const out = $('out-login');
  const res = await loginFlow({ mismatchNonce: true, label: 'nonce 不符測試' });
  if (!res) return;
  const failedNonce = res.r.data && res.r.data.claims && res.r.data.claims.nonce === false;
  showProbe(out, 'nonce 不符測試', res.r, false);
  line(out, failedNonce, 'nonce 檢查應為 ✗');
}

async function testBadState() {
  const url = backend(); if (!url) return;
  const out = $('out-login');
  log.push('--- 步驟 D 未登記的 state ---');
  const r = await call(url, 'authProbe', { state: rand43(), code: '4/0TestCodeOnly', code_verifier: rand43() });
  line(out, r.error && r.error.code === 'ERR_STATE_UNKNOWN', `未登記 state：預期 ERR_STATE_UNKNOWN，實際 ${r.error ? r.error.code : 'ok'}`);
}

function genKey() {
  const hex = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, '0')).join('');
  $('out-key').textContent = hex;
}

async function copyReport() {
  try { await navigator.clipboard.writeText($('report').value); $('copy-msg').textContent = '已複製。'; }
  catch { $('report').select(); $('copy-msg').textContent = '無法自動複製，已全選，請按 Ctrl+C（Mac 為 ⌘+C）。'; }
}

const guard = (fn) => async (ev) => { const b = ev.currentTarget; b.disabled = true; try { await fn(); } catch (e) { line($('out-login'), false, `例外：${e.message}`); } finally { if (!['btn-replay', 'btn-reuse'].includes(b.id) || last) b.disabled = false; } };
$('backend').addEventListener('change', backend);
$('btn-ping').addEventListener('click', guard(testPing));
$('btn-neg').addEventListener('click', guard(testNegative));
$('btn-login').addEventListener('click', guard(testLogin));
$('btn-replay').addEventListener('click', guard(testReplay));
$('btn-reuse').addEventListener('click', guard(testReuseCode));
$('btn-nonce').addEventListener('click', guard(testNonce));
$('btn-badstate').addEventListener('click', guard(testBadState));
$('btn-key').addEventListener('click', genKey);
$('btn-copy').addEventListener('click', copyReport);
renderReport();
