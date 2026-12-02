// LOCAL_MOCK：R1 學員端與管理者流程（上線閘門、病例雙審、邀請碼、登入、練習、我的資料、保存期限）。
// 使用模擬的 Sheets 與 Google 權杖端點；病例為測試專用的抽象病例，不含任何臨床內容。這不是 H1／H2 實測。
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createGas } = require('./harness/gas_mock.cjs');
const ROOT = path.resolve(__dirname, '..');
const TV = process.env.PQ_TEMPLATE_VALUES;
const SKIP = TV && fs.existsSync(TV) ? false : 'NOT_TESTED：未提供 PQ_TEMPLATE_VALUES';
const HMAC = 'a'.repeat(64);

const CASE = { case_id: 'TST-1', version: 1, family_id: 'TST', title: '測試病例', station_ids: ['E1-PC2'], stem: ['抽象測試'], author: 'X', source_doc: 'x', review_status: 'x', status: 'DRAFT',
  initial_node: 'A', nodes: [
    { id: 'A', prompt: 'p', actions: [{ id: 'CHK', label: '查', kind: 'check', next: 'A', guard: { not: { done: 'CHK' } } }, { id: 'OK', label: '對', next: 'END' }, { id: 'BAD', label: '錯', next: 'END' }] },
    { id: 'END', terminal: true }],
  rules: { required: [['CHK'], ['OK']], critical: ['BAD'] }, key: { required: ['r'] } };

function b64url(buf) { return Buffer.from(buf).toString('base64url'); }

function setup() {
  const gas = createGas({ root: ROOT, templateValues: JSON.parse(fs.readFileSync(TV, 'utf8')), props: { OAUTH_CLIENT_SECRET: 'mock-secret', PERSON_ID_HMAC_KEY: HMAC } });
  assert.equal(gas.migrate(true).errors.length, 0);
  gas.setSetting('oauth_client_id', gas.google.clientId);
  gas.setSetting('oauth_redirect_uri', 'https://example.test/oauth-callback.html');
  const C = gas.ctx;
  const t = (n) => C.pqTbl_(n);
  // 審查者：兩位不同人，皆非作者、非平台負責人
  C.pqAppend_(t('審查者'), { reviewer_id: 'R-CL', '姓名': '臨床甲', '機構': '本院', '可擔任審查類別': '臨床', '資格說明': '測試', '啟用狀態': '啟用' });
  C.pqAppend_(t('審查者'), { reviewer_id: 'R-ED', '姓名': '教學乙', '機構': '本院', '可擔任審查類別': '教學', '資格說明': '測試', '啟用狀態': '啟用' });
  C.pqAppend_(t('審查者'), { reviewer_id: 'R-OWN', '姓名': '負責人丙', '機構': '本院', '可擔任審查類別': '臨床、教學', '資格說明': '測試', '啟用狀態': '啟用' });
  const cases = t('病例');
  const row = {}; cases.hdr.forEach((h) => { row[h] = ''; });
  Object.assign(row, { family_id: 'TST', case_id: 'TST-1', version: 1, '標題': '測試病例', '內容JSON': JSON.stringify(CASE), case_version_key: 'TST-1@1', author_id: 'AI' });
  row[cases.hdr.find((h) => h.startsWith('狀態'))] = '草稿';
  row[cases.hdr.find((h) => h.startsWith('分區'))] = '練習';
  C.pqAppend_(cases, row);
  return gas;
}

function openGate(gas) {
  const set = (k, v) => gas.setSetting(k, v);
  set('platform_owner_name', '負責人丙'); set('backup_admin_name', '備援丁');
  set('privacy_contact_email', 'tester@example.com'); set('privacy_reply_workdays', '10');
  set('privacy_notice_version', '2'); set('privacy_approved_version', '2');
  set('storage_approval_ref', '測試文號'); set('golive_approved_by', '主任＋個資窗口'); set('golive_approved_at', '2026-12-31');
  set('maintenance_mode', 'FALSE'); set('free_tier_enabled', 'TRUE'); set('h1_probe_enabled', 'FALSE');
}

const call = (gas, action, payload) => gas.doPost(JSON.stringify({ api_version: '1', action, payload }));

function login(gas, opts) {
  gas.google.sub = opts.sub;
  const state = b64url(crypto.randomBytes(32)), nonce = b64url(crypto.randomBytes(32)), verifier = b64url(crypto.randomBytes(32));
  const ch = call(gas, 'authChallenge', { state, nonce });
  if (!ch.ok) return ch;
  const q = new URLSearchParams({ client_id: ch.data.client_id, redirect_uri: ch.data.redirect_uri, nonce, code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256' });
  const code = gas.google.authorize(q);
  const p = { code, state, code_verifier: verifier };
  if (opts.consent) p.consent_version = opts.consent;
  if (opts.invite) p.invite_code = opts.invite;
  return call(gas, 'login', p);
}

const rowsOf = (gas, n) => gas.ctx.pqTbl_(n).rows.filter((r) => r.some((v) => v !== ''));
const allText = (gas) => gas.ss.getSheets().map((s) => JSON.stringify(s.data)).join('\n');
// 個人相關分頁（設定分頁的告知書聯絡信箱是機關信箱，不在此列）
const personalText = (gas) => ['人員', '工作階段', '嘗試', '進度', '邀請碼', '稽核'].map((n) => JSON.stringify(gas.ss.getSheetByName(n).data)).join('\n');

test('R1-01 預設關閉：publicInfo 顯示未開放，登入與 challenge 一律拒絕，不寫入任何列', { skip: SKIP }, () => {
  const gas = setup();
  gas.setSetting('h1_probe_enabled', 'FALSE');   // 正式狀態（A1 完成後）
  const info = call(gas, 'publicInfo', {});
  assert.equal(info.ok, true);
  assert.equal(info.data.login_open, false);
  assert.ok(info.data.gate_met < info.data.gate_total);
  assert.equal(info.data.privacy, undefined);
  const before = rowsOf(gas, '工作階段').length;
  assert.equal(login(gas, { sub: 'u1', consent: '2', invite: 'X' }).error.code, 'ERR_NOT_AVAILABLE');
  assert.equal(call(gas, 'login', { code: 'abcdefghijkl', state: 'a'.repeat(43), code_verifier: 'b'.repeat(43) }).error.code, 'ERR_NOT_AVAILABLE');
  assert.equal(call(gas, 'getBootstrap', { session_token: 'f'.repeat(64) }).error.code, 'ERR_NOT_AVAILABLE');
  assert.equal(rowsOf(gas, '工作階段').length, before);
  assert.equal(rowsOf(gas, '人員').length, 0);
});

test('R1-02 病例核准：同一人兼兩角色、審查人＝作者、審查人＝平台負責人一律拒絕', { skip: SKIP }, () => {
  const gas = setup();
  gas.setSetting('platform_owner_name', '負責人丙');
  const C = gas.ctx;
  assert.equal(C.pqRecordReview_('TST-1@1', '作者戊', 'R-CL', 'R-CL').ok, false);
  assert.match(C.pqRecordReview_('TST-1@1', '臨床甲', 'R-CL', 'R-ED').errors.join(), /臨床審查人與作者為同一人/);
  assert.match(C.pqRecordReview_('TST-1@1', '作者戊', 'R-OWN', 'R-ED').errors.join(), /臨床審查人與平台負責人為同一人/);
  const ok = C.pqRecordReview_('TST-1@1', '作者戊', 'R-CL', 'R-ED');
  assert.equal(ok.ok, true, JSON.stringify(ok));
});

test('R1-03 核准後內容被改動即不提供（版本指紋），且不納入發布', { skip: SKIP }, () => {
  const gas = setup(); openGate(gas);
  const C = gas.ctx;
  C.pqRecordReview_('TST-1@1', '作者戊', 'R-CL', 'R-ED');
  const cases = C.pqTbl_('病例');
  C.pqSetCell_(cases, 0, '內容JSON', JSON.stringify(Object.assign({}, CASE, { title: '改過' })));
  const plan = C.pqPublishPlan_(C.pqSettings_());
  assert.equal(plan.keys.length, 0);
  assert.match(plan.rejected.join(), /版本指紋不符/);
});

function readyGas() {
  const gas = setup(); openGate(gas);
  const C = gas.ctx;
  assert.equal(C.pqRecordReview_('TST-1@1', '作者戊', 'R-CL', 'R-ED').ok, true);
  C.pqPublish_(C.pqPublishPlan_(C.pqSettings_()), C.pqSettings_());
  const inv = C.pqMakeInvites_(['學員一', '學員二'], '發放人', C.pqSettings_(), HMAC);
  return { gas, C, codes: inv.items.map((x) => x.code) };
}

test('R1-04 全部條件成立才開放；任一條件撤回即關閉', { skip: SKIP }, () => {
  const { gas } = readyGas();
  const info = call(gas, 'publicInfo', {});
  assert.equal(info.data.login_open, true, JSON.stringify(gas.ctx.pqGate_(gas.ctx.pqSettings_()).unmet));
  assert.equal(info.data.privacy.notice_version, '2');
  gas.setSetting('golive_approved_at', '');
  assert.equal(call(gas, 'publicInfo', {}).data.login_open, false);
});

test('R1-05 未同意或無有效邀請碼：拒絕且不建立人員列；錯碼 5 次即限流', { skip: SKIP }, () => {
  const { gas, codes } = readyGas();
  assert.equal(login(gas, { sub: 'u1', invite: codes[0] }).error.code, 'ERR_NEED_CONSENT');
  assert.equal(login(gas, { sub: 'u1', consent: '2' }).error.code, 'ERR_INVITE_INVALID');
  assert.equal(login(gas, { sub: 'u1', consent: '1', invite: codes[0] }).error.code, 'ERR_NEED_CONSENT');
  assert.equal(rowsOf(gas, '人員').length, 0);
  for (let i = 0; i < 4; i++) assert.equal(login(gas, { sub: 'u1', consent: '2', invite: 'ZZZZ-ZZZZ-ZZZZ' }).error.code, 'ERR_INVITE_INVALID');
  assert.equal(login(gas, { sub: 'u1', consent: '2', invite: codes[0] }).error.code, 'ERR_RATE_LIMITED');
  assert.equal(rowsOf(gas, '人員').length, 0);
});

test('R1-06 有效邀請碼一次性兌換；email 不寫入任何分頁；同碼他人不能再用；老使用者免碼', { skip: SKIP }, () => {
  const { gas, codes } = readyGas();
  const r = login(gas, { sub: 'u1', consent: '2', invite: codes[0].toLowerCase() });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.match(r.data.session_token, /^[0-9a-f]{64}$/);
  assert.equal(rowsOf(gas, '人員').length, 1);
  assert.ok(!personalText(gas).includes('tester@example.com'), 'email 不得寫入');
  assert.ok(!allText(gas).includes(r.data.session_token), '權杖原文不得寫入');
  assert.equal(login(gas, { sub: 'u2', consent: '2', invite: codes[0] }).error.code, 'ERR_INVITE_INVALID');
  assert.equal(login(gas, { sub: 'u1' }).ok, true);
  // 兩種 issuer 拼法對應同一 person_id（RQ-005）
  gas.google.iss = 'accounts.google.com';
  assert.equal(login(gas, { sub: 'u1' }).ok, true);
  assert.equal(rowsOf(gas, '人員').length, 1);
});

test('R1-07 練習：病例不含內部欄位；伺服器重播計分；偽造動作拒絕；重送不重複；每日上限', { skip: SKIP }, () => {
  const { gas, codes } = readyGas();
  const tok = login(gas, { sub: 'u1', consent: '2', invite: codes[0] }).data.session_token;
  const b = call(gas, 'getBootstrap', { session_token: tok });
  assert.equal(b.ok, true);
  assert.deepEqual(b.data.cases.map((c) => c.case_key), ['TST-1@1']);
  const pc = call(gas, 'getPracticeCase', { session_token: tok, case_key: 'TST-1@1' });
  assert.equal(pc.data.case.author, undefined);
  const ok = call(gas, 'submitAttempt', { session_token: tok, case_key: 'TST-1@1', actions: ['CHK', 'OK'], idempotency_key: 'idem-0001' });
  assert.equal(ok.data.result, 'PASS');
  assert.equal(call(gas, 'submitAttempt', { session_token: tok, case_key: 'TST-1@1', actions: ['CHK', 'OK'], idempotency_key: 'idem-0001' }).data.duplicate, true);
  assert.equal(call(gas, 'submitAttempt', { session_token: tok, case_key: 'TST-1@1', actions: ['BAD'], idempotency_key: 'idem-0002' }).data.result, 'FAIL_CRITICAL');
  assert.equal(call(gas, 'submitAttempt', { session_token: tok, case_key: 'TST-1@1', actions: ['OK', 'CHK'], idempotency_key: 'idem-0003' }).error.code, 'ERR_REPLAY');
  assert.equal(rowsOf(gas, '嘗試').length, 2);
  gas.setSetting('free_daily_attempt_cap', '2');
  assert.equal(call(gas, 'submitAttempt', { session_token: tok, case_key: 'TST-1@1', actions: ['CHK', 'OK'], idempotency_key: 'idem-0004' }).error.code, 'ERR_DAILY_CAP');
});

test('R1-08 工作階段：閒置逾時、auth_epoch 遞增、登出、撤銷邀請碼即停用', { skip: SKIP }, () => {
  const { gas, C, codes } = readyGas();
  const tok = login(gas, { sub: 'u1', consent: '2', invite: codes[0] }).data.session_token;
  const sess = C.pqTbl_('工作階段');
  const i = sess.rows.findIndex((r) => r[sess.col('record_type')] === 'session');
  C.pqSetCell_(sess, i, 'last_seen_at', new Date(Date.now() - 31 * 60000).toISOString());
  assert.equal(call(gas, 'getBootstrap', { session_token: tok }).error.code, 'ERR_SESSION_IDLE');
  const t2 = login(gas, { sub: 'u1' }).data.session_token;
  gas.setSetting('auth_epoch', '2');
  assert.equal(call(gas, 'getBootstrap', { session_token: t2 }).error.code, 'ERR_SESSION_REVOKED');
  const t3 = login(gas, { sub: 'u1' }).data.session_token;
  assert.equal(call(gas, 'logout', { session_token: t3 }).ok, true);
  assert.equal(call(gas, 'getBootstrap', { session_token: t3 }).error.code, 'ERR_SESSION_REVOKED');
  const t4 = login(gas, { sub: 'u1' }).data.session_token;
  const inv = C.pqTbl_('邀請碼');
  C.pqRevokeInvite_(String(inv.rows[0][inv.col('code_id')]), '離職');
  assert.equal(call(gas, 'getBootstrap', { session_token: t4 }).error.code, 'ERR_SESSION_REVOKED');
  assert.equal(login(gas, { sub: 'u1' }).error.code, 'ERR_ACCOUNT_DISABLED');
});

test('R1-09 匯出不含 email；刪除後人員、嘗試、工作階段皆清空，稽核不留 person_id', { skip: SKIP }, () => {
  const { gas, codes } = readyGas();
  const tok = login(gas, { sub: 'u1', consent: '2', invite: codes[0] }).data.session_token;
  call(gas, 'submitAttempt', { session_token: tok, case_key: 'TST-1@1', actions: ['CHK', 'OK'], idempotency_key: 'idem-0001' });
  const ex = call(gas, 'exportMyData', { session_token: tok });
  assert.equal(ex.ok, true);
  assert.equal(ex.data.attempts.length, 1);
  assert.ok(!JSON.stringify(ex.data).includes('@example.com'));
  const pid = ex.data.person.person_id;
  assert.equal(call(gas, 'deleteMyData', { session_token: tok, confirm: 'no' }).error.code, 'ERR_CONFIRM');
  assert.equal(call(gas, 'deleteMyData', { session_token: tok, confirm: 'DELETE' }).ok, true);
  assert.ok(!allText(gas).includes(pid), 'person_id 應全部刪除');
  assert.equal(rowsOf(gas, '人員').length, 0);
  assert.equal(rowsOf(gas, '嘗試').length, 0);
});

test('R1-10 保存期限：最後使用超過 365 日的使用者與 30 日前的登入紀錄被清除', { skip: SKIP }, () => {
  const { gas, C, codes } = readyGas();
  login(gas, { sub: 'u1', consent: '2', invite: codes[0] });
  login(gas, { sub: 'u2', consent: '2', invite: codes[1] });
  const ppl = C.pqTbl_('人員');
  C.pqSetCell_(ppl, 0, '最近登入日', '2024-01-01');
  const sess = C.pqTbl_('工作階段');
  sess.rows.forEach((r, i) => C.pqSetCell_(sess, i, 'issued_at', new Date(Date.now() - 40 * 86400000).toISOString()));
  const r = C.pqPurgeExpired_();
  assert.equal(r.persons, 1);
  assert.equal(rowsOf(gas, '人員').length, 1);
  assert.equal(rowsOf(gas, '工作階段').length, 0);
});

test('R1-11 型態混淆與舊 iat（RQ-004、RQ-006）', () => {
  const A = require('../gas/AuthCore.gs');
  const st = 'a'.repeat(43);
  assert.equal(A.checkChallengeInput({ state: [st], nonce: st }), 'ERR_STATE_FORMAT');
  assert.equal(A.checkChallengeInput([]), 'ERR_PAYLOAD');
  const now = 1_800_000_000, tag = (x) => 'h:' + x;
  const c = { iss: 'https://accounts.google.com', aud: 'A', sub: 's', iat: now - 365 * 86400, exp: now + 3600, nonce: 'n' };
  assert.ok(A.validateClaims(c, { aud: 'A', nonce_hash: 'h:n', now_sec: now }, tag).failed.includes('iat'));
  assert.equal(A.validateClaims(Object.assign({}, c, { iat: now - 30 }), { aud: 'A', nonce_hash: 'h:n', now_sec: now }, tag).ok, true);
  assert.equal(A.checkChallengeRecord({ record_type: 'challenge', expires_at: new Date(Date.now() + 60000).toISOString(), auth_epoch: 1 }, Date.now(), '2'), 'ERR_STATE_EPOCH');
});

test('R1-12 邀請碼產生與正規化', () => {
  const L = require('../gas/LearnerCore.gs');
  const code = L.makeInviteCode(Array.from(crypto.randomBytes(16)), 12);
  assert.match(code, /^[0-9A-HJKMNP-TV-Z]{12}$/);
  assert.equal(L.normalizeInvite(L.formatInvite(code).toLowerCase(), 12), code);
  assert.equal(L.normalizeInvite('O0IL-1111-2222', 12), '001111112222');
  assert.equal(L.normalizeInvite('UUUU-UUUU-UUUU', 12), null);
  assert.equal(L.normalizeInvite(['x'], 12), null);
});

test('R1-13 單人兼任模式：需同時開啟並填裁決紀錄才放寬人員互斥；病例標示 SINGLE 並寫稽核', { skip: SKIP }, () => {
  const gas = setup(); openGate(gas);
  const C = gas.ctx;
  C.pqAppend_(C.pqTbl_('審查者'), { reviewer_id: 'R-SEAN', '姓名': '負責人丙', '可擔任審查類別': '臨床、教學', '啟用狀態': '啟用' });
  gas.setSetting('single_signer_mode', 'TRUE');
  assert.equal(C.pqRecordReview_('TST-1@1', '負責人丙', 'R-SEAN', 'R-SEAN').ok, false, '缺裁決紀錄不得放寬');
  gas.setSetting('single_signer_ack', '測試裁決 2026-12-02');
  gas.setSetting('backup_admin_name', '負責人丙');
  const r = C.pqRecordReview_('TST-1@1', '負責人丙', 'R-SEAN', 'R-SEAN');
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(r.single, true);
  C.pqPublish_(C.pqPublishPlan_(C.pqSettings_()), C.pqSettings_());
  assert.equal(call(gas, 'publicInfo', {}).data.login_open, true);
  const code = C.pqMakeInvites_(['學員'], '負責人丙', C.pqSettings_(), HMAC).items[0].code;
  const tok = login(gas, { sub: 'u9', consent: '2', invite: code }).data.session_token;
  assert.equal(call(gas, 'getPracticeCase', { session_token: tok, case_key: 'TST-1@1' }).data.review_mode, 'SINGLE');
  assert.ok(JSON.stringify(gas.ss.getSheetByName('稽核').data).includes('單人兼任'));
  gas.setSetting('single_signer_mode', 'FALSE');
  assert.equal(call(gas, 'publicInfo', {}).data.login_open, false, '關閉單人模式後立即不開放');
});
