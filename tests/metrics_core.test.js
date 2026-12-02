// 指標核心（K01–K12）：抑制、互補抑制、成熟度、分子分母（純函式；抽象資料）
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../gas/MetricsCore.gs');
const DAY = 86400000;
const now = Date.UTC(2026, 11, 1);

function people(n, prefix) { return Array.from({ length: n }, (_, i) => `${prefix}${i}`); }

test('MET-01 少於門檻即抑制；同組只抑制一格時做互補抑制（RQ-055）', () => {
  const att = [];
  people(12, 'a').forEach((p) => att.push({ person_id: p, case_key: 'U@1', result: 'PASS', at: now - DAY, purpose: 'UNSEEN', contrast_type: 'same_station', critical: false }));
  people(3, 'b').forEach((p) => att.push({ person_id: p, case_key: 'V@1', result: 'PASS', at: now - DAY, purpose: 'UNSEEN', contrast_type: 'same_family', critical: false }));
  const r = M.org({ attempts: att, now, threshold: 10 });
  const k01 = r.cards.filter((c) => /^K01/.test(c.id));
  assert.deepEqual(k01.map((c) => c.status), ['SUPPRESSED', 'SUPPRESSED']);
  assert.equal(k01[0].complementary, true);
  assert.equal(k01.every((c) => c.numerator === null && c.value === null), true);
});

test('MET-02 達門檻才顯示；0 是有效值不是缺資料；無分母為 NO_DATA', () => {
  const att = people(10, 'c').map((p) => ({ person_id: p, case_key: 'P@1', result: 'FAIL_REQUIRED', at: now - DAY, purpose: 'PRACTICE', critical: false, has_critical_rule: true }));
  const r = M.org({ attempts: att, now, threshold: 10 });
  const k03 = r.cards.find((c) => c.id === 'K03');
  assert.equal(k03.status, 'VALID');
  assert.equal(k03.numerator, 0);
  assert.equal(r.cards.find((c) => c.id === 'K07').status, 'NO_DATA');
});

test('MET-03 K05 未滿 14 日為未成熟；K06 首次登入未滿 7 日不計', () => {
  const att = people(10, 'd').map((p) => ({ person_id: p, case_key: 'P@1', result: 'PASS', at: now - 3 * DAY, purpose: 'PRACTICE' }));
  const r = M.org({ attempts: att, persons: people(10, 'd').map((p) => ({ person_id: p, first_login: now - 3 * DAY })), sessions: [], now, threshold: 10 });
  assert.equal(r.cards.find((c) => c.id === 'K05').status, 'IMMATURE');
  assert.equal(r.cards.find((c) => c.id === 'K06').status, 'IMMATURE');
});

test('MET-04 每張卡帶版本、期間、更新時間；輸出不含 person_id', () => {
  const r = M.org({ attempts: [], now, threshold: 10 });
  assert.ok(r.cards.every((c) => c.metric_version && c.period && c.as_of));
  assert.equal(JSON.stringify(r).includes('person_id'), false);
});

test('MET-05 K11 逾複審日之已發布病例；K12 系統錯誤率與延遲分布只計到達後端的呼叫', () => {
  const p = M.platform({ now, cases: [{ status: '已發布', review_due: now - DAY }, { status: '已發布', review_due: now + DAY }, { status: '草稿', review_due: 0 }],
    svc: [{ day: '2026-11-30', request_count: 100, system_error_count: 2, latency_histogram_json: '{"<1s":90,"1-3s":10}' }] });
  assert.equal(p.k11.stale_published, 1);
  assert.deepEqual([p.k12.card.numerator, p.k12.card.denominator], [2, 100]);
  assert.equal(p.k12.latency['<1s'], 90);
});
