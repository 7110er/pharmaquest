// 紙島測試共用：備妥一個閘門全開、已建立紙島分頁的模擬後端
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createGas } = require('./gas_mock.cjs');
const { templateValues } = require('./synth_template.cjs');
const ROOT = path.resolve(__dirname, '../..');
const HMAC = 'a'.repeat(64), NOTICE = '4';
const HAVE = fs.existsSync(path.join(ROOT, 'gas/SimCore.gs')) && fs.existsSync(path.join(ROOT, 'gas/PackAssets8.gs'));
const SKIP = HAVE ? false : 'NOT_TESTED：沒有紙島私人檔（gas/SimCore.gs、PackAssets.gs），請先用 PQ_ISLES_SRC 建置';
const CASE = { case_id: 'TST-1', version: 1, family_id: 'TST', title: '測試病例', station_ids: ['E1-PC2'], stem: ['抽象測試'], initial_node: 'A',
  nodes: [{ id: 'A', prompt: 'p', actions: [{ id: 'CHK', label: '查', kind: 'check', next: 'A', guard: { not: { done: 'CHK' } } }, { id: 'OK', label: '對', next: 'END' }, { id: 'BAD', label: '錯', next: 'END' }] }, { id: 'END', terminal: true }],
  rules: { required: [['CHK'], ['OK']], critical: ['BAD'] }, key: { required: ['r'] } };
const b64url = (b) => Buffer.from(b).toString('base64url');

function base(opts) {
  opts = opts || {};
  const gas = createGas({ root: ROOT, templateValues: templateValues(ROOT), props: { OAUTH_CLIENT_SECRET: 'mock-secret', PERSON_ID_HMAC_KEY: HMAC }, files: opts.files });
  assert.equal(gas.migrate(true).errors.length, 0);
  const C = gas.ctx, t = (n) => C.pqTbl_(n), set = (k, v) => gas.setSetting(k, v);
  set('oauth_client_id', gas.google.clientId); set('oauth_redirect_uri', opts.redirect || 'https://example.test/oauth-callback.html');
  C.pqAppend_(t('審查者'), { reviewer_id: 'R-CL', '姓名': '臨床甲', '可擔任審查類別': '臨床', '啟用狀態': '啟用' });
  C.pqAppend_(t('審查者'), { reviewer_id: 'R-ED', '姓名': '教學乙', '可擔任審查類別': '教學', '啟用狀態': '啟用' });
  const cases = t('病例'), row = {}; cases.hdr.forEach((h) => { row[h] = ''; });
  Object.assign(row, { family_id: 'TST', case_id: 'TST-1', version: 1, '內容JSON': JSON.stringify(CASE), case_version_key: 'TST-1@1' });
  row[cases.hdr.find((h) => h.startsWith('狀態'))] = '草稿'; row[cases.hdr.find((h) => h.startsWith('分區'))] = '練習';
  C.pqAppend_(cases, row);
  Object.entries({ platform_owner_name: '負責人丙', backup_admin_name: '備援丁', privacy_contact_email: 'tester@example.com', privacy_reply_workdays: '10', privacy_notice_version: opts.notice || NOTICE, privacy_approved_version: opts.approved || opts.notice || NOTICE,
    storage_approval_ref: '測試文號', golive_approved_by: '主任＋個資窗口', golive_approved_at: '2026-12-31', maintenance_mode: 'FALSE', free_tier_enabled: 'TRUE', h1_probe_enabled: 'FALSE' }).forEach(([k, v]) => set(k, v));
  assert.equal(C.pqRecordReview_('TST-1@1', '作者戊', 'R-CL', 'R-ED').ok, true);
  C.pqPublish_(C.pqPublishPlan_(C.pqSettings_()), C.pqSettings_());
  return gas;
}
function isles(opts) {
  const gas = base(opts), C = gas.ctx;
  const r = C.pqIslesSetup_(true); { const t = gas.ctx.pqTbl_('關卡'); t.rows.forEach((r, i) => gas.ctx.pqSetCell_(t, i, '開放(TRUE/FALSE)', 'TRUE')); } assert.equal(r.errors.length, 0, r.errors.join());
  assert.equal(C.pqIslesSwitch_(true).ok, true);
  return gas;
}
const call = (gas, action, payload) => gas.doPost(JSON.stringify({ api_version: '1', action, payload }));
const invite = (gas, role) => gas.ctx.pqMakeInvites_([(role && role !== '學員' ? role + '｜' : '') + '某'], 'x', gas.ctx.pqSettings_(), HMAC).items[0].code;
// 每個人有自己的信箱；教師與管理者同時列進「授權名單」（簽核要用）
function list(gas, email, role, more) { gas.ctx.pqAppend_(gas.ctx.pqTbl_('授權名單'), Object.assign({ '電子郵件': email, '角色': role, '方案': '進階', '機構代碼': 'TYGH', '狀態': '啟用' }, more || {})); }
function login(gas, sub, role, consent) {
  gas.google.sub = sub; gas.google.email = sub + '@example.com';
  if (/^(教師|管理者)$/.test(role || '') && !gas.ctx.pqTbl_('授權名單').rows.some((r) => r[0] === gas.google.email)) list(gas, gas.google.email, role === '管理者' ? '機構管理者' : role);
  const state = b64url(crypto.randomBytes(32)), nonce = b64url(crypto.randomBytes(32)), verifier = b64url(crypto.randomBytes(32));
  const ch = call(gas, 'authChallenge', { state, nonce }); if (!ch.ok) return ch;
  const code = gas.google.authorize(new URLSearchParams({ client_id: ch.data.client_id, redirect_uri: ch.data.redirect_uri, nonce, code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256' }));
  return call(gas, 'login', { code, state, code_verifier: verifier, consent_version: consent || NOTICE, invite_code: invite(gas, role) });
}
function user(gas, sub, role) {
  const r = login(gas, sub, role); assert.equal(r.ok, true, JSON.stringify(r.error));
  const api = (action, p) => call(gas, action, Object.assign({ session_token: r.data.session_token }, p || {}));
  api.token = r.data.session_token;
  api.sign = (id, verdict, name, more) => api('signRule', Object.assign({ station: id, verdict, name, sim_sha: gas.ctx.PQIsles.SHA[id], view_sha: gas.ctx.PQ_PACK_VIEW_SHA[id] }, more || {}));
  let n = 0;
  api.run = (id, seed, log, more) => { const K = gas.ctx.PQIsles; return api('submitRun', Object.assign({ station: id, seed, opt: {}, log: log || K.ST[id].best(seed, {}), sim_sha: K.SHA[id], idempotency_key: `k-${sub}-${id}-${seed}-${n++}` }, more || {})); };
  return api;
}
const rowsOf = (gas, n) => gas.ctx.pqTbl_(n).rows.filter((r) => r.some((v) => v !== ''));
const allText = (gas) => gas.ss.getSheets().map((s) => JSON.stringify(s.data)).join('\n');
module.exports = { ROOT, HMAC, HAVE, SKIP, base, isles, call, login, user, rowsOf, allText, invite, list, CASE };
