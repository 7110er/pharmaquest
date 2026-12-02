// S8 介面 Gate（R0）＋ S2 UI consumer ＋ 附件 B 逐字顯示 ＋ 無摘要／無儲存
// 需要：本機靜態伺服器 PQ_BASE、PQ_TABLES（儲存庫外，用於偵測原文／摘要外洩）、PQ_AXE（axe-core 路徑）
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');

const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.PQ_BASE || 'http://127.0.0.1:8765/';
const SHOTS = process.env.PQ_SHOTS || path.join(ROOT, 'qa/screenshots');
const AXE = fs.readFileSync(process.env.PQ_AXE, 'utf8');
const TABLES = JSON.parse(fs.readFileSync(process.env.PQ_TABLES, 'utf8')).tables;
const SCHEMA = JSON.parse(fs.readFileSync(path.join(ROOT, 'schema/console_schema_v0.6.json'), 'utf8'));
const APPB = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/data/appendix_b.json'), 'utf8'));
const WIDTHS = [320, 360, 390, 768, 1280, 1440];
const VIEWS = [['map-epa', '#/map?view=epa'], ['map-comp', '#/map?view=competency'], ['list', '#/list'], ['codex-epa', '#/codex/epa'], ['codex-comp', '#/codex/comp'], ['codex-ms', '#/codex/ms'], ['search', '#/search?q=PC2'], ['about', '#/about']];
const results = [];
const rec = (id, ok, detail) => results.push({ id, result: ok ? 'PASS' : 'FAIL', detail: String(detail).slice(0, 400) });

// 禁止外顯的私人文字（摘要、原文、站點設計稿等），長度 ≥ 6 才比對以免誤判短詞
const forbidden = [];
Object.values(TABLES).forEach((rows) => rows.forEach((r) => SCHEMA.public_dto_whitelist.forbidden_source_headers.forEach((h) => {
  const v = r[h] === null || r[h] === undefined ? '' : String(r[h]).trim();
  if (v.length >= 6 && v !== '公版未列' && !/^(E\d-[A-Z]+\d?[,、\s]*)+$/.test(v)) forbidden.push({ h, v });
})));

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });

  // --- 多尺寸截圖、無橫向溢出、主控台錯誤、外部請求 ---
  const external = new Set(); const consoleErr = []; let overflow = [];
  for (const w of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    page.on('request', (rq) => { if (!rq.url().startsWith(BASE)) external.add(rq.url()); });
    page.on('console', (m) => { if (m.type() === 'error') consoleErr.push(`${w}:${m.text()}`); });
    page.on('pageerror', (e) => consoleErr.push(`${w}:${e}`));
    for (const [name, hash] of VIEWS) {
      await page.goto(BASE + hash);
      await page.waitForSelector('#view h1');
      await page.waitForTimeout(150);
      const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (ov > 1) overflow.push(`${name}@${w}:+${ov}px`);
      if ([360, 1280].includes(w) || name.startsWith('map')) await page.screenshot({ path: path.join(SHOTS, `${name}_${w}.png`), fullPage: true });
    }
    await ctx.close();
  }
  rec('S8-01 六種寬度（320／360／390／768／1280／1440）× 8 畫面無頁面層級橫向溢出', overflow.length === 0, overflow.join(' ') || '48 組合');
  rec('S8-02 無主控台錯誤', consoleErr.length === 0, consoleErr.join(' | ') || '0');
  rec('S8-03 公開示範頁不連線到任何外部網域（無追蹤器、無 CDN）', external.size === 0, [...external].join(' ') || '0');

  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();

  // --- S2 UI consumer：每個目錄欄位都有畫面消費 ---
  await page.goto(BASE + '#/map?view=epa'); await page.waitForSelector('.island');
  const islands = await page.$$eval('.island', (n) => n.length);
  const cubes = await page.$$eval('.island .cube', (n) => n.length);
  rec('S2-UI-01 EPA 群島：8 座島、55 個站方塊', islands === 8 && cubes === 55, `${islands} 島／${cubes} 站`);
  await page.goto(BASE + '#/map?view=competency'); await page.waitForSelector('.route');
  const nodes = await page.$$eval('.route .node', (n) => n.length);
  const voids = await page.$$eval('.route td.void', (n) => n.length);
  rec('S2-UI-02 能力航線：55 站、65 格非對應（15×8）', nodes === 55 && voids === 65, `${nodes}／${voids}`);
  await page.goto(BASE + '#/list'); await page.waitForSelector('.tbl tbody tr');
  rec('S2-UI-03 清單：55 列', (await page.$$eval('.tbl tbody tr', (n) => n.length)) === 55, 'rows');
  await page.goto(BASE + '#/codex/ms'); await page.waitForSelector('.ms', { state: 'attached' });
  rec('S2-UI-04 圖鑑里程碑：143 項', (await page.$$eval('.ms', (n) => n.length)) === 143, 'ms');
  await page.goto(BASE + '#/codex/epa'); await page.waitForSelector('.card');
  rec('S2-UI-05 圖鑑 EPA：8 張', (await page.$$eval('.card', (n) => n.length)) === 8, 'epa');
  await page.goto(BASE + '#/codex/comp'); await page.waitForSelector('.card');
  rec('S2-UI-06 圖鑑次核心能力：15 張', (await page.$$eval('.card', (n) => n.length)) === 15, 'comp');
  const playable = await page.evaluate(() => document.querySelectorAll('[data-action="play"], a[href*="play"], button[data-case]').length);
  rec('S2-UI-07 未審站不可玩：任何畫面都沒有開始關卡的入口', playable === 0, String(playable));

  // R0.1-B（RQ-025／027／028）：學習站直達、搜尋精確定位、非法網址
  await page.goto(BASE + '#/station/E1-PC2'); await page.waitForSelector('h1:has-text("E1-PC2")');
  rec('UI-R01B-01 學習站詳細頁可直達（RQ-025）', /用藥合理性評估|PC2/.test(await page.textContent('#view')), '');
  await page.goto(BASE + '#/search?q=MS14'); await page.waitForSelector('.res a');
  await page.click('.res a'); await page.waitForSelector('.focus-hit', { state: 'attached' });
  rec('UI-R01B-02 搜尋結果精確定位到該里程碑（RQ-027）', (await page.getAttribute('.focus-hit', 'id')) === 'ms-14', await page.getAttribute('.focus-hit', 'id'));
  await page.goto(BASE + '#/nowhere'); await page.waitForSelector('h1');
  rec('UI-R01B-03 未知路由顯示找不到頁面而非地圖（RQ-028）', /找不到/.test(await page.textContent('h1')), await page.textContent('h1'));
  await page.goto(BASE + '#/list?epa=99'); await page.waitForSelector('.tbl tbody tr');
  rec('UI-R01B-04 非法篩選值被忽略並告知，不顯示 0 列（RQ-028）', /篩選值無效/.test(await page.textContent('#view')) && (await page.$$eval('.tbl tbody tr', (n) => n.length)) === 55, '');
  const mobp = await browser.newPage({ viewport: { width: 360, height: 800 } });
  await mobp.goto(BASE + "#/map?view=competency"); await mobp.waitForSelector(".route-card");
  rec('UI-R01B-05 手機能力航線改為能力卡且 55 站皆可點（RQ-024）', (await mobp.$$eval(".route-card .node", (n) => n.length)) === 55, '');
  await mobp.close();

  // consumer 突變測試：目錄少一站時，上方 consumer 檢查必須能偵測
  const mctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await mctx.route('**/data/public_catalog.json', async (route) => {
    const body = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/data/public_catalog.json'), 'utf8'));
    body.stations = body.stations.slice(1);
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
  const mp = await mctx.newPage();
  await mp.goto(BASE + '#/map?view=competency'); await mp.waitForSelector('.route');
  const mnodes = await mp.$$eval('.route .node', (n) => n.length);
  rec('S2-UI-08 突變：目錄刪一站後 consumer 計數改變（檢查有效，非假綠）', mnodes === 54, String(mnodes));
  await mctx.close();

  // --- 附件 B 逐字（頁尾＋使用前請先閱讀頁） ---
  await page.goto(BASE + '#/about'); await page.waitForSelector('[data-testid="appendix-b-main"] li');
  const mainItems = await page.$$eval('[data-testid="appendix-b-main"] li', (n) => n.map((x) => x.textContent));
  const footItems = await page.$$eval('#disclaimer-list li', (n) => n.map((x) => x.textContent));
  const title = await page.$eval('#h-about', (n) => n.textContent);
  rec('S8-AB-01 附件 B 標題與 6 點於「使用前請先閱讀」頁逐字顯示', title === APPB.title && JSON.stringify(mainItems) === JSON.stringify(APPB.items), `${mainItems.length} 點`);
  rec('S8-AB-02 附件 B 6 點於每頁頁尾逐字顯示', JSON.stringify(footItems) === JSON.stringify(APPB.items), `${footItems.length} 點`);

  // --- 任何畫面都沒有摘要或原文 ---
  const leaks = [];
  for (const [name, hash] of VIEWS.concat([['search-ms', '#/search?q=14'], ['search-epa', '#/search?q=處方評估']])) {
    await page.goto(BASE + hash); await page.waitForSelector('#view h1');
    const txt = await page.evaluate(() => document.body.innerText);
    forbidden.forEach((f) => { if (txt.includes(f.v)) leaks.push(`${name}:${f.h}:${f.v.slice(0, 20)}`); });
  }
  // 逐島、逐格點開面板後再掃
  await page.goto(BASE + '#/map?view=epa'); await page.waitForSelector('.island');
  let panelText = '';
  for (let i = 0; i < 8; i++) { await page.locator('.island').nth(i).click(); panelText += await page.$eval('.map-panel', (n) => n.innerText); }
  await page.goto(BASE + '#/map?view=competency'); await page.waitForSelector('.node');
  const nn = await page.$$eval('.node', (n) => n.length);
  for (let i = 0; i < nn; i++) { await page.locator('.node').nth(i).click(); panelText += await page.$eval('.map-panel', (n) => n.innerText); }
  forbidden.forEach((f) => { if (panelText.includes(f.v)) leaks.push(`panel:${f.h}:${f.v.slice(0, 20)}`); });
  rec('S8-SUM-01 所有畫面（含 8 島與 55 站面板）不含任何摘要、原文、站點設計稿文字', leaks.length === 0, leaks.slice(0, 5).join(' | ') || `比對 ${forbidden.length} 段禁止文字`);

  // --- 搜尋 ---
  const q = async (s) => { await page.goto(BASE + '#/search?q=' + encodeURIComponent(s)); await page.waitForSelector('.count'); return page.$eval('.count', (n) => n.textContent); };
  rec('S8-SR-01 搜尋 MS14 → 1 筆里程碑', (await q('MS14')) === '找到 1 筆', await q('MS14'));
  rec('S8-SR-02 搜尋「處方評估」→ EPA1', (await page.goto(BASE + '#/search?q=' + encodeURIComponent('處方評估')), await page.waitForSelector('.res'), (await page.$eval('.res', (n) => n.innerText)).includes('EPA 1')), 'EPA1');
  rec('S8-SR-03 搜尋 e6-pc4（小寫）→ 站點 E6-PC4', (await page.goto(BASE + '#/search?q=e6-pc4'), await page.waitForSelector('.res'), (await page.$eval('#view', (n) => n.innerText)).includes('E6-PC4')), 'E6-PC4');
  rec('S8-SR-04 查無結果有明確文案', (await q('zzzz')).includes('找不到'), await q('zzzz'));
  rec('S8-SR-05 搜尋結果無「null」等空值字樣', !(await page.$eval('#view', (n) => n.innerText)).includes('null'), 'null');

  // --- 鍵盤操作 ---
  await page.goto(BASE + '#/map?view=epa'); await page.waitForSelector('.island');
  await page.focus('.island[data-epa="6"]');
  await page.keyboard.press('Enter');
  const panelH = await page.$eval('.map-panel h2', (n) => n.textContent).catch(() => '');
  rec('S8-KB-01 Tab 到島嶼後按 Enter 開啟面板', panelH.startsWith('EPA 6'), panelH);
  await page.goto(BASE + '#/list'); await page.waitForSelector('#f-epa');
  await page.focus('#f-epa'); await page.selectOption('#f-epa', '5');
  await page.waitForFunction(() => document.querySelectorAll('.tbl tbody tr').length === 9);
  const focusId = await page.evaluate(() => document.activeElement && document.activeElement.id);
  rec('S8-KB-02 清單篩選後焦點留在同一控制項、EPA5 為 9 站', focusId === 'f-epa', focusId);
  await page.goto(BASE); await page.keyboard.press('Tab');
  const skip = await page.evaluate(() => document.activeElement && document.activeElement.textContent);
  rec('S8-KB-03 第一個 Tab 為「跳到主要內容」', skip === '跳到主要內容', skip);
  const small = await page.$$eval('.mainnav a, .seg-btn, .node, .btn, select, a.ext', (els) => els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.height < 44 || r.width < 44); }).map((e) => e.textContent.trim().slice(0, 12)));
  rec('S8-KB-04 核心按鈕目標尺寸 ≥ 44×44 px', small.length === 0, small.join('、') || 'ok');

  // --- 無儲存、無 Cookie ---
  await page.goto(BASE + '#/codex/ms?comp=PC2');
  const store = await page.evaluate(async () => ({ ls: localStorage.length, ss: sessionStorage.length, cookie: document.cookie, idb: indexedDB.databases ? (await indexedDB.databases()).length : 'NA' }));
  rec('S8-PRIV-01 瀏覽全部畫面後 localStorage／sessionStorage／IndexedDB／Cookie 皆為空', store.ls === 0 && store.ss === 0 && store.cookie === '' && (store.idb === 0 || store.idb === 'NA'), JSON.stringify(store));

  // --- axe-core（WCAG 2.0/2.1/2.2 A、AA 自動可檢部分） ---
  // CSP 禁止內嵌腳本（正確行為），axe 檢查用獨立情境略過 CSP 注入
  const axeOut = [];
  const actx = await browser.newContext({ bypassCSP: true });
  const ap = await actx.newPage();
  for (const [name, hash] of VIEWS) {
    for (const w of [360, 1280]) {
      await ap.setViewportSize({ width: w, height: 900 });
      await ap.goto(BASE + hash); await ap.waitForSelector('#view h1');
      await ap.addScriptTag({ content: AXE });
      const r = await ap.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })).violations.map((v) => `${v.id}(${v.nodes.length})`));
      if (r.length) axeOut.push(`${name}@${w}:${r.join(',')}`);
    }
  }
  await actx.close();
  rec('S8-A11Y-01 axe-core WCAG 2.2 A/AA 自動規則 0 違規（8 畫面 × 2 寬度）', axeOut.length === 0, axeOut.join(' | ') || '0');

  // --- 效能（實驗室數據；不可宣稱實際使用數據） ---
  const pctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pp = await pctx.newPage();
  const cdp = await pctx.newCDPSession(pp);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  let bytes = 0; pp.on('response', async (r) => { try { bytes += (await r.body()).length; } catch {} });
  await pp.addInitScript(() => {
    window.__lcp = 0; window.__cls = 0;
    new PerformanceObserver((l) => { const e = l.getEntries(); window.__lcp = e[e.length - 1].startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; }); }).observe({ type: 'layout-shift', buffered: true });
  });
  await pp.goto(BASE + '#/map?view=epa', { waitUntil: 'networkidle' });
  await pp.waitForTimeout(500);
  const perf = await pp.evaluate(() => ({ lcp: Math.round(window.__lcp), cls: Number(window.__cls.toFixed(3)) }));
  rec('S8-PERF-01 實驗室 LCP ≤ 2500 ms（390 寬、4× CPU 降速、約 1.6 Mbps／150 ms 延遲）', perf.lcp > 0 && perf.lcp <= 2500, `${perf.lcp} ms`);
  rec('S8-PERF-02 實驗室 CLS ≤ 0.1', perf.cls <= 0.1, String(perf.cls));
  rec('S8-PERF-03 首頁傳輸量 ≤ 300 KiB（未壓縮）', bytes <= 300 * 1024, `${(bytes / 1024).toFixed(1)} KiB`);
  await pctx.close();

  await browser.close();
  const outPath = process.env.PQ_OUT || path.join(ROOT, 'qa/s8_ui_results.json');
  fs.writeFileSync(outPath, JSON.stringify({ run_at: new Date().toISOString(), base: BASE, results, not_tested: ['INP（需真實互動，實驗室無法代表）', '實際使用數據（field）LCP／INP／CLS', '螢幕報讀器實機（NVDA／VoiceOver）', '真人試玩（H2 手冊附觀察表）', 'Safari／iOS／Android 實機'] }, null, 1));
  console.log(results.map((r) => `${r.result}  ${r.id}｜${r.detail}`).join('\n'));
  process.exit(results.every((r) => r.result === 'PASS') ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(2); });
