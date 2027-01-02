// 退回包：舊網站（v1.3，紙島之前）配這一次的新後端。舊網站會比對建置碼與告知書版本，所以只換這兩種資料檔，程式一個字都不改。
// 產生：網站_告知書第3版/、網站_告知書第4版/（兩份只差告知書）、差在哪裡.txt
// 第一次用法：node tools/build_rollback.mjs --old <舊的 01_網站前端> --to <上線包>/09_退回包
// 之後每次 build.mjs --deliver 會自動把裡面的建置碼換成新的。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const VERS = ['3', '4'], dirOf = (v) => `網站_告知書第${v}版`;
const walk = (d, b = d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name), b) : [path.relative(b, path.join(d, e.name)).split(path.sep).join('/')])).sort();
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

export function buildRollback({ old, to, build, notices, draft }) {
  if (old) VERS.forEach((v) => { const d = path.join(to, dirOf(v)); fs.rmSync(d, { recursive: true, force: true }); fs.cpSync(old, d, { recursive: true }); });
  const notice = (v) => {
    const kept = path.join(notices, v + '.json');   // 已核准、放上網站的那一份優先；第 4 版還沒核准時先用草稿
    const f = fs.existsSync(kept) ? kept : draft, j = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (String(j.version) !== v) throw new Error(`告知書檔案的版本不是 ${v}：${f}`);
    return { f, draft: f === draft };
  };
  const out = VERS.map((v) => {
    const d = path.join(to, dirOf(v)), cfg = path.join(d, 'data/site_config.json');
    if (!fs.existsSync(cfg)) throw new Error('退回包缺少舊網站：' + d);
    fs.writeFileSync(cfg, JSON.stringify(Object.assign(JSON.parse(fs.readFileSync(cfg, 'utf8')), { build }), null, 1) + '\n');
    const n = notice(v); fs.copyFileSync(n.f, path.join(d, 'data/appendix_a.json'));
    return { v, draft: n.draft, files: walk(d).length };
  });
  const a = path.join(to, dirOf('3')), b = path.join(to, dirOf('4'));
  const diff = walk(b).filter((f) => sha(path.join(a, f)) !== sha(path.join(b, f)));
  if (diff.join() !== 'data/appendix_a.json') throw new Error('兩份退回網站應該只差告知書：' + diff.join());
  fs.writeFileSync(path.join(to, '差在哪裡.txt'), `退回包＝舊網站（build eead5b0ed3bb，紙島之前）的原檔，只換下面的資料檔，程式沒有改。
後端不退：配這一次的新後端（建置碼 ${build}），紙島關著。

網站_告知書第3版：
  data/site_config.json　建置碼改成 ${build}（舊網站發現和後端不同就會暫停登入）
  data/appendix_a.json　第 3 版告知書，和舊網站原檔相同
網站_告知書第4版：
  data/site_config.json　同上
  data/appendix_a.json　換成第 4 版告知書${out[1].draft ? '（現在放的是草稿；核准後重新建置會自動換成核准的那一份）' : ''}

用哪一份：看「設定」分頁的 privacy_approved_version。是 3 用第 3 版，是 4 用第 4 版。放錯的話登入按鈕會是灰的，換另一份就好。
`);
  return { build, sites: out };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? path.resolve(process.argv[i + 1]) : undefined; };
  const to = arg('--to'); if (!to) throw new Error('用法：node tools/build_rollback.mjs [--old <舊網站>] --to <上線包>/09_退回包');
  const build = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/data/site_config.json'), 'utf8')).build;
  console.log(JSON.stringify(buildRollback({ old: arg('--old'), to, build, notices: path.join(ROOT, 'docs/data/notices'), draft: path.join(ROOT, 'ops/notices/4_草稿.json') }), null, 1));
}
