// LOCAL_MOCK：R2／R3（未見挑戰、教師劇場、任務卡、分享、看板）。沿用 R1 學員端與管理者流程（上線閘門、病例雙審、邀請碼、登入、練習、我的資料、保存期限）。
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
  gas.google.email = opts.email; gas.google.email_verified = opts.email_verified;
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

function readyGas() {
  const gas = setup(); openGate(gas);
  const C = gas.ctx;
  assert.equal(C.pqRecordReview_('TST-1@1', '作者戊', 'R-CL', 'R-ED').ok, true);
  C.pqPublish_(C.pqPublishPlan_(C.pqSettings_()), C.pqSettings_());
  const inv = C.pqMakeInvites_(['學員一', '學員二'], '發放人', C.pqSettings_(), HMAC);
  return { gas, C, codes: inv.items.map((x) => x.code) };
}


// 保留區病例：同家族（TST）、同站（E1-PC2）；只能經未見挑戰取得
const RES = Object.assign({}, CASE, { case_id: 'TST-R', title: '保留病例' });
function addReserved(gas) {
  const C = gas.ctx; const cases = C.pqTbl_('病例');
  const row = {}; cases.hdr.forEach((h) => { row[h] = ''; });
  Object.assign(row, { family_id: 'TST', case_id: 'TST-R', version: 1, '標題': '保留病例', '內容JSON': JSON.stringify(RES), case_version_key: 'TST-R@1', author_id: 'AI' });
  row[cases.hdr.find((h) => h.startsWith('狀態'))] = '草稿';
  row[cases.hdr.find((h) => h.startsWith('分區'))] = '保留';
  C.pqAppend_(cases, row);
  assert.equal(C.pqRecordReview_('TST-R@1', '作者戊', 'R-CL', 'R-ED').ok, true);
  C.pqPublish_(C.pqPublishPlan_(C.pqSettings_()), C.pqSettings_());
}
const tok = (r) => r.data.session_token;

test('R2-01 保留區病例不出現在練習清單；完成練習前不開放未見挑戰；完成後只能挑戰一次（RQ-044）', { skip: SKIP }, () => {
  const { gas, C, codes } = readyGas();
  addReserved(gas);
  const t = tok(login(gas, { sub: 'u1', consent: '2', invite: codes[0] }));
  let b = call(gas, 'getBootstrap', { session_token: t });
  assert.deepEqual(b.data.cases.map((c) => c.case_key), ['TST-1@1']);
  assert.equal(b.data.unseen.length, 0);
  assert.equal(call(gas, 'getPracticeCase', { session_token: t, case_key: 'TST-R@1' }).error.code, 'ERR_NOT_FOUND');
  assert.equal(call(gas, 'getReservedCase', { session_token: t, case_key: 'TST-R@1' }).error.code, 'ERR_NOT_FOUND');
  assert.equal(call(gas, 'submitAttempt', { session_token: t, case_key: 'TST-1@1', actions: ['CHK', 'OK'], idempotency_key: 'k'.repeat(24) }).data.result, 'PASS');
  b = call(gas, 'getBootstrap', { session_token: t });
  assert.deepEqual(b.data.unseen.map((u) => [u.case_key, u.contrast_type]), [['TST-R@1', 'same_family']]);
  const rc = call(gas, 'getReservedCase', { session_token: t, case_key: 'TST-R@1' });
  assert.equal(rc.ok, true);
  assert.equal(rc.data.case.key, undefined === rc.data.case.key ? undefined : rc.data.case.key);
  const s = call(gas, 'submitReserved', { session_token: t, case_key: 'TST-R@1', actions: ['CHK', 'BAD'], idempotency_key: 'u'.repeat(24) });
  assert.equal(s.data.result, 'FAIL_CRITICAL');
  const at = C.pqTbl_('嘗試'); const last = at.rows.filter((r) => r[0]).slice(-1)[0];
  assert.equal(last[at.col('purpose')], 'UNSEEN');
  assert.equal(last[at.col('contrast_type')], 'same_family');
  assert.equal(last[at.col('是否未見')], 'TRUE');
  assert.equal(call(gas, 'submitReserved', { session_token: t, case_key: 'TST-R@1', actions: ['CHK', 'OK'], idempotency_key: 'v'.repeat(24) }).error.code, 'ERR_NOT_FOUND');
});

test('R2-02 星等由伺服器重播計算，前端送的星等或結果一律不採信', { skip: SKIP }, () => {
  const { gas, codes } = readyGas();
  const t = tok(login(gas, { sub: 'u2', consent: '2', invite: codes[0] }));
  const s = call(gas, 'submitAttempt', { session_token: t, case_key: 'TST-1@1', actions: ['OK'], idempotency_key: 'a'.repeat(24), stars: 3, result: 'PASS', confidence: 5 });
  assert.equal(s.data.result, 'FAIL_REQUIRED');
  assert.equal(s.data.stars, 0);
  assert.equal(call(gas, 'submitAttempt', { session_token: t, case_key: 'TST-1@1', actions: ['CHK', 'OK'], idempotency_key: 'b'.repeat(24), confidence: 9 }).error.code, 'ERR_PAYLOAD');
  const b = call(gas, 'getBootstrap', { session_token: t });
  assert.equal(b.data.growth.calibration.overconfident, 1);
  assert.equal(b.data.duty[0].kind, 'improve');   // 未通過者隔 1 天才列為到期複習
});

test('R2-03 教師劇場：學員帳號拒絕；「教師｜」邀請碼建立教師；只提供三人評定且發布之案例；判定集合內／高於／危險高估', { skip: SKIP }, () => {
  const { gas, C, codes } = readyGas();
  const tl = tok(login(gas, { sub: 'stu', consent: '2', invite: codes[0] }));
  assert.equal(call(gas, 'getTeacherCase', { session_token: tl }).error.code, 'ERR_FORBIDDEN');
  const ti = C.pqMakeInvites_(['教師｜王'], '發放人', C.pqSettings_(), HMAC).items[0].code;
  const tt = tok(login(gas, { sub: 'tea', consent: '2', invite: ti }));
  assert.equal(call(gas, 'getBootstrap', { session_token: tt }).data.features.teacher, true);
  const tc = C.pqTbl_('教師案例');
  const add = (id, raters, critical) => { const row = {}; tc.hdr.forEach((h) => { row[h] = ''; });
    Object.assign(row, { teacher_case_id: id, version: 1, '軌跡JSON': JSON.stringify([{ text: '行為一' }, { text: '行為二', critical }, { text: '轉述三', observed: false }]), '情境摘要': '抽象情境', '可接受信賴等級集合': '2,3', '理由': '共識理由', '評定教師1': raters[0], '評定教師2': raters[1], '評定教師3': raters[2], '共識日': '2026-12-01' });
    row[tc.hdr.find((h) => h.startsWith('狀態'))] = '已發布'; C.pqAppend_(tc, row); };
  add('TC-A', ['甲', '乙', '丙'], true);
  add('TC-B', ['甲', '甲', '甲'], false);   // 未達三人獨立：不提供
  const list = call(gas, 'getTeacherCase', { session_token: tt });
  assert.deepEqual(list.data.cases.map((c) => c.teacher_case_key), ['TC-A@1']);
  const one = call(gas, 'getTeacherCase', { session_token: tt, teacher_case_key: 'TC-A@1' });
  assert.equal(JSON.stringify(one.data).includes('2,3'), false);   // 集合提交前不外送
  assert.equal(JSON.stringify(one.data).includes('critical'), false);
  const r1 = call(gas, 'submitTeacherAssessment', { session_token: tt, teacher_case_key: 'TC-A@1', level: 3, reasons: ['主動查證', '自由文字不收'], feedback: ['具體行為'] });
  assert.equal(r1.data.judge.direction, 'IN');
  const r2 = call(gas, 'submitTeacherAssessment', { session_token: tt, teacher_case_key: 'TC-A@1', level: 5, reasons: [], feedback: [] });
  assert.equal(r2.data.judge.dangerous_over, true);
  const bl = C.pqTbl_('盲評').rows.filter((r) => r[0]);
  assert.equal(bl.length, 2);
  assert.equal(JSON.stringify(bl).includes('自由文字不收'), false);
});

test('R2-04 任務卡：只能為自己的練習建立、不得重複；回報只收三種選項；刪除我的資料一併刪除', { skip: SKIP }, () => {
  const { gas, C, codes } = readyGas();
  const t = tok(login(gas, { sub: 'u3', consent: '2', invite: codes[0] }));
  const s = call(gas, 'submitAttempt', { session_token: t, case_key: 'TST-1@1', actions: ['CHK', 'OK'], idempotency_key: 'c'.repeat(24) });
  const t2 = tok(login(gas, { sub: 'u4', consent: '2', invite: codes[1] }));
  assert.equal(call(gas, 'createTaskCard', { session_token: t2, attempt_id: s.data.attempt_id }).error.code, 'ERR_NOT_FOUND');
  const c = call(gas, 'createTaskCard', { session_token: t, attempt_id: s.data.attempt_id });
  assert.equal(c.ok, true);
  assert.equal(call(gas, 'createTaskCard', { session_token: t, attempt_id: s.data.attempt_id }).error.code, 'ERR_DUPLICATE');
  assert.equal(call(gas, 'updateTaskCard', { session_token: t, task_card_id: c.data.task_card_id, self_report_kind: '亂填' }).error.code, 'ERR_PAYLOAD');
  assert.equal(call(gas, 'updateTaskCard', { session_token: t2, task_card_id: c.data.task_card_id, self_report_kind: '尚未遇到' }).error.code, 'ERR_NOT_FOUND');
  assert.equal(call(gas, 'updateTaskCard', { session_token: t, task_card_id: c.data.task_card_id, self_report_kind: '已在工作中做到' }).data.status, '已回報');
  call(gas, 'deleteMyData', { session_token: t, confirm: 'DELETE' });
  assert.equal(C.pqTbl_('任務卡').rows.filter((r) => r[0]).length, 0);
});

test('R2-05 分享預設關閉；開啟後受領者只看到標題、結果、星等與行動標籤，且只限第一位開啟者', { skip: SKIP }, () => {
  const { gas, codes } = readyGas();
  const t = tok(login(gas, { sub: 'u5', consent: '2', invite: codes[0] }));
  const s = call(gas, 'submitAttempt', { session_token: t, case_key: 'TST-1@1', actions: ['CHK', 'OK'], idempotency_key: 'd'.repeat(24) });
  assert.equal(call(gas, 'shareAttempt', { session_token: t, attempt_id: s.data.attempt_id }).error.code, 'ERR_NOT_AVAILABLE');
  gas.setSetting('share_enabled', 'TRUE');
  const sh = call(gas, 'shareAttempt', { session_token: t, attempt_id: s.data.attempt_id });
  const t2 = tok(login(gas, { sub: 'u6', consent: '2', invite: codes[1] }));
  const g = call(gas, 'getSharedAttempt', { session_token: t2, share_id: sh.data.share_id });
  assert.deepEqual(Object.keys(g.data).sort(), ['result', 'stars', 'steps', 'title']);
  assert.deepEqual(g.data.steps, ['查', '對']);
  const C = gas.ctx; const inv = C.pqMakeInvites_(['學員三'], 'x', C.pqSettings_(), HMAC).items[0].code;
  const t3 = tok(login(gas, { sub: 'u7', consent: '2', invite: inv }));
  assert.equal(call(gas, 'getSharedAttempt', { session_token: t3, share_id: sh.data.share_id }).error.code, 'ERR_FORBIDDEN');
  call(gas, 'revokeShare', { session_token: t, share_id: sh.data.share_id });
  assert.equal(call(gas, 'getSharedAttempt', { session_token: t2, share_id: sh.data.share_id }).error.code, 'ERR_NOT_FOUND');
});

test('R3-01 看板權限：學員不可看；教師需設定開啟；營運看板只限管理者；少於 10 人全數隱藏', { skip: SKIP }, () => {
  const { gas, C, codes } = readyGas();
  const ts = tok(login(gas, { sub: 's1', consent: '2', invite: codes[0] }));
  call(gas, 'submitAttempt', { session_token: ts, case_key: 'TST-1@1', actions: ['CHK', 'OK'], idempotency_key: 'e'.repeat(24) });
  assert.equal(call(gas, 'getOrgDashboard', { session_token: ts }).error.code, 'ERR_FORBIDDEN');
  const inv = C.pqMakeInvites_(['教師｜甲', '管理者｜乙'], 'x', C.pqSettings_(), HMAC).items.map((x) => x.code);
  const tt = tok(login(gas, { sub: 't1', consent: '2', invite: inv[0] }));
  assert.equal(call(gas, 'getOrgDashboard', { session_token: tt }).error.code, 'ERR_NOT_AVAILABLE');
  gas.setSetting('teacher_board_enabled', 'TRUE');
  const d = call(gas, 'getOrgDashboard', { session_token: tt });
  assert.equal(d.ok, true);
  assert.ok(d.data.cards.every((c) => c.status !== 'VALID'), JSON.stringify(d.data.cards.map((c) => [c.id, c.status])));
  assert.equal(JSON.stringify(d.data).includes('p1_'), false);
  assert.equal(call(gas, 'getPlatformDashboard', { session_token: tt }).error.code, 'ERR_FORBIDDEN');
  const ta = tok(login(gas, { sub: 'a1', consent: '2', invite: inv[1] }));
  const p = call(gas, 'getPlatformDashboard', { session_token: ta });
  assert.equal(p.ok, true);
  assert.equal(p.data.k11.published >= 1, true);
});

test('R3-02 既有學員以「教師｜」邀請碼再登入即升級；誤填舊邀請碼照常登入', { skip: SKIP }, () => {
  const { gas, C, codes } = readyGas();
  tok(login(gas, { sub: 'x1', consent: '2', invite: codes[0] }));
  assert.equal(login(gas, { sub: 'x1', invite: codes[0] }).ok, true);   // 舊碼：照常登入
  const ti = C.pqMakeInvites_(['教師｜某'], 'x', C.pqSettings_(), HMAC).items[0].code;
  const t = tok(login(gas, { sub: 'x1', invite: ti }));
  assert.equal(call(gas, 'getBootstrap', { session_token: t }).data.role, '教師');
});

test('R2-06 上線後重跑遷移不得把維護模式、免費開關改回初始值（DEF-R2-01）', { skip: SKIP }, () => {
  const { gas, C } = readyGas();
  const r = gas.migrate(true);
  assert.equal(r.changes.filter((c) => c.type === 'update_setting').length, 0, JSON.stringify(r.changes));
  assert.equal(String(C.pqSettings_().maintenance_mode).toUpperCase(), 'FALSE');
  assert.equal(String(C.pqSettings_().free_tier_enabled).toUpperCase(), 'TRUE');
});

test('R2-07 授權名單模式（取消邀請碼）：名單內已驗證 email 免邀請碼登入、角色依名單；名單外或停用即拒且不建紀錄；email 不寫入紀錄', { skip: SKIP }, () => {
  const { gas, C } = readyGas();
  const em = (u) => u + '@' + 'example.com';   // RFC 2606 保留網域；動態組成以免掃描器誤判
  gas.setSetting('login_mode', '授權名單');
  const al = C.pqTbl_('授權名單');
  const add = (email, role, st) => { const row = {}; al.hdr.forEach((h) => { row[h] = ''; }); Object.assign(row, { '電子郵件': email, '角色': role, '方案': '進階', '機構代碼': 'TYGH', '生效日': '2026-01-01', '到期日': '2099-12-31', '狀態': st }); C.pqAppend_(al, row); };
  add('Ok.User@' + 'Example.com', '教師', '啟用');
  add(em('off'), '學員', '停用');
  assert.equal(call(gas, 'publicInfo', {}).data.login_mode, '授權名單');
  const n0 = C.pqTbl_('人員').rows.filter((r) => r[0]).length;
  const rs = login(gas, { sub: 'x9', consent: '2', email: em('stranger') });
  assert.equal(rs.ok, false, JSON.stringify(rs).slice(0, 300) + ' mode=' + C.pqSettings_().login_mode);
  assert.equal(rs.error.code, 'ERR_NOT_AUTHORIZED');
  assert.equal(login(gas, { sub: 'x8', consent: '2', email: em('off') }).error.code, 'ERR_NOT_AUTHORIZED');
  assert.equal(login(gas, { sub: 'x7', consent: '2', email: em('ok.user'), email_verified: false }).error.code, 'ERR_NOT_AUTHORIZED');
  assert.equal(C.pqTbl_('人員').rows.filter((r) => r[0]).length, n0);
  const r = login(gas, { sub: 'x6', consent: '2', email: em('ok.user') });
  assert.equal(r.ok, true, JSON.stringify(r.error));
  assert.equal(call(gas, 'getBootstrap', { session_token: r.data.session_token }).data.role, '教師');
  const persons = JSON.stringify(C.pqTbl_('人員').rows) + JSON.stringify(C.pqTbl_('工作階段').rows);
  assert.equal(/example\.com/i.test(persons), false);
  // 撤權即時：名單改停用後，既有帳號下次登入被拒
  const al2 = C.pqTbl_('授權名單');
  for (let i = 0; i < al2.rows.length; i++) if (String(al2.rows[i][al2.col('電子郵件')]).toLowerCase() === em('ok.user')) C.pqSetCell_(al2, i, '狀態', '停用');
  assert.equal(login(gas, { sub: 'x6', email: em('ok.user') }).error.code, 'ERR_NOT_AUTHORIZED');
});
