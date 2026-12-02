#!/usr/bin/env node
// 建置：
//   1. 複製共用核心 engine/core.js → docs/engine/core.js、gas/EngineCore.gs（逐位元相同）
//   2. 複製 engine/catalog.js → gas/CatalogCore.gs
//   3. 由 schema/console_schema_v0.6.json 產生 gas/Schema.gs
//   4. 若給 --tables <儲存庫外 JSON>：建置 docs/data/public_catalog.json（白名單＋完整性檢查＋洩漏檢查，失敗即中止）
// 用法：node tools/build.mjs [--tables /path/outside/repo/tables.json]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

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

// 5. 單檔後端：H1 只需貼上一個檔案（@OnlyCurrentDoc 限制只存取綁定的試算表）
const BUNDLE_ORDER = ['Build.gs', 'Schema.gs', 'EngineCore.gs', 'GameCore.gs', 'CatalogCore.gs', 'AuthCore.gs', 'LearnerCore.gs', 'MetricsCore.gs', 'Api.gs', 'Auth.gs', 'Learner.gs', 'R2.gs', 'R3.gs', 'Admin.gs', 'Migrate.gs', 'Seed.gs', 'PreviewAssets.gs', 'Preview.gs'];
// 建置識別：除 Build.gs 外全部後端原始碼與前端資產的雜湊（前 12 碼）；前後端各帶一份，部署版本不一致時前端可偵測（RQ-061）
const buildInputs = BUNDLE_ORDER.filter((f) => f !== 'Build.gs').map((f) => fs.readFileSync(path.join(ROOT, 'gas', f), 'utf8'))
  .concat(['docs/assets/app.js', 'docs/assets/learn.js', 'docs/assets/map.js', 'docs/index.html', 'docs/learn.html', 'engine/game.js'].filter((f) => fs.existsSync(path.join(ROOT, f))).map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8')));
const BUILD = sha(buildInputs.join('\n')).slice(0, 12);
fs.writeFileSync(path.join(ROOT, 'gas/Build.gs'), `// 由 tools/build.mjs 產生；請勿手改。\nvar PQ_BUILD_SHA = '${BUILD}';\n`);
const cfgPath = path.join(ROOT, 'docs/data/site_config.json');
const prevCfg = fs.existsSync(cfgPath) ? JSON.parse(fs.readFileSync(cfgPath, 'utf8')) : {};
fs.writeFileSync(cfgPath, JSON.stringify({ backend_url: prevCfg.backend_url || '', test_backend_url: prevCfg.test_backend_url || '', build: BUILD, engine_version: require('../engine/core.js').ENGINE_VERSION }, null, 1) + '\n');
log.push({ build: BUILD });
const present = fs.readdirSync(path.join(ROOT, 'gas')).filter((f) => f.endsWith('.gs')).sort();
if (JSON.stringify([...BUNDLE_ORDER].sort()) !== JSON.stringify(present)) throw new Error('gas/*.gs 與打包清單不一致：' + present.join(','));
const parts = BUNDLE_ORDER.map((f) => `\n// ===== ${f} =====\n` + fs.readFileSync(path.join(ROOT, 'gas', f), 'utf8'));
const bundle = `/** @OnlyCurrentDoc */\n// 藥師里程島 後端單檔（由 tools/build.mjs 自 gas/*.gs 依序合併產生；請勿手改，改 gas/ 後重新建置）\n` + parts.join('');
fs.mkdirSync(path.join(ROOT, 'gas_bundle'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'gas_bundle/PharmaQuest_backend.gs'), bundle);
log.push({ bundle: 'gas_bundle/PharmaQuest_backend.gs', files: BUNDLE_ORDER, sha256: sha(bundle) });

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
console.log(JSON.stringify(log, null, 1));
