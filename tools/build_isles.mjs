// 紙島建置：由私人原始碼（PQ_ISLES_SRC，含 src/ app/ st/ ttf/ body.html）產生
//   後端（不進公開儲存庫）：gas/SimCore.gs（重算用）、gas/PackAssets.gs（檔案清單與指紋）、gas/PackAssets1–8.gs（登入後才發的關卡包，一座島一檔）
//   公開網站：docs/isles.html、docs/assets/isles.js、isles.css、fonts/*.woff2、docs/data/isles_meta.json（只有框架與示範站）
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

export const DEMO = ['E1-SBP2'];
export const PACK_FILES = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => `gas/PackAssets${i}.gs`);
export const PRIVATE_FILES = ['gas/SimCore.gs', 'gas/PackAssets.gs', ...PACK_FILES];
const LINE_MAX = 20000;   // 單行長度：太長的行在 Apps Script 編輯器會卡住，遠低於 5 萬字元
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
// 院內未核定的細節（哪一份指導書、哪個單位還沒裁決）是院內資訊：公開網站只標「還沒核定」，全文登入後才由後端給
const GATE_PUBLIC = '院內還沒核定，先供演練。';
const META_KEYS = ['id', 'isle', 'n', 'ask', 'cap', 'pt', 'gate'];
// 關卡包從框架拿到的名稱；REDUCE 會變，改成每次讀
const PACK_NAMES = ['NS', 'C', 'FF', 's', 'g', 'R', 'P', 'L', 'O', 't', 'act', 'btn', 'sh', 'defs', 'person', 'bubble', 'anim', 'wait', 'drag', 'AU', 'tone', 'noise', 'snd', 'rng', 'pick', 'shuffle', 'clone', 'wOf', 'measure', 'wrap', 'station', 'view', 'ST', 'VIEW', 'ORDER', 'MAIN', '$'];

export function islesSource(root) {
  const cand = process.env.PQ_ISLES_SRC || path.join(root, 'private/isles_src');
  if (!fs.existsSync(path.join(cand, 'st')) || !fs.existsSync(path.join(cand, 'src/fw.js'))) throw new Error('找不到紙島原始碼：請設定 PQ_ISLES_SRC（這份原始碼含答案，不在公開儲存庫）');
  return path.resolve(cand);
}
function once(text, from, to, what) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`框架原始碼和預期不同（${what}：找到 ${n} 處），請更新 tools/build_isles.mjs`);
  return text.replace(from, () => to);
}
// 從框架原樣抽出一行，不另外抄一份
function line(text, start) {
  const hit = text.split('\n').filter((l) => l.startsWith(start));
  if (hit.length !== 1) throw new Error(`抽不到唯一的一行：${start}（${hit.length}）`);
  return hit[0];
}

export function buildIsles(root, src, log) {
  const rd = (p) => fs.readFileSync(path.join(src, p), 'utf8');
  const wr = (p, x) => { fs.mkdirSync(path.dirname(path.join(root, p)), { recursive: true }); fs.writeFileSync(path.join(root, p), x); };
  const ids = fs.readdirSync(path.join(src, 'st')).filter((f) => f.endsWith('.sim.js')).map((f) => f.slice(0, -7)).sort();
  const sim = Object.fromEntries(ids.map((id) => [id, rd(`st/${id}.sim.js`).trim() + '\n']));
  const view = Object.fromEntries(ids.map((id) => [id, rd(`st/${id}.view.js`).trim() + '\n']));
  const kit = rd('src/kit.js'), fw = rd('src/fw.js'), sim0 = rd('src/sim0.js');

  /* 1. 後端重算核心 */
  const helpers = [line(kit, 'function rng('), line(kit, 'const pick='), ...shuffleLines(kit), line(fw, 'const clone='), sim0.trim(), line(fw, 'function replay(')].join('\n');
  const SHA = Object.fromEntries(ids.map((id) => [id, sha(sim[id]).slice(0, 12)]));
  const VSHA = Object.fromEntries(ids.map((id) => [id, sha(view[id]).slice(0, 12)]));
  const simCore = `// 由 tools/build_isles.mjs 產生；請勿手改。含關卡規則與答案：不得放進公開儲存庫。\nvar PQIsles = (function () {\n'use strict';\n${helpers}\n${ids.map((id) => sim[id]).join('\n')}\n` +
    `/* 結局代號 → 標題（科內彙整用）：從好與不好的走法裡找 */\nconst title = (id, end) => { const d = ST[id]; for (let k = 0; k < 12; k++) for (const l of [d.best(k, {}), ...d.bad(k, {})]) { const e = replay(id, k, {}, l).end; if (e && e.id === end) return e.t; } return ''; };\n` +
    `return { ST: ST, ORDER: ORDER, replay: replay, title: title, SHA: ${JSON.stringify(SHA)} };\n})();\nif (typeof module !== 'undefined' && module.exports) module.exports = PQIsles;\n`;
  wr('gas/SimCore.gs', simCore);
  const ctx = {}; vm.createContext(ctx); vm.runInContext(simCore + ';globalThis.PQIsles=PQIsles;', ctx);
  const K = ctx.PQIsles;
  if (K.ORDER.length !== ids.length || ids.some((id) => !K.ST[id])) throw new Error('關卡登記數和檔案數不同');

  /* 他這個人：從 who.js 取出內容，跟著主站的關卡包發，公開檔只留空殼 */
  const whoSrc = rd('app/who.js'), w0 = whoSrc.indexOf('const A8='), w1 = whoSrc.indexOf('const HINT8=');
  if (w0 < 0 || w1 < w0) throw new Error('who.js 和預期不同，請更新 tools/build_isles.mjs');
  const wctx = {}; vm.createContext(wctx); vm.runInContext(whoSrc.slice(w0, w1) + ';globalThis.W=WHO8;', wctx);
  const WHO = JSON.parse(JSON.stringify(wctx.W)), whoWeb = whoSrc.slice(0, w0) + 'const WHO8={};\n' + whoSrc.slice(w1);
  const mainOf = Object.fromEntries((fw.match(/MAIN=\{([^}]*)\}/) || ['', ''])[1].split(',').map((x) => x.replace(/'/g, '').split(':')).map(([a, b]) => [a, Number(b)]));
  if (Object.keys(mainOf).length !== 8) throw new Error('抽不到八個主站');

  /* 2. 關卡包（分島、分站） */
  const packs = {};
  ids.forEach((id) => { (packs[K.ST[id].isle] = packs[K.ST[id].isle] || {})[id] = `/* ${id} */\n${sim[id]}${view[id].replace(/\bREDUCE\b/g, 'PQK.REDUCE')}${mainOf[id] ? `PQK.WHO8[${mainOf[id]}]=${JSON.stringify(WHO[mainOf[id]])};\n` : ''}`; });
  const head = `PQPACK(PQK=>{'use strict';const {${PACK_NAMES.join(',')}}=PQK;\n`, tail = '\n});\n';
  Object.values(packs).forEach((p) => new vm.Script(head + Object.values(p).join('\n') + tail));   // 只查語法，不執行
  if (Object.keys(packs).join() !== '1,2,3,4,5,6,7,8') throw new Error('關卡包不是 8 座島：' + Object.keys(packs).join());
  // 每一站的檔案指紋：選單 14 用來查有沒有貼齊、是不是同一版
  const SUM = Object.fromEntries(ids.map((id) => [id, { isle: K.ST[id].isle, sum: sha(packs[K.ST[id].isle][id]).slice(0, 12) }]));
  const row = (o) => '{\n' + Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}';
  wr('gas/PackAssets.gs', `// 由 tools/build_isles.mjs 產生；請勿手改。紙島的檔案清單、指紋與每站的動作名稱（關卡內容在 PackAssets1–8.gs）。\nvar PQ_PACK_HEAD = ${JSON.stringify(head)};\nvar PQ_PACK_TAIL = ${JSON.stringify(tail)};\nvar PQ_PACK_SIM_SHA = ${row(SHA)};\nvar PQ_PACK_VIEW_SHA = ${row(VSHA)};\nvar PQ_PACK_SUM = ${row(SUM)};\nvar PQ_ISLE_OPS = ${row(opsOf(K, ids))};\n`);
  // 載入順序不影響：每一檔都先看 PQ_PACKS 在不在，再放進自己那一座島
  PACK_FILES.forEach((f, i) => wr(f, `// 由 tools/build_isles.mjs 產生；請勿手改。第 ${i + 1} 座島的關卡包，含規則與答案：不得放進公開儲存庫。\nvar PQ_PACKS = typeof PQ_PACKS === 'undefined' ? {} : PQ_PACKS;\nPQ_PACKS['${i + 1}'] = {\n${Object.entries(packs[i + 1]).map(([id, x]) => `${JSON.stringify(id)}: ${longString(x)}`).join(',\n')}\n};\n`));

  /* 3. 公開網站：框架＋示範站 */
  const meta = ids.map((id) => Object.fromEntries(META_KEYS.filter((k) => K.ST[id][k] !== undefined && K.ST[id][k] !== '').map((k) => [k, k === 'gate' && !DEMO.includes(id) ? GATE_PUBLIC : K.ST[id][k]])));
  wr('docs/data/isles_meta.json', JSON.stringify(meta, null, 1) + '\n');
  // 內容安全政策不准行內樣式屬性，改走 style 物件（效果相同）
  const kitWeb = once(kit, "n.addEventListener(k.slice(2),v);else n.setAttribute(k,v);", "n.addEventListener(k.slice(2),v);else if(k==='style')n.style.cssText=v;else n.setAttribute(k,v);", 'kit.js s()');
  const appWeb = once(rd('app/app.js'), "n.addEventListener(x.slice(2),v);else n.setAttribute(x,v===true?'':v);", "n.addEventListener(x.slice(2),v);else if(x==='style')n.style.cssText=v;else n.setAttribute(x,v===true?'':v);", 'app.js el()');
  // 正式版登入後會把走法送到後端，設定頁不能再寫「只存在這支手機」
  const appText = once(appWeb, '走過的站、判斷卡和這週試試只存在這支手機。打過的字不會存。', '走過的站、判斷卡和這週試試存在這支手機。登入以後，走法和這週試試也會存到您的帳號。打過的字不會存。', 'app.js 設定頁');
  const demo = DEMO.map((id) => sim[id] + view[id]).join('\n');
  const glue = fs.readFileSync(path.join(root, 'tools/isles_glue.js'), 'utf8');
  // 每站設計了幾種結局：只有數目，沒有內容
  const endn = Object.fromEntries(ids.map((id) => { const d = K.ST[id], e = new Set(); for (let k = 0; k < 24; k++) for (const l of [d.best(k, {}), ...d.bad(k, {})]) { const r = K.replay(id, k, {}, l).end; if (r) { if (!/^[A-Za-z][A-Za-z0-9_.-]*$/.test(r.id)) throw new Error(`${id} 的結局代號「${r.id}」要英文開頭、不可有逗號`); e.add(r.id); } } return [id, e.size]; }));
  const app = ['/* 由 tools/build_isles.mjs 產生；請勿手改。這裡只有框架、航海圖與一個示範站，其他站登入後才由後端發。 */',
    `globalThis.PQISLES=${JSON.stringify({ meta, demo: Object.fromEntries(DEMO.map((id) => [id, SHA[id]])) })};`, "(()=>{'use strict';",
    kitWeb, rd('app/map.js'), sim0, fw, demo, `const ENDN=${JSON.stringify(endn)};`, rd('app/l9.js'), rd('app/cmp.js'), whoWeb, rd('app/store.js'), appText, glue,
    'globalThis.__app={go,DB,ST,get cur(){return cur;},replay,today};', '})();', ''].join('\n');
  new vm.Script(app);
  if (/\beval\s*\(|new\s+Function\b/.test(app)) throw new Error('網頁程式不可以用 eval 或 new Function');
  if (Object.values(WHO).some((w) => app.includes(w.q) || w.gap.some((g) => app.includes(g[3])))) throw new Error('「他這個人」的內容跑進公開檔');
  wr('docs/assets/isles.js', app);

  /* 4. 字型：所有站的字都要有，登入後才不會缺字 */
  const body = once(rd('body.html'), '<div style="position:relative;display:flex;justify-content:center;width:100%">', '<div class="stagebox">', 'body.html').trim();
  const net = fs.readFileSync(path.join(root, 'docs/assets/isles-net.js'), 'utf8');
  const gs = ['Isles.gs', 'Learner.gs', 'LearnerCore.gs', 'Api.gs'].map((f) => fs.readFileSync(path.join(root, 'gas', f), 'utf8')).join('');
  const notices = [path.join(root, 'docs/data/appendix_a.json'), ...list(path.join(root, 'docs/data/notices')), ...list(path.join(root, 'ops/notices'))].map((f) => fs.readFileSync(f, 'utf8')).join('');
  // 前五個字原本只出現在告知書草稿的註記；留著，核准告知書時字型與建置碼才不會跟著變
  const chars = [...new Set(app + ids.map((id) => sim[id] + view[id]).join('') + body + net + gs + notices + '妥尚待稿草，。、：；？！（）「」『』《》—…·％℃µ≥≤±×÷→←↑↓○●✓')].sort().join('');
  const tmp = path.join(os.tmpdir(), `pq_chars_${process.pid}.txt`);
  fs.writeFileSync(tmp, chars);
  const r = spawnSync('python3', ['-I', path.join(root, 'tools/build_isles.py'), '--chars', tmp, '--ttf', path.join(src, 'ttf'), '--out', path.join(root, 'docs/assets/fonts')], { encoding: 'utf8' });
  fs.rmSync(tmp, { force: true });
  if (r.status !== 0) throw new Error('字型子集失敗：' + (r.stderr || r.error));
  const fonts = JSON.parse(fs.readFileSync(path.join(root, 'docs/assets/fonts/fonts.json'), 'utf8')).files;
  const css = Object.keys(fonts).map((n) => `@font-face{font-family:${n};src:url(fonts/${n}.woff2?v=${fonts[n].slice(0, 8)}) format('woff2');font-display:swap}`).join('\n') + '\n' + rd('app/style.css') + '\n' + fs.readFileSync(path.join(root, 'tools/isles_extra.css'), 'utf8');
  wr('docs/assets/isles.css', css);
  let html = fs.readFileSync(path.join(root, 'tools/isles.template.html'), 'utf8');
  [['%CSS%', sha(css).slice(0, 8)], ['%NET%', sha(net).slice(0, 8)], ['%APP%', sha(app).slice(0, 8)], ['%BODY%', body]].forEach(([k, v]) => { html = once(html, k, v, 'isles.template.html ' + k); });
  if (/\sstyle=|\son[a-z]+=/i.test(html)) throw new Error('isles.html 不可以有行內樣式或行內事件');
  wr('docs/isles.html', html);
  log.push({ isles: ids.length, demo: DEMO, sim_core_kb: Math.round(Buffer.byteLength(simCore) / 1024), files: PRIVATE_FILES.length, packs_kb: Object.fromEntries(Object.entries(packs).map(([k, p]) => [k, Math.round(Buffer.byteLength(Object.values(p).join('')) / 1024)])), fonts: JSON.parse(r.stdout) });
}
// 長字串拆成好幾行接起來，內容不變
function longString(x) {
  const out = []; for (let i = 0; i < x.length; i += LINE_MAX / 2) out.push(JSON.stringify(x.slice(i, i + LINE_MAX / 2)));
  if (JSON.parse('[' + out.join(',') + ']').join('') !== x) throw new Error('長字串拆行後內容不同');
  return out.join(' +\n');
}
// 每一站會用到的動作名稱：從好與不好的走法、各種局面下「現在能做的動作」收集
function opsOf(K, ids) {
  let sd = 11; const rnd = () => { sd = (sd * 1103515245 + 12345) & 0x7fffffff; return sd / 0x7fffffff; };
  return Object.fromEntries(ids.map((id) => {
    const d = K.ST[id], ops = new Set(), add = (l) => l.forEach((e) => ops.add(e[0]));
    for (let s = 0; s < 40; s++) {
      [d.best(s, {}), ...d.bad(s, {})].forEach(add);
      for (let k = 0; k < 3; k++) { let x = d.init(s, {}); for (let i = 0; i < 400 && !d.end(x); i++) { const m = d.moves(x), c = JSON.parse(JSON.stringify(x)); add(m); if (typeof d.step(c, m[rnd() * m.length | 0]) !== 'string') x = c; } }
    }
    if ([...ops].some((o) => !/^[A-Za-z]{1,12}$/.test(o) || o in Object.prototype)) throw new Error(id + ' 有後端不收的動作名稱：' + [...ops].join(' '));
    return [id, [...ops].sort()];
  }));
}
function list(dir) { return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => path.join(dir, f)) : []; }
function shuffleLines(kit) {
  const a = kit.split('\n'), i = a.findIndex((l) => l.startsWith('function shuffle('));
  if (i < 0) throw new Error('抽不到 shuffle');
  let k = i; while (!/return a;\}$/.test(a[k])) if (++k > i + 5) throw new Error('抽不到 shuffle 的結尾');
  return a.slice(i, k + 1);
}
