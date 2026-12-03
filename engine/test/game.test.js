// 遊戲層純函式（engine/game.js）：星等、覆盤、間隔複習、今日值班、個人指標、校準
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const G = require('../game.js');
const E = require('../core.js');

const ROOT = path.join(__dirname, '..', '..');
const DAY = 86400000;
// 抽象測試病例（非臨床內容）
const CASE = {
  case_id: 'T-GAME', version: 1, initial_node: 'A', max_steps: 20,
  nodes: [
    { id: 'A', max_visits: 5, prompt: 'p', actions: [
      { id: 'C1', label: 'c1', kind: 'check', feedback: 'f1', next: 'A', guard: { not: { done: 'C1' } } },
      { id: 'C2', label: 'c2', kind: 'check', feedback: 'f2', next: 'A', guard: { not: { done: 'C2' } } },
      { id: 'H1', label: 'h', kind: 'help', next: 'A', guard: { not: { done: 'H1' } } },
      { id: 'W1', label: 'w', kind: 'error', feedback: 'bad', next: 'B' },
      { id: 'OK', label: 'ok', kind: 'correct', next: 'END' },
      { id: 'X', label: 'x', kind: 'critical', next: 'ENDX' }] },
    { id: 'B', prompt: 'q', actions: [{ id: 'FIX', label: 'fix', kind: 'correct', next: 'END' }] },
    { id: 'END', terminal: true, outcome: 'completed' },
    { id: 'ENDX', terminal: true, outcome: 'completed' }
  ]
};
const RULES = [
  { rule_id: 'R', version: 1, kind: 'required', when: { any: [{ done: 'OK' }, { done: 'FIX' }] } },
  { rule_id: 'S', version: 1, kind: 'safety', critical: true, when: { done: 'X' } }
];
const score = (acts) => E.scoreAttempt(CASE, RULES, { case_id: 'T-GAME', case_version: 1, actions: acts }).score;

test('GAME-01 星等：3 星需完成、無錯誤選擇、全部查核', () => {
  assert.equal(G.stars(CASE, ['C1', 'C2', 'OK'], score(['C1', 'C2', 'OK'])).stars, 3);
  assert.equal(G.stars(CASE, ['C1', 'OK'], score(['C1', 'OK'])).stars, 2);
  assert.equal(G.stars(CASE, ['C1', 'C2', 'W1', 'FIX'], score(['C1', 'C2', 'W1', 'FIX'])).stars, 1);
});

test('GAME-02 重大錯誤一律 0 星；求助不扣星（RQ-074）', () => {
  assert.equal(G.stars(CASE, ['C1', 'C2', 'X'], score(['C1', 'C2', 'X'])).stars, 0);
  const s = G.stars(CASE, ['C1', 'C2', 'H1', 'OK'], score(['C1', 'C2', 'H1', 'OK']));
  assert.equal(s.stars, 3);
  assert.equal(s.helped, true);
});

test('GAME-03 星等只看伺服器重播結果，不接受呼叫端宣稱的 PASS', () => {
  assert.equal(G.stars(CASE, ['C1', 'C2'], { result: 'INCOMPLETE' }).stars, 0);
  assert.equal(G.stars(CASE, ['C1', 'C2', 'OK'], null).stars, 0);
});

test('GAME-04 覆盤：標出第一個錯誤步驟並列出當下可改做的選項（RQ-065）', () => {
  const d = G.debrief(CASE, ['C1', 'W1', 'FIX']);
  assert.equal(d.first_miss, 1);
  assert.equal(d.steps[1].miss, true);
  assert.deepEqual(d.steps[1].alternatives, ['ok']);
  assert.equal(d.steps[0].alternatives.length, 0);
});

test('GAME-05 間隔複習：未通過隔 1 天；連續通過 1/2/3/4 次隔 3/7/14/30 天（RQ-066）', () => {
  const t0 = Date.UTC(2026, 0, 1);
  const k = 'T@1';
  assert.equal(G.reviewState([{ case_key: k, result: 'FAIL_REQUIRED', at: t0 }], k, t0 + DAY - 1).due, false);
  assert.equal(G.reviewState([{ case_key: k, result: 'FAIL_REQUIRED', at: t0 }], k, t0 + DAY).due, true);
  const passes = (n) => Array.from({ length: n }, (_, i) => ({ case_key: k, result: 'PASS', at: t0 + i }));
  [[1, 3], [2, 7], [3, 14], [4, 30], [6, 30]].forEach(([n, d]) => {
    const r = G.reviewState(passes(n), k, t0);
    assert.equal(Math.round((r.due_at - (t0 + n - 1)) / DAY), d, `連續 ${n} 次`);
  });
});

test('GAME-06 今日值班：到期複習優先，其次新任務，再其次可提升星等；最多 3 件', () => {
  const t0 = Date.UTC(2026, 0, 10);
  const cases = ['A@1', 'B@1', 'C@1', 'D@1'].map((k) => ({ case_key: k, title: k }));
  const att = [{ case_key: 'C@1', result: 'FAIL_REQUIRED', at: t0 - 2 * DAY }, { case_key: 'D@1', result: 'PASS', at: t0 - DAY }];
  const plan = G.dutyPlan(cases, att, { 'C@1': 0, 'D@1': 2 }, t0, 3);
  assert.deepEqual(plan.map((x) => [x.case_key, x.kind]), [['C@1', 'review'], ['A@1', 'new'], ['B@1', 'new']]);
});

test('GAME-07 個人卡：分子分母、未成熟與未開放狀態；0 不等於缺資料', () => {
  const now = Date.UTC(2026, 1, 1);
  const cases = [{ case_key: 'A@1', station_ids: ['E1-PC2'] }, { case_key: 'B@1', station_ids: ['E1-PC3'] }];
  const c0 = G.personalCards({ cases, attempts: [], login_days: [], first_login: now, now });
  assert.equal(c0.k04[0].status, 'VALID');            // 開放 2 站、完成 0 站：有分母，值為 0
  assert.equal(c0.k04[0].numerator, 0);
  assert.equal(c0.k04[1].status, 'NO_DATA');
  assert.equal(c0.k04[3].status, 'NOT_ENABLED');
  assert.equal(c0.k05.status, 'NO_DATA');
  assert.equal(c0.k06.status, 'IMMATURE');
  const att = [{ case_key: 'A@1', result: 'FAIL_REQUIRED', at: now - 20 * DAY, stars: 0 }, { case_key: 'A@1', result: 'PASS', at: now - 15 * DAY, stars: 2 }];
  const c1 = G.personalCards({ cases, attempts: att, login_days: [now - 20 * DAY, now - 18 * DAY], first_login: now - 20 * DAY, now });
  assert.equal(c1.k04[0].numerator, 1);
  assert.equal(c1.k04[1].numerator, 1);
  assert.deepEqual([c1.k05.numerator, c1.k05.denominator], [1, 1]);
  assert.deepEqual([c1.k06.numerator, c1.k06.denominator], [1, 1]);
});

test('GAME-08 自評校準只計 1–5 分；過度自信與低估分列（RQ-067）', () => {
  const c = G.calibration([{ confidence: 5, result: 'FAIL_REQUIRED' }, { confidence: 1, result: 'PASS' }, { confidence: 0, result: 'PASS' }]);
  assert.equal(c.n, 2);
  assert.equal(c.overconfident, 1);
  assert.equal(c.underconfident, 1);
});

test('GAME-09 三份遊戲層程式逐位元一致（瀏覽器、Apps Script、原始檔）', () => {
  const h = (p) => require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(ROOT, p))).digest('hex');
  assert.equal(h('engine/game.js'), h('docs/engine/game.js'));
  assert.equal(h('engine/game.js'), h('gas/GameCore.gs'));
});

test('GAME-10 覆盤在分組節點只列同一列的正確選項', () => {
  const C2 = { case_id: 'T-G2', version: 1, initial_node: 'M', nodes: [
    { id: 'M', ui: 'match', max_visits: 5, actions: [
      { id: 'A_Y', group: 'a', label: 'a 符合', kind: 'error', next: 'M', guard: { not: { any: [{ done: 'A_Y' }, { done: 'A_N' }] } } },
      { id: 'A_N', group: 'a', label: 'a 不符合', kind: 'correct', next: 'M', guard: { not: { any: [{ done: 'A_Y' }, { done: 'A_N' }] } } },
      { id: 'B_N', group: 'b', label: 'b 不符合', kind: 'correct', next: 'E' }] },
    { id: 'E', terminal: true }] };
  const d = G.debrief(C2, ['A_Y', 'B_N']);
  assert.deepEqual(d.steps[0].alternatives, ['a 不符合']);
});
