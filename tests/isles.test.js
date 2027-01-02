// 紙島關卡後端：建分頁、發包、重算、重送、分享、簽核、抑制、刪除、關閉。用模擬的試算表與 Google 端點；不含任何關卡內容。
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { ROOT, SKIP, base, isles, call, login, user, rowsOf, allText, list } = require('./harness/isles_env.cjs');
const code = (r) => (r.ok ? 'OK' : r.error.code);
const plain = (x) => JSON.parse(JSON.stringify(x));
const T = (name, fn) => test(name, { skip: SKIP }, fn);
const setCell = (gas, id, col, v) => { const t = gas.ctx.pqTbl_('關卡'); gas.ctx.pqSetCell_(t, t.rows.findIndex((r) => r[0] === id), col, v); };
const ISLE_ACTIONS = { getIsles: {}, getPack: { isle: 1 }, submitRun: {}, shareRun: {}, revokeRunShare: {}, openSharedRun: {}, addRunNote: {}, setIsleTask: {}, reportIsle: {}, getIsleBoard: {}, getRuleSigns: {}, signRule: {} };

T('ISLE-01 啟用選單：先列出要做什麼；取消就什麼都不改；按確定建 8 張分頁與設定，仍是關閉；重跑 0 項；控制台驗證結果不變', () => {
  const gas = base(), C = gas.ctx;
  const fails = () => plain(C.pqVerify_().results).filter((r) => r.result === 'FAIL').map((r) => r.check_id).sort();
  const before = fails(), n0 = gas.ss.getSheets().length, said = [];
  let answer = 'CANCEL';
  C.SpreadsheetApp.getUi = () => ({ ButtonSet: { OK: 'OK', OK_CANCEL: 'OC' }, Button: { OK: 'OK' }, alert: (t, m, b) => { said.push(t + '｜' + m); return b === 'OC' ? answer : 'OK'; } });
  const snap = allText(gas);
  C.pqMenuIslesSetup();
  assert.match(said[0], /8 座島、55 站都在[\s\S]*新增分頁「關卡」[\s\S]*新增設定 isles_enabled＝FALSE[\s\S]*「關卡」新增 55 站/);
  assert.equal(allText(gas), snap, '取消後不得有任何改動');
  answer = 'OK'; C.pqMenuIslesSetup();
  assert.match(said.at(-1), /^完成/);
  assert.equal(gas.ss.getSheets().length, n0 + 8);
  assert.equal(rowsOf(gas, '關卡').length, 55);
  assert.equal(C.pqSettings_().isles_enabled, 'FALSE'); assert.equal(C.pqSettings_().login_notice_min, '3');
  assert.equal(C.pqSettings_().schema_version, '0.6.0');
  assert.deepEqual(plain(C.pqIslesSetup_(false)), { todo: [], errors: [] });
  assert.deepEqual(fails(), before, '驗證不得因新分頁多出失敗');
  assert.equal(plain(C.pqVerify_().results).filter((r) => /^V80/.test(r.check_id) && r.result === 'PASS').length, 8);
  assert.ok(!before.includes('V01'));
  assert.equal(gas.migrate(false).changes.length, 0, '遷移重跑不受影響');
  C.pqMenuIslesOn(); assert.equal(C.pqSettings_().isles_enabled, 'TRUE');
  C.pqMenuIslesOff(); assert.equal(C.pqSettings_().isles_enabled, 'FALSE'); assert.match(said.at(-1), /已關閉/);
});

T('ISLE-02 已有同名但不相干的分頁：停止，不覆寫', () => {
  const gas = base(); gas.ss.insertSheet('便條').appendRow(['別的用途']);
  const r = gas.ctx.pqIslesSetup_(true);
  assert.match(r.errors.join(), /便條/);
  assert.equal(gas.ss.getSheetByName('便條').data[0][0], '別的用途');
});

T('ISLE-03 失敗時關上：總開關、分頁、告知書版本、登入、閘門，缺一項 12 個端點全部不給', () => {
  const all = (gas, tok, want) => Object.entries(ISLE_ACTIONS).forEach(([a, p]) => assert.equal(code(call(gas, a, Object.assign({ session_token: tok }, p))), want, a));
  const gas = isles(), tok = login(gas, 'u1').data.session_token;
  assert.equal(code(call(gas, 'getIsles', { session_token: tok })), 'OK');
  assert.equal(call(gas, 'publicInfo', {}).data.isles.open, true);
  all(gas, 'f'.repeat(64), 'ERR_SESSION'); all(gas, undefined, 'ERR_SESSION');
  gas.setSetting('isles_enabled', 'FALSE'); all(gas, tok, 'ERR_NOT_AVAILABLE');
  assert.equal(call(gas, 'publicInfo', {}).data.isles.open, false);
  assert.equal(code(call(gas, 'getBootstrap', { session_token: tok })), 'OK', '舊功能照常');
  gas.setSetting('isles_enabled', 'yes'); all(gas, tok, 'ERR_NOT_AVAILABLE');
  gas.setSetting('isles_enabled', 'TRUE'); gas.setSetting('maintenance_mode', 'TRUE'); all(gas, tok, 'ERR_NOT_AVAILABLE');
  gas.setSetting('maintenance_mode', 'FALSE'); gas.setSetting('privacy_approved_version', '3'); all(gas, tok, 'ERR_NOT_AVAILABLE');
  gas.setSetting('privacy_approved_version', '4');
  const ppl = gas.ctx.pqTbl_('人員'); gas.ctx.pqSetCell_(ppl, 0, 'consent_policy_version', '3'); all(gas, tok, 'ERR_NEED_CONSENT');
  gas.ctx.pqSetCell_(ppl, 0, 'consent_policy_version', '4');
  gas.ss.deleteSheet(gas.ss.getSheetByName('重播分享')); all(gas, tok, 'ERR_NOT_AVAILABLE');
});

T('ISLE-04 沒建紙島分頁：登入、病例練習、匯出、刪除、每日清除都和以前一樣', () => {
  const gas = base(), u = user(gas, 'u1');
  assert.equal(code(u('submitAttempt', { case_key: 'TST-1@1', actions: ['CHK', 'OK'], idempotency_key: 'idem-0001' })), 'OK');
  assert.equal(code(u('getIsles')), 'ERR_NOT_AVAILABLE');
  const ex = u('exportMyData'); assert.equal(ex.data.attempts.length, 1); assert.equal(ex.data.isles, undefined);
  assert.equal(gas.ctx.pqPurgeExpired_().persons, 0);
  assert.equal(code(u('deleteMyData', { confirm: 'DELETE' })), 'OK');
  assert.equal(rowsOf(gas, '人員').length, 0);
});

T('ISLE-05 getIsles：55 站、只有公開欄位、沒有答案、沒有 person_id；燈塔不滿 10 人不顯示', () => {
  const gas = isles(), u = user(gas, 'u1'), r = u('getIsles').data;
  assert.equal(r.stations.length, 55); assert.equal(r.mode, '演練'); assert.equal(r.role, '學員'); assert.match(r.who, /^[0-9a-f]{16}$/); assert.match(r.today, /^\d{4}-\d{2}-\d{2}$/);
  r.stations.forEach((s) => assert.deepEqual(Object.keys(s).sort(), ['ask', 'cap', 'gate', 'id', 'isle', 'n', 'open', 'pt', 'signed', 'why']));
  assert.ok(r.stations.every((s) => s.open && !s.signed));
  assert.deepEqual(r.light, { status: 'SUPPRESSED' });
  assert.ok(!JSON.stringify(r).includes('p1_'));
});

T('ISLE-06 getPack：8 島 55 站都載得起來，用發出去的包走 best 與 bad，結局和後端相同', () => {
  const gas = isles(), u = user(gas, 'u1'), K = gas.ctx.PQIsles, seen = [];
  const kitNames = /const \{([^}]+)\}=PQK/.exec(gas.ctx.PQ_PACK_HEAD)[1].split(',');
  for (let i = 1; i <= 8; i++) {
    const r = u('getPack', { isle: i }); assert.equal(r.ok, true);
    const ST = {}, VIEW = {}, core = vm.runInNewContext(gasHelpers() + ';({rng,pick,shuffle,clone})');
    const kit = Object.assign(Object.fromEntries(kitNames.map((n) => [n, () => null])), core, { ST, VIEW, WHO8: {}, station: (d) => { ST[d.id] = d; }, view: (id, f) => { VIEW[id] = f; } });
    vm.runInNewContext(r.data.js, { PQPACK: (fn) => fn(kit) });
    assert.deepEqual(Object.keys(ST).sort(), Object.keys(r.data.sha).sort()); assert.deepEqual(Object.keys(VIEW).sort(), Object.keys(ST).sort());
    Object.keys(ST).forEach((id) => {
      assert.equal(ST[id].isle, i); assert.equal(r.data.sha[id], K.SHA[id]); assert.equal(r.data.view_sha[id], gas.ctx.PQ_PACK_VIEW_SHA[id]); seen.push(id);
      for (const seed of [0, 5]) [ST[id].best(seed, {}), ...ST[id].bad(seed, {})].forEach((log) => {
        const d = ST[id]; let s = core.clone(d.init(seed, {})); log.forEach((e) => { const c = core.clone(s); assert.notEqual(typeof d.step(c, e), 'string', id); s = c; });
        assert.deepEqual(plain(d.end(s)), plain(K.replay(id, seed, {}, log).end), id);
      });
    });
  }
  assert.equal(seen.length, 55);
  ['x', 0, 9, 1.5, '1', null, '__proto__'].forEach((isle) => assert.equal(code(u('getPack', { isle })), 'ERR_PAYLOAD'));
  function gasHelpers() { return fs.readFileSync(path.join(ROOT, 'gas/SimCore.gs'), 'utf8').split("'use strict';\n")[1].split('/* 關卡登記處')[0]; }
});

T('ISLE-07 submitRun：55 站各 2 個起點，後端存的結局＝重算的結局；紀錄合併回 getIsles', () => {
  const gas = isles(), K = gas.ctx.PQIsles; gas.setSetting('isles_daily_cap', '500');
  const u = user(gas, 'u1');
  K.ORDER.forEach((id) => [1, 6].forEach((seed, j) => {
    const log = j ? K.ST[id].bad(seed, {})[0] : K.ST[id].best(seed, {}), want = plain(K.replay(id, seed, {}, log).end), r = u.run(id, seed, log);
    assert.equal(r.ok, true, id + JSON.stringify(r.error)); assert.deepEqual(r.data.end, want); assert.equal(r.data.end_id, want.id); assert.equal(r.data.ok, want.ok); assert.equal(r.data.state, '核算'); assert.equal(r.data.ok, !j);
  }));
  assert.equal(rowsOf(gas, '關卡紀錄').length, 110);
  const m = u('getIsles').data; assert.equal(Object.keys(m.mine).length, 55); assert.ok(Object.values(m.mine).every((x) => x.ok && x.ends.length >= 1)); assert.equal(m.used_today, 110);
});

T('ISLE-08 重送：同鑰匙同內容回同一份完整結果、不多存；同鑰匙不同內容拒收；關站後重送仍拿得到回執', () => {
  const gas = isles(), u = user(gas, 'u1'), K = gas.ctx.PQIsles, id = 'E1-SBP2', k = { idempotency_key: 'same-key-01' };
  const a = u.run(id, 3, null, k), b = u.run(id, 3, null, k);
  assert.equal(b.data.duplicate, true); const c = Object.assign({}, b.data); delete c.duplicate; assert.deepEqual(c, a.data);
  assert.equal(rowsOf(gas, '關卡紀錄').length, 1);
  assert.equal(code(u.run(id, 3, K.ST[id].bad(3, {})[0], k)), 'ERR_IDEM_CONFLICT');
  assert.equal(code(u.run(id, 4, null, k)), 'ERR_IDEM_CONFLICT');
  assert.equal(code(user(gas, 'u2').run(id, 3, null, k)), 'OK', '別人用同一把鑰匙互不影響');
  setCell(gas, id, '開放(TRUE/FALSE)', 'FALSE');
  assert.equal(u.run(id, 3, null, k).data.run_id, a.data.run_id);
  assert.equal(code(u.run(id, 3)), 'ERR_STATION_CLOSED');
});

T('ISLE-09 亂改的操作紀錄與參數一律拒收，不寫入', () => {
  const gas = isles(), u = user(gas, 'u1'), K = gas.ctx.PQIsles, id = 'E1-SBP2', good = plain(K.ST[id].best(2, {}));
  const bad = (log, more) => u.run(id, 2, log, more);
  assert.equal(code(bad(good.slice(0, -1))), 'ERR_REPLAY', '沒走到結局');
  assert.equal(code(bad(good.concat([['go']]))), 'ERR_REPLAY', '結局後還有動作');
  assert.equal(code(bad([['see', 99], ['go']])), 'ERR_REPLAY', '不存在的對象');
  assert.equal(code(bad([['cheat'], ['go']])), 'ERR_REPLAY');
  [[], 'x', [['go', 1.5]], [['go', '王小明']], [['go', { a: 1 }]], [['go', null]], [['go', '<b>']], [['a b']], [['toolongactionname']], [['go', 'x'.repeat(25)]], [['go', [[1]]]], [['go', ['a']]], [['go', '__proto__']], [['go', 'constructor']], [['go', 2e6]], Array(401).fill(['flip'])].forEach((l) => assert.equal(code(bad(l)), 'ERR_PAYLOAD', JSON.stringify(l).slice(0, 40)));
  assert.equal(code(bad(Array(400).fill(['flip', ...Array(7).fill('x'.repeat(6))]))), 'ERR_PAYLOAD', '超過 24000 字元');
  [{ seed: -1 }, { seed: 1.2 }, { seed: '2' }, { seed: 1e7 }, { opt: { x: 1 } }, { opt: { code: '12' } }, { opt: { code: 1234 } }, { opt: { role: 'admin' } }, { opt: [] }, { sim_sha: 'zz' }, { idempotency_key: 'a' }, { rewound: 'yes' }].forEach((m) => assert.equal(code(bad(null, m)), 'ERR_PAYLOAD', JSON.stringify(m)));
  assert.equal(code(u.run('E9-XX', 1, [['go']])), 'ERR_NOT_FOUND'); assert.equal(code(u.run('__proto__', 1, [['go']], { sim_sha: 'a'.repeat(12) })), 'ERR_NOT_FOUND');
  assert.equal(rowsOf(gas, '關卡紀錄').length, 0);
});

T('ISLE-10 兩支手機的選項：同一組號碼、兩個角色都收得到', () => {
  const gas = isles(), u = user(gas, 'u1'), K = gas.ctx.PQIsles;
  ['box', 'book'].forEach((role) => { const opt = { code: '4827', role }, r = u.run('E8-PC1', 4827, K.ST['E8-PC1'].best(4827, opt), { opt }); assert.equal(r.ok, true, JSON.stringify(r.error)); assert.equal(r.data.end.ok, true); });
});

T('ISLE-11 內容版本不同：存成未核算並說明，不算進結局', () => {
  const gas = isles(), u = user(gas, 'u1'), r = u.run('E1-SBP2', 1, null, { sim_sha: '0'.repeat(12) });
  assert.equal(r.data.state, '未核算'); assert.equal(r.data.end, null); assert.equal(r.data.ok, null); assert.match(r.data.message, /沒有核算/);
  assert.equal(rowsOf(gas, '關卡紀錄').length, 1); assert.deepEqual(u('getIsles').data.mine, {});
  assert.equal(code(u('shareRun', { run_id: r.data.run_id })), 'ERR_SIM_CHANGED');
});

T('ISLE-12 每日上限；同一題再走一次記為 rewound', () => {
  const gas = isles(), u = user(gas, 'u1'); gas.setSetting('isles_daily_cap', '2');
  assert.equal(u.run('E1-SBP2', 1).data.rewound, false); assert.equal(u.run('E1-SBP2', 1).data.rewound, true);
  assert.equal(code(u.run('E1-SBP2', 2)), 'ERR_DAILY_CAP');
  assert.equal(code(user(gas, 'u2').run('E1-SBP2', 2)), 'OK');
});

T('ISLE-13 請求大小與深度：只有 submitRun 放寬到 32000 字元、6 層', () => {
  const gas = isles(), tok = login(gas, 'u1').data.session_token, pad = (a, n) => JSON.stringify({ api_version: '1', action: a, payload: { session_token: tok, x: 'x'.repeat(n) } });
  assert.equal(code(gas.doPost(pad('getIsles', 9000))), 'ERR_TOO_LARGE'); assert.equal(code(gas.doPost(pad('publicInfo', 9000))), 'ERR_TOO_LARGE');
  assert.notEqual(code(gas.doPost(pad('submitRun', 9000))), 'ERR_TOO_LARGE'); assert.equal(code(gas.doPost(pad('submitRun', 32000))), 'ERR_TOO_LARGE');
  assert.equal(code(gas.doPost('{"action":"submitRun",' + 'x'.repeat(9000))), 'ERR_TOO_LARGE');
  const deep = (a, n) => { let x = 1; for (let i = 0; i < n; i++) x = [x]; return JSON.stringify({ api_version: '1', action: a, payload: x }); };
  assert.equal(code(gas.doPost(deep('getIsles', 5))), 'ERR_TOO_DEEP'); assert.notEqual(code(gas.doPost(deep('submitRun', 5))), 'ERR_TOO_DEEP'); assert.equal(code(gas.doPost(deep('submitRun', 6))), 'ERR_TOO_DEEP');
});

T('ISLE-14 關站：不在包裡、不收紀錄；整座島都關著就不發', () => {
  const gas = isles(), u = user(gas, 'u1');
  setCell(gas, 'E1-PC2', '開放(TRUE/FALSE)', false);
  const p = u('getPack', { isle: 1 }).data; assert.equal(p.sha['E1-PC2'], undefined); assert.ok(!p.js.includes('station({id:' + "'E1-PC2'"));
  assert.equal(code(u.run('E1-PC2', 1)), 'ERR_STATION_CLOSED');
  const s = u('getIsles').data.stations.find((x) => x.id === 'E1-PC2'); assert.equal(s.open, false); assert.equal(s.why, '這一站先關著');
  rowsOf(gas, '關卡').filter((r) => String(r[1]) === '2').forEach((r) => setCell(gas, r[0], '開放(TRUE/FALSE)', '')); assert.equal(code(u('getPack', { isle: 2 })), 'ERR_STATION_CLOSED');
  assert.equal(code(user(gas, 't1', '教師')('getPack', { isle: 2, review: true })), 'ERR_STATION_CLOSED');
});

T('ISLE-15 簽核：學員不行；兩位要不同人、不同姓名；同一人重簽只改自己那格；第三人擋下；公式與病人資料擋下', () => {
  const gas = isles(), u = user(gas, 'u1'), a = user(gas, 'ta', '教師'), b = user(gas, 'tb', '管理者'), c = user(gas, 'tc', '教師'), id = 'E2-PC1';
  const sg = (w, v, name, comment) => w.sign(id, v, name, { comment });
  assert.equal(code(u('getRuleSigns')), 'ERR_FORBIDDEN'); assert.equal(code(sg(u, '同意', '學員')), 'ERR_FORBIDDEN');
  assert.equal(a('getRuleSigns').data.signs[id].state, '還沒簽核');
  assert.equal(code(sg(a, '好', '藥師甲')), 'ERR_PAYLOAD'); assert.equal(code(sg(a, '同意', ' ')), 'ERR_PAYLOAD'); assert.equal(code(sg(a, '同意', '字'.repeat(21))), 'ERR_PAYLOAD');
  assert.equal(code(sg(a, '同意', '藥師甲', '病歷號 12345678')), 'ERR_PAYLOAD');
  assert.equal(sg(a, '修改後同意', '藥師甲', '=HYPERLINK("x")').data.state, '要修改');
  assert.ok(!gas.ss.getSheetByName('關卡').data.flat().some((v) => /^[=+@-]/.test(String(v))), '不得以公式開頭');
  assert.equal(sg(a, '同意', '藥師甲').data.state, '等第二位藥師');
  assert.equal(rowsOf(gas, '關卡').find((r) => r[0] === id)[12], '', '同一人不會跑到 B 格');
  assert.equal(code(sg(b, '同意', '藥師甲')), 'ERR_SAME_PERSON');
  const r = sg(b, '同意', '藥師乙'); assert.equal(r.data.state, '兩位都同意'); assert.equal(r.data.mine, 'B'); assert.ok(!JSON.stringify(r).includes('p1_'));
  assert.equal(code(sg(c, '不同意', '藥師丙')), 'ERR_SIGN_FULL');
  assert.equal(sg(b, '不同意', '藥師乙').data.state, '有人不同意');
  assert.equal(code(a.sign(id, '同意', '藥師甲', { sim_sha: '0'.repeat(12) })), 'ERR_SIM_CHANGED');
});

T('ISLE-16 簽核後模式：只開兩位都同意的站；內容（規則或畫面）改了就自動失效、要重簽；填錯模式當成較嚴', () => {
  const gas = isles(), C = gas.ctx, u = user(gas, 'u1'), a = user(gas, 'ta', '教師'), b = user(gas, 'tb', '教師'), id = 'E1-PC2';
  const open = () => u('getIsles').data.stations.filter((s) => s.open).map((s) => s.id), sign = (w, n) => w.sign(id, '同意', n);
  gas.setSetting('isles_mode', '簽核後');
  assert.deepEqual(open(), []); assert.equal(code(u('getPack', { isle: 1 })), 'ERR_STATION_CLOSED'); assert.equal(code(u.run(id, 1)), 'ERR_STATION_CLOSED');
  assert.equal(code(u('getPack', { isle: 1, review: true })), 'ERR_FORBIDDEN'); assert.equal(Object.keys(a('getPack', { isle: 1, review: true }).data.sha).length, 7, '審查的人拿得到');
  sign(a, '藥師甲'); assert.deepEqual(open(), []); sign(b, '藥師乙'); assert.deepEqual(open(), [id]);
  assert.deepEqual(Object.keys(u('getPack', { isle: 1 }).data.sha), [id]); assert.equal(code(u.run(id, 1)), 'OK');
  gas.setSetting('isles_mode', '演練 '); assert.equal(open().length, 55); gas.setSetting('isles_mode', '亂填'); assert.deepEqual(open(), [id]);
  for (const tbl of [C.PQIsles.SHA, C.PQ_PACK_VIEW_SHA]) {
    const keep = tbl[id]; tbl[id] = 'abcdefabcdef';
    assert.deepEqual(open(), []); assert.equal(u('getIsles').data.stations.find((s) => s.id === id).why, '內容改過，等藥師重新簽核'); assert.equal(a('getRuleSigns').data.signs[id].state, '內容改過，要重簽');
    assert.equal(sign(a, '藥師甲').data.state, '等第二位藥師', '第二格的舊簽核不得沿用'); assert.equal(sign(b, '藥師乙').data.state, '兩位都同意'); assert.deepEqual(open(), [id]);
    tbl[id] = keep; sign(a, '藥師甲'); sign(b, '藥師乙'); assert.deepEqual(open(), [id]);
  }
  assert.equal(plain(C.pqIslesSetup_(false)).todo.length, 0);
  setCell(gas, id, 'B簽核人', '藥師甲'); assert.deepEqual(open(), [], '在試算表手動填成同一個名字也不算兩位'); setCell(gas, id, 'B簽核人', '藥師乙'); setCell(gas, id, 'B_person', rowsOf(gas, '關卡').find((r) => r[0] === id)[11]); assert.deepEqual(open(), [], '同一個帳號不算兩位');
});

T('ISLE-17 分享與便條：教師看得到走法、看不到是誰；便條擋病人資料；收回與過期就打不開', () => {
  const gas = isles(), C = gas.ctx, u = user(gas, 'u1'), v = user(gas, 'u2'), t = user(gas, 't1', '教師');
  const run = u.run('E1-SBP2', 3).data, sh = u('shareRun', { run_id: run.run_id });
  assert.match(sh.data.share_id, /^[0-9A-Z]{4}-[0-9A-Z]{4}$/); assert.equal(u('shareRun', { run_id: run.run_id }).data.share_id, sh.data.share_id, '同一局同一組號碼');
  assert.equal(code(v('shareRun', { run_id: run.run_id })), 'ERR_NOT_FOUND'); assert.equal(code(v('openSharedRun', { share_id: sh.data.share_id })), 'ERR_FORBIDDEN'); assert.equal(code(v('addRunNote', { share_id: sh.data.share_id, text: '嗨' })), 'ERR_FORBIDDEN');
  const o = t('openSharedRun', { share_id: sh.data.share_id.toLowerCase().replace('-', ' ') });
  assert.deepEqual(Object.keys(o.data).sort(), ['end', 'log', 'opt', 'seed', 'share_id', 'station']); assert.equal(o.data.end.id, run.end_id); assert.ok(!JSON.stringify(o).includes('p1_'));
  const d9 = '1234' + '56789', nt = (text) => code(t('addRunNote', { share_id: sh.data.share_id, text }));
  assert.equal(nt(''), 'ERR_PAYLOAD'); assert.equal(nt('字'.repeat(201)), 'ERR_PAYLOAD'); ['病人 A' + d9, '病人 a' + d9, 'Ａ１２３４５６７８９', '病歷 1234567', '電話 0912-' + '345-678', 'AC' + '01234567'].forEach((x) => assert.equal(nt(x), 'ERR_PAYLOAD', x));
  assert.equal(nt('你先翻了紙本才留下處方。2026-12-30 我們再聊。'), 'OK'); assert.equal(nt('=1+1'), 'OK');
  let n = u('getIsles').data.notes; assert.equal(n.length, 2); assert.equal(n[0].is_new, true); assert.equal(n[0].station, 'E1-SBP2'); assert.equal(n[1].text, '＝1+1'); assert.ok(!JSON.stringify(n).includes('p1_'));
  assert.equal(u('getIsles').data.notes[0].is_new, false); assert.equal(v('getIsles').data.notes.length, 0);
  assert.equal(code(v('revokeRunShare', { share_id: sh.data.share_id })), 'ERR_NOT_FOUND'); assert.equal(code(u('revokeRunShare', { share_id: sh.data.share_id })), 'OK'); assert.equal(code(t('openSharedRun', { share_id: sh.data.share_id })), 'ERR_NOT_FOUND');
  const s2 = u('shareRun', { run_id: run.run_id }).data.share_id; assert.notEqual(s2, sh.data.share_id);
  const tb = C.pqTbl_('重播分享'); C.pqSetCell_(tb, 1, 'expires_at', new Date(Date.now() - 1000).toISOString()); assert.equal(code(t('openSharedRun', { share_id: s2 })), 'ERR_NOT_FOUND');
  assert.equal(C.pqPurgeExpired_().isle_shares, 2); assert.equal(rowsOf(gas, '重播分享').length, 0);
  for (let i = 0; i < 20; i++) t('openSharedRun', { share_id: 'ZZZZ-ZZZ' + i % 10 }); assert.equal(code(t('openSharedRun', { share_id: 'ZZZZ-ZZZZ' })), 'ERR_RATE_LIMITED');
});

T('ISLE-18 帶回工作只收清單上的五種；拿掉就刪；回報寫進現有「回報」分頁並帶版本', () => {
  const gas = isles(), u = user(gas, 'u1'), st = (state) => code(u('setIsleTask', { station: 'E3-PK', state }));
  assert.equal(st('隨便'), 'ERR_PAYLOAD'); ['試試', '做到了', '遇到了，還沒做到', '還沒遇到'].forEach((x) => assert.equal(st(x), 'OK')); assert.equal(rowsOf(gas, '帶回工作').length, 1); assert.equal(u('getIsles').data.tasks[0].state, '還沒遇到');
  assert.equal(st('拿掉'), 'OK'); assert.equal(rowsOf(gas, '帶回工作').length, 0);
  assert.equal(code(u('reportIsle', { station: 'E3-PK', kind: '自由文字', seed: 1 })), 'ERR_PAYLOAD'); assert.equal(code(u('reportIsle', { station: 'E3-PK', kind: '來源過期', seed: 7 })), 'OK');
  const t = gas.ctx.pqTbl_('回報'), o = gas.ctx.pqObj_(t, t.rows.at(-1)); assert.equal(o.case_id, 'E3-PK#7@' + gas.ctx.PQIsles.SHA['E3-PK']); assert.equal(o['處理狀態'], '待處理'); assert.match(o['建立時間'], /^20/);
});

T('ISLE-19 科內彙整：不滿 10 人不顯示；兩邊都滿才回顧到的人數與最常走到的結局；取 5 的倍數；整週同一份；門檻不能調低；燈塔每人每週最多 3 局', () => {
  const gas = isles(), K = gas.ctx.PQIsles, id = 'E1-SBP2', t = user(gas, 't1', '教師'); gas.setSetting('isles_min_people', '2');
  const next = () => { gas.ss.getSheetByName('彙整快照').data.splice(1); };   // 假裝到了下一週
  const see = () => t('getIsleBoard').data.stations.find((s) => s.station === id), board = () => { next(); return see(); }, us = [], add = (n, ok) => { for (let i = 0; i < n; i++) { const u = user(gas, 'p' + us.length); us.push(u); assert.equal(u.run(id, 3, ok ? null : K.ST[id].bad(3, {})[0]).ok, true); } };
  assert.equal(code(user(gas, 's0')('getIsleBoard')), 'ERR_FORBIDDEN');
  add(9, true); assert.deepEqual(board(), { station: id, status: 'SUPPRESSED' }); assert.deepEqual(t('getIsles').data.light, { status: 'SUPPRESSED' });
  add(3, true); add(1, false); assert.deepEqual(see(), { station: id, status: 'SUPPRESSED' }, '同一週不重算');
  let b = board(); assert.equal(b.people, 10); assert.equal(b.ok_people, null, '剩下 1 人不能被反推'); assert.equal(b.top_end, null, '其餘只有 1 人，最常走到的結局也不能講');
  add(8, false); b = board(); assert.equal(b.ok_people, null, '9 人仍不顯示'); assert.equal(b.top_end, null); add(1, false); b = board(); assert.equal(b.people, 20); assert.equal(b.ok_people, 10); assert.equal(typeof b.top_end, 'string');
  us[12].run(id, 3); assert.equal(board().ok_people, 10, '重走的不算'); assert.ok(!/p1_/.test(JSON.stringify(t('getIsleBoard'))));
  const same = JSON.stringify(t('getIsleBoard').data); add(3, true); assert.equal(JSON.stringify(t('getIsleBoard').data), same, '某人剛走完，數字不會跟著動'); assert.equal(rowsOf(gas, '彙整快照').length, 1); assert.match(t('getIsleBoard').data.made_on, /^\d{4}-/);
  for (let s = 10; s < 16; s++) us[0].run(id, s); assert.equal(t('getIsles').data.light.runs, 25, '25 人、其中一人封頂 3 局、一人 2 局＝28，取 5 的倍數');
});

T('ISLE-20 匯出含紙島資料；刪除後查無本人代碼，簽核列保留但清空代碼；別人的不動', () => {
  const gas = isles(), u = user(gas, 'u1', '教師'), t = user(gas, 't1', '教師');
  for (let s = 0; s < 4; s++) { u.run('E1-SBP2', s); t.run('E1-SBP2', s); }
  const id1 = u('exportMyData').data.isles.runs[0].run_id, id2 = t('exportMyData').data.isles.runs[0].run_id, s1 = u('shareRun', { run_id: id1 }).data.share_id, s2 = t('shareRun', { run_id: id2 }).data.share_id;
  t('openSharedRun', { share_id: s1 }); u('openSharedRun', { share_id: s2 }); assert.equal(code(t('addRunNote', { share_id: s1, text: '給 u1' })), 'OK'); assert.equal(code(u('addRunNote', { share_id: s2, text: '給 t1' })), 'OK');
  u('setIsleTask', { station: 'E1-PC2', state: '試試' }); u.sign('E1-PC2', '同意', '藥師甲');
  const ex = u('exportMyData').data, me = ex.person.person_id; assert.equal(ex.isles.runs.length, 4); assert.ok(ex.isles.runs[0].log_json.startsWith('[[')); assert.equal(ex.isles.tasks.length, 1); assert.equal(ex.isles.notes_received[0].text, '給 u1'); assert.equal(ex.isles.signs[0]['A簽核人'], '藥師甲'); assert.ok(!JSON.stringify(ex.isles).includes('p1_'), '不得帶出別人的代碼');
  const d = u('deleteMyData', { confirm: 'DELETE' }); assert.equal(d.data.deleted['關卡紀錄'], 4); assert.ok(!allText(gas).includes(me));
  const row = rowsOf(gas, '關卡').find((r) => r[0] === 'E1-PC2'); assert.equal(row[8], '藥師甲'); assert.equal(row[11], '');
  assert.equal(rowsOf(gas, '關卡紀錄').length, 4); assert.equal(rowsOf(gas, '重播分享').length, 1); assert.equal(rowsOf(gas, '便條').length, 0); assert.equal(code(t('getIsles')), 'OK');
  const back = user(gas, 'u1', '教師'); assert.match(row[19], /^sg_[0-9a-f]{32}$/, '簽核代號留著'); assert.equal(back.sign('E1-PC2', '同意', '換個名字').data.state, '等第二位藥師', '刪帳號再回來換名字，還是同一格');
  assert.equal(rowsOf(gas, '關卡').find((r) => r[0] === 'E1-PC2')[12], '', '不能補到第二格');
});

T('ISLE-21 送出前後有人刪資料（列號位移）：重送仍認得、不重複', () => {
  const gas = isles(), a = user(gas, 'a'), b = user(gas, 'b'), k = { idempotency_key: 'shift-key-1' }; a.run('E1-SBP2', 1); const r = b.run('E1-SBP2', 2, null, k);
  const C = gas.ctx, real = C.LockService.getScriptLock; let once = true;
  C.LockService.getScriptLock = () => ({ waitLock() { if (once) { once = false; gas.ss.getSheetByName('關卡紀錄').deleteRow(2); } }, releaseLock() {} });
  assert.equal(b.run('E1-SBP2', 2, null, k).data.run_id, r.data.run_id); assert.equal(rowsOf(gas, '關卡紀錄').length, 1); assert.ok(!once, '要真的發生過位移');
  C.LockService.getScriptLock = () => ({ waitLock() { throw new Error('timeout'); }, releaseLock() {} }); assert.equal(code(b.run('E1-SBP2', 3)), 'ERR_BUSY'); C.LockService.getScriptLock = real;
});

T('ISLE-22 公開版單檔不含關卡內容，貼去部署時紙島維持關閉；部署版單檔含 55 站，兩份建置碼相同', () => {
  const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8'), load = (p) => { const c = { console, Date, JSON, Math }; vm.createContext(c); vm.runInContext(read(p), c); return c; };
  const pub = load('gas_bundle/PharmaQuest_backend.gs'), prv = load('private/PharmaQuest_backend.gs');
  assert.equal(typeof pub.PQIsles, 'undefined'); assert.equal(typeof pub.PQ_PACKS, 'undefined'); assert.match(pub.pqIslesClosed_({ isles_enabled: 'TRUE' }), /沒有紙島內容/); assert.match(pub.pqIslesSetup_(true).errors[0], /公開版/);
  assert.equal(prv.PQIsles.ORDER.length, 55); assert.equal(pub.PQ_BUILD_SHA, prv.PQ_BUILD_SHA); assert.equal(JSON.parse(read('docs/data/site_config.json')).build, prv.PQ_BUILD_SHA);
});

T('ISLE-23 公開網站：只有示範站的程式；CSP 不放行 eval；沒有行內樣式', () => {
  const js = fs.readFileSync(path.join(ROOT, 'docs/assets/isles.js'), 'utf8'), html = fs.readFileSync(path.join(ROOT, 'docs/isles.html'), 'utf8'), meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/data/isles_meta.json'), 'utf8'));
  assert.deepEqual([...js.matchAll(/station\(\{id:'([^']+)'/g)].map((m) => m[1]), ['E1-SBP2']); assert.equal(meta.length, 55); meta.forEach((m) => Object.keys(m).forEach((k) => assert.ok(['id', 'isle', 'n', 'ask', 'cap', 'pt', 'gate'].includes(k), k)));
  assert.ok(meta.every((m) => !m.gate || m.gate === '院內還沒核定，先供演練。'), '未核定的細節是院內資訊，不得公開');
  assert.deepEqual(JSON.parse(/PQISLES=(\{.*\});/.exec(js)[1]).meta, meta);
  assert.match(html, /script-src 'self' blob:;/); assert.ok(!/unsafe-/.test(html)); assert.ok(!/\sstyle=|\son\w+=/.test(html));
});

/* ---------- B0 防呆 ---------- */
T('B0-01 告知書換版：新版還沒核准時舊版照常用，登入不中斷；核准後才要求重新同意；都沒核准就關閉', () => {
  const gas = base({ notice: '3' }); assert.equal(code(login(gas, 'u1', '', '3')), 'OK');
  gas.setSetting('privacy_notice_version', '4');
  let i = call(gas, 'publicInfo', {}).data; assert.equal(i.login_open, true); assert.equal(i.privacy.notice_version, '3'); assert.equal(i.privacy_pending_version, '4');
  assert.equal(code(login(gas, 'u1', '', '3')), 'OK'); assert.equal(code(login(gas, 'u2', '', '4')), 'ERR_NEED_CONSENT', '還沒核准的版本不能拿來同意');
  gas.setSetting('privacy_approved_version', '4'); i = call(gas, 'publicInfo', {}).data; assert.equal(i.privacy.notice_version, '4'); assert.equal(i.privacy_pending_version, undefined);
  const r = login(gas, 'u1', '', '3'); assert.equal(r.error.code, 'ERR_NEED_CONSENT'); assert.equal(r.error.message.includes('告知書'), true); assert.equal(code(login(gas, 'u1', '', '4')), 'OK');
  gas.setSetting('privacy_approved_version', ''); assert.equal(call(gas, 'publicInfo', {}).data.login_open, false);
});

T('B0-02 submitAttempt 重送回完整報告；同鑰匙不同內容拒收', () => {
  const gas = base(), u = user(gas, 'u1'), go = (actions) => u('submitAttempt', { case_key: 'TST-1@1', actions, idempotency_key: 'idem-0001', confidence: 3 });
  const a = go(['CHK', 'OK']), b = go(['CHK', 'OK']); assert.equal(b.data.duplicate, true); const c = Object.assign({}, b.data); delete c.duplicate; assert.deepEqual(c, a.data); assert.ok(Array.isArray(c.required_passed) && c.star_detail);
  assert.equal(code(go(['BAD'])), 'ERR_IDEM_CONFLICT'); assert.equal(rowsOf(gas, '嘗試').length, 1);
});
