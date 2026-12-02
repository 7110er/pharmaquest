// 提示詞 §9 第 1 項（授權碼流程負向測試）之純函式部分，以及 Apps Script 檔案可載入性與共用核心一致性。
// 網路相關（重複使用同一授權碼由 Google 拒絕、實際交換）屬 H1 實測，本檔不能代替。
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const A = require('../gas/AuthCore.gs');
const tag = (s) => 'sha256:' + crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const AUD = '1234567890-abc.apps.googleusercontent.com';
const NONCE = 'n'.repeat(43);
const now = 1_800_000_000;
const good = () => ({ iss: 'https://accounts.google.com', aud: AUD, azp: AUD, sub: '1098765432', iat: now - 10, exp: now + 3500, nonce: NONCE });
const exp = { aud: AUD, nonce_hash: tag(NONCE), now_sec: now };

test('AUTH-01 正確 claims 通過', () => {
  const r = A.validateClaims(good(), exp, tag);
  assert.equal(r.ok, true, JSON.stringify(r));
});
test('AUTH-02 aud 不符拒絕', () => {
  const c = good(); c.aud = 'other.apps.googleusercontent.com';
  assert.deepEqual(A.validateClaims(c, exp, tag).failed.sort(), ['aud']);
});
test('AUTH-03 azp 不符拒絕', () => {
  const c = good(); c.azp = 'other';
  assert.ok(A.validateClaims(c, exp, tag).failed.includes('azp'));
});
test('AUTH-04 iss 非 Google 拒絕', () => {
  const c = good(); c.iss = 'https://evil.example';
  assert.ok(A.validateClaims(c, exp, tag).failed.includes('iss'));
});
test('AUTH-05 已過期（超過容許時鐘偏移）拒絕', () => {
  const c = good(); c.exp = now - 301;
  assert.ok(A.validateClaims(c, exp, tag).failed.includes('exp'));
});
test('AUTH-06 iat 在未來（超過偏移）拒絕', () => {
  const c = good(); c.iat = now + 400;
  assert.ok(A.validateClaims(c, exp, tag).failed.includes('iat'));
});
test('AUTH-07 nonce 不符或缺漏拒絕', () => {
  const c = good(); c.nonce = 'x'.repeat(43);
  assert.ok(A.validateClaims(c, exp, tag).failed.includes('nonce'));
  const d = good(); delete d.nonce;
  assert.ok(A.validateClaims(d, exp, tag).failed.includes('nonce'));
});
test('AUTH-08 state 單次使用：未知、已用、過期、類型錯誤皆拒絕', () => {
  const t = Date.parse('2026-12-01T00:00:00Z');
  assert.equal(A.checkChallengeRecord(null, t), 'ERR_STATE_UNKNOWN');
  assert.equal(A.checkChallengeRecord({ record_type: 'session', expires_at: '2026-12-02T00:00:00Z' }, t), 'ERR_STATE_UNKNOWN');
  assert.equal(A.checkChallengeRecord({ record_type: 'challenge', used_at: '2026-12-01T00:00:00Z', expires_at: '2026-12-02T00:00:00Z' }, t), 'ERR_STATE_USED');
  assert.equal(A.checkChallengeRecord({ record_type: 'challenge', expires_at: '2026-11-30T00:00:00Z' }, t), 'ERR_STATE_EXPIRED');
  assert.equal(A.checkChallengeRecord({ record_type: 'challenge', expires_at: '2026-12-02T00:00:00Z' }, t), null);
});
test('AUTH-09 輸入格式白名單：state／nonce 長度、授權碼字元、PKCE verifier', () => {
  const s = 'A'.repeat(43);
  assert.equal(A.checkChallengeInput({ state: s, nonce: s }), null);
  assert.equal(A.checkChallengeInput({ state: 'short', nonce: s }), 'ERR_STATE_FORMAT');
  assert.equal(A.checkChallengeInput({ state: s, nonce: s + '=' }), 'ERR_NONCE_FORMAT');
  assert.equal(A.checkProbeInput({ state: s, code: '4/0AfJohX<script>', code_verifier: 'v'.repeat(64) }), 'ERR_CODE_FORMAT');
  assert.equal(A.checkProbeInput({ state: s, code: '4/0AfJohXabcdef', code_verifier: 'short' }), 'ERR_VERIFIER_FORMAT');
  assert.equal(A.checkProbeInput({ state: s, code: '4/0AfJohXabcdef', code_verifier: 'v'.repeat(64) }), null);
});
test('AUTH-10 ID token payload 解碼（base64url 無 padding）', () => {
  const payload = Buffer.from(JSON.stringify(good())).toString('base64url');
  const c = A.base64UrlJsonPart(payload, (b) => Buffer.from(b.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
  assert.equal(c.sub, '1098765432');
});

test('GAS-01 全部 .gs 檔可在同一個 V8 環境載入（無語法錯誤、無重複全域函式名）', () => {
  const ctx = { console, Date, JSON, Math };
  vm.createContext(ctx);
  const files = fs.readdirSync(path.join(ROOT, 'gas')).filter((f) => f.endsWith('.gs')).sort();
  const seen = {};
  files.forEach((f) => {
    const src = fs.readFileSync(path.join(ROOT, 'gas', f), 'utf8');
    for (const m of src.matchAll(/^function\s+([A-Za-z0-9_]+)\s*\(/gm)) {
      assert.ok(!seen[m[1]], `函式 ${m[1]} 同時出現在 ${seen[m[1]]} 與 ${f}`);
      seen[m[1]] = f;
    }
    vm.runInContext(src, ctx, { filename: f });
  });
  assert.equal(typeof ctx.doPost, 'function');
  assert.equal(typeof ctx.doGet, 'function');
  assert.equal(typeof ctx.PQEngine.validateCase, 'function');
  assert.equal(typeof ctx.PQCatalog.buildPublicCatalog, 'function');
  assert.equal(ctx.PQ_SCHEMA.schema_version, '0.6.0');
});

test('GAS-02 共用核心三份逐位元相同（engine／docs／gas）', () => {
  const h = (p) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, p))).digest('hex');
  assert.equal(h('engine/core.js'), h('docs/engine/core.js'));
  assert.equal(h('engine/core.js'), h('gas/EngineCore.gs'));
  assert.equal(h('engine/catalog.js'), h('gas/CatalogCore.gs'));
});

test('GAS-03 同一輸入在瀏覽器版與 Apps Script 版核心得到相同結果', () => {
  const fx = JSON.parse(fs.readFileSync(path.join(ROOT, 'engine/test/fixtures/dev_structural_01.json'), 'utf8'));
  const rules = JSON.parse(fs.readFileSync(path.join(ROOT, 'engine/test/fixtures/dev_structural_01_rules.json'), 'utf8')).rules;
  const load = (p) => { const c = {}; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(ROOT, p), 'utf8'), c); return c.PQEngine; };
  const web = load('docs/engine/core.js');
  const gas = load('gas/EngineCore.gs');
  const traces = [
    ['OPEN_DESK', 'CHECK_SOURCE_A', 'CHECK_SOURCE_B', 'DECIDE', 'ESCALATE'],
    ['OPEN_DESK', 'CHECK_SOURCE_A', 'ASK_MISSING', 'DECIDE', 'UNSAFE_SHORTCUT'],
    ['OPEN_DESK', 'DECIDE']
  ];
  traces.forEach((acts) => {
    const t = { case_id: fx.case_id, case_version: fx.version, actions: acts };
    const a = web.replay(fx, t), b = gas.replay(fx, t);
    assert.equal(JSON.stringify(a), JSON.stringify(b));
    if (a.ok) assert.equal(JSON.stringify(web.scoreAttempt(fx, rules, a.state)), JSON.stringify(gas.scoreAttempt(fx, rules, b.state)));
  });
  assert.equal(JSON.stringify(web.validateCase(fx)), JSON.stringify(gas.validateCase(fx)));
});

test('GAS-04 doPost 拒絕：空白、過大、非 JSON、未知動作、版本不符、尚未開放的 R1 動作', () => {
  const ctx = { console, Date, JSON, Math,
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (s) => ({ s, setMimeType() { return this; } }) },
    SpreadsheetApp: { getActive: () => { throw new Error('不應讀試算表'); } } };
  vm.createContext(ctx);
  ['Api.gs', 'AuthCore.gs', 'EngineCore.gs'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(ROOT, 'gas', f), 'utf8'), ctx));
  const call = (body) => JSON.parse(ctx.doPost({ postData: { contents: body } }).s);
  assert.equal(call('').error.code, 'ERR_EMPTY');
  assert.equal(call('x'.repeat(9000)).error.code, 'ERR_TOO_LARGE');
  assert.equal(call('{bad').error.code, 'ERR_BAD_JSON');
  assert.equal(call('[1]').error.code, 'ERR_BAD_REQUEST');
  assert.equal(call(JSON.stringify({ api_version: '1', action: 'eval' })).error.code, 'ERR_UNKNOWN_ACTION');
  assert.equal(call(JSON.stringify({ api_version: '9', action: 'publicInfo' })).error.code, 'ERR_API_VERSION');
  // login 自 R1 起已實作並受上線閘門控制（見 r1_learner R1-01）；R2／R3 動作亦已實作；此處改以仍未實作的 saveProgress 驗證（伺服器端進度以重播取代，不另存）
  assert.equal(call(JSON.stringify({ api_version: '1', action: 'saveProgress' })).error.code, 'ERR_NOT_AVAILABLE');
  assert.equal(call(JSON.stringify({ api_version: '1', action: 'publicInfo', payload: { a: { b: { c: { d: 1 } } } } })).error.code, 'ERR_TOO_DEEP');
});

test('GAS-05 單檔後端＝gas/*.gs 依序合併，且單獨載入即具備 doGet／doPost／onOpen', () => {
  const order = ['Schema.gs', 'EngineCore.gs', 'CatalogCore.gs', 'AuthCore.gs', 'Api.gs', 'Auth.gs', 'Migrate.gs', 'Seed.gs', 'PreviewAssets.gs', 'Preview.gs'];
  const bundle = fs.readFileSync(path.join(ROOT, 'gas_bundle/PharmaQuest_backend.gs'), 'utf8');
  order.forEach((f) => assert.ok(bundle.includes(fs.readFileSync(path.join(ROOT, 'gas', f), 'utf8')), f));
  assert.ok(bundle.startsWith('/** @OnlyCurrentDoc */'));
  const c = { console, Date, JSON, Math }; vm.createContext(c);
  vm.runInContext(bundle, c, { filename: 'PharmaQuest_backend.gs' });
  ['doGet', 'doPost', 'onOpen', 'pqMenuDryRun', 'pqMenuApply', 'pqMenuVerify', 'pqMenuLoadCases', 'pqMenuPreview', 'pqPreviewList', 'pqPreviewCase', 'pqPreviewComment'].forEach((fn) => assert.equal(typeof c[fn], 'function', fn));
});
