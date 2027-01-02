// 整版退回的演練：真的舊網站（紙島之前，程式沒有改）＋真的新後端（紙島關著）。在 jsdom 裡用畫面操作登入、病例、匯出、刪除。
// 需要：PQ_NODE_MODULES（jsdom）、PQ_ROLLBACK＝上線包的 09_退回包（預設找 ../09_退回包）；沒有就標 SKIP
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { webcrypto } = require('node:crypto');
const { ROOT, SKIP, isles, base, user, list, invite, rowsOf } = require('./harness/isles_env.cjs');
let JSDOM = null;
for (const d of [process.env.PQ_NODE_MODULES, path.join(ROOT, 'node_modules')]) if (d && !JSDOM) try { ({ JSDOM } = require(path.join(d, 'jsdom'))); } catch (e) { /* 換下一個 */ }
const PACK = process.env.PQ_ROLLBACK || path.join(ROOT, '../09_退回包'), dir = (v) => path.join(PACK, `網站_告知書第${v}版`);
const skip = SKIP || (JSDOM ? false : 'NOT_TESTED：沒有 jsdom') || (fs.existsSync(dir(4)) ? false : 'NOT_TESTED：沒有 09_退回包');
const S = (ms) => new Promise((r) => setTimeout(r, ms));

function open(gas, site, files) {
  const D = site, rd = (p) => fs.readFileSync(path.join(D, p), 'utf8'), errs = [], saved = [];
  // learn.js 沒有 import，直接當一般程式放進來；engine 兩檔照原順序
  const html = rd('learn.html').replace(/<script[^>]*><\/script>/g, '').replace(/<link[^>]*>/g, '').replace('</body>', () => ['engine/core.js', 'engine/game.js', 'assets/learn.js'].map((f) => `<script>${rd(f)}</script>`).join('') + '</body>');
  const w = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/learn.html', beforeParse(w) {
    w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {} }); w.confirm = () => true; w.prompt = () => 'DELETE';
    Object.defineProperty(w, 'crypto', { value: webcrypto }); w.TextEncoder = TextEncoder; w.addEventListener('error', (e) => errs.push(e.message)); w.addEventListener('unhandledrejection', (e) => errs.push(String(e.reason)));
    w.URL.createObjectURL = (b) => { saved.push(b); return 'blob:x'; }; w.URL.revokeObjectURL = () => {};
    w.fetch = async (u, o) => { if (/^https:/.test(u)) { const r = gas.doPost(o.body); return { ok: true, json: async () => JSON.parse(JSON.stringify(r)) }; } if (files && files[u]) return { ok: true, json: async () => JSON.parse(files[u]) }; const p = path.join(D, u); return fs.existsSync(p) ? { ok: true, json: async () => JSON.parse(fs.readFileSync(p, 'utf8')) } : { ok: false, json: async () => ({}) }; };
    w.open = () => ({ close() {}, location: { set href(u) { const q = new URL(u).searchParams; gas.google.sub = 'back'; gas.google.email = 'back@example.com'; const code = gas.google.authorize(q); setTimeout(() => w.dispatchEvent(new w.MessageEvent('message', { origin: w.location.origin, data: { type: 'pq-oauth', code, state: q.get('state') } })), 1); } } });
  } }).window;
  const text = () => w.document.getElementById('view').textContent, btn = (t) => [...w.document.querySelectorAll('#view button, #view a')].find((b) => b.textContent.includes(t));
  const until = async (f, what) => { for (let i = 0; i < 400; i++) { if (f()) return; await S(5); } assert.fail('等不到：' + what + '｜' + text().slice(0, 300) + '｜' + errs.join('；')); };
  return { w, text, btn, until, errs, saved, press: async (t) => { await until(() => btn(t), '按鈕 ' + t); btn(t).click(); await S(3); } };
}

for (const v of ['3', '4']) test(`BACK-0${v} 退回網站（告知書第 ${v} 版）配新後端、紙島關著：登入、走完病例、匯出（含紙島紀錄）、刪除都能用`, { skip }, async () => {
  const gas = isles(), C = gas.ctx; user(gas, 'back').run('E1-SBP2', 1);   // 退回之前已經玩過紙島的人
  assert.equal(C.pqIslesSwitch_(false).ok, true); gas.setSetting('privacy_notice_version', v); gas.setSetting('privacy_approved_version', v); gas.setSetting('login_mode', '授權名單'); list(gas, 'back@example.com', '學員');
  const p = open(gas, dir(v)); await p.until(() => p.btn('Google'), '登入頁'); assert.match(p.text(), new RegExp(`第 ${v} 版`)); assert.equal(p.btn('Google').disabled, false, '登入按鈕要能按');
  p.w.document.getElementById('agree').checked = true; await p.press('以 Google 帳號登入'); await p.until(() => /今日值班/.test(p.text()) && p.btn('接下任務'), '登入後的首頁');
  p.w.location.hash = 'case/' + encodeURIComponent('TST-1@1'); await p.press('開始任務'); await p.press('查'); await p.press('對'); await p.press('略過'); await p.until(() => rowsOf(gas, '嘗試').length === 1, '交卷'); await p.until(() => /3|★/.test(p.text()) && !/送出中/.test(p.text()), '任務報告');
  p.w.location.hash = 'records'; await p.press('匯出'); await p.until(() => p.saved.length, '匯出檔'); const ex = JSON.parse(await new Promise((ok) => { const f = new p.w.FileReader(); f.onload = () => ok(f.result); f.readAsText(p.saved[0]); })); assert.equal(ex.attempts.length, 1); assert.equal(ex.isles.runs.length, 1, '紙島紀錄仍在匯出檔裡');
  const me = ex.person.person_id; await p.press('刪除'); await S(5); const i = p.w.document.querySelector('#view input[type=text]'); if (i) { i.value = '刪除'; i.dispatchEvent(new p.w.Event('input', { bubbles: true })); }
  for (let k = 0; k < 3 && rowsOf(gas, '人員').length; k++) { const b = [...p.w.document.querySelectorAll('#view button')].filter((x) => /刪除/.test(x.textContent) && !x.disabled).at(-1); if (b) b.click(); await S(20); }
  assert.equal(rowsOf(gas, '人員').length, 0, p.text().slice(0, 300)); assert.ok(!gas.ss.getSheets().some((s) => JSON.stringify(s.data).includes(me)), '紙島分頁也要清乾淨'); assert.deepEqual(p.errs, []); p.w.close();
});

test('LEARN-BUSY 病例練習頁：交卷時後端忙碌，顯示「再送一次」；按了就存到，只算一次', { skip: SKIP || !JSDOM }, async () => {
  const gas = base(), C = gas.ctx, real = C.LockService.getScriptLock, p = open(gas, path.join(ROOT, 'docs'), { 'data/appendix_a.json': fs.readFileSync(path.join(ROOT, 'ops/notices/4_草稿.json'), 'utf8') }); gas.setSetting('login_mode', '授權名單'); list(gas, 'back@example.com', '學員');
  await p.until(() => p.btn('Google'), '登入頁'); p.w.document.getElementById('agree').checked = true; await p.press('以 Google 帳號登入'); await p.until(() => p.btn('接下任務'), '首頁'); p.w.location.hash = 'case/' + encodeURIComponent('TST-1@1'); await p.press('開始任務'); await p.press('查'); await p.press('對');
  C.LockService.getScriptLock = () => ({ waitLock() { throw new Error('timeout'); }, releaseLock() {} }); await p.press('略過'); await p.until(() => /現在很多人同時送，等幾秒再按一次/.test(p.text()), '忙碌說明'); assert.equal(rowsOf(gas, '嘗試').length, 0);
  C.LockService.getScriptLock = real; await p.press('再送一次'); await p.until(() => rowsOf(gas, '嘗試').length === 1 && !/送出中|很多人/.test(p.text()), '存到'); assert.deepEqual(p.errs, []); p.w.close();
});

test('BACK-05 退回包只換了兩個資料檔；建置碼和新後端相同；舊網站原樣放回去會被擋下（所以才需要退回包）', { skip }, async () => {
  const gas = base(), cfg = (v) => JSON.parse(fs.readFileSync(path.join(dir(v), 'data/site_config.json'), 'utf8')); assert.equal(cfg(3).build, gas.ctx.PQ_BUILD_SHA); assert.equal(cfg(4).build, gas.ctx.PQ_BUILD_SHA); assert.ok(!fs.existsSync(path.join(dir(4), 'isles.html')));
  const a = open(gas, dir(4), { 'data/site_config.json': JSON.stringify(Object.assign(cfg(4), { build: 'eead5b0ed3bb' })) }); await a.until(() => /系統更新中/.test(a.text()), '建置碼不同就暫停'); a.w.close();
  const b = open(gas, dir(3)); await b.until(() => b.btn('Google'), '登入頁'); assert.equal(b.btn('Google').disabled, true, '告知書版本放錯，按鈕是灰的'); b.w.close(); assert.ok(invite);
});
