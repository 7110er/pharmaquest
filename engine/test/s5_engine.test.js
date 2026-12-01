// S5 情境 Gate：主規格 §11 S5 ＋ 提示詞 §9 第 2 項（共用核心一致性另見 parity.test.js）
// 執行：node --test engine/test/
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const E = require('../core.js');

const fx = (n) => JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', n), 'utf8'));
const base = () => fx('dev_structural_01.json');
const rules = () => fx('dev_structural_01_rules.json').rules;
const codes = (r) => r.errors.map((e) => e.code);

function run(caseDef, actions) {
  return E.replay(caseDef, { case_id: caseDef.case_id, case_version: caseDef.version, actions });
}

test('S5-01 合法病例：可達狀態圖無錯誤、所有節點可達、至少一個終點', () => {
  const r = E.validateCase(base());
  assert.equal(r.ok, true, JSON.stringify(r.errors));
  assert.ok(r.stats.reachable_states > 5);
  assert.ok(r.stats.terminal_states >= 3);
});

test('S5-02 未知 action 被拒絕且不前進', () => {
  const c = base();
  const s0 = E.initState(c);
  const r = E.step(c, s0, 'NOT_A_REAL_ACTION');
  assert.equal(r.ok, false);
  assert.equal(r.error.code, E.ERR.UNKNOWN_ACTION);
});

test('S5-03 非法順序（requires 未滿足）明示錯誤，不默默回上一節點', () => {
  const c = base();
  const r = run(c, ['OPEN_DESK', 'DECIDE']);
  assert.equal(r.ok, false);
  assert.equal(r.error.code, E.ERR.REQUIRES_NOT_MET);
  assert.equal(r.error.at_index, 1);
});

test('S5-04 守衛為假的 action 被拒絕', () => {
  const c = base();
  const r = run(c, ['OPEN_DESK', 'ASK_MISSING']);
  assert.equal(r.ok, false);
  assert.equal(r.error.code, E.ERR.ACTION_NOT_ENABLED);
});

test('S5-05 死路：非終點狀態沒有任何可行動作 → DEAD_END，禁止發布', () => {
  const c = base();
  c.nodes.find((n) => n.id === 'HOLD').actions = [];
  const r = E.validateCase(c);
  assert.equal(r.ok, false);
  assert.ok(codes(r).includes(E.ERR.DEAD_END));
});

test('S5-06 守衛衝突：兩個分支同時成立且無明確優先序 → BRANCH_CONFLICT', () => {
  const c = base();
  const decide = c.nodes.find((n) => n.id === 'DESK').actions.find((a) => a.id === 'DECIDE');
  decide.branches = [{ guard: true, next: 'PLAN' }, { guard: { done: 'CHECK_SOURCE_A' }, next: 'HOLD' }];
  assert.ok(codes(E.validateCase(c)).includes(E.ERR.BRANCH_CONFLICT));
  const r = run(c, ['OPEN_DESK', 'CHECK_SOURCE_A', 'DECIDE']);
  assert.equal(r.error.code, E.ERR.BRANCH_CONFLICT);
});

test('S5-07 明確 priority 可解除衝突且結果可重現', () => {
  const c = base();
  const decide = c.nodes.find((n) => n.id === 'DESK').actions.find((a) => a.id === 'DECIDE');
  decide.branches = [{ guard: true, next: 'HOLD', priority: 2 }, { guard: { flag: 'info_complete' }, next: 'PLAN', priority: 1 }];
  assert.equal(E.validateCase(c).ok, true);
  const a = run(c, ['OPEN_DESK', 'CHECK_SOURCE_A', 'ASK_MISSING', 'DECIDE']);
  const b = run(c, ['OPEN_DESK', 'CHECK_SOURCE_A', 'ASK_MISSING', 'DECIDE']);
  assert.equal(a.state.node, 'PLAN');
  assert.equal(E.stateDigest(a.state), E.stateDigest(b.state));
});

test('S5-08 無限循環（無出口迴圈）→ TRAP_STATE；有界迴圈以 VISIT_LIMIT 截止', () => {
  const c = base();
  c.nodes.push({ id: 'LOOP', max_visits: 50, actions: [{ id: 'SPIN', next: 'LOOP' }] });
  c.nodes.find((n) => n.id === 'HOLD').actions.push({ id: 'ENTER_LOOP', next: 'LOOP' });
  const r = E.validateCase(c);
  assert.equal(r.ok, false);
  assert.ok(codes(r).includes(E.ERR.TRAP_STATE) || codes(r).includes(E.ERR.DEAD_END), JSON.stringify(codes(r)));
  const c2 = base();
  c2.nodes.find((n) => n.id === 'DESK').actions.push({ id: 'IDLE', next: 'DESK' });
  const acts = ['OPEN_DESK', 'IDLE', 'IDLE', 'IDLE', 'IDLE'];
  const r2 = run(c2, acts);
  assert.equal(r2.ok, false);
  assert.equal(r2.error.code, E.ERR.VISIT_LIMIT);
});

test('S5-09 步數上限：超過 max_steps 明示 STEP_LIMIT', () => {
  const c = base();
  c.max_steps = 2;
  const r = run(c, ['OPEN_DESK', 'CHECK_SOURCE_A', 'CHECK_SOURCE_B']);
  assert.equal(r.error.code, E.ERR.STEP_LIMIT);
});

test('S5-10 不可達節點與未知目標節點被偵測', () => {
  const c = base();
  c.nodes.push({ id: 'ORPHAN', terminal: true });
  assert.ok(codes(E.validateCase(c)).includes(E.ERR.UNREACHABLE_NODE));
  const c2 = base();
  c2.nodes.find((n) => n.id === 'HOLD').actions[0].next = 'NOWHERE';
  assert.ok(codes(E.validateCase(c2)).includes(E.ERR.UNKNOWN_NODE));
});

test('S5-11 沒有任何可達終點 → NO_TERMINAL_REACHABLE', () => {
  const c = { case_id: 'DEV-X', version: 1, initial_node: 'A', nodes: [
    { id: 'A', max_visits: 3, actions: [{ id: 'GO', next: 'B' }] },
    { id: 'B', max_visits: 3, actions: [{ id: 'BACK', next: 'A' }] }] };
  const r = E.validateCase(c);
  assert.ok(codes(r).includes(E.ERR.NO_TERMINAL_REACHABLE));
});

test('S5-12 重複節點或動作代號 → DUPLICATE_ID', () => {
  const c = base();
  c.nodes.push({ id: 'PLAN', terminal: true });
  assert.ok(codes(E.validateCase(c)).includes(E.ERR.DUPLICATE_ID));
});

test('S5-13 版本重播：紀錄的 case_version 與現行版本不同 → VERSION_MISMATCH', () => {
  const c = base();
  const r = E.replay(c, { case_id: c.case_id, case_version: c.version - 1, actions: ['OPEN_DESK'] });
  assert.equal(r.error.code, E.ERR.VERSION_MISMATCH);
});

test('S5-14 斷線恢復：以動作序列重播並比對狀態雜湊；竄改狀態被拒', () => {
  const c = base();
  const acts = ['OPEN_DESK', 'CHECK_SOURCE_A', 'CHECK_SOURCE_B'];
  const r = run(c, acts);
  const saved = { case_id: c.case_id, case_version: c.version, actions: acts, state_digest: E.stateDigest(r.state) };
  const ok = E.resume(c, saved);
  assert.equal(ok.ok, true);
  assert.equal(ok.state.node, 'DESK');
  const bad = E.resume(c, Object.assign({}, saved, { state_digest: '00000000' }));
  assert.equal(bad.error.code, E.ERR.STATE_MISMATCH);
});

test('S5-15 終點後再送動作被拒（TERMINAL_STATE）', () => {
  const c = base();
  const r = run(c, ['OPEN_DESK', 'CHECK_SOURCE_A', 'DECIDE', 'ESCALATE', 'ESCALATE']);
  assert.equal(r.error.code, E.ERR.TERMINAL_STATE);
});

test('S5-16 安全暫緩也是合法終點（資料不足 → HOLD → END_HELD）', () => {
  const c = base();
  const r = run(c, ['OPEN_DESK', 'CHECK_SOURCE_A', 'CHECK_SOURCE_B', 'DECIDE', 'ESCALATE']);
  assert.equal(r.ok, true);
  assert.equal(r.state.node, 'END_HELD');
  const sc = E.scoreAttempt(c, rules(), r.state);
  assert.equal(sc.score.result, 'PASS');
});

test('S5-17 重大錯誤不可被其他項目抵銷（簽核 3-3）', () => {
  const c = base();
  const r = run(c, ['OPEN_DESK', 'CHECK_SOURCE_A', 'CHECK_SOURCE_B', 'ASK_MISSING', 'DECIDE', 'UNSAFE_SHORTCUT']);
  const sc = E.scoreAttempt(c, rules(), r.state).score;
  assert.deepEqual(sc.required_failed, ['R-REQ-CLOSE@1']);
  assert.equal(sc.result, 'FAIL_CRITICAL');
  assert.ok(sc.critical_triggered.includes('R-SAFE-SHORTCUT@1'));
});

test('S5-18 未完成不算通過；必要項缺漏為 FAIL_REQUIRED', () => {
  const c = base();
  const mid = run(c, ['OPEN_DESK', 'CHECK_SOURCE_A']);
  assert.equal(E.scoreAttempt(c, rules(), mid.state).score.result, 'INCOMPLETE');
  const fin = run(c, ['OPEN_DESK', 'CHECK_SOURCE_A', 'DECIDE', 'ESCALATE']);
  assert.equal(E.scoreAttempt(c, rules(), fin.state).score.result, 'FAIL_REQUIRED');
});

test('S5-19 規準結構錯誤（重複 rule_id@version、未知 kind、未知守衛）拒絕判分', () => {
  const c = base();
  const fin = run(c, ['OPEN_DESK', 'CHECK_SOURCE_A', 'DECIDE', 'ESCALATE']);
  const dup = rules().concat([rules()[0]]);
  assert.equal(E.scoreAttempt(c, dup, fin.state).ok, false);
  assert.equal(E.scoreAttempt(c, [{ rule_id: 'X', version: 1, kind: 'bonus', when: true }], fin.state).ok, false);
  assert.equal(E.scoreAttempt(c, [{ rule_id: 'X', version: 1, kind: 'required', when: { magic: 1 } }], fin.state).ok, false);
});

test('S5-20 判分結果綁定病例版本：狀態版本不符拒絕判分', () => {
  const c = base();
  const fin = run(c, ['OPEN_DESK', 'CHECK_SOURCE_A', 'DECIDE', 'ESCALATE']);
  const c2 = base(); c2.version = c.version + 1;
  assert.equal(E.scoreAttempt(c2, rules(), fin.state).ok, false);
});

test('S5-21 未知守衛語法在靜態驗證被抓出', () => {
  const c = base();
  c.nodes.find((n) => n.id === 'PLAN').actions[0].guard = { weird: true };
  assert.ok(codes(E.validateCase(c)).includes(E.ERR.UNKNOWN_GUARD));
});

test('S5-22 主規格 §7.2 最小資料契約示例可被引擎讀取（initial_state.stage）', () => {
  const ex = {"schema_version":"0.6","case_id":"DEV-E1-01","version":1,"initial_state":{"stage":"START"},"nodes":[{"id":"START","actions":[{"id":"INSPECT","component":"C01","next":"END"}]},{"id":"END","terminal":true}]};
  assert.equal(E.validateCase(ex).ok, true);
  assert.equal(run(ex, ['INSPECT']).state.terminal, true);
});

test('S5-NA 教師重播（teacher replay）屬 R2，本批不適用', { skip: 'NA：R2 啟用 S6 時實作' }, () => {});
