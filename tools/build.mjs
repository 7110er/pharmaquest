#!/usr/bin/env node
// 建置：
//   1. 複製共用核心 engine/core.js → docs/engine/core.js、gas/EngineCore.gs（逐位元相同）
//   2. 複製 engine/catalog.js → gas/CatalogCore.gs
//   3. 由 schema/console_schema_v0.6.json 產生 gas/Schema.gs
//   4. 若給 --tables <儲存庫外 JSON>：建置 docs/data/public_catalog.json（白名單＋完整性檢查＋洩漏檢查，失敗即中止）
//   5. 紙島（tools/build_isles.mjs）：由儲存庫外的私人原始碼 PQ_ISLES_SRC 產生網站檔與後端私人檔
//   6. 後端：gas_bundle/（公開，不含紙島答案，不可拿去部署）、private/PharmaQuest_backend.gs（完整單檔，備用）、private/分檔/（部署用 10 個檔），後兩份不進公開儲存庫
//   7. --deliver <上線包>：複製網站與後端（分檔＋單檔版）到上線包；上線包有 09_退回包 時一併更新它的建置碼
// 用法：node tools/build.mjs [--tables /path/outside/repo/tables.json]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { buildIsles, islesSource, PRIVATE_FILES, PACK_FILES } from './build_isles.mjs';
import { buildRollback } from './build_rollback.mjs';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const rel = (p) => path.relative(ROOT, p);
const log = [];

function copyExact(src, dst) {
  const buf = fs.readFileSync(path.join(ROOT, src));
  fs.mkdirSync(path.dirname(path.join(ROOT, dst)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, dst), buf);
  const a = sha(buf), b = sha(fs.readFileSync(path.join(ROOT, dst)));
  if (a !== b) throw new Error(`複製後雜湊不符：${dst}`);
  log.push({ copy: `${src} -> ${dst}`, sha256: a });
}

copyExact('engine/core.js', 'docs/engine/core.js');
copyExact('engine/core.js', 'gas/EngineCore.gs');
copyExact('engine/game.js', 'docs/engine/game.js');
copyExact('engine/game.js', 'gas/GameCore.gs');
copyExact('engine/catalog.js', 'gas/CatalogCore.gs');

const schema = fs.readFileSync(path.join(ROOT, 'schema/console_schema_v0.6.json'), 'utf8');
JSON.parse(schema);
const schemaGs = `// 由 tools/build.mjs 自 schema/console_schema_v0.6.json 產生；請勿手改。\n// schema sha256: ${sha(schema)}\nvar PQ_SCHEMA = ${schema.trim()};\n`;
fs.writeFileSync(path.join(ROOT, 'gas/Schema.gs'), schemaGs);
log.push({ generate: 'gas/Schema.gs', schema_sha256: sha(schema) });

// 4b. 預覽介面資產：HTML 與引擎原始碼字串（同一份 engine/core.js）
const previewHtml = fs.readFileSync(path.join(ROOT, 'tools/preview_ui.html'), 'utf8');
const engineSrc = fs.readFileSync(path.join(ROOT, 'engine/core.js'), 'utf8');
if (engineSrc.includes('</script')) throw new Error('引擎原始碼含 </script，無法內嵌');
fs.writeFileSync(path.join(ROOT, 'gas/PreviewAssets.gs'), `// 由 tools/build.mjs 產生；請勿手改。\n// engine/core.js sha256: ${sha(engineSrc)}\nvar PQ_ENGINE_SRC = ${JSON.stringify(engineSrc)};\nvar PQ_PREVIEW_HTML = ${JSON.stringify(previewHtml)};\n`);
log.push({ generate: 'gas/PreviewAssets.gs', engine_sha256: sha(engineSrc) });

// 紙島：網站檔、重算核心、關卡包
buildIsles(ROOT, islesSource(ROOT), log);

// 5. 單檔後端：H1 只需貼上一個檔案（@OnlyCurrentDoc 限制只存取綁定的試算表）
const BUNDLE_ORDER = ['Build.gs', 'Schema.gs', 'EngineCore.gs', 'GameCore.gs', 'CatalogCore.gs', 'AuthCore.gs', 'LearnerCore.gs', 'MetricsCore.gs', 'Api.gs', 'Auth.gs', 'Learner.gs', 'R2.gs', 'R3.gs', 'SimCore.gs', 'PackAssets.gs', ...PACK_FILES.map((f) => f.slice(4)), 'Isles.gs', 'Admin.gs', 'Migrate.gs', 'Seed.gs', 'PreviewAssets.gs', 'Preview.gs'];
// 建置識別：除 Build.gs 外全部後端原始碼與前端資產的雜湊（前 12 碼）；前後端各帶一份，部署版本不一致時前端可偵測（RQ-061）
const buildInputs = BUNDLE_ORDER.filter((f) => f !== 'Build.gs').map((f) => fs.readFileSync(path.join(ROOT, 'gas', f), 'utf8'))
  .concat(['docs/assets/app.js', 'docs/assets/learn.js', 'docs/assets/map.js', 'docs/index.html', 'docs/learn.html', 'docs/isles.html', 'docs/assets/isles.js', 'docs/assets/isles.css', 'docs/assets/isles-net.js', 'docs/data/isles_meta.json', 'engine/game.js'].filter((f) => fs.existsSync(path.join(ROOT, f))).map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8')));
const BUILD = sha(buildInputs.join('\n')).slice(0, 12);
fs.writeFileSync(path.join(ROOT, 'gas/Build.gs'), `// 由 tools/build.mjs 產生；請勿手改。\nvar PQ_BUILD_SHA = '${BUILD}';\n`);
const cfgPath = path.join(ROOT, 'docs/data/site_config.json');
const prevCfg = fs.existsSync(cfgPath) ? JSON.parse(fs.readFileSync(cfgPath, 'utf8')) : {};
fs.writeFileSync(cfgPath, JSON.stringify({ backend_url: prevCfg.backend_url || '', test_backend_url: prevCfg.test_backend_url || '', build: BUILD, engine_version: require('../engine/core.js').ENGINE_VERSION }, null, 1) + '\n');
log.push({ build: BUILD });
const present = fs.readdirSync(path.join(ROOT, 'gas')).filter((f) => f.endsWith('.gs')).sort();
if (JSON.stringify([...BUNDLE_ORDER].sort()) !== JSON.stringify(present)) throw new Error('gas/*.gs 與打包清單不一致：' + present.join(','));
// gas_bundle/ 早就在公開儲存庫裡被追蹤，.gitignore 擋不住；所以那一份永遠不放紙島答案，完整的一份另存 private/
const bundleOf = (files, head) => `/** @OnlyCurrentDoc */\n${head}` + files.map((f) => `\n// ===== ${f} =====\n` + fs.readFileSync(path.join(ROOT, 'gas', f), 'utf8')).join('');
const writeBundle = (p, files, head) => { const b = bundleOf(files, head); fs.mkdirSync(path.dirname(path.join(ROOT, p)), { recursive: true }); fs.writeFileSync(path.join(ROOT, p), b); log.push({ bundle: p, files, bytes: Buffer.byteLength(b), sha256: sha(b) }); };
writeBundle('private/PharmaQuest_backend.gs', BUNDLE_ORDER, '// 藥師里程島 後端單檔（由 tools/build.mjs 自 gas/*.gs 依序合併產生；請勿手改，改 gas/ 後重新建置）\n// 部署用。含紙島關卡的規則與答案：不得放進公開儲存庫。\n');
// 分檔貼上版：00_主檔＝除了關卡內容以外的全部；檔名就是在 Apps Script 要取的名字。載入順序不影響
const SPLIT = [['00_主檔', BUNDLE_ORDER.filter((f) => f !== 'SimCore.gs' && !PACK_FILES.includes('gas/' + f)), '// 藥師里程島 後端主檔。要和「紙島_規則」「紙島_包1」到「紙島_包8」一起貼，十個檔要同一版。\n'],
  ['紙島_規則', ['SimCore.gs'], '// 紙島的規則（後端重算用）。含答案：不得放進公開儲存庫。\n'],
  ...PACK_FILES.map((f, i) => [`紙島_包${i + 1}`, [f.slice(4)], `// 第 ${i + 1} 座島的關卡包。含答案：不得放進公開儲存庫。\n`])];
fs.rmSync(path.join(ROOT, 'private/分檔'), { recursive: true, force: true });
SPLIT.forEach(([n, files, head]) => { writeBundle(`private/分檔/${n}.gs`, files, `${head}// 建置碼 ${BUILD}\n`); const b = fs.readFileSync(path.join(ROOT, `private/分檔/${n}.gs`), 'utf8'), m = Math.max(...b.split('\n').map((l) => l.length)); if (m > 50000) throw new Error(`${n} 有一行 ${m} 字元，太長`); });
writeBundle('gas_bundle/PharmaQuest_backend.gs', BUNDLE_ORDER.filter((f) => !PRIVATE_FILES.includes('gas/' + f)), '// 藥師里程島 後端單檔（由 tools/build.mjs 自 gas/*.gs 依序合併產生；請勿手改，改 gas/ 後重新建置）\n// 公開版：不含紙島關卡內容，貼去部署時紙島會自動維持關閉。部署請用上線包 02_後端 的檔案。\n');

const ti = process.argv.indexOf('--tables');
if (ti > 0) {
  const tp = path.resolve(process.argv[ti + 1]);
  if (tp.startsWith(ROOT + path.sep)) throw new Error('tables JSON 含原文，不得放在儲存庫內');
  const { tables, settings } = JSON.parse(fs.readFileSync(tp, 'utf8'));
  const C = require('../engine/catalog.js');
  const E = require('../engine/core.js');
  const sch = JSON.parse(schema);
  const r = C.buildPublicCatalog(tables, settings, {
    expected_source_sha256: {
      'SRC-MS': 'e8c36ea6083c4808e03b02f02413165a23f296bd31ffa3cf3069b5c1a96ac6db',
      'SRC-EPA': '675b2813211e3080e6c427ff40b44530bec99ddd553a35ec35e3c17498994269'
    }
  });
  if (!r.ok) { console.error(JSON.stringify(r.errors, null, 1)); process.exit(1); }
  const leaks = C.findLeaks(r.catalog, tables, sch.public_dto_whitelist.forbidden_source_headers);
  if (leaks.length) { console.error('洩漏：', JSON.stringify(leaks.slice(0, 10), null, 1)); process.exit(1); }
  const digest = E.digest(E.canonical(r.catalog));
  const out = Object.assign({ catalog_digest: digest }, r.catalog);
  fs.writeFileSync(path.join(ROOT, 'docs/data/public_catalog.json'), JSON.stringify(out, null, 1) + '\n');
  log.push({ catalog: 'docs/data/public_catalog.json', catalog_digest: digest, epas: out.epas.length, competencies: out.competencies.length, milestones: out.milestones.length, stations: out.stations.length });
}
// 外洩掃描：公開檔案不得出現非示範站的內容，有就中止
const scan = spawnSync('node', [path.join(ROOT, 'tools/scan_isles.mjs'), '--repo', ROOT], { encoding: 'utf8' });
if (scan.status !== 0) { console.error(scan.stdout + scan.stderr); process.exit(1); }
log.push({ isles_scan: JSON.parse(scan.stdout) });
// --deliver <資料夾>：把網站與部署用單檔複製到上線包
const di = process.argv.indexOf('--deliver');
if (di > 0) {
  const to = path.resolve(process.argv[di + 1]), web = path.join(to, '01_網站前端'), be = path.join(to, '02_後端');
  if (!fs.existsSync(web) || !fs.existsSync(be)) throw new Error('交付資料夾不對：' + to);
  fs.rmSync(web, { recursive: true }); fs.cpSync(path.join(ROOT, 'docs'), web, { recursive: true });
  const put = (dir, name, from) => { const b = fs.readFileSync(path.join(ROOT, from)); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, name), b); return `${sha(b)}  ${name}\n`; };
  // 分檔（平常用這個）＋單檔版（備用）；先清掉這支程式以前產生的檔，免得新舊混在一起
  ['PharmaQuest_backend.gs', 'PharmaQuest_backend.gs.sha256', ...SPLIT.map((x) => x[0] + '.gs'), 'SHA256SUMS.txt'].forEach((f) => fs.rmSync(path.join(be, f), { force: true }));
  fs.writeFileSync(path.join(be, 'SHA256SUMS.txt'), SPLIT.map(([n]) => put(be, n + '.gs', `private/分檔/${n}.gs`)).join(''));
  fs.writeFileSync(path.join(be, '單檔版/PharmaQuest_backend.gs.sha256'), put(path.join(be, '單檔版'), 'PharmaQuest_backend.gs', 'private/PharmaQuest_backend.gs'));
  const rb = path.join(to, '09_退回包'); if (fs.existsSync(rb)) log.push({ rollback: buildRollback({ to: rb, build: BUILD, notices: path.join(ROOT, 'docs/data/notices'), draft: path.join(ROOT, 'ops/notices/4_草稿.json') }) });
  // 手冊的建置碼與檔案大小由程式填，不用手抄
  const kb = (f) => Math.round(fs.statSync(f).size / 1024), what = (n) => (n === '00_主檔' ? '原來的後端＋紙島程式' : n === '紙島_規則' ? '55 站的規則，後端重算用' : `第 ${n.slice(-1)} 座島的關卡`);
  const sizes = SPLIT.map(([n]) => [n, kb(path.join(be, n + '.gs'))]), fill = { BUILD, FILES: sizes.map(([n, k]) => `| \`${n}.gs\` | ${k} KB | ${what(n)} |`).join('\n'), TOTAL: `${(sizes.reduce((a, x) => a + x[1], 0) / 1024).toFixed(1)} MB`, SINGLE: `${(kb(path.join(be, '單檔版/PharmaQuest_backend.gs')) / 1024).toFixed(1)} MB` };
  const man = fs.readFileSync(path.join(ROOT, 'ops/紙島_上線手冊.md'), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!fill[k]) throw new Error('手冊有不認得的欄位 ' + k); return fill[k]; });
  fs.writeFileSync(path.join(to, '07_紀錄與手冊/紙島_上線手冊.md'), man);
  const rm = path.join(to, '00_先讀我_臨床上線步驟.md'), rt = fs.readFileSync(rm, 'utf8'), n = (rt.match(/紙島版 build `[0-9a-f]{12}`/g) || []).length;
  if (!n) throw new Error('00_先讀我 找不到「紙島版 build」那一句'); fs.writeFileSync(rm, rt.replace(/紙島版 build `[0-9a-f]{12}`/g, `紙島版 build \`${BUILD}\``));
  fs.copyFileSync(path.join(ROOT, 'CHANGELOG.md'), path.join(to, '07_紀錄與手冊/CHANGELOG.md'));
  log.push({ deliver: to, build: BUILD, kb: Object.fromEntries(sizes) });
}
console.log(JSON.stringify(log, null, 1));
