#!/usr/bin/env node
// 紙島外洩掃描：公開檔案（docs/ 與儲存庫裡會被推上去的所有檔）不得出現非示範站的內容。
// 比對：關名、怎麼變成玩法、學的是什麼、帶回工作的一句、判斷卡、依據、行為代碼說明、院內未核定說明，以及實際走出來的結局標題與說明。
// 用法：node tools/scan_isles.mjs --repo <儲存庫根>
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { DEMO, PRIVATE_FILES } from './build_isles.mjs';

const root = path.resolve(process.argv[process.argv.indexOf('--repo') + 1]);
const corePath = path.join(root, 'gas/SimCore.gs');
if (!fs.existsSync(corePath)) { console.error('沒有 gas/SimCore.gs，無法掃描；請先用私人原始碼建置'); process.exit(2); }
const ctx = {}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(corePath, 'utf8') + ';globalThis.K=PQIsles;', ctx);
const K = ctx.K, secrets = new Map(), findings = [];
const add = (id, what, x) => { const v = String(x || '').trim(); if ([...v].length >= 4) secrets.set(v, `${id} ${what}`); };
const pub = new Set(); K.ORDER.forEach((id) => { const d = K.ST[id]; [d.n, d.ask, d.pt].forEach((x) => pub.add(x)); });
let sd = 11; const rnd = () => { sd = (sd * 1103515245 + 12345) & 0x7fffffff; return sd / 0x7fffffff; };
K.ORDER.filter((id) => !DEMO.includes(id)).forEach((id) => {
  const d = K.ST[id];
  add(id, '關名', d.k); add(id, '怎麼變成玩法', d.turn); add(id, '學的是什麼', d.learn); add(id, '帶回工作', d.task); add(id, '判斷卡', d.card && d.card.s); add(id, '依據', d.src); add(id, '院內未核定說明', d.gate);
  Object.values(d.ev || {}).forEach((x) => add(id, '行為說明', x));
  const end = (e) => { if (e) { add(id, '結局標題', e.t); add(id, '結局說明', e.d); } };
  for (let s = 0; s < 12; s++) {
    [d.best(s, {}), ...d.bad(s, {})].forEach((l) => end(K.replay(id, s, {}, l).end));
    for (let k = 0; k < 3; k++) { let x = d.init(s, {}); for (let i = 0; i < 400 && !d.end(x); i++) { const m = d.moves(x), c = JSON.parse(JSON.stringify(x)); if (typeof d.step(c, m[rnd() * m.length | 0]) !== 'string') x = c; } end(d.end(x)); }
  }
});
// 八座島的島名印在公開的航海圖上（有兩站的關名和島名相同）
for (const m of fs.readFileSync(path.join(root, 'docs/assets/isles.js'), 'utf8').matchAll(/\{id:[1-8],n:'([^']+)',e:'/g)) pub.add(m[1]);
const demoText = DEMO.map((id) => String(K.ST[id].end) + JSON.stringify(K.ST[id])).join('');
[...secrets.keys()].forEach((x) => { if (demoText.includes(x)) secrets.delete(x); });   // 示範站自己也有的句子（例如「剛好沒事」）
pub.forEach((x) => secrets.delete(x));   // 顯示名、問題本來就公開

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name === '.git' || e.name === 'node_modules' ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
let files, git = false;
const ls = fs.existsSync(path.join(root, '.git')) ? spawnSync('git', ['-C', root, '-c', 'core.quotepath=off', 'ls-files', '-co', '--exclude-standard'], { encoding: 'utf8' }) : null;
if (ls && ls.status === 0) { git = true; files = ls.stdout.split('\n').filter(Boolean); }
else files = walk(root).map((p) => path.relative(root, p).split(path.sep).join('/')).filter((f) => !PRIVATE_FILES.includes(f) && !f.startsWith('private/'));
const ignore = fs.readFileSync(path.join(root, '.gitignore'), 'utf8').split('\n');
[...PRIVATE_FILES, 'private/'].forEach((f) => { if (!ignore.includes(f)) findings.push({ file: '.gitignore', what: '沒有排除 ' + f }); });
files.forEach((f) => {
  if (PRIVATE_FILES.includes(f) || f.startsWith('private/') || /\.(sim|view)\.js$/.test(f)) { findings.push({ file: f, what: '私人檔案會被推上公開儲存庫' }); return; }
  const p = path.join(root, f); if (!fs.existsSync(p) || /\.(woff2|png|ico)$/.test(f)) return;
  // 文字可能以 JSON 跳脫或原樣出現，兩種都比
  const raw = fs.readFileSync(p, 'utf8'), text = raw + (raw.includes('\\u') ? raw.replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))) : '');
  secrets.forEach((what, v) => { if (text.includes(v)) findings.push({ file: f, what, text: v.slice(0, 24) }); });
  K.ORDER.filter((id) => !DEMO.includes(id)).forEach((id) => { if (text.includes(`station({id:'${id}'`) || text.includes(`view('${id}'`)) findings.push({ file: f, what: id + ' 關卡程式' }); });
});
console.log(JSON.stringify({ files_scanned: files.length, by_git: git, texts_checked: secrets.size, verdict: findings.length ? 'FAIL' : 'PASS', findings: findings.slice(0, 60) }));
process.exit(findings.length ? 1 : 0);
