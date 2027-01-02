// 紙島網頁：真的 docs/isles.html＋真的 gas/*.gs（模擬試算表與 Google）。在 jsdom 裡用畫面操作。
// 需要 jsdom：PQ_NODE_MODULES 指向裝有 jsdom 的 node_modules（沒有就標 SKIP）。
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { webcrypto } = require('node:crypto');
const { ROOT, SKIP, isles, base, invite, list, rowsOf, allText } = require('./harness/isles_env.cjs');
let JSDOM = null;
for (const d of [process.env.PQ_NODE_MODULES, path.join(ROOT, 'node_modules')]) if (d && !JSDOM) try { ({ JSDOM } = require(path.join(d, 'jsdom'))); } catch (e) { /* 換下一個 */ }
const skip = SKIP || (JSDOM ? false : 'NOT_TESTED：沒有 jsdom（設定 PQ_NODE_MODULES）');
const opened = [];
const T = (name, fn) => test(name, { skip }, async () => { try { await fn(); } finally { opened.splice(0).forEach((w) => w.close()); } });
const D = path.join(ROOT, 'docs'), rd = (p) => fs.readFileSync(path.join(D, p), 'utf8');
const V4 = fs.readFileSync(path.join(ROOT, 'ops/notices/4_草稿.json'), 'utf8');
const S = (ms) => new Promise((r) => setTimeout(r, ms));

// 開一次網頁。store＝這支手機的 localStorage 內容；net.down＝斷網；o.files＝替換的靜態檔
function page(gas, o) {
  o = o || {}; o.files = Object.assign({ 'data/appendix_a.json': V4 }, o.files);   // 網站換上第 4 版告知書之後的樣子
  const net = { down: false, calls: [] }, errs = [];
  const html = rd('isles.html').replace(/<script[^>]*><\/script>/g, '').replace(/<link[^>]*>/g, '').replace('</body>', () => `<script>${rd('assets/isles-net.js')}</script><script>${rd('assets/isles.js')}</script></body>`);
  const w = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://x.test/isles.html', beforeParse(w) {
    w.FAST = true; w.matchMedia = () => ({ matches: false, addEventListener() {} }); w.scrollTo = () => {};
    w.HTMLElement.prototype.scrollIntoView = () => {}; w.SVGElement.prototype.scrollIntoView = () => {};
    Object.defineProperty(w, 'crypto', { value: webcrypto }); w.TextEncoder = TextEncoder;
    Object.entries(o.store || {}).forEach(([k, v]) => w.localStorage.setItem(k, v));
    w.addEventListener('error', (e) => errs.push(e.message)); w.addEventListener('unhandledrejection', (e) => errs.push(String(e.reason)));
    w.fetch = async (u, opt) => {
      if (/^https:/.test(u)) {
        if (net.down) throw new TypeError('network'); const q = JSON.parse(opt.body); net.calls.push(q.action);
        const r = gas.doPost(opt.body); return { ok: true, json: async () => JSON.parse(JSON.stringify(r)) };
      }
      const f = o.files[u]; if (f) return { ok: true, json: async () => JSON.parse(f) };
      const p = path.join(D, u); return fs.existsSync(p) ? { ok: true, json: async () => JSON.parse(fs.readFileSync(p, 'utf8')) } : { ok: false, json: async () => ({}) };
    };
    // Google 登入視窗：立刻回授權碼，訊息格式與 oauth-callback.js 相同
    w.open = () => ({ close() {}, location: { set href(u) { const q = new URL(u).searchParams; gas.google.sub = net.sub; gas.google.email = net.sub + '@example.com'; const code = gas.google.authorize(q); setTimeout(() => w.dispatchEvent(new w.MessageEvent('message', { origin: net.origin || w.location.origin, data: { type: 'pq-oauth', code, state: q.get('state') } })), 1); } } });
    const blobs = {}; let n = 0; w.URL.createObjectURL = (b) => { const k = 'blob:https://x.test/' + (++n); blobs[k] = b; return k; }; w.URL.revokeObjectURL = () => {};
    const head = w.Element.prototype.append; w.Element.prototype.append = function (...k) { const x = k[0]; if (x && x.tagName === 'SCRIPT' && /^blob:/.test(x.src)) { const f = new w.FileReader(); f.onload = () => { try { w.eval(f.result); x.onload(); } catch (e) { errs.push('包：' + e.message); x.onerror(); } }; f.readAsText(blobs[x.src]); return undefined; } return head.apply(this, k); };
  } }).window;
  opened.push(w);
  const $ = (q) => w.document.querySelector(q), $$ = (q) => [...w.document.querySelectorAll(q)], A = w.__app;
  const text = () => ['#page', '#stage', '#after'].map((q) => $(q).textContent).join('|');
  const until = async (f, what) => { for (let i = 0; i < 400; i++) { if (f()) return; await S(5); } assert.fail('等不到：' + what + '｜' + text().slice(0, 300) + '｜' + errs.join('；')); };
  const press = async (label) => { const b = $$('button').filter((x) => !x.closest('[hidden]')).find((x) => x.textContent.includes(label)); assert.ok(b, '找不到按鈕 ' + label + '｜' + text().slice(0, 300)); b.click(); await S(2); };
  const store = () => Object.fromEntries(Object.keys(w.localStorage).map((k) => [k, w.localStorage.getItem(k)]));
  const login = async (sub, role, agree) => {
    net.sub = sub; A.go('set'); await until(() => $('#agree') || /已登入|還沒|暫停|不同/.test($('#net').textContent), '登入區'); assert.ok($('#agree'), $('#net').textContent.slice(0, 200));
    if (agree !== false) $('#agree').checked = true; if ($('#invite')) $('#invite').value = invite(gas, role); if (/^(教師|管理者)$/.test(role || '')) list(gas, sub + '@example.com', role === '管理者' ? '機構管理者' : role); await press('以 Google 帳號登入');
  };
  const inOk = () => until(() => /已登入/.test(($('#net') || {}).textContent || ''), '登入完成');
  const play = async (id, bad) => { A.go('play', id); await until(() => A.cur && A.cur.P && A.cur.id === id, '打開 ' + id); const P = A.cur.P, d = A.ST[id]; (bad ? d.bad(P.seed, P.opt)[0] : d.best(P.seed, P.opt)).forEach((e) => P.send(e)); await S(5); return P; };
  const sent = () => until(() => !A.DB.d.runs.some((r) => r.u), '送完');
  return { w, $, $$, A, net, errs, text, until, press, store, login, inOk, play, sent, close: () => {} };
}
const clean = (p) => assert.deepEqual(p.errs, []);

T('UI-01 沒登入：55 站都看得到名字，只有示範站能玩；不送任何紀錄', async () => {
  const p = page(isles());
  p.A.DB.d.first = 1; p.A.go('isle', 1); assert.equal(p.$$('.slip').length, 7); assert.equal(p.$$('.slip').filter((x) => x.textContent.includes('登入後開放')).length, 6);
  p.A.go('play', 'E1-PC2'); await p.until(() => p.text().includes('登入後開放'), '擋下'); assert.ok(p.text().includes('去設定頁登入')); assert.equal(p.A.ST['E1-PC2'], undefined);
  await p.play('E1-SBP2'); assert.equal(p.A.DB.d.runs.length, 1); assert.equal(p.A.DB.d.runs[0].who, undefined);
  p.A.go('rule', 2); await S(10); assert.ok(p.text().includes('登入')); p.A.go('teach'); assert.ok(p.text().includes('給教師和管理者'));
  await p.until(() => p.net.calls.length, '連線'); assert.deepEqual(p.net.calls, ['publicInfo']); clean(p); p.close();
});

T('UI-02 登入 → 玩別站 → 送出 → 重新載入仍看得到 → 換一支手機登入也拿得回來', async () => {
  const gas = isles(); let p = page(gas); p.A.DB.d.first = 1;
  await p.login('u1', '', false); await p.until(() => p.text().includes('勾選「我已閱讀並同意」'), '沒勾同意要擋'); assert.equal(rowsOf(gas, '人員').length, 0);
  assert.ok(p.$('.notice-doc').textContent.includes('第 4 版') || p.$('.notice-doc').textContent.length > 500);
  await p.login('u1'); await p.inOk(); assert.ok(p.$('#net').textContent.includes('現在是演練'));
  assert.ok(!JSON.stringify(p.store()).match(/[0-9a-f]{64}/), '權杖不得寫進手機'); assert.ok(!JSON.stringify(p.store()).includes('@example.com'));
  await p.play('E2-PC1'); await p.play('E8-PC1', true); await p.sent();
  const t = rowsOf(gas, '關卡紀錄'); assert.equal(t.length, 2); assert.equal(t[0][6], p.A.DB.d.runs[0].end.id); assert.ok(p.A.DB.d.runs.every((r) => r.sid && !r.u && !r.x));
  p.A.go('book', 'run'); assert.equal(p.$$('.run').length, 2);
  const kept = p.store(); clean(p); p.close();
  p = page(gas, { store: kept }); p.A.go('book', 'run'); assert.equal(p.$$('.run').length, 2, '重新載入仍看得到'); p.A.go('play', 'E2-PC1'); await p.until(() => p.text().includes('登入後開放'), '重新整理就登出'); clean(p); p.close();
  p = page(gas); p.A.DB.d.first = 1; await p.login('u1'); await p.inOk(); assert.ok(p.A.DB.played('E2-PC1') && p.A.DB.good('E2-PC1') && p.A.DB.played('E8-PC1') && !p.A.DB.good('E8-PC1')); clean(p); p.close();
});

T('UI-03 8 島 55 站的包都打得開，好的走法一步一步畫得出來，每一局都送到而且核算', async () => {
  const gas = isles(), p = page(gas); p.A.DB.d.first = 1; await p.login('u1'); await p.inOk();
  for (const s of p.w.PQNET.meta) { await p.play(s.id); assert.ok(p.$('#after button'), s.id + ' 沒走到結局'); }
  await p.sent(); const t = rowsOf(gas, '關卡紀錄'); assert.equal(t.length, 55); assert.ok(t.every((r) => r[9] === '核算' && r[7] === 'TRUE')); assert.equal(p.net.calls.filter((x) => x === 'getPack').length, 8, '一座島只拿一次'); clean(p); p.close();
});

T('UI-03b 「他這個人」的內容登入後才有：公開檔裡沒有，登入走完主站才出現', async () => {
  assert.ok(!require('node:fs').readFileSync(require('node:path').join(ROOT, 'docs/assets/isles.js'), 'utf8').includes('我爸是中風走的'));
  const gas = isles(), p = page(gas); p.A.DB.d.first = 1; await p.login('u1'); await p.inOk(); await p.play('E1-PC2');
  const q = [...p.w.document.querySelectorAll('#stage .act')].find((a) => a.getAttribute('aria-label').startsWith('收工')); q.dispatchEvent(new p.w.MouseEvent('click', { bubbles: true })); await S(10);
  assert.ok(p.$('#stage').textContent.includes('公園下棋')); await p.sent(); clean(p); p.close();
});

T('UI-03c 電腦版右側說明欄不印出 null／undefined；字型不假粗', async () => {
  const gas = isles(), p = page(gas); p.A.DB.d.first = 1; await p.A.go('play', 'E1-SBP2'); await S(10);
  const side = p.$('#side').textContent; assert.ok(side.includes('怎麼玩')); assert.ok(!/null|undefined/.test(side), side.slice(0, 60));
  assert.ok(require('node:fs').readFileSync(require('node:path').join(ROOT, 'docs/assets/isles.css'), 'utf8').includes('font-synthesis:none')); p.close();
});

T('UI-03d 八座島的島頁圖用自己的濾鏡，不借用藏起來的主畫面', () => {
  const gas = isles(), p = page(gas); p.A.DB.d.first = 1;
  for (let i = 1; i <= 8; i++) {
    p.A.go('isle', i); const art = p.$('#page .art'), h = art.outerHTML, ids = new Set([...art.querySelectorAll('[id]')].map((n) => n.id));
    for (const m of h.matchAll(/url\(#(\w+)\)/g)) { assert.ok(ids.has(m[1]), `島 ${i} ${m[1]}`); assert.ok(m[1].endsWith('_i')); }
    for (const x of ids) assert.ok(!p.$('#stage').querySelector('#' + x));
  }
  p.close();
});

T('UI-04 斷網留在手機、恢復後補送；換人登入不送也不顯示，本人回來才補送', async () => {
  const gas = isles(); let p = page(gas); p.A.DB.d.first = 1; await p.login('u1'); await p.inOk(); await p.play('E2-PC1'); await p.sent();
  p.net.down = true; await p.play('E2-PC5'); await S(10); assert.equal(p.A.DB.d.runs.filter((r) => r.u).length, 1); p.A.go('set'); assert.ok(p.text().includes('還有 1 局沒送出'));
  const kept = p.store(); p.close();
  p = page(gas, { store: kept }); await p.login('u2'); await p.inOk(); assert.equal(p.A.DB.d.runs.length, 0, '換人看不到'); assert.equal(p.A.DB.played('E2-PC1'), 0); assert.equal(rowsOf(gas, '關卡紀錄').length, 1, '換人不送'); const kept2 = p.store(); clean(p); p.close();
  p = page(gas, { store: kept2 }); await p.login('u1'); await p.inOk(); await p.until(() => rowsOf(gas, '關卡紀錄').length === 2, '補送'); await p.sent(); assert.equal(p.A.DB.d.runs.length, 2);
  const who = gas.ctx.pqTbl_('關卡紀錄'); assert.equal(new Set(who.rows.map((r) => r[1])).size, 1); clean(p); p.close();
});

T('UI-05 分享 → 教師開啟看重播、寫便條 → 本人看到便條；收回號碼', async () => {
  const gas = isles(), a = page(gas); a.A.DB.d.first = 1; await a.login('u1'); await a.inOk(); await a.play('E3-PK'); await a.sent();
  a.A.go('book', 'run'); await a.press('給帶教的人看'); await a.until(() => /[0-9A-Z]{4}-[0-9A-Z]{4}/.test(a.text()), '號碼'); const share = /[0-9A-Z]{4}-[0-9A-Z]{4}/.exec(a.$('#page h3').textContent)[0];
  const b = page(gas); b.A.DB.d.first = 1; await b.login('t1', '教師'); await b.inOk(); b.A.go('teach'); b.$('#page input').value = share; await b.press('打開'); await b.until(() => b.text().includes('走到「'), '重播資訊');
  b.$('#page textarea').value = '你先問了他怎麼吃，再看表。'; await b.press('貼上去'); await b.until(() => b.text().includes('貼好了'), '便條');
  await b.press('看重播'); await b.until(() => b.$('#stage').textContent.includes('下一步'), '重播畫面'); const n0 = rowsOf(gas, '關卡紀錄').length; assert.equal(n0, 1, '看重播不留紀錄');
  b.A.go('teach'); await b.press('打開彙整'); await b.until(() => b.text().includes('還沒有任何一站滿十位'), '抑制'); clean(b); b.close();
  await a.press('收回這組號碼'); await S(5); assert.equal(rowsOf(gas, '重播分享')[0][3], '已收回');
  const c = page(gas, { store: a.store() }); await c.login('u1'); await c.inOk(); assert.ok(c.$('.memo').textContent.includes('你先問了他怎麼吃')); assert.ok(c.$('.memo').textContent.includes('（新）')); clean(a); a.close(); clean(c); c.close();
});

T('UI-06 簽核頁：教師看得到整座島並送出意見；學員沒有簽核欄', async () => {
  const gas = isles(), b = page(gas); b.A.DB.d.first = 1; await b.login('t1', '教師'); await b.inOk(); b.A.go('rule', 1); await b.until(() => b.$$('details').length === 7, '第一座島 7 張卡');
  const d = b.$$('details')[0], id = d.querySelector('summary b').textContent.split('　')[0]; d.querySelector('input').value = '藥師甲'; [...d.querySelectorAll('.sign button')].find((x) => x.textContent === '同意').click();
  await b.until(() => d.textContent.includes('等第二位藥師'), '簽核回覆'); assert.equal(rowsOf(gas, '關卡').find((r) => r[0] === id)[8], '藥師甲');
  await b.press('最後一雙手'); await b.until(() => b.$$('details').length === 7 && b.$$('details')[0].textContent.includes('E2-'), '第二座島'); clean(b); b.close();
  const a = page(gas); a.A.DB.d.first = 1; await a.login('u1'); await a.inOk(); a.A.go('rule', 1); await a.until(() => a.$$('details').length === 7, '學員看得到內容'); assert.equal(a.$$('.sign').length, 0); clean(a); a.close();
});

T('UI-07 這週試試與回報會送到後端', async () => {
  const gas = isles(), p = page(gas); p.A.DB.d.first = 1; await p.login('u1'); await p.inOk(); await p.play('E1-SBP2'); p.$$('#stage .act').find((x) => x.textContent === '收工').dispatchEvent(new p.w.MouseEvent('click', { bubbles: true })); await S(5);
  await p.press('放進這週試試'); await p.until(() => rowsOf(gas, '帶回工作').length === 1, '帶回工作'); p.A.go('book', 'task'); await p.press('遇到了，還沒做到'); await p.until(() => rowsOf(gas, '帶回工作')[0][2] === '遇到了，還沒做到', '更新');
  p.A.go('play', 'E1-SBP2'); await S(5); await p.press('這裡怪怪的'); await p.press('來源過期'); await p.until(() => p.$('#odd').textContent.includes('收到了'), '回報'); clean(p); p.close();
});

T('UI-08 登出：這支手機清空、關卡包收掉、權杖失效；刪除我的資料後查無紀錄', async () => {
  const gas = isles(), p = page(gas); p.A.DB.d.first = 1; await p.login('u1'); await p.inOk(); await p.play('E2-PC1'); await p.sent(); p.A.go('set'); await p.press('登出'); await p.until(() => p.text().includes('已登出'), '登出');
  assert.equal(p.A.DB.d.runs.length, 0); assert.deepEqual(Object.keys(p.A.ST), ['E1-SBP2']); assert.equal(p.w.PQNET.role, null); assert.ok(!JSON.stringify(p.store()).includes('E2-PC1')); p.A.go('play', 'E2-PC1'); await p.until(() => p.text().includes('登入後開放'), '收掉');
  await S(5); const ws = gas.ctx.pqTbl_('工作階段'); assert.ok(ws.rows.filter((r) => r[ws.col('record_type')] === 'session').every((r) => r[ws.col('revoked_at')]));
  await p.login('u1'); await p.inOk(); assert.ok(p.A.DB.played('E2-PC1'), '再登入就回來'); await p.press('刪除我的資料'); p.$('#net input').value = '刪除'; await p.press('確定刪除'); await p.until(() => p.text().includes('已經刪除'), '刪除');
  assert.equal(rowsOf(gas, '關卡紀錄').length, 0); assert.equal(rowsOf(gas, '人員').length, 0); assert.equal(p.A.DB.d.runs.length, 0); clean(p); p.close();
});

T('UI-09 登出時還有沒送到的局：先提醒，再按一次才清掉', async () => {
  const gas = isles(), p = page(gas); p.A.DB.d.first = 1; await p.login('u1'); await p.inOk(); p.net.down = true; await p.play('E1-SBP2'); await S(5); p.A.go('set'); await p.press('登出'); await p.until(() => p.text().includes('請再按一次'), '提醒'); assert.equal(p.A.DB.d.runs.length, 1); await p.press('登出'); await p.until(() => p.text().includes('已登出'), '登出'); assert.equal(p.A.DB.d.runs.length, 0); clean(p); p.close();
});

T('UI-10 失敗時關上：後端關閉、版本不同、告知書對不上、關卡關著、玩到一半被關', async () => {
  const seeSet = async (gas, files, re) => { const p = page(gas, { files }); p.A.DB.d.first = 1; p.A.go('set'); await p.until(() => re.test(p.$('#net').textContent), String(re)); assert.equal(p.$('#agree'), null, '不得出現登入欄'); await p.play('E1-SBP2'); assert.deepEqual([...new Set(p.net.calls)], ['publicInfo']); clean(p); p.close(); };
  let gas = isles(); gas.setSetting('isles_enabled', 'FALSE'); await seeSet(gas, {}, /紙島還沒開放/);
  gas = isles(); gas.setSetting('golive_approved_by', ''); await seeSet(gas, {}, /登入還沒開放/);
  await seeSet(isles(), { 'data/site_config.json': JSON.stringify({ backend_url: 'https://script.google.com/x', build: '000000000000' }) }, /版本不同/);
  const v5 = V4.replace('"version": "4"', '"version": "5"');
  await seeSet(isles(), { 'data/appendix_a.json': v5, 'data/notices/4.json': v5 }, /內容對不上/);
  gas = isles(); const p = page(gas); p.A.DB.d.first = 1; await p.login('u1'); await p.inOk(); const t = gas.ctx.pqTbl_('關卡'); gas.ctx.pqSetCell_(t, t.rows.findIndex((r) => r[0] === 'E2-PC1'), '開放(TRUE/FALSE)', 'FALSE');
  p.A.go('play', 'E2-PC1'); await p.until(() => p.text().includes('這一站現在沒有開放'), '剛被關的站'); await p.play('E2-PC5'); await p.sent();
  gas.setSetting('isles_enabled', 'FALSE'); await p.play('E2-PC5', true); await p.until(() => p.w.PQNET.role === null, '被關就登出'); assert.equal(p.A.DB.d.runs.filter((r) => r.u).length, 1, '走法還留著'); assert.equal(rowsOf(gas, '關卡紀錄').length, 1); clean(p); p.close();
});

T('UI-12 簽核後模式：畫面改寫成已簽核；設定頁說明走法會存到帳號', async () => {
  const gas = isles(), C = gas.ctx, id = 'E2-PC1'; gas.setSetting('isles_mode', '簽核後');
  const t = C.pqTbl_('關卡'), i = t.rows.findIndex((r) => r[0] === id); Object.entries({ 'A簽核人': '藥師甲', 'A意見': '同意', 'B簽核人': '藥師乙', 'B意見': '同意', 'A簽核代號': 'sg_a', 'B簽核代號': 'sg_b' }).forEach(([k, v]) => C.pqSetCell_(t, i, k, v));
  const p = page(gas); p.A.DB.d.first = 1; await p.login('u1'); await p.inOk(); assert.ok(!p.$('#net').textContent.includes('演練')); assert.ok(p.text().includes('也會存到您的帳號'));
  await p.play(id); assert.ok(p.$('#side').textContent.includes('規則已經由兩位藥師簽核')); assert.ok(!/尚未簽核|還沒有藥師簽核/.test(p.$('#side').textContent)); await p.sent(); assert.equal(rowsOf(gas, '關卡紀錄').length, 1);
  p.A.go('play', 'E2-PC5'); await p.until(() => p.text().includes('等兩位藥師簽核'), '沒簽的站'); clean(p);
});

T('UI-11 別的網站送來的登入訊息不收；試算表裡沒有 email', async () => {
  const gas = isles(), p = page(gas); p.A.DB.d.first = 1; p.net.origin = 'https://evil.example'; await p.login('u1'); await S(60); assert.equal(rowsOf(gas, '人員').length, 0); p.close();
  const q = page(gas); q.A.DB.d.first = 1; await q.login('u1'); await q.inOk(); assert.ok(!allText(gas).replace(JSON.stringify(gas.ss.getSheetByName('設定').data), '').includes('u1@example.com')); clean(q); q.close();
});

T('UI-13 簽核送出規則與畫面兩個指紋；彙整頁寫明是自己手機上走的、不能當成效證據', async () => {
  const gas = isles(), b = page(gas); b.A.DB.d.first = 1; await b.login('t1', '教師'); await b.inOk(); const bodies = [], f = b.w.fetch; b.w.fetch = (u, o) => { if (o && o.body) bodies.push(JSON.parse(o.body)); return f(u, o); };
  b.A.go('rule', 1); await b.until(() => b.$$('details').length === 7, '7 張卡'); const d = b.$$('details')[0]; d.querySelector('input').value = '藥師甲'; [...d.querySelectorAll('.sign button')].find((x) => x.textContent === '同意').click(); await b.until(() => d.textContent.includes('等第二位藥師'), '簽核');
  const q = bodies.find((x) => x.action === 'signRule').payload; assert.equal(q.sim_sha, gas.ctx.PQIsles.SHA[q.station]); assert.equal(q.view_sha, gas.ctx.PQ_PACK_VIEW_SHA[q.station]);
  b.A.go('teach'); assert.ok(b.text().includes('在自己手機上走的，不能當成效證據')); clean(b);
});

T('UI-14 後端忙碌：走法留著、自動再送；病例練習頁顯示「再送一次」，按了就存到、不會重複', async () => {
  const gas = isles(), C = gas.ctx, real = C.LockService.getScriptLock, p = page(gas); p.A.DB.d.first = 1; await p.login('u1'); await p.inOk();
  C.LockService.getScriptLock = () => ({ waitLock() { throw new Error('timeout'); }, releaseLock() {} }); await p.play('E2-PC1'); await S(10); assert.equal(p.A.DB.d.runs.filter((r) => r.u).length, 1); assert.equal(rowsOf(gas, '關卡紀錄').length, 0);
  C.LockService.getScriptLock = real; p.A.go('set'); await p.press('現在送'); await p.sent(); assert.equal(rowsOf(gas, '關卡紀錄').length, 1); clean(p);
  assert.match(rd('assets/learn.js'), /ERR_\(BUSY\|NETWORK\|NON_JSON\|SYSTEM\)[\s\S]{0,400}再送一次/);
});

T('B0-03 病例練習頁：新版告知書還沒核准時顯示留存的舊版、照常可登入；拿不到使用中的版本就關閉並說明；只核准到第 2 版時登入不開', async () => {
  const learn = async (approved, notice) => {
    const gas = base({ notice: notice || '4', approved }), html = rd('learn.html').replace(/<script[^>]*><\/script>/g, '').replace(/<link[^>]*>/g, '').replace('</body>', () => `<script>${rd('assets/learn.js')}</script></body>`);
    const w = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/learn.html', beforeParse(w) { w.scrollTo = () => {}; Object.defineProperty(w, 'crypto', { value: webcrypto });
      w.fetch = async (u, opt) => { if (/^https:/.test(u)) { const r = gas.doPost(opt.body); return { ok: true, json: async () => r }; } if (u === 'data/appendix_a.json') return { ok: true, json: async () => JSON.parse(V4) }; const p = path.join(D, u); return fs.existsSync(p) ? { ok: true, json: async () => JSON.parse(fs.readFileSync(p, 'utf8')) } : { ok: false, json: async () => ({}) }; }; } }).window; opened.push(w);
    const b = () => [...w.document.querySelectorAll('button')].find((x) => x.textContent.includes('Google')); for (let i = 0; i < 200 && !b() && !/尚未開放/.test(w.document.getElementById('view').textContent); i++) await S(5); return { text: w.document.getElementById('view').textContent, off: b() ? b().disabled : null };
  };
  const a = await learn('3'); assert.match(a.text, /同意書（第 3 版）/); assert.equal(a.off, false);
  const c = await learn('4'); assert.match(c.text, /同意書（第 4 版）/); assert.equal(c.off, false);
  const d = await learn('5', '5'); assert.match(d.text, /使用中的告知書是第 5 版，網頁上只有第 4 版/); assert.equal(d.off, true);
  const e = await learn('2', '3'); assert.match(e.text, /練習功能尚未開放/); assert.equal(e.off, null, '現在線上的樣子：公告第 3 版、只核准到第 2 版');
});
