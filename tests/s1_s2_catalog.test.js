// S1 公版 Gate、S2 覆蓋 Gate（R0 適用部分）
// 需要儲存庫外的私人資料：
//   PQ_TABLES=<tools/export_tables.py 輸出的 JSON>
//   PQ_SOURCES_DIR=<含兩份公版 PDF 文字檔 epa.txt、ms.txt 的資料夾>（S1-11 用）
// 未提供時相關測試標 SKIP（= NOT_TESTED），不得當作 PASS。
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../engine/catalog.js');
const E = require('../engine/core.js');

const ROOT = path.resolve(__dirname, '..');
const SCHEMA = JSON.parse(fs.readFileSync(path.join(ROOT, 'schema/console_schema_v0.6.json'), 'utf8'));
const FORBIDDEN = SCHEMA.public_dto_whitelist.forbidden_source_headers;
const HAVE = !!process.env.PQ_TABLES && fs.existsSync(process.env.PQ_TABLES);
const SKIP = HAVE ? false : 'NOT_TESTED：未提供 PQ_TABLES';
const load = () => JSON.parse(fs.readFileSync(process.env.PQ_TABLES, 'utf8'));
const HASH = { 'SRC-MS': 'e8c36ea6083c4808e03b02f02413165a23f296bd31ffa3cf3069b5c1a96ac6db', 'SRC-EPA': '675b2813211e3080e6c427ff40b44530bec99ddd553a35ec35e3c17498994269' };
const build = (d) => C.buildPublicCatalog(d.tables, d.settings, { expected_source_sha256: HASH });
const codes = (r) => (r.errors || []).map((e) => e.code);

test('S1-01 實際控制台資料通過全部完整性檢查；數量 15／143／8／34／55／55', { skip: SKIP }, () => {
  const r = build(load());
  assert.equal(r.ok, true, JSON.stringify(r.errors));
  assert.equal(r.catalog.competencies.length, 15);
  assert.equal(r.catalog.milestones.length, 143);
  assert.equal(r.catalog.epas.length, 8);
  assert.equal(r.catalog.epas.reduce((a, x) => a + x.task_step_count, 0), 34);
  assert.equal(r.catalog.stations.length, 55);
  const lv = {}; r.catalog.milestones.forEach((m) => { lv[m.level] = (lv[m.level] || 0) + 1; });
  assert.deepEqual(lv, { 1: 32, 2: 28, 3: 30, 4: 27, 5: 26 });
});

test('S1-02 里程碑編號重複 → 拒發布', { skip: SKIP }, () => {
  const d = load(); d.tables['公版_里程碑'][1]['MS'] = d.tables['公版_里程碑'][0]['MS'];
  assert.ok(codes(build(d)).includes('DUP_MS'));
});

test('S1-03 里程碑能力代碼錯誤 → 拒發布', { skip: SKIP }, () => {
  const d = load(); d.tables['公版_里程碑'][0]['能力'] = 'PC9';
  assert.ok(codes(build(d)).includes('MS_BAD_COMPETENCY'));
});

test('S1-04 同數量錯配：兩筆 Level 互換使總數不變但分布改變 → 拒發布；Level 非 1–5 → 拒發布', { skip: SKIP }, () => {
  const d = load();
  const ms = d.tables['公版_里程碑'];
  const a = ms.find((r) => String(r.Level) === '1'); a.Level = 2;
  assert.ok(codes(build(d)).includes('LEVEL_COUNT_MISMATCH'));
  const d2 = load(); d2.tables['公版_里程碑'][5].Level = 6;
  assert.ok(codes(build(d2)).includes('MS_BAD_LEVEL'));
});

test('S1-05 站點錯站：站號與 EPA／能力不符、或站點不在官方對應 → 拒發布', { skip: SKIP }, () => {
  const d = load(); d.tables['站點'][0]['能力'] = 'PC3';
  assert.ok(codes(build(d)).includes('STATION_MAP_MISMATCH'));
  const d2 = load(); d2.tables['站點'][0]['站號'] = 'E1-PC9';
  const c2 = codes(build(d2));
  assert.ok(c2.includes('STATION_NOT_IN_OFFICIAL_MAP') && c2.includes('OFFICIAL_MAP_MISSING_STATION'));
});

test('S1-06 擴充不混入官方：多加一個非官方站 → 拒發布', { skip: SKIP }, () => {
  const d = load();
  d.tables['站點'].push(Object.assign({}, d.tables['站點'][0], { '站號': 'E1-PC1', '能力': 'PC1' }));
  assert.ok(codes(build(d)).includes('STATION_NOT_IN_OFFICIAL_MAP'));
});

test('S1-07 DTO 洩漏：實際目錄不含任何禁止欄位文字；注入原文後必被偵測', { skip: SKIP }, () => {
  const d = load();
  const r = build(d);
  assert.deepEqual(C.findLeaks(r.catalog, d.tables, FORBIDDEN), []);
  const ms = d.tables['公版_里程碑'][0];
  const leaked = JSON.parse(JSON.stringify(r.catalog));
  leaked.epas[0].title = ms['原文（內部，不外送）'];
  assert.ok(C.findLeaks(leaked, d.tables, FORBIDDEN).length >= 1);
  const step = d.tables['公版_任務步驟'][0]['任務步驟（公版）'];
  leaked.epas[0].title = step;
  assert.ok(C.findLeaks(leaked, d.tables, FORBIDDEN).some((x) => x.header === '任務步驟（公版）'));
});

test('S1-08 DTO 欄位白名單：每個物件只含允許的鍵', () => {
  const cat = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/data/public_catalog.json'), 'utf8'));
  const allow = {
    root: ['catalog_digest', 'catalog_schema', 'notice', 'summary_display_enabled', 'official_links', 'source_versions', 'sources', 'epas', 'competencies', 'milestones', 'stations'],
    epas: ['epa', 'title', 'task_step_count', 'competency_count', 'station_ids'],
    competencies: ['code', 'domain', 'name', 'ms_count', 'station_ids'],
    milestones: ['ms', 'competency', 'level', 'pdf_page'],
    stations: ['station_id', 'epa', 'competency', 'release_batch', 'status'],
    sources: ['source_id', 'name', 'version', 'sha256_12', 'status']
  };
  const sub = (keys, ok, where) => keys.forEach((k) => assert.ok(ok.includes(k), `${where} 不允許鍵 ${k}`));
  sub(Object.keys(cat), allow.root, 'root');
  ['epas', 'competencies', 'milestones', 'stations', 'sources'].forEach((t) => cat[t].forEach((o) => sub(Object.keys(o), allow[t], t)));
  assert.equal(cat.summary_display_enabled, false);
});

test('S1-09 來源 PDF 雜湊不符 → 拒發布', { skip: SKIP }, () => {
  const d = load(); d.tables['來源登錄'][0]['SHA-256'] = '0'.repeat(64);
  assert.ok(codes(build(d)).includes('SOURCE_HASH_MISMATCH'));
});

test('S1-10 公版為候選草案：目錄明示「草案」且附官方連結', () => {
  const cat = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/data/public_catalog.json'), 'utf8'));
  assert.match(cat.notice, /草案/);
  assert.match(cat.official_links.epas, /^https:\/\/www\.tshp\.org\.tw\//);
  assert.match(cat.official_links.milestones, /^https:\/\/www\.tshp\.org\.tw\//);
  assert.ok(cat.sources.every((s) => /草案/.test(s.status)));
});

test('S1-15 來源狀態文字（簽核 B3 第一步）：EPA 標明正式公告且尚未比對，里程碑標明草案並連到該則公告', () => {
  const cat = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/data/public_catalog.json'), 'utf8'));
  assert.match(cat.notice, /2024 年 7 月 1 日正式公告 EPA 公版（2023 年第一版）/);
  assert.match(cat.notice, /尚未與正式版逐項比對/);
  assert.match(cat.notice, /2025 年 2 月 13 日公告之第一版草案/);
  assert.doesNotMatch(cat.notice, /兩份公版皆為第一版草案/);
  assert.match(cat.official_links.milestones, /articleId=9ba387095ced41e5b3974173702e72ac$/);
  const app = fs.readFileSync(path.join(ROOT, 'docs/assets/app.js'), 'utf8');
  assert.doesNotMatch(app, /兩者皆為第一版草案/);
});

test('A2 H1 測試頁不在公開網站', () => {
  assert.ok(!fs.existsSync(path.join(ROOT, 'docs/connect.html')));
  assert.ok(!fs.existsSync(path.join(ROOT, 'docs/assets/connect.js')));
});

const PDFDIR = process.env.PQ_SOURCES_DIR;
const HAVE_PDF = PDFDIR && fs.existsSync(path.join(PDFDIR, 'epa.txt')) && fs.existsSync(path.join(PDFDIR, 'ms.txt'));
test('S1-11 名稱逐字比對公版 PDF：8 個 EPA 名稱、15 個次核心能力名稱皆出現在公版文字', { skip: HAVE_PDF ? false : 'NOT_TESTED：未提供 PQ_SOURCES_DIR' }, () => {
  const cat = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/data/public_catalog.json'), 'utf8'));
  const epa = fs.readFileSync(path.join(PDFDIR, 'epa.txt'), 'utf8').replace(/\s+/g, '');
  const ms = fs.readFileSync(path.join(PDFDIR, 'ms.txt'), 'utf8').replace(/\s+/g, '');
  cat.epas.forEach((e) => assert.ok(epa.includes(e.title.replace(/\s+/g, '')), `EPA${e.epa} ${e.title}`));
  cat.competencies.forEach((c) => assert.ok(ms.includes(c.name.replace(/\s+/g, '')), `${c.code} ${c.name}`));
});

test('S1-12 摘要開關未經學會授權即開啟 → 拒發布', { skip: SKIP }, () => {
  const d = load(); d.settings.summary_display_enabled = 'TRUE';
  assert.ok(codes(build(d)).includes('SUMMARY_DISPLAY_NOT_AUTHORIZED'));
});

test('S1-13 儲存庫內公開目錄與重新建置結果一致（可重現）', { skip: SKIP }, () => {
  const r = build(load());
  const committed = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/data/public_catalog.json'), 'utf8'));
  assert.equal(committed.catalog_digest, E.digest(E.canonical(r.catalog)));
  const { catalog_digest, ...rest } = committed;
  assert.equal(E.canonical(rest), E.canonical(r.catalog));
});

test('S2-01 55 站集合與官方對應完全相等；EPA、能力兩視角各自可回推 55 站', () => {
  const cat = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/data/public_catalog.json'), 'utf8'));
  const ids = new Set(cat.stations.map((s) => s.station_id));
  assert.equal(ids.size, 55);
  const viaEpa = new Set(cat.epas.flatMap((e) => e.station_ids));
  const viaComp = new Set(cat.competencies.flatMap((c) => c.station_ids));
  assert.deepEqual([...viaEpa].sort(), [...ids].sort());
  assert.deepEqual([...viaComp].sort(), [...ids].sort());
  cat.stations.forEach((s) => assert.equal(s.station_id, `E${s.epa}-${s.competency}`));
});

test('S2-02 143 項里程碑各有學習媒介與候選路由（含 37 項非站路徑）', { skip: SKIP }, () => {
  const ms = load().tables['公版_里程碑'];
  const media = '媒介(A知識/B螢幕模擬/C實體/D職場/E成果)';
  assert.equal(ms.length, 143);
  ms.forEach((r) => {
    assert.match(String(r[media] || ''), /^[A-E](\/[A-E])*$/, `MS${r.MS} 媒介`);
    assert.ok(String(r['學員候選路由'] || '').trim().length > 0, `MS${r.MS} 路由`);
  });
  assert.equal(ms.filter((r) => !r['候選站']).length, 37);
});

test('S2-03 發布批次：累計 9／16／21／29／35／42／49／55 且 EPA 順序符合凍結值；錯置一站 → 拒發布', { skip: SKIP }, () => {
  const cat = build(load()).catalog;
  const cum = []; let n = 0;
  for (let b = 1; b <= 8; b++) { n += cat.stations.filter((s) => s.release_batch === b).length; cum.push(n); }
  assert.deepEqual(cum, [9, 16, 21, 29, 35, 42, 49, 55]);
  const d = load(); d.tables['站點'].find((r) => r['站號'] === 'E4-PC4')['發布批次'] = 2;
  const c = codes(build(d));
  assert.ok(c.includes('BATCH_CUMULATIVE_MISMATCH') || c.includes('BATCH_EPA_ORDER_MISMATCH'));
});

test('S2-04 34 個任務步驟各屬有效 EPA，且每個 EPA 步驟數與宣告一致', { skip: SKIP }, () => {
  const d = load();
  d.tables['公版_任務步驟'].pop();
  assert.ok(codes(build(d)).includes('COUNT_TASK_STEP'));
  assert.ok(codes(build(d)).includes('EPA_STEP_COUNT_MISMATCH'));
});

test('S2-05 34 步各有情境適用（病例覆蓋）', { skip: 'BLOCKED：R0 尚無經真人核准的病例；R1 起以病例 manifest 驗證' }, () => {});

test('S1-14 試算表把文字自動轉為日期型別 → 拒絕建置並指出位置（H1 實測發現的缺陷）', { skip: SKIP }, () => {
  const d = load(); d.tables['來源登錄'][1]['版本/日期'] = new Date('2023-11-02T00:00:00+08:00');
  const r = build(d);
  assert.ok(codes(r).includes('DATE_TYPE_IN_TABLE'));
  assert.ok(r.errors.some((e) => /來源登錄!版本\/日期@row3/.test(e.detail)));
});
