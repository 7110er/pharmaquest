// LOCAL_MOCK 端到端：真實的 docs/learn.html＋真實的 gas/*.gs（模擬 Sheets 與 Google 端點）。
// 流程：未開放畫面 → 開放 → 告知同意＋邀請碼登入 → 練習一份抽象測試病例 → 伺服器計分 → 匯出 → 刪除。
// 病例為測試專用抽象內容，不含臨床資訊。結果不得作為 H2 真人測試。
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const { createGas } = require('./harness/gas_mock.cjs');

const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.PQ_BASE || 'http://127.0.0.1:8765/';
const AXE = process.env.PQ_AXE;
const HMAC = crypto.randomBytes(32).toString('hex');
const results = [];
const rec = (id, ok, detail) => { results.push({ id, result: ok ? 'PASS' : 'FAIL', detail: String(detail || '') }); };
const CASE = { case_id: 'TST-1', version: 1, family_id: 'TST', title: '測試病例（抽象）', station_ids: ['E1-PC2'], stem: ['抽象測試題幹'], author: '內部', initial_node: 'A',
  nodes: [{ id: 'A', prompt: '請選擇', actions: [{ id: 'CHK', label: '查證甲', kind: 'check', feedback: '甲已查證', next: 'A', guard: { not: { done: 'CHK' } } }, { id: 'OK', label: '選項正確', kind: 'correct', feedback: '正確', next: 'M' }, { id: 'BAD', label: '選項錯誤', kind: 'critical', feedback: '錯誤', next: 'END' }] },
    // C02–C05 呈現型別（RQ-042）：動作代碼與計分不變，只改畫面
    { id: 'M', ui: 'match', prompt: '核對', groups: { g1: '項目甲' }, actions: [{ id: 'M1', group: 'g1', slot: '相符', label: '相符', kind: 'correct', next: 'V' }, { id: 'M2', group: 'g1', slot: '不符', label: '不符', kind: 'error', feedback: '後果甲', next: 'V' }] },
    { id: 'V', ui: 'conversation', speaker: '角色乙', line: '台詞乙', prompt: '回應', actions: [{ id: 'V1', label: '回應丙', kind: 'correct', next: 'B' }] },
    { id: 'B', ui: 'board', prompt: '決策板', actions: [{ id: 'B1', slot: '欄一', label: '選項丁', kind: 'correct', next: 'T' }] },
    { id: 'T', ui: 'timeline', prompt: '時間軸', groups: { t1: '時點一' }, actions: [{ id: 'T1', group: 't1', slot: '事件戊', label: '事件戊', kind: 'correct', next: 'END' }] },
    { id: 'END', terminal: true, text: '結束' }],
  rules: { required: [['CHK'], ['OK']], critical: ['BAD'] }, key: { required: ['查證甲', '選正確'], acceptable: [], critical: ['選錯誤'] }, sources: ['測試來源'] };

(async () => {
  const gas = createGas({ root: ROOT, templateValues: JSON.parse(fs.readFileSync(process.env.PQ_TEMPLATE_VALUES, 'utf8')), props: { OAUTH_CLIENT_SECRET: 'mock-secret', PERSON_ID_HMAC_KEY: HMAC } });
  gas.migrate(true);
  const C = gas.ctx, T = (n) => C.pqTbl_(n);
  gas.setSetting('oauth_client_id', gas.google.clientId);
  gas.setSetting('oauth_redirect_uri', `${BASE}oauth-callback.html`);
  C.pqAppend_(T('審查者'), { reviewer_id: 'R-CL', '姓名': '臨床甲', '可擔任審查類別': '臨床', '啟用狀態': '啟用' });
  C.pqAppend_(T('審查者'), { reviewer_id: 'R-ED', '姓名': '教學乙', '可擔任審查類別': '教學', '啟用狀態': '啟用' });
  const cases = T('病例'); const row = {}; cases.hdr.forEach((h) => { row[h] = ''; });
  Object.assign(row, { family_id: 'TST', case_id: 'TST-1', version: 1, '內容JSON': JSON.stringify(CASE), case_version_key: 'TST-1@1' });
  row[cases.hdr.find((h) => h.startsWith('狀態'))] = '草稿'; row[cases.hdr.find((h) => h.startsWith('分區'))] = '練習';
  C.pqAppend_(cases, row);

  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  // 主流程用 bypassCSP 以便注入 axe；CSP 本身另以不繞過的 context 驗證（LEARN-13）
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, bypassCSP: true });
  const routeAll = async (ctx) => { await ctx.route(/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/, async (route) => {
    const out = gas.doPost(route.request().postData() || '');
    await route.fulfill({ status: 200, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' }, body: JSON.stringify(out) });
  });
  await context.route(/^https:\/\/accounts\.google\.com\/o\/oauth2\/v2\/auth\?/, async (route) => {
    const q = new URL(route.request().url()).searchParams;
    const code = gas.google.authorize(q);
    await route.fulfill({ status: 302, headers: { location: `${q.get('redirect_uri')}?state=${encodeURIComponent(q.get('state'))}&code=${encodeURIComponent(code)}` } });
  }); };
  await routeAll(context);
  const page = await context.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const axe = async (id) => {
    if (!AXE) { rec(id, false, '未提供 PQ_AXE'); return; }
    await page.addScriptTag({ content: fs.readFileSync(AXE, 'utf8') }).catch(() => null);
    const r = await page.evaluate(async () => (window.axe ? (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map((v) => v.id) : ['axe-not-loaded']));
    rec(id, r.length === 0, r.join(',') || '0 違規');
  };

  // 1. 未開放
  await page.goto(`${BASE}learn.html`);
  await page.waitForSelector('h1');
  const h1 = await page.textContent('h1');
  rec('LEARN-01 未簽核前顯示「尚未開放」且無登入按鈕', /尚未開放/.test(h1) && !(await page.$('text=以 Google 帳號登入')), h1);

  // 2. 開放
  ['platform_owner_name:負責人丙', 'backup_admin_name:備援丁', 'privacy_contact_email:tester@example.com', 'privacy_reply_workdays:10', 'privacy_notice_version:2', 'privacy_approved_version:2',
    'storage_approval_ref:文號', 'golive_approved_by:主任', 'golive_approved_at:2026-12-31', 'maintenance_mode:FALSE', 'free_tier_enabled:TRUE', 'h1_probe_enabled:FALSE']
    .forEach((kv) => { const i = kv.indexOf(':'); gas.setSetting(kv.slice(0, i), kv.slice(i + 1)); });
  C.pqRecordReview_('TST-1@1', '作者戊', 'R-CL', 'R-ED');
  C.pqPublish_(C.pqPublishPlan_(C.pqSettings_()), C.pqSettings_());
  const code = C.pqMakeInvites_(['學員一'], '發放人', C.pqSettings_(), HMAC).items[0].code;
  await page.goto(`${BASE}learn.html`);
  try { await page.waitForSelector('text=以 Google 帳號登入', { timeout: 60000 }); } catch (e) { throw new Error('登入頁未出現：' + (await page.textContent('#view')).slice(0, 300) + '｜閘門未成立：' + JSON.stringify(C.pqGate_(C.pqSettings_()).unmet.map((u) => u.id))); }
  const consent = await page.textContent('.consent');
  rec('LEARN-02 登入前先顯示告知書（含聯絡信箱與第 2 版）', /tester@example\.com/.test(consent) && /第 2 版/.test(consent) && /暫態/.test(consent), consent.length + ' 字');
  await axe('LEARN-A11Y-01 登入頁 axe 0 違規');

  // 3. 未勾同意 → 被拒；勾同意＋邀請碼 → 成功
  await page.fill('#invite', code);
  await page.click('text=以 Google 帳號登入');
  await page.waitForSelector('#login-out .error', { timeout: 20000 });
  rec('LEARN-03 未勾同意時拒絕並提示', /勾選/.test(await page.textContent('#login-out')), await page.textContent('#login-out'));
  rec('LEARN-04 拒絕時未建立人員紀錄', T('人員').rows.filter((r) => r[0]).length === 0, '');
  await page.check('#agree');
  await page.click('text=以 Google 帳號登入');
  await page.waitForSelector('h1:has-text("今日值班")', { timeout: 20000 });
  await page.waitForSelector('.card');
  rec('LEARN-05 同意＋邀請碼登入成功並列出已發布病例', (await page.textContent('.cards')).includes('測試病例'), '');
  await axe('LEARN-A11Y-02 今日值班 axe 0 違規');
  rec('LEARN-14 今日值班列出新任務（RQ-041）', /新任務/.test(await page.textContent('.duty')), '');

  // 4. 任務：簡報 → 查核（資料卡）→ 判斷 → 自評 → 任務報告
  await page.click('.card a.btn');
  await page.waitForSelector('button:has-text("開始任務")');
  await axe('LEARN-A11Y-04 任務簡報 axe 0 違規');
  await page.click('button:has-text("開始任務")');
  await page.waitForSelector('button.choice');
  await page.click('button.choice:has-text("查證甲")');
  rec('LEARN-15 查核後資料卡進入病人資料夾（C01）', (await page.$$eval('.folder .dcard.new', (n) => n.length)) === 1, '');
  await page.click('button.choice:has-text("選項正確")');
  await page.waitForSelector('.bench.ui-match');
  rec('LEARN-20 C02 核對台：依項目分列、選項分欄', (await page.textContent('.bench .mrow-k')) === '項目甲', '');
  await page.click('.bench button:has-text("相符")');
  await page.waitForSelector('.bubble');
  rec('LEARN-21 C04 對話：顯示說話者與台詞', /角色乙：台詞乙/.test(await page.textContent('.bubble')), '');
  await page.click('button.choice:has-text("回應丙")');
  await page.waitForSelector('.board');
  rec('LEARN-22 C03 決策板：依欄位分欄', /欄一/.test(await page.textContent('.board')), '');
  await page.click('.board button:has-text("選項丁")');
  await page.waitForSelector('.bench.ui-timeline');
  rec('LEARN-23 C05 時間軸：依時點分列', (await page.textContent('.bench .mrow-k')) === '時點一', '');
  await axe('LEARN-A11Y-07 互動元件 axe 0 違規');
  await page.click('.bench button:has-text("事件戊")');
  await page.waitForSelector('.conf');
  await page.click('.conf button:has-text("4")');
  await page.waitForSelector('h1:has-text("任務報告")', { timeout: 20000 });
  const res = await page.textContent('.report-t');
  rec('LEARN-06 完成後由伺服器計分顯示「完成全部必要行動」', /完成全部必要行動/.test(res), res);
  rec('LEARN-07 嘗試紀錄 1 筆、狀態 PASS', T('嘗試').rows.filter((r) => r[0]).length === 1 && T('嘗試').rows[0][T('嘗試').col('status')] === 'PASS', '');
  const snap = JSON.parse(T('嘗試').rows[0][T('嘗試').col('context_snapshot')] || '{}');
  rec('LEARN-16 星等由伺服器重播計算並寫入，自評 4 分一併保存（RQ-067）', snap.stars >= 1 && snap.confidence === 4, JSON.stringify(snap));
  rec('LEARN-17 任務報告含覆盤步驟（RQ-065）', (await page.$$eval('.debrief li', (n) => n.length)) === 6, '');
  await axe('LEARN-A11Y-03 任務報告 axe 0 違規');

  // 4b. 探索地圖與我的成長
  await page.click('.gtabs >> text=探索地圖').catch(async () => { await page.goto(page.url().replace(/#.*$/, '#explore')); });
  await page.evaluate(() => { location.hash = 'explore'; });
  await page.waitForSelector('.island', { timeout: 20000 });
  rec('LEARN-18 探索地圖標示已完成學習站（UI01 真實站狀態）', (await page.$$eval('.cube.st-done', (n) => n.length)) >= 1, '');
  await axe('LEARN-A11Y-05 探索地圖 axe 0 違規');
  await page.evaluate(() => { location.hash = 'growth'; });
  await page.waitForSelector('.kpi', { timeout: 20000 });
  const gtxt = await page.textContent('#view');
  rec('LEARN-19 我的成長顯示 K04 四軸與自評校準（分子分母）', /K04-進度/.test(gtxt) && /自評過 1 次/.test(gtxt) && /尚未開放/.test(gtxt), '');
  await axe('LEARN-A11Y-06 我的成長 axe 0 違規');

  // 5. 匯出、刪除
  await page.evaluate(() => { location.hash = 'records'; });
  await page.waitForSelector('text=匯出我的資料');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('button:has-text("匯出我的資料")')]);
  const exported = fs.readFileSync(await dl.path(), 'utf8');
  rec('LEARN-08 匯出檔含學習紀錄與免責聲明、不含 email', /TST-1/.test(exported) && /考核/.test(exported) && !/tester@example/.test(exported), exported.length + ' 位元組');
  await page.click('button:has-text("刪除我的資料")');
  await page.fill('#confirm-del', '刪除');
  await page.click('button:has-text("確認刪除")');
  await page.waitForSelector('h1:has-text("資料已刪除")', { timeout: 20000 });
  rec('LEARN-09 刪除後人員與嘗試清空', T('人員').rows.filter((r) => r[0]).length === 0 && T('嘗試').rows.filter((r) => r[0]).length === 0, '');
  const personal = ['人員', '工作階段', '嘗試', '進度', '邀請碼', '稽核'].map((n) => JSON.stringify(gas.ss.getSheetByName(n).data)).join('');
  rec('LEARN-10 個人相關分頁皆無 email 或 Google sub 原值', !personal.includes('tester@example.com') && !personal.includes('112233445566'), '');

  // 6. 前後端版本不一致 → 暫停登入
  await context.route('**/data/site_config.json', async (route) => { const r = await route.fetch(); const j = await r.json(); j.build = 'deadbeef0000'; await route.fulfill({ json: j }); });
  await page.goto(`${BASE}learn.html`);
  await page.waitForSelector('h1');
  rec('LEARN-11 前後端版本不一致時暫停登入（RQ-061）', /系統更新中/.test(await page.textContent('h1')), await page.textContent('h1'));
  rec('LEARN-12 頁面無主控台錯誤', errs.length === 0, errs.join(' | '));
  const strict = await browser.newContext();
  await routeAll(strict);
  const p2 = await strict.newPage();
  const cspErr = [];
  p2.on('console', (m) => { if (/Content Security Policy/.test(m.text())) cspErr.push(m.text()); });
  await p2.goto(`${BASE}learn.html`);
  await p2.waitForSelector('h1');
  rec('LEARN-13 正式 CSP 下可連後端（不繞過 CSP）', !cspErr.length && /登入練習/.test(await p2.textContent('h1')), cspErr.join(' | ') || await p2.textContent('h1'));
  await strict.close();
  await page.screenshot({ path: process.env.PQ_SHOT || '/tmp/learn.png', fullPage: true });
  await browser.close();
  fs.writeFileSync(process.env.PQ_OUT || path.join(ROOT, 'qa/learn_ui_results.json'), JSON.stringify({ kind: 'LOCAL_MOCK（非 H2 真人測試）', run_at: new Date().toISOString(), results }, null, 1));
  console.log(results.map((r) => `${r.result}  ${r.id}｜${r.detail}`).join('\n'));
  process.exit(results.every((r) => r.result === 'PASS') ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(2); });
