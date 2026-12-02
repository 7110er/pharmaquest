// R0.1-A 回歸：藍圖反例 R1-001～008 與 RQ-011～015。全部為抽象測試病例，不含病人資料。
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../core.js');

const c = { case_id: 'SYN', version: 1, initial_node: 'A', nodes: [
  { id: 'A', actions: [{ id: 'BAD', set: { bad: true }, next: 'B' }, { id: 'GOOD', next: 'B' }] },
  { id: 'B', actions: [{ id: 'FIX', set: { bad: false }, next: 'C' }] },
  { id: 'C', terminal: true }] };
const trace = { case_id: 'SYN', case_version: 1, actions: ['BAD', 'FIX'] };
const st = E.replay(c, trace).state;
const req = { rule_id: 'REQ', version: 1, kind: 'required', when: { done: 'FIX' } };

test('R01-01 沒有任何必要規準不得判 PASS（RQ-011）', () => {
  const r = E.scoreAttempt(c, [], st);
  assert.equal(r.ok, false);
  assert.equal(r.error.code, 'RULE_SCHEMA');
  assert.ok(r.error.detail.some((e) => e.code === 'NO_REQUIRED_RULE'));
});

test('R01-02 規準缺 when 即拒絕（RQ-013）', () => {
  assert.equal(E.validateRules([{ rule_id: 'R', version: 1, kind: 'required' }]).ok, false);
});

test('R01-03 all/any 短路不得藏住無效子條件（RQ-013）', () => {
  assert.equal(E.validateRules([{ ...req, when: { all: [false, { nonsense: 1 }] } }]).ok, false);
  assert.equal(E.validateRules([{ ...req, when: { any: [true, { done: 3 }] } }]).ok, false);
  assert.equal(E.validateRules([{ ...req, when: { any: [] } }]).ok, false);
  assert.equal(E.validateRules([{ ...req, when: { done: 'X', flag: 'y' } }]).ok, false);
});

test('R01-04 安全規準不得用可被覆寫的 flag；改用 ever 後，覆寫也無法洗掉重大錯誤（RQ-012）', () => {
  const flagRule = { rule_id: 'S', version: 1, kind: 'safety', critical: true, when: { flag: 'bad', eq: true } };
  const v = E.validateRules([req, flagRule]);
  assert.equal(v.ok, false);
  assert.ok(v.errors.some((e) => e.code === 'NON_MONOTONIC_SAFETY'));
  const everRule = { ...flagRule, when: { ever: 'bad', eq: true } };
  const r = E.scoreAttempt(c, [req, everRule], st);
  assert.equal(r.ok, true);
  assert.equal(r.score.result, 'FAIL_CRITICAL');
  const clean = E.replay(c, { ...trace, actions: ['GOOD', 'FIX'] }).state;
  assert.equal(E.scoreAttempt(c, [req, everRule], clean).score.result, 'PASS');
});

test('R01-05 動作代碼須全病例唯一（RQ-015）', () => {
  const d = JSON.parse(JSON.stringify(c)); d.nodes[1].actions[0].id = 'BAD';
  const v = E.validateCase(d);
  assert.equal(v.ok, false);
  assert.ok(v.errors.some((e) => e.code === 'DUPLICATE_ID' && e.at === 'action:BAD'));
});

test('R01-06 重播的動作序列必須是字串陣列', () => {
  const r = E.replay(c, { ...trace, actions: {} });
  assert.equal(r.ok, false);
  assert.equal(r.error.code, 'SCHEMA');
});

test('R01-07 validateRules 對非陣列回傳錯誤而不拋例外', () => {
  assert.equal(E.validateRules({}).ok, false);
  assert.equal(E.validateRules(null).ok, false);
});

test('R01-08 計分不信任呼叫端狀態：偽造的終點狀態以重播結果為準', () => {
  const forged = { ...st, node: 'NONEXISTENT', actions: [], terminal: true };
  const r = E.scoreAttempt(c, [req], forged);
  assert.equal(r.ok, true);
  assert.equal(r.score.result, 'INCOMPLETE');
  assert.deepEqual(r.score.required_failed, ['REQ@1']);
});

test('R01-09 畸形病例以受控錯誤回報，不拋例外（RQ-014）', () => {
  for (const nodes of [{}, [], [null], [{ id: 'A', actions: {} }], [{ id: 'A', actions: [{ id: 'X', next: 'A', requires: 'Y' }] }]]) {
    const v = E.validateCase({ case_id: 'X', version: 1, initial_node: 'A', nodes });
    assert.equal(v.ok, false, JSON.stringify(nodes));
  }
});

test('R01-10 requires 指向不存在的動作即拒絕', () => {
  const d = JSON.parse(JSON.stringify(c)); d.nodes[1].actions[0].requires = ['NOPE'];
  assert.ok(E.validateCase(d).errors.some((e) => e.code === 'UNKNOWN_ACTION'));
});

test('R01-11 rulesFromCase：必要項為「其一即可」、重大錯誤為選了即觸發', () => {
  const rules = E.rulesFromCase({ rules: { required: [['GOOD', 'FIX']], critical: ['BAD'] } });
  assert.equal(E.validateRules(rules).ok, true);
  assert.equal(E.scoreAttempt(c, rules, st).score.result, 'FAIL_CRITICAL');
  assert.equal(E.scoreAttempt(c, rules, E.replay(c, { ...trace, actions: ['GOOD', 'FIX'] }).state).score.result, 'PASS');
});
