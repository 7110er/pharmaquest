// LOCAL_MOCK：種子建立控制台（Seed.gs）→ 與範本逐格比對 → 遷移無錯誤。
// 需要儲存庫外：PQ_SEED（seed.b64）、PQ_TEMPLATE_VALUES（範本快取值 JSON）
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createGas } = require('./harness/gas_mock.cjs');
const ROOT = path.resolve(__dirname, '..');
const HAVE = process.env.PQ_SEED && fs.existsSync(process.env.PQ_SEED) && process.env.PQ_TEMPLATE_VALUES;
const SKIP = HAVE ? false : 'NOT_TESTED：未提供 PQ_SEED／PQ_TEMPLATE_VALUES';

function seeded(text) {
  return createGas({ root: ROOT, templateValues: { '工作表1': text.match(/.{1,20000}/g).map((c) => [c]) }, props: {} });
}

test('SEED-01 種子分 2 格貼入：建立 25 張分頁，非公式儲存格與範本逐格相同，種子分頁已刪除', { skip: SKIP }, () => {
  const text = fs.readFileSync(process.env.PQ_SEED, 'utf8').trim();
  const gas = seeded(text);
  const r = gas.seed();
  assert.equal(r.ok, true, r.error);
  assert.equal(r.sheets, 25);
  const tv = JSON.parse(fs.readFileSync(process.env.PQ_TEMPLATE_VALUES, 'utf8'));
  assert.deepEqual(gas.ss.getSheets().map((s) => s.name), Object.keys(tv));
  let formulas = 0, diffs = [];
  Object.entries(tv).forEach(([name, rows]) => {
    const sh = gas.ss.getSheetByName(name);
    rows.forEach((row, i) => row.forEach((v, j) => {
      const got = (sh.data[i] || [])[j];
      if (typeof got === 'string' && got.startsWith('=')) { formulas++; return; }
      const want = v === null ? '' : v;
      if (String(got === undefined ? '' : got) !== String(want)) diffs.push(`${name}!R${i + 1}C${j + 1}`);
    }));
  });
  assert.deepEqual(diffs.slice(0, 5), []);
  assert.equal(formulas, r.formulas);
  const m = gas.migrate(true);
  assert.equal(m.errors.length, 0);
  assert.equal(gas.migrate(false).changes.length, 0);
});

test('SEED-02 種子截斷或已有同名分頁 → 拒絕，不建立任何分頁', { skip: SKIP }, () => {
  const text = fs.readFileSync(process.env.PQ_SEED, 'utf8').trim();
  const g1 = seeded(text.slice(0, -10));
  const r1 = g1.seed();
  assert.equal(r1.ok, false);
  assert.match(r1.error, /雜湊不符/);
  assert.equal(g1.ss.getSheets().length, 1);
  const g2 = seeded(text); g2.seed();
  g2.ss.insertSheet('工作表1').appendRow([text]);
  const r2 = g2.seed();
  assert.equal(r2.ok, false);
  assert.match(r2.error, /同名分頁/);
});

test('PREVIEW-01 病例種子載入草稿（雜湊檢查、引擎驗證、狀態草稿），預覽可列出與讀取，審查意見寫入回報', { skip: process.env.PQ_CASE_SEED && HAVE ? false : 'NOT_TESTED：未提供 PQ_CASE_SEED' }, () => {
  const text = fs.readFileSync(process.env.PQ_SEED, 'utf8').trim();
  const gas = seeded(text); gas.seed(); gas.migrate(true);
  const cs = fs.readFileSync(process.env.PQ_CASE_SEED, 'utf8').trim();
  gas.ss.insertSheet('工作表1'); cs.match(/.{1,20000}/g).forEach((c) => gas.ss.getSheetByName('工作表1').appendRow([c]));
  const r = gas.ctx.pqLoadCasesFromCells_();
  assert.equal(r.ok, true, r.error);
  assert.equal(r.added, 6);
  const list = gas.ctx.pqPreviewList();
  assert.equal(list.length, 6);
  assert.ok(list.every((x) => x.status === '草稿'));
  const c = JSON.parse(gas.ctx.pqPreviewCase(list[0].key));
  assert.equal(c.status, 'DRAFT');
  assert.equal(gas.ss.getSheetByName('工作表1'), null);
  assert.equal(gas.ctx.pqPreviewComment(c.case_id, c.version, '測試意見', 'A>B'), true);
  assert.equal(gas.ss.getSheetByName('回報').data.length, 2);
  // 重跑：更新而非新增
  gas.ss.insertSheet('工作表1').appendRow([cs]);
  const r2 = gas.ctx.pqLoadCasesFromCells_();
  assert.equal(r2.added, 0); assert.equal(r2.updated, 6);
  // 截斷 → 拒絕
  gas.ss.insertSheet('工作表1').appendRow([cs.slice(0, -5)]);
  assert.match(gas.ctx.pqLoadCasesFromCells_().error, /雜湊不符/);
});
