// LOCAL_MOCK 端到端：真實的 docs/connect.html ＋ 真實的 gas/*.gs，但 Sheets 與 Google 端點為模擬。
// 目的：H1 前先在本機抓錯；結果不得作為 H1 PASS。
// 需要：PQ_TEMPLATE_VALUES（範本快取值 JSON，儲存庫外）、PQ_PY_MIGRATED（Python 離線遷移輸出 xlsx，儲存庫外）、本機靜態伺服器 PQ_BASE（預設 http://127.0.0.1:8765/）
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const { createGas } = require('./harness/gas_mock.cjs');

const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.PQ_BASE || 'http://127.0.0.1:8765/';
const MOCK_URL = 'https://script.google.com/macros/s/MOCK_DEPLOYMENT_0123456789abcdef/exec';
const results = [];
const rec = (id, ok, detail) => { results.push({ id, result: ok ? 'PASS' : 'FAIL', detail }); };

(async () => {
  const tv = JSON.parse(fs.readFileSync(process.env.PQ_TEMPLATE_VALUES, 'utf8'));
  const gas = createGas({ root: ROOT, templateValues: tv, props: { OAUTH_CLIENT_SECRET: 'mock-secret', PERSON_ID_HMAC_KEY: crypto.randomBytes(32).toString('hex') } });

  // 1. GAS 遷移：試跑→執行→重跑零變更
  const dry = gas.migrate(false);
  const done = gas.migrate(true);
  const again = gas.migrate(false);
  rec('MOCK-MIG-01 GAS 遷移無錯誤', done.errors.length === 0, JSON.stringify(done.summary));
  rec('MOCK-MIG-02 GAS 試跑與執行的變更數相同', JSON.stringify(dry.summary) === JSON.stringify(done.summary), JSON.stringify(dry.summary));
  rec('MOCK-MIG-03 GAS 重跑零變更', again.changes.length === 0, String(again.changes.length));

  // 2. 與 Python 離線遷移逐表比對表頭與設定
  const py = JSON.parse(execFileSync('python3', ['-I', '-c', `
import openpyxl,json,sys
wb=openpyxl.load_workbook(sys.argv[1])
h={ws.title:[c.value for c in ws[1] if c.value is not None] for ws in wb.worksheets}
s={r[0]:(None if r[1] is None else str(r[1])) for r in wb['設定'].iter_rows(min_row=2,values_only=True) if r and r[0]}
print(json.dumps({'headers':h,'settings':s},ensure_ascii=False))`, process.env.PQ_PY_MIGRATED], { encoding: 'utf8' }));
  const gasHeaders = Object.fromEntries(gas.ss.getSheets().map((s) => [s.name, (s.data[0] || []).filter((v) => v !== '' && v !== null)]));
  const sheetNamesEq = JSON.stringify(Object.keys(gasHeaders).sort()) === JSON.stringify(Object.keys(py.headers).sort());
  rec('MOCK-MIG-04 GAS 與 Python 遷移後分頁集合相同', sheetNamesEq, `${Object.keys(gasHeaders).length} vs ${Object.keys(py.headers).length}`);
  const diffs = Object.keys(py.headers).filter((n) => JSON.stringify(gasHeaders[n]) !== JSON.stringify(py.headers[n]));
  rec('MOCK-MIG-05 GAS 與 Python 遷移後每張分頁表頭逐欄相同', diffs.length === 0, diffs.join(',') || '31 張全同');
  const gs = Object.fromEntries(gas.ss.getSheetByName('設定').data.slice(1).filter((r) => r[0]).map((r) => [r[0], typeof r[1] === 'boolean' ? (r[1] ? 'TRUE' : 'FALSE') : String(r[1])]));
  const sdiff = Object.keys(py.settings).filter((k) => (py.settings[k] || '') !== (gs[k] || ''));
  rec('MOCK-MIG-06 GAS 與 Python 遷移後設定值相同', sdiff.length === 0, sdiff.join(',') || `${Object.keys(py.settings).length} 項全同`);

  // 3. 本機設定：用 mock 用戶端與本機回呼網址
  gas.setSetting('oauth_client_id', gas.google.clientId);
  gas.setSetting('h1_probe_enabled', 'TRUE');   // H1 預演需開啟探針（正式控制台預設 FALSE）
  gas.setSetting('oauth_redirect_uri', `${BASE}oauth-callback.html`);
  const v = gas.verify();
  const vf = v.results.filter((r) => r.result === 'FAIL');
  rec('MOCK-VER-01 pqVerify_ 全部非 INFO 項目 PASS', vf.length === 0, vf.map((r) => `${r.check_id}:${r.actual}`).join(';') || `${v.results.length} 項`);
  const local = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/data/public_catalog.json'), 'utf8'));
  const v51 = v.results.find((r) => r.check_id === 'V51');
  rec('MOCK-VER-02 GAS 由試算表重建的目錄摘要碼＝網站 public_catalog.json', v51 && v51.actual === local.catalog_digest, `${v51 && v51.actual} vs ${local.catalog_digest}`);
  rec('MOCK-API-01 doGet 健康檢查不含秘密', !JSON.stringify(gas.doGet()).includes('mock-secret'), JSON.stringify(gas.doGet()));

  // 4. Playwright：真實連通測試頁 → 模擬後端／Google
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const context = await browser.newContext();
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE.replace(/\/$/, '') });
  await context.route(/^https:\/\/script\.google\.com\/macros\/s\/MOCK_DEPLOYMENT_[^/]+\/exec$/, async (route) => {
    const out = gas.doPost(route.request().postData() || '');
    await route.fulfill({ status: 200, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' }, body: JSON.stringify(out) });
  });
  await context.route(/^https:\/\/accounts\.google\.com\/o\/oauth2\/v2\/auth\?/, async (route) => {
    const q = new URL(route.request().url()).searchParams;
    const code = gas.google.authorize(q);
    const to = `${q.get('redirect_uri')}?state=${encodeURIComponent(q.get('state'))}&code=${encodeURIComponent(code)}&scope=openid%20email`;
    await route.fulfill({ status: 302, headers: { location: to } });
  });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  await page.goto(`${BASE}connect.html`);
  await page.fill('#backend', MOCK_URL);
  await page.dispatchEvent('#backend', 'change');
  const runAndWait = async (btn, outSel, minLines) => {
    await page.click(btn);
    await page.waitForFunction(([sel, n]) => document.querySelectorAll(`${sel} p`).length >= n, [outSel, minLines], { timeout: 30000 });
    await page.waitForFunction((b) => !document.querySelector(b).disabled, btn, { timeout: 30000 });
  };
  await runAndWait('#btn-ping', '#out-ping', 10);
  await runAndWait('#btn-neg', '#out-neg', 6);
  await runAndWait('#btn-login', '#out-login', 3);
  await page.waitForFunction(() => /person_id 可計算/.test(document.getElementById('out-login').textContent), null, { timeout: 30000 });
  await runAndWait('#btn-replay', '#out-login', 1);
  await runAndWait('#btn-reuse', '#out-login', 1);
  await runAndWait('#btn-nonce', '#out-login', 1);
  await page.waitForFunction(() => /nonce 檢查應為/.test(document.getElementById('out-login').textContent), null, { timeout: 30000 });
  await runAndWait('#btn-badstate', '#out-login', 1);
  await page.waitForTimeout(300);
  const report = await page.$eval('#report', (t) => t.value);
  await page.screenshot({ path: process.env.PQ_SHOT || '/tmp/h1_mock.png', fullPage: true });
  await browser.close();

  const lines = report.split('\n');
  const fails = lines.filter((l) => l.startsWith('FAIL '));
  // 預期的 FAIL：無（模擬環境下 redirect_uri 已改為本機）
  rec('MOCK-UI-01 連通測試頁全部檢查 PASS（模擬後端）', fails.length === 0, fails.join(' | ') || `${lines.filter((l) => l.startsWith('PASS ')).length} 項 PASS`);
  rec('MOCK-UI-02 回報內容不含後端網址、授權碼、密鑰、sub 或 email', !/MOCK_DEPLOYMENT|4\/0Mock|mock-secret|112233445566|tester@example/.test(report), 'scan');
  rec('MOCK-UI-03 頁面無主控台錯誤', consoleErrors.length === 0, consoleErrors.join(' | '));
  const sess = gas.ss.getSheetByName('工作階段').data;
  const personSheet = gas.ss.getSheetByName('人員').data;
  rec('MOCK-PRIV-01 探針未寫入人員分頁', personSheet.length === 1, String(personSheet.length));
  rec('MOCK-PRIV-02 工作階段分頁只有 challenge 列，且無 sub／email', sess.slice(1).every((r) => r[0] === 'challenge') && !JSON.stringify(sess).match(/112233445566|tester@example/), `${sess.length - 1} 列`);

  const outPath = process.env.PQ_OUT || path.join(ROOT, 'qa/h1_local_mock_results.json');
  fs.writeFileSync(outPath, JSON.stringify({ kind: 'LOCAL_MOCK（非 H1 實測）', run_at: new Date().toISOString(), results, report_lines: lines.length }, null, 1));
  console.log(results.map((r) => `${r.result}  ${r.id}｜${r.detail}`).join('\n'));
  process.exit(results.every((r) => r.result === 'PASS') ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(2); });
