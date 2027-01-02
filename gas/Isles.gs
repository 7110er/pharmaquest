/*
 * 紙島關卡（55 站）：發包、重算、分享與便條、帶回工作、科內彙整、規則卡簽核
 * - 規則與答案在 SimCore.gs（重算用）與 PackAssets1–8.gs（登入後發給手機的關卡包），由建置程式產生，不進公開儲存庫。
 *   貼到 Apps Script 時的檔名是「紙島_規則」「紙島_包1」…「紙島_包8」；PackAssets.gs 是檔案清單與指紋，併在「00_主檔」。
 * - 失敗時關上：沒過上線閘門、isles_enabled 不是 TRUE、檔案沒貼齊、分頁沒建、告知書版本太舊、沒登入、站被關掉，一律不發包、不收紀錄。
 * - 結局由後端用同一份規則重算，不採信手機送來的結果。不收姓名、不收打過的字、不記秒數。
 * - 所有寫入都先排隊拿鎖，拿到後再確認這個人還在「人員」而且是 ACTIVE，才寫。
 * - 「關卡摘要」每人每站一列，平常畫面只讀它；「關卡紀錄」只在送出時補一列、匯出與看重播時讀那幾列。
 * - 新分頁由選單 14 建立，不動 0.6 結構契約；退回＝選單 16，資料保留。
 */
var PQ_ISLES_RUN_COLS = ['run_id', 'person_id', 'station_id', 'seed', 'opt_json', 'log_json', 'end_id', 'ok', 'codes', 'state', 'sim_sha', 'rewound', 'daily', 'created_day', 'week', 'idempotency_key', 'release'];
var PQ_ISLES_SHEETS = {
  '關卡': ['station_id', '島', '顯示名', '關名', '能力', '開放(TRUE/FALSE)', '院內未核定', 'sim_sha', 'A簽核人', 'A意見', 'A日期', 'A_person', 'B簽核人', 'B意見', 'B日期', 'B_person', '簽核狀態', '備註', 'view_sha', 'A簽核代號', 'B簽核代號'],
  '關卡紀錄': PQ_ISLES_RUN_COLS,
  '重播分享': ['share_id', 'run_id', 'person_id', 'status', 'created_at', 'expires_at', 'opened_by', 'station_id'],
  '便條': ['note_id', 'run_id', 'to_person', 'from_person', 'text', 'created_at', 'read', 'station_id'],
  '帶回工作': ['person_id', 'station_id', 'state', 'week', 'updated_day'],
  '關卡摘要': ['person_id', 'station_id', 'ends', 'ok', 'last_end', 'last_ok', 'good_n', 'run_n', 'first_day', 'last_day', 'day_n', 'day_raw_n', 'week', 'week_n', 'first_ends', 'first_ok', 'seeds'],
  '關卡紀錄封存': PQ_ISLES_RUN_COLS,
  '彙整快照': ['week', 'made_on', 'min_people', 'board_json']
};
var PQ_ISLES_OPEN_COL = '開放(TRUE/FALSE)';
// 審查結論是「院內核定前不開放」的站：建立時就是關的，選單 15 也不會一起打開；要開就在「關卡」分頁單站改 TRUE
function pqIslesHeld_(id) { var d = PQIsles.ST[id]; return !!d && /不開放/.test(d.gate || ''); }
var PQ_ISLES_SETTINGS = [
  ['login_notice_min', '3', '開放登入前，告知書至少要核准到第幾版（第 3 版起寫明授權名單登入）；同仁同意過的版本也要到這一版'],
  ['isles_enabled', 'FALSE', '紙島關卡總開關；改用選單 15、16 切換，手機上直接把這格改成 FALSE 也會立刻關閉。FALSE＝完全回到原樣'],
  ['isles_mode', '演練', '演練＝全部開放並標明還沒簽核；簽核後＝只開兩位藥師都同意、內容也沒再改過的站'],
  ['isles_min_people', '10', '共同統計滿幾位不同的人才顯示（告知書寫 10，填更小也以 10 計）'],
  ['isles_week_cap', '3', '科內燈塔：每人每週最多算幾局'],
  ['isles_daily_cap', '60', '每人每天最多收幾局'],
  ['isles_notice_min', '4', '核准的告知書至少要到第幾版才開放紙島（第 4 版起載明逐步操作、分享、便條）']
];
var PQ_ISLE_TASK_STATES = ['試試', '做到了', '遇到了，還沒做到', '還沒遇到', '拿掉'];
var PQ_ISLE_VERDICTS = ['同意', '修改後同意', '不同意'];
var PQ_ISLE_SHARE_DAYS = 7;
var PQ_ISLE_SEEDS = 300;           // 摘要裡每站記住最近幾個起點，用來判斷是不是重走同一題
var PQ_ISLE_RAW_CAP = 5;           // 內容版本不同、沒辦法核算的局，每人每天最多收幾局
var PQ_ISLE_FAIL_CAP = 30;         // 重算走不通，每人每小時最多幾次
var PQ_ISLE_BIG = 20000;           // 「關卡紀錄」超過這麼多列就提醒封存
var PQ_ISLE_KEEP_DAYS = 30;        // 封存只搬超過 30 天的；手機補送最久 7 天，搬走的不會再被重送
var PQ_ISLE_MOVE_MAX = 3000;       // 一次最多搬幾列，免得佔住太久

/* ---------- 開關與設定（每個請求都重新讀「設定」分頁，改了立刻生效） ---------- */
function pqIslesNum_(v, def, lo, hi) { var n = Number(v); return String(v === undefined ? '' : v).trim() === '' || n !== Math.floor(n) ? def : Math.min(hi, Math.max(lo, n)); }
function pqIslesCfg_(s) {
  return { on: s.isles_enabled === 'TRUE', strict: s.isles_mode !== '演練',   // 填錯字一律當「簽核後」（較嚴）
    min: pqIslesNum_(s.isles_min_people, 10, 10, 1000), weekCap: pqIslesNum_(s.isles_week_cap, 3, 1, 100), dailyCap: pqIslesNum_(s.isles_daily_cap, 60, 1, 500), noticeMin: pqIslesNum_(s.isles_notice_min, 4, 1, 999) };
}
// 檔案貼齊了沒：回傳問題清單（白話，說得出少哪一個檔）。deep＝連內容指紋一起比對，只在選單用
function pqIslesFiles_(deep) {
  if (typeof PQ_PACK_SUM === 'undefined') return ['後端沒有紙島內容：貼上的是公開版單檔，請改貼上線包 02_後端 的檔案'];
  var out = [], ids = Object.keys(PQ_PACK_SUM), packs = typeof PQ_PACKS === 'undefined' ? {} : PQ_PACKS;
  if (typeof PQIsles === 'undefined') out.push('少了「紙島_規則」這個檔，請從上線包 02_後端 貼上');
  else if (deep && (PQIsles.ORDER.length !== ids.length || ids.some(function (id) { return PQIsles.SHA[id] !== PQ_PACK_SIM_SHA[id]; }))) out.push('「紙島_規則」和「00_主檔」不是同一版，請重新貼「紙島_規則」');
  for (var i = 1; i <= 8; i++) {
    var pk = packs[String(i)];
    if (!pk) { out.push('少了「紙島_包' + i + '」這個檔，請從上線包 02_後端 貼上'); continue; }
    if (!deep) continue;
    var bad = ids.filter(function (id) { return PQ_PACK_SUM[id].isle === i && (typeof pk[id] !== 'string' || pqSha256Hex_(pk[id]).slice(0, 12) !== PQ_PACK_SUM[id].sum); });
    if (bad.length || Object.keys(pk).some(function (id) { return !PQ_PACK_SUM[id] || PQ_PACK_SUM[id].isle !== i; })) out.push('「紙島_包' + i + '」沒有貼完整，或和「00_主檔」不是同一版' + (bad.length ? '（' + bad.join('、') + '）' : '') + '，請把整個檔重新貼一次');
  }
  return out;
}
// 開放中回 ''；沒開放回一句原因
function pqIslesClosed_(s) {
  var c = pqIslesCfg_(s);
  if (!c.on) return '紙島還沒開放';
  if (typeof PQ_PACK_SUM === 'undefined') return '後端沒有紙島內容';
  if (pqIslesFiles_(false).length) return '後端沒有貼齊紙島的檔案';
  var ss = SpreadsheetApp.getActive();
  if (Object.keys(PQ_ISLES_SHEETS).some(function (n) { return !ss.getSheetByName(n); })) return '紙島分頁還沒建立';
  if (!(Number(PQLearnerCore.noticeVersion(s)) >= c.noticeMin)) return '告知書第 ' + c.noticeMin + ' 版核准後才開放';
  return '';
}
function pqIsles_(payload, ctx, fn) {
  var why = pqIslesClosed_(ctx.settings);
  if (why) return { __error: 'ERR_NOT_AVAILABLE', message: why };
  return pqWithSession_(function (p, c, who) {
    if (!(Number(who.person.consent_policy_version) >= pqIslesCfg_(c.settings).noticeMin)) return { __error: 'ERR_NEED_CONSENT', message: '告知書已更新，請重新登入並同意後再玩' };
    return fn(p, c.settings, who);
  })(payload, ctx);
}
function pqIslesTeacher_(who) { return /^(教師|管理者)$/.test(String(who.person['角色'])) ? null : { __error: 'ERR_FORBIDDEN', message: '這一頁給教師和管理者' }; }

/* ---------- 共用小工具 ---------- */
function pqIslesDay_(ms) { return Math.floor((ms + 288e5) / 864e5); }           // 臺灣日序，和手機端同一個算法
function pqIslesWeek_(ms) { return Math.floor((pqIslesDay_(ms) + 3) / 7); }      // 週一起算
function pqBool_(x) { return String(x).toUpperCase() === 'TRUE'; }
function pqMs_(x) { return x instanceof Date ? x.getTime() : Date.parse(String(x || '')); }
function pqStation_(id) { return typeof id === 'string' && Object.prototype.hasOwnProperty.call(PQIsles.ST, id) ? PQIsles.ST[id] : null; }
// 列號會因別人刪資料而位移：凡是「找到第幾列再改那一格」的動作，讀和寫都在同一把鎖裡。
// who＝這次是誰要寫：拿到鎖後先確認他還在「人員」而且是 ACTIVE，剛好同時刪除帳號時才不會留下查無此人的列
function pqLocked_(who, fn) {
  var lock;
  try { lock = pqLock_(10000); } catch (e) { return { __error: 'ERR_BUSY', message: '現在很多人同時送，等幾秒再按一次' }; }
  try { return pqPeople_()[who.personId] === 'ACTIVE' ? fn() : { __error: 'ERR_ACCOUNT_DISABLED', message: '這個帳號已經刪除或停用，沒有存' }; } finally { pqUnlock_(lock); }
}
function pqBadPayload_(m) { return { __error: 'ERR_PAYLOAD', message: m || '參數格式錯誤' }; }

// 人打的字（便條、簽核姓名與意見）：去控制字元、限長、擋病人資料；開頭的 = + - @ 換成全形
function pqText_(x, max, need) {
  if (x === undefined || x === null) x = '';
  if (typeof x !== 'string') return { err: '文字格式錯誤' };
  var v = x.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').trim();
  if (need && !v) return { err: '沒有寫字' };
  if (Array.from(v).length > max) return { err: '最多 ' + max + ' 個字' };
  if (pqHasId_(v)) return { err: '看起來有身分證號、病歷號、電話或電子郵件，請拿掉再送' };
  return { v: pqSafe_(v) };
}
// 像不像身分證號、病歷號、電話、電子郵件：全形先轉半形，拿掉空白、橫線、括號後連續 7 碼以上數字就算。寫成 2026-12-30、115年12月30日 的日期不算
function pqHasId_(x) {
  var n = String(x).normalize('NFKC');
  if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(n)) return true;
  n = n.replace(/(^|\D)(20\d\d|1\d\d)\s*([-\/.年])\s*(0?[1-9]|1[0-2])\s*[-\/.月]\s*(0?[1-9]|[12]\d|3[01])(?!\d)/g, '$1日期')
    .replace(/[\s()\[\]{}\u2010-\u2015\u2212\u30fc_\-]/g, '');
  return /[A-Za-z][A-Da-d1289]\d{8}/.test(n) || /\d{7,}/.test(n);
}

/* ---------- 分頁讀寫：只讀需要的欄與列 ---------- */
function pqHdr_(sh) { return sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String); }
function pqGrid_(name) { var sh = SpreadsheetApp.getActive().getSheetByName(name); return sh ? { sh: sh, hdr: pqHdr_(sh) } : null; }
function pqColNo_(g, h) { var i = g.hdr.indexOf(h); if (i < 0) throw new Error(g.sh.getName() + ' 缺欄位 ' + h); return i + 1; }
// 讀一整欄（從第 from 列到最後）
function pqCol_(g, h, from) { var f = from || 2, last = g.sh.getLastRow(); return last < f ? [] : g.sh.getRange(f, pqColNo_(g, h), last - f + 1, 1).getValues().map(function (r) { return r[0]; }); }
// 讀指定的幾列（列號由小到大）：離得近的併成一次讀。回傳的每一列帶 _i（列號）
function pqRowsAt_(g, at) {
  var out = [], i = 0;
  while (i < at.length) {
    var k = i; while (k + 1 < at.length && at[k + 1] - at[k] <= 12 && at[k + 1] - at[i] < 400) k++;
    var v = g.sh.getRange(at[i], 1, at[k] - at[i] + 1, g.hdr.length).getValues();
    for (; i <= k; i++) out.push(pqRowObj2_(g.hdr, v[at[i] - at[k] + v.length - 1], at[i]));
  }
  return out;
}
function pqRowObj2_(hdr, row, i) { var o = { _i: i }; hdr.forEach(function (h, j) { if (h) o[h] = row[j]; }); return o; }
// 讀幾個欄位的全部列（不碰其他欄，尤其是很大的 log_json）
function pqLight_(g, hs) {
  var cols = hs.map(function (h) { return pqCol_(g, h); });
  return (cols[0] || []).map(function (x, i) { var o = { _i: i + 2 }; hs.forEach(function (h, k) { o[h] = cols[k][i]; }); return o; });
}
// 寫入一或多列，整列先設成純文字：指紋 1234e5、日期、開頭是 0 的號碼才不會被試算表改成數字。呼叫端持鎖
function pqPutText_(g, row, objs) {
  if (!objs.length) return;
  var need = row + objs.length - 1, max = g.sh.getMaxRows();
  if (need > max) g.sh.insertRowsAfter(max, need - max + 200);
  g.sh.getRange(row, 1, objs.length, g.hdr.length).setNumberFormat('@').setValues(objs.map(function (o) { return g.hdr.map(function (h) { return o[h] === undefined || o[h] === null ? '' : pqSafe_(String(o[h])); }); }));
}
function pqAddText_(g, obj) { pqPutText_(g, g.sh.getLastRow() + 1, [obj]); }
function pqColName_(n) { var x = ''; while (n > 0) { x = String.fromCharCode(65 + (n - 1) % 26) + x; n = Math.floor((n - 1) / 26); } return x; }
// 清空符合的列：先只讀 hs 這幾欄找列號，再一次清掉（一個人可能有幾百局，一列一列刪會太慢）。空白列由每日清除收掉
function pqWipe_(name, hs, test) {
  var g = pqGrid_(name); if (!g) return 0;
  var at = pqLight_(g, hs).filter(test).map(function (o) { return o._i; }), end = pqColName_(g.hdr.length), a1 = [];
  for (var i = 0; i < at.length; i++) { var k = i; while (k + 1 < at.length && at[k + 1] === at[k] + 1) k++; a1.push('A' + at[i] + ':' + end + at[k]); i = k; }
  for (var j = 0; j < a1.length; j += 100) g.sh.getRangeList(a1.slice(j, j + 100)).clearContent();
  return at.length;
}
// 把空白列真的刪掉（每日清除、封存時做）；一次最多處理 300 段，剩下的隔天再收
function pqDropBlank_(name) {
  var g = pqGrid_(name); if (!g) return 0;
  var c = pqCol_(g, g.hdr[0]), n = 0, seg = 0;
  for (var i = c.length - 1; i >= 0 && seg < 300; i--) {
    if (String(c[i]) !== '') continue;
    var to = i; while (i > 0 && String(c[i - 1]) === '') i--;
    g.sh.deleteRows(i + 2, to - i + 1); n += to - i + 1; seg++;
  }
  return n;
}
function pqRunGrids_() { return ['關卡紀錄', '關卡紀錄封存'].map(pqGrid_).filter(function (g) { return g; }); }
// 找一局（含封存）；me＝null 表示不限本人。讀到的若已不是同一局（剛好有人整理資料、列號位移），再找一次
function pqFindRun_(runId, me) {
  if (typeof runId !== 'string' || !/^RN-[0-9a-f-]{8,20}$/.test(runId)) return null;
  for (var k = 0; k < 2; k++) {
    var gs = pqRunGrids_(), moved = false;
    for (var j = 0; j < gs.length; j++) {
      var i = pqCol_(gs[j], 'run_id').map(String).indexOf(runId);
      if (i < 0) continue;
      var o = pqRowsAt_(gs[j], [i + 2])[0];
      if (String(o.run_id) === runId) return me === null || String(o.person_id) === me ? o : null;
      moved = true;
    }
    if (!moved) return null;
  }
  return null;
}

/* ---------- 關卡摘要：每人每站一列，可以由紀錄重算 ---------- */
function pqList_(x) { x = String(x === undefined || x === null ? '' : x); return x ? x.split(',') : []; }
function pqListAdd_(x, v) { var a = pqList_(x); if (a.indexOf(String(v)) < 0) a.push(String(v)); return a.join(','); }
// 讀摘要；seeds（重走判斷用，比較長）放在最後一欄，平常不讀
function pqSum_() {
  var g = pqGrid_('關卡摘要'), last = g.sh.getLastRow(), n = g.hdr[g.hdr.length - 1] === 'seeds' ? g.hdr.length - 1 : g.hdr.length, h = g.hdr.slice(0, n);
  g.last = last;
  g.rows = last < 2 ? [] : g.sh.getRange(2, 1, last - 1, n).getValues().map(function (r, i) { return pqRowObj2_(h, r, i + 2); }).filter(function (o) { return String(o.person_id) !== ''; });
  return g;
}
// 把一局算進摘要列。o＝原來那一列（沒有就是新的），r＝關卡紀錄的一列。純計算，不讀寫
function pqSumAdd_(o, r) {
  var n = { person_id: String(r.person_id), station_id: String(r.station_id) }, num = function (h) { return Number((o || {})[h] || 0); }, day = pqDay_(r.created_day), fine = String(r.state) === '核算';
  ['ends', 'last_end', 'last_ok', 'week', 'first_ends'].forEach(function (h) { n[h] = String((o || {})[h] === undefined ? '' : o[h]); });
  ['ok', 'first_ok'].forEach(function (h) { n[h] = o && pqBool_(o[h]) ? 'TRUE' : 'FALSE'; });
  ['good_n', 'run_n', 'week_n', 'day_n', 'day_raw_n'].forEach(function (h) { n[h] = num(h); });
  n.first_day = pqDay_((o || {}).first_day); n.last_day = pqDay_((o || {}).last_day);
  n.seeds = pqListAdd_((o || {}).seeds, r.seed).split(',').slice(-PQ_ISLE_SEEDS).join(',');
  if (day > n.last_day) { n.last_day = day; n.day_n = 0; n.day_raw_n = 0; }
  if (day === n.last_day) { n.day_n++; if (!fine) n.day_raw_n++; }
  if (!fine) return n;   // 沒有核算的局只計入每日上限，不算走過
  var good = pqBool_(r.ok), week = Number(r.week);
  n.run_n++; if (good) { n.good_n++; n.ok = 'TRUE'; }
  if (!n.first_day || day < n.first_day) n.first_day = day;
  n.ends = pqListAdd_(n.ends, r.end_id); n.last_end = String(r.end_id); n.last_ok = good ? 'TRUE' : 'FALSE';
  if (week > Number(n.week || 0)) { n.week = String(week); n.week_n = 0; }
  if (week === Number(n.week)) n.week_n++;
  if (!pqBool_(r.rewound)) { n.first_ends = pqListAdd_(n.first_ends, r.end_id); if (good) n.first_ok = 'TRUE'; }   // 彙整只算每題第一次走過的
  return n;
}
// 鎖內取出這個人這一站的整列（含 seeds）；鎖外讀過之後若有人增刪，重讀一次
function pqSumRow_(sum, me, id) {
  var hit = function (g) { return g.rows.filter(function (o) { return String(o.person_id) === me && String(o.station_id) === id; })[0]; }, x = hit(sum);
  if (!x && sum.sh.getLastRow() === sum.last) return null;
  var o = x ? pqRowsAt_(sum, [x._i])[0] : null;
  if (o && String(o.person_id) === me && String(o.station_id) === id) return o;
  x = hit(pqSum_());
  return x ? pqRowsAt_(sum, [x._i])[0] : null;
}
function pqSumPut_(sum, cur, run) { var n = pqSumAdd_(cur, run); if (cur) pqPutText_(sum, cur._i, [n]); else pqAddText_(sum, n); }
// 由「關卡紀錄」與封存整份重算。呼叫端持鎖
function pqSumRebuild_() {
  var people = pqPeople_(), map = {}, keys = [], seen = {};
  pqRunGrids_().reverse().forEach(function (g) {   // 封存的比較舊，先算
    pqLight_(g, ['run_id', 'person_id', 'station_id', 'seed', 'end_id', 'ok', 'state', 'rewound', 'created_day', 'week']).forEach(function (r) {
      var id = String(r.run_id), k = String(r.person_id) + '|' + String(r.station_id);
      if (!id || seen[id] || !(String(r.person_id) in people)) return;
      seen[id] = 1; if (!map[k]) keys.push(k); map[k] = pqSumAdd_(map[k], r);
    });
  });
  var g = pqGrid_('關卡摘要'), last = g.sh.getLastRow();
  if (last > 1) g.sh.getRange(2, 1, last - 1, g.hdr.length).clearContent();
  pqPutText_(g, 2, keys.map(function (k) { return map[k]; }));
  return { rows: keys.length, runs: Object.keys(seen).length };
}

/* ---------- 站的狀態（開放、簽核） ---------- */
// 姓名比對：全形半形、空白、大小寫不同都算同一個名字
function pqNameKey_(x) { return String(x || '').normalize('NFKC').replace(/\s+/g, '').toLowerCase(); }
function pqSignState_(o, id) {
  var one = function (k) { return { who: String(o[k + '簽核人'] || '').trim(), v: String(o[k + '意見'] || '').trim(), d: pqDay_(o[k + '日期']), p: String(o[k + '_person'] || ''), c: String(o[k + '簽核代號'] || '') }; };
  var a = one('A'), b = one('B'), any = !!(a.who || b.who);
  var fresh = String(o.sim_sha) === PQIsles.SHA[id] && String(o.view_sha) === PQ_PACK_VIEW_SHA[id];
  // 兩位：姓名、帳號、簽核代號都不同。沒有簽核代號的（例如直接在試算表打字）不算數
  var two = !!(a.who && b.who && a.c && b.c) && a.c !== b.c && pqNameKey_(a.who) !== pqNameKey_(b.who) && !(a.p && a.p === b.p);
  var signed = fresh && two && a.v === '同意' && b.v === '同意';
  var state = !any ? '還沒簽核' : !fresh ? '內容改過，要重簽' : signed ? '兩位都同意' : a.v === '不同意' || b.v === '不同意' ? '有人不同意' : a.v === '修改後同意' || b.v === '修改後同意' ? '要修改' : '等第二位藥師';
  return { a: a, b: b, any: any, fresh: fresh, signed: signed, state: state };
}
function pqStations_(s) {
  var t = pqTbl_('關卡'), strict = pqIslesCfg_(s).strict, map = {};
  t.rows.forEach(function (r, i) {
    var o = pqObj_(t, r), id = String(o.station_id);
    if (!pqStation_(id)) return;
    var g = pqSignState_(o, id), on = pqBool_(o[PQ_ISLES_OPEN_COL]) && !(map[id] && !map[id].on);   // 同一站有兩列時，只要一列關著就算關
    map[id] = { i: i, on: on, sign: g, open: on && (!strict || g.signed), why: !on ? (pqIslesHeld_(id) ? '等院內核定後開放' : '這一站先關著') : strict && !g.signed ? (g.any && !g.fresh ? '內容改過，等藥師重新簽核' : '等兩位藥師簽核') : '' };
  });
  return { t: t, map: map };
}

/* ---------- getIsles：島上的樣子＋我的紀錄（只讀摘要，不讀紀錄） ---------- */
function pqGetIsles_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    var cfg = pqIslesCfg_(s), now = Date.now(), week = pqIslesWeek_(now), st = pqStations_(s).map, me = who.personId;
    var stations = PQIsles.ORDER.map(function (id) {
      var d = PQIsles.ST[id], x = st[id] || { open: false, why: '這一站先關著', sign: { signed: false } };
      return { id: id, isle: d.isle, n: d.n, ask: d.ask, cap: d.cap, pt: d.pt || '', gate: d.gate || '', open: x.open, why: x.why, signed: x.sign.signed };
    });
    var mine = {}, light = {}, today = PQLearnerCore.ymd(now), used = 0;
    pqSum_().rows.forEach(function (o) {
      var pid = String(o.person_id), id = String(o.station_id);
      if (Number(o.week) === week) light[pid] = (light[pid] || 0) + Number(o.week_n || 0);
      if (pid !== me) return;
      if (pqDay_(o.last_day) === today) used += Number(o.day_n || 0);
      if (!pqStation_(id) || !String(o.ends)) return;
      mine[id] = { ends: pqList_(o.ends), ok: pqBool_(o.ok), day: pqDay_(o.first_day), last_end: String(o.last_end), last_day: pqDay_(o.last_day), good_n: Number(o.good_n || 0), run_n: Number(o.run_n || 0) };
    });
    var people = Object.keys(light);
    var tw = pqTbl_('帶回工作'), tasks = tw.rows.filter(function (r) { return String(r[tw.col('person_id')]) === me; }).map(function (r) { var o = pqObj_(tw, r); return { station: String(o.station_id), state: String(o.state), week: Number(o.week) }; });
    return { who: pqHmacHex_('isles-device|' + me, pqProps_().hmacKey).slice(0, 16),   // 不可逆短代號：手機用來分辨「是不是同一個人」
      role: String(who.person['角色'] || '學員'), mode: cfg.strict ? '簽核後' : '演練', today: today, used_today: used, daily_cap: cfg.dailyCap,
      stations: stations, mine: mine, tasks: tasks, notes: pqMyNotes_(who),
      light: people.length < cfg.min ? { status: 'SUPPRESSED' } : { status: 'VALID', runs: pqFive_(people.reduce(function (n, k) { return n + Math.min(cfg.weekCap, light[k]); }, 0)) } };
  });
}
function pqFive_(n) { return Math.floor(n / 5) * 5; }   // 共同統計一律取 5 的倍數，畫面寫「約」：多一個人走過，數字通常不會跟著動
function pqMyNotes_(who) {
  var t = pqTbl_('便條'), out = [], fresh = {};
  t.rows.forEach(function (r) {
    var o = pqObj_(t, r);
    if (String(o.to_person) !== who.personId) return;
    var isNew = !pqBool_(o.read);
    if (isNew) fresh[String(o.note_id)] = 1;
    out.push({ note_id: String(o.note_id), run_id: String(o.run_id), station: String(o.station_id || ''), text: String(o.text), day: pqDay_(o.created_at instanceof Date ? o.created_at : new Date(String(o.created_at))), is_new: isNew });
  });
  if (Object.keys(fresh).length) pqLocked_(who, function () { var x = pqTbl_('便條'); x.rows.forEach(function (r, i) { if (fresh[String(r[x.col('note_id')])]) pqSetCell_(x, i, 'read', 'TRUE'); }); });   // 擠不進鎖就下次再標
  return out;
}

/* ---------- getPack：登入後才發關卡程式 ---------- */
// review＝true 只給教師與管理者：簽核後模式也拿得到還沒簽的站，否則沒有人能審；關著的站仍不發
function pqGetPack_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    if (typeof p.isle !== 'number' || !Object.prototype.hasOwnProperty.call(PQ_PACKS, String(p.isle))) return pqBadPayload_();
    if (p.review !== undefined && typeof p.review !== 'boolean') return pqBadPayload_();
    if (p.review) { var deny = pqIslesTeacher_(who); if (deny) return deny; }
    var st = pqStations_(s).map, pk = PQ_PACKS[String(p.isle)], sha = {}, vsha = {}, js = [];
    PQIsles.ORDER.forEach(function (id) {
      if (!pk[id] || !st[id] || !(p.review ? st[id].on : st[id].open)) return;
      sha[id] = PQIsles.SHA[id]; vsha[id] = PQ_PACK_VIEW_SHA[id]; js.push(pk[id]);
    });
    if (!js.length) return { __error: 'ERR_STATION_CLOSED', message: '這座島現在沒有開放的站' };
    return { isle: p.isle, js: PQ_PACK_HEAD + js.join('\n') + PQ_PACK_TAIL, sha: sha, view_sha: vsha };
  });
}

/* ---------- submitRun：收逐步操作、重算、存檔 ---------- */
function pqRunInput_(p) {
  if (!pqStation_(p.station)) return { __error: 'ERR_NOT_FOUND', message: '找不到這一站' };
  if (typeof p.idempotency_key !== 'string' || !PQ_IDEM_RE.test(p.idempotency_key)) return pqBadPayload_();
  if (typeof p.sim_sha !== 'string' || !/^[0-9a-f]{12}$/.test(p.sim_sha)) return pqBadPayload_();
  if (typeof p.seed !== 'number' || p.seed !== Math.floor(p.seed) || p.seed < 0 || p.seed > 9999999) return pqBadPayload_('起點格式錯誤');
  var o = p.opt === undefined || p.opt === null ? {} : p.opt, opt = {};
  if (typeof o !== 'object' || Array.isArray(o) || Object.keys(o).some(function (k) { return k !== 'code' && k !== 'role'; })) return pqBadPayload_('選項格式錯誤');
  if (o.code !== undefined) { if (typeof o.code !== 'string' || !/^\d{4}$/.test(o.code)) return pqBadPayload_('號碼要四位數'); opt.code = o.code; }
  if (o.role !== undefined) { if (o.role !== 'box' && o.role !== 'book') return pqBadPayload_('選項格式錯誤'); opt.role = o.role; }
  if (!Array.isArray(p.log) || !p.log.length || p.log.length > 400) return pqBadPayload_('操作紀錄格式錯誤');
  var int = function (x) { return typeof x === 'number' && x === Math.floor(x) && Math.abs(x) <= 1000000; };
  // 物件本來就有的名字（toString、valueOf、constructor…）拿去查表會查到不該有的東西，一律拒收
  var word = function (x) { return typeof x === 'string' && /^[A-Za-z0-9][A-Za-z0-9.-]{0,23}$/.test(x) && !(x in Object.prototype) && x !== 'prototype'; };
  var good = p.log.every(function (e) {
    return Array.isArray(e) && e.length >= 1 && e.length <= 8 && typeof e[0] === 'string' && /^[A-Za-z]{1,12}$/.test(e[0]) && word(e[0]) &&
      e.slice(1).every(function (x) { return int(x) || word(x) || (Array.isArray(x) && x.length <= 20 && x.every(int)); });
  });
  var log = good ? JSON.stringify(p.log) : '';
  if (!good || log.length > 24000) return pqBadPayload_('操作紀錄格式錯誤');
  if ((p.rewound !== undefined && typeof p.rewound !== 'boolean') || (p.daily !== undefined && typeof p.daily !== 'boolean')) return pqBadPayload_();
  return { station: p.station, seed: p.seed, opt: opt, optJson: JSON.stringify(opt), log: p.log, logJson: log, sha: p.sim_sha, key: p.idempotency_key, rewound: p.rewound === true, daily: p.daily === true };
}
// 沒辦法重算的局（內容版本不同）收得更嚴：動作要在這一站的清單裡，文字不超過 12 個字，才不會被拿來夾帶別的東西
function pqRawOk_(id, log) {
  var ops = PQ_ISLE_OPS[id] || [];
  return log.every(function (e) { return ops.indexOf(e[0]) >= 0 && e.slice(1).every(function (x) { return typeof x !== 'string' || x.length <= 12; }); });
}
function pqReplay_(station, seed, opt, log) {
  try { var r = PQIsles.replay(station, seed, opt, log); return r && !r.why && r.end && typeof r.end.id === 'string' ? r.end : null; } catch (e) { return null; }
}
function pqRunReply_(row, end, dup) {
  var ok = String(row.state) === '核算', r = { run_id: String(row.run_id), station: String(row.station_id), state: String(row.state), sim_sha: String(row.sim_sha), rewound: pqBool_(row.rewound), daily: pqBool_(row.daily), created_day: pqDay_(row.created_day),
    end_id: String(row.end_id), ok: ok ? pqBool_(row.ok) : null, codes: String(row.codes) ? String(row.codes).split(',') : [], end: ok ? end : null,
    message: ok ? '' : '這一站的內容剛更新，這一局先存起來，沒有核算。重新整理網頁就會拿到新的。' };
  if (dup) r.duplicate = true;
  return r;
}
// 重送檢查用：只讀「送出代碼」一欄
function pqKeys_(from) { var g = pqGrid_('關卡紀錄'); g.last = g.sh.getLastRow(); g.keys = pqCol_(g, 'idempotency_key', from).map(String); return g; }
function pqSubmitRun_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    var v = pqRunInput_(p); if (v.__error) return v;
    var me = who.personId, cur = PQIsles.SHA[v.station], same = v.sha === cur, cfg = pqIslesCfg_(s);
    var cache = CacheService.getScriptCache(), fk = 'isrep:' + me, fails = Number(cache.get(fk) || 0);
    if (same && fails >= PQ_ISLE_FAIL_CAP) return { __error: 'ERR_RATE_LIMITED', message: '送來的走法連續很多次對不起來，先停一小時再送' };
    // 重算與大量讀取都在鎖外；鎖內只補讀新增的幾列、檢查、寫兩列，早會多人同時交卷才不會排隊逾時
    var end = same ? pqReplay_(v.station, v.seed, v.opt, v.log) : null;
    if (same && !end) cache.put(fk, String(fails + 1), 3600);
    var x = pqStations_(s).map[v.station], t = pqKeys_(), sum = pqSum_();
    return pqLocked_(who, function () {
      var last = t.sh.getLastRow();
      // 中間有人刪過資料（列號位移）就整欄重讀，否則只補讀新增的
      if (last < t.last || (t.last > 1 && String(t.sh.getRange(t.last, pqColNo_(t, 'idempotency_key')).getValues()[0][0]) !== t.keys[t.keys.length - 1])) t = pqKeys_();
      else if (last > t.last) t.keys = t.keys.concat(pqKeys_(t.last + 1).keys);
      var at = []; t.keys.forEach(function (k, i) { if (k === v.key) at.push(i + 2); });
      var dup = pqRowsAt_(t, at).filter(function (r) { return String(r.person_id) === me; })[0], mineRow = pqSumRow_(sum, me, v.station);
      if (dup) {
        var eq = String(dup.station_id) === v.station && Number(dup.seed) === v.seed && String(dup.sim_sha) === v.sha && String(dup.opt_json) === v.optJson && String(dup.log_json) === v.logJson;
        if (!eq) return { __error: 'ERR_IDEM_CONFLICT', message: '這一局已經送出過，內容和第一次不同，沒有存' };
        if (pqList_((mineRow || {}).seeds).indexOf(String(v.seed)) < 0) pqSumPut_(sum, mineRow, dup);   // 上次存了紀錄、摘要沒寫到（中途斷掉）：補上
        return pqRunReply_(dup, end, true);
      }
      if (!x || !x.open) return { __error: 'ERR_STATION_CLOSED', message: x ? x.why : '這一站先關著' };
      if (same && !end) return { __error: 'ERR_REPLAY', message: '這一局重算走不通，沒有存' };
      if (!same && !pqRawOk_(v.station, v.log)) return pqBadPayload_('操作紀錄格式錯誤');
      var now = Date.now(), today = PQLearnerCore.ymd(now), n = 0, raw = 0;
      sum.rows.filter(function (o) { return String(o.person_id) === me && String(o.station_id) !== v.station; }).concat(mineRow ? [mineRow] : []).forEach(function (o) { if (pqDay_(o.last_day) === today) { n += Number(o.day_n || 0); raw += Number(o.day_raw_n || 0); } });
      if (n >= cfg.dailyCap) return { __error: 'ERR_DAILY_CAP', message: '今天收的局數到上限了，明天再送' };
      if (!same && raw >= PQ_ISLE_RAW_CAP) return { __error: 'ERR_RAW_CAP', message: '這一站剛改版，改版前的走法今天收滿了，這一局沒有存。重新整理網頁再走一次就可以。' };
      var row = { run_id: 'RN-' + Utilities.getUuid().slice(0, 13), person_id: me, station_id: v.station, seed: v.seed, opt_json: v.optJson, log_json: v.logJson,
        end_id: same ? end.id : '', ok: same ? (end.ok ? 'TRUE' : 'FALSE') : '', codes: same ? (end.codes || []).join(',') : '', state: same ? '核算' : '未核算', sim_sha: v.sha,
        // 同一題以前走過，就不是第一次（倒回或重走），不進比率
        rewound: v.rewound || pqList_((mineRow || {}).seeds).indexOf(String(v.seed)) >= 0 ? 'TRUE' : 'FALSE',
        daily: v.daily ? 'TRUE' : 'FALSE', created_day: today, week: pqIslesWeek_(now), idempotency_key: v.key, release: typeof PQ_BUILD_SHA === 'undefined' ? '' : PQ_BUILD_SHA };
      pqAddText_(t, row);
      pqSumPut_(sum, mineRow, row);
      return pqRunReply_(row, end, false);
    });
  });
}

/* ---------- 重播分享與便條 ---------- */
// 號碼要能用講的：8 碼（Crockford Base32，沒有 I、L、O、U），只有教師與管理者開得了，7 天有效
function pqShareKey_(x) { var c = PQLearnerCore.normalizeInvite(typeof x === 'string' ? x.replace(/^\s*S-/i, '') : x, 8); return c ? 'S-' + c : null; }
function pqShareOut_(id) { return PQLearnerCore.formatInvite(String(id).slice(2)); }
function pqShareRun_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    var run = pqFindRun_(p.run_id, who.personId);
    if (!run) return { __error: 'ERR_NOT_FOUND', message: '找不到這一局' };
    if (String(run.state) !== '核算' || String(run.sim_sha) !== PQIsles.SHA[String(run.station_id)]) return { __error: 'ERR_SIM_CHANGED', message: '這一站的內容改過，這一局不能分享。再走一次就可以。' };
    return pqLocked_(who, function () {
      var t = pqTbl_('重播分享'), now = Date.now();
      var old = t.rows.map(function (r) { return pqObj_(t, r); }).filter(function (o) { return String(o.run_id) === p.run_id && String(o.person_id) === who.personId && String(o.status) === '有效' && pqMs_(o.expires_at) > now; })[0];
      if (old) return { share_id: pqShareOut_(old.share_id), expires_at: pqIso_(old.expires_at) };
      var id, taken = {};
      t.rows.forEach(function (r) { taken[String(r[t.col('share_id')])] = 1; });
      do { id = 'S-' + PQLearnerCore.makeInviteCode(pqRandomBytes_(8), 8); } while (taken[id]);
      var exp = new Date(now + PQ_ISLE_SHARE_DAYS * 86400000).toISOString();
      pqAddText_(t, { share_id: id, run_id: p.run_id, person_id: who.personId, status: '有效', created_at: new Date(now).toISOString(), expires_at: exp, opened_by: '', station_id: String(run.station_id) });
      return { share_id: pqShareOut_(id), expires_at: exp };
    });
  });
}
function pqRevokeRunShare_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) { return pqLocked_(who, function () {
    var key = pqShareKey_(p.share_id), t = pqTbl_('重播分享');
    for (var i = 0; key && i < t.rows.length; i++) {
      var o = pqObj_(t, t.rows[i]);
      if (String(o.share_id) !== key || String(o.person_id) !== who.personId) continue;
      pqSetCell_(t, i, 'status', '已收回');
      return { share_id: pqShareOut_(key), status: '已收回' };
    }
    return { __error: 'ERR_NOT_FOUND', message: '找不到這組號碼' };
  }); });
}
function pqOpenShare_(input, who) {
  var cache = CacheService.getScriptCache(), ck = 'islefail:' + who.personId, bad = Number(cache.get(ck) || 0);
  if (bad >= 20) return { __error: 'ERR_RATE_LIMITED', message: '試太多次了，一小時後再試' };
  var key = pqShareKey_(input), t = pqTbl_('重播分享');
  for (var i = 0; key && i < t.rows.length; i++) {
    var o = pqObj_(t, t.rows[i]);
    if (String(o.share_id) === key && String(o.status) === '有效' && pqMs_(o.expires_at) > Date.now()) return { o: o };
  }
  cache.put(ck, String(bad + 1), 3600);
  return { __error: 'ERR_NOT_FOUND', message: '這組號碼不對、已經收回，或過了七天' };
}
function pqOpenSharedRun_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    var deny = pqIslesTeacher_(who); if (deny) return deny;
    var sh = pqOpenShare_(p.share_id, who); if (sh.__error) return sh;
    var row = pqFindRun_(String(sh.o.run_id), null);
    if (!row) return { __error: 'ERR_NOT_FOUND', message: '這一局的紀錄已經刪除' };
    var id = String(row.station_id), log = JSON.parse(String(row.log_json)), opt = JSON.parse(String(row.opt_json) || '{}');
    if (!pqStation_(id) || String(row.sim_sha) !== PQIsles.SHA[id]) return { __error: 'ERR_SIM_CHANGED', message: '這一站的內容改過，舊的重播打不開。請同仁再走一次。' };
    var end = pqReplay_(id, Number(row.seed), opt, log);
    if (!end) return { __error: 'ERR_REPLAY', message: '這一局重算走不通' };
    if (!String(sh.o.opened_by || '')) pqLocked_(who, function () { var x = pqTbl_('重播分享'); x.rows.forEach(function (r, i) { if (String(r[x.col('share_id')]) === String(sh.o.share_id) && !r[x.col('opened_by')]) pqSetCell_(x, i, 'opened_by', who.personId); }); });
    return { share_id: pqShareOut_(sh.o.share_id), station: id, seed: Number(row.seed), opt: opt, log: log, end: { id: end.id, t: end.t, d: end.d, ok: end.ok } };
  });
}
function pqAddRunNote_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    var deny = pqIslesTeacher_(who); if (deny) return deny;
    var x = pqText_(p.text, 200, true); if (x.err) return pqBadPayload_(x.err);
    return pqLocked_(who, function () {
      var sh = pqOpenShare_(p.share_id, who); if (sh.__error) return sh;
      if (pqPeople_()[String(sh.o.person_id)] !== 'ACTIVE') return { __error: 'ERR_NOT_FOUND', message: '這位同仁的帳號已經刪除或停用，便條沒有貼上' };
      var t = pqTbl_('便條');
      if (t.rows.filter(function (r) { return String(r[t.col('run_id')]) === String(sh.o.run_id); }).length >= 20) return { __error: 'ERR_LIMIT', message: '這一局的便條已經有 20 張' };
      var id = 'NT-' + Utilities.getUuid().slice(0, 13);
      pqAddText_(t, { note_id: id, run_id: String(sh.o.run_id), to_person: String(sh.o.person_id), from_person: who.personId, text: x.v, created_at: new Date().toISOString(), read: 'FALSE', station_id: String(sh.o.station_id || '') });
      return { note_id: id };
    });
  });
}

/* ---------- 帶回工作、回報 ---------- */
function pqSetIsleTask_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    if (!pqStation_(p.station)) return { __error: 'ERR_NOT_FOUND', message: '找不到這一站' };
    if (PQ_ISLE_TASK_STATES.indexOf(p.state) < 0) return pqBadPayload_('只能選清單上的項目');
    return pqLocked_(who, function () {
      var t = pqTbl_('帶回工作'), now = Date.now(), idx = -1;
      t.rows.forEach(function (r, i) { if (String(r[t.col('person_id')]) === who.personId && String(r[t.col('station_id')]) === p.station) idx = i; });
      if (p.state === '拿掉') { if (idx >= 0) t.sh.deleteRow(idx + 2); return { station: p.station, state: p.state }; }
      var rec = { person_id: who.personId, station_id: p.station, state: p.state, week: pqIslesWeek_(now), updated_day: PQLearnerCore.ymd(now) };
      if (idx < 0) pqAddText_(t, rec); else pqPutText_(t, idx + 2, [rec]);
      return { station: p.station, state: p.state };
    });
  });
}
function pqReportIsle_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    if (!pqStation_(p.station)) return { __error: 'ERR_NOT_FOUND', message: '找不到這一站' };
    if (PQ_REPORT_KINDS.indexOf(p.kind) < 0) return pqBadPayload_('回報類別錯誤');
    if (typeof p.seed !== 'number' || p.seed !== Math.floor(p.seed) || p.seed < 0 || p.seed > 9999999) return pqBadPayload_('起點格式錯誤');
    var cache = CacheService.getScriptCache(), ck = 'islerep:' + who.personId, n = Number(cache.get(ck) || 0);
    if (n >= 20) return { __error: 'ERR_RATE_LIMITED', message: '今天回報很多了，謝謝。其他的請直接找藥劑科。' };
    return pqLocked_(who, function () {
      cache.put(ck, String(n + 1), 21600);
      pqWriteReport_(p.kind, p.station + '#' + p.seed + '@' + PQIsles.SHA[p.station]);
      return { received: true };
    });
  });
}

/* ---------- 科內彙整：每週算一次；滿 10 人才顯示，差額也不能反推 ---------- */
// 每週第一個打開的人算、存成快照，同一週其他人看同一份：數字不會跟著某一個人剛走完而變動，也不必另外裝排程
function pqGetIsleBoard_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    var deny = pqIslesTeacher_(who); if (deny) return deny;
    var min = pqIslesCfg_(s).min, week = pqIslesWeek_(Date.now());
    var find = function () {
      var t = pqTbl_('彙整快照'), hit = t.rows.map(function (r) { return pqObj_(t, r); }).filter(function (o) { return Number(o.week) === week && String(o.week) !== '' && Number(o.min_people) === min; })[0];
      return hit ? { min_people: min, made_on: pqDay_(hit.made_on), stations: JSON.parse(String(hit.board_json)) } : null;
    };
    var old = find(); if (old) return old;
    var made = pqBoard_(min);
    return pqLocked_(who, function () {
      var again = find(); if (again) return again;
      var day = PQLearnerCore.ymd(Date.now());
      pqAddText_(pqTbl_('彙整快照'), { week: week, made_on: day, min_people: min, board_json: JSON.stringify(made) });
      return { min_people: min, made_on: day, stations: made };
    });
  });
}
function pqBoard_(min) {
  var cell = {}, size = function (o) { return Object.keys(o).length; };
  pqSum_().rows.forEach(function (o) {
    var id = String(o.station_id), pid = String(o.person_id), ends = pqList_(o.first_ends);   // 只算每題第一次走過的
    if (!ends.length || !pqStation_(id)) return;
    var c = cell[id] = cell[id] || { all: {}, ok: {}, ends: {} };
    c.all[pid] = 1; if (pqBool_(o.first_ok)) c.ok[pid] = 1;
    ends.forEach(function (e) { (c.ends[e] = c.ends[e] || {})[pid] = 1; });
  });
  return PQIsles.ORDER.map(function (id) {
    var c = cell[id], n = c ? size(c.all) : 0;
    if (n < min) return { station: id, status: 'SUPPRESSED' };
    var both = function (k) { return k >= min && n - k >= min; };   // 這一邊和另一邊都要滿，否則從總數就能反推剩下的人
    var k = size(c.ok), top = Object.keys(c.ends).sort(function (a, b) { return size(c.ends[b]) - size(c.ends[a]) || (a < b ? -1 : 1); })[0];
    return { station: id, status: 'VALID', people: pqFive_(n), ok_people: both(k) ? pqFive_(k) : null, top_end: both(size(c.ends[top])) ? PQIsles.title(id, top) || top : null };
  });
}

/* ---------- 規則卡簽核：兩位不同的藥師，綁定當下內容 ---------- */
function pqGetRuleSigns_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    var deny = pqIslesTeacher_(who); if (deny) return deny;
    var st = pqStations_(s), out = {};
    PQIsles.ORDER.forEach(function (id) { out[id] = pqSignView_(st.map[id] ? st.map[id].sign : pqSignState_({}, id), st.map[id] && st.map[id].i >= 0 ? pqObj_(st.t, st.t.rows[st.map[id].i]) : {}, who.personId); });
    return { signs: out };
  });
}
function pqSignView_(g, row, me) {
  var list = [];
  [['第一位', g.a], ['第二位', g.b]].forEach(function (x) { if (x[1].who) list.push(x[0] + '　' + x[1].who + '：' + x[1].v + '（' + x[1].d + '）'); });
  if (String(row['備註'] || '')) list.push('意見與備註：' + String(row['備註']));
  return { state: g.state, list: list, mine: g.a.p === me ? 'A' : g.b.p === me ? 'B' : '' };
}
// 這次登入的人現在能不能簽：簽核代號要對得上「授權名單」裡一位有效的教師或管理者
function pqSigner_(p) {
  var code = CacheService.getScriptCache().get('signer:' + pqTagHash_(p.session_token)) || '', key = pqProps_().hmacKey;
  var hit = code && pqAuthList_(Date.now()).some(function (x) { return (x.role === '教師' || x.role === '管理者') && pqSignerCode_(x.email, key) === code; });
  return hit ? { code: code } : { __error: 'ERR_SIGN_LIST', message: '只有「授權名單」裡的教師或管理者可以簽核。名單裡有您的話，請登出、重新登入再簽一次。' };
}
function pqSignRule_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    var deny = pqIslesTeacher_(who); if (deny) return deny;
    var id = p.station, me = who.personId;
    if (!pqStation_(id)) return { __error: 'ERR_NOT_FOUND', message: '找不到這一站' };
    if (PQ_ISLE_VERDICTS.indexOf(p.verdict) < 0) return pqBadPayload_('只能選同意、修改後同意或不同意');
    if (p.sim_sha !== PQIsles.SHA[id] || p.view_sha !== PQ_PACK_VIEW_SHA[id]) return { __error: 'ERR_SIM_CHANGED', message: '您看到的不是最新的內容，請重新整理網頁、看過再簽' };
    var nm = pqText_(p.name, 20, true), cm = pqText_(p.comment, 200, false);
    if (nm.err) return pqBadPayload_('姓名：' + nm.err);
    if (cm.err) return pqBadPayload_('意見：' + cm.err);
    var sg = pqSigner_(p); if (sg.__error) return sg;
    var name = nm.v.replace(/\s+/g, ' ');
    return pqLocked_(who, function () {
      var st = pqStations_(s), x = st.map[id];
      if (!x) return { __error: 'ERR_NOT_FOUND', message: '「關卡」分頁沒有這一站，請重跑選單 14' };
      if (!x.on) return { __error: 'ERR_STATION_CLOSED', message: '這一站先關著，打開以後再簽' };
      var t = st.t, g = x.sign, row = pqObj_(t, t.rows[x.i]), today = PQLearnerCore.ymd(Date.now()), note = String(row['備註'] || '');
      if (g.any && !g.fresh) {   // 內容改過：舊的兩格一起失效，先留一行再清掉
        note = '（舊內容的簽核已失效 ' + today + '：' + [g.a, g.b].filter(function (y) { return y.who; }).map(function (y) { return y.who + ' ' + y.v + ' ' + y.d; }).join('、') + '）' + note;
        ['簽核人', '意見', '日期', '_person', '簽核代號'].forEach(function (h) { row['A' + h] = ''; row['B' + h] = ''; });
        g = pqSignState_({}, id);
      }
      var own = function (y) { return !!y.who && (y.c === sg.code || y.p === me); };   // 刪過帳號再回來，簽核代號一樣，仍認得是自己那一格
      var k = own(g.a) ? 'A' : own(g.b) ? 'B' : !g.a.who ? 'A' : !g.b.who ? 'B' : '';
      if (!k) return { __error: 'ERR_SIGN_FULL', message: '這一站已經有兩位簽過。要換人，請管理者在控制台清掉其中一格。' };
      var other = k === 'A' ? g.b : g.a;
      if (other.who && (pqNameKey_(other.who) === pqNameKey_(name) || other.c === sg.code)) return { __error: 'ERR_SAME_PERSON', message: '兩格要由兩位不同的藥師簽' };
      row[k + '簽核人'] = name; row[k + '意見'] = p.verdict; row[k + '日期'] = today; row[k + '_person'] = me; row[k + '簽核代號'] = sg.code;
      row.sim_sha = PQIsles.SHA[id]; row.view_sha = PQ_PACK_VIEW_SHA[id];
      if (cm.v) note = '[' + today + ' ' + name + '] ' + cm.v + (note ? '\n' + note : '');
      row['備註'] = note.slice(0, 4000);
      var after = pqSignState_(row, id); row['簽核狀態'] = after.state;
      pqPutText_(t, x.i + 2, [row]);   // 整列一次寫入，不會寫到一半
      var nowIso = new Date().toISOString();
      pqAppend_(pqTbl_('稽核'), { '時間': nowIso, actor: name, '動作': '紙島規則卡簽核', '對象': id + '@' + PQIsles.SHA[id] + '/' + PQ_PACK_VIEW_SHA[id], '結果': p.verdict, action_code: 'ISLE_SIGN', result_code: 'OK', occurred_at: nowIso, retention_class: 'AUDIT' });
      return Object.assign({ station: id }, pqSignView_(after, row, me));
    });
  });
}

/* ---------- 我的資料：匯出、刪除、每日清除（每張分頁各自判斷在不在） ---------- */
function pqIslesExport_(me) {
  if (!pqRunGrids_().length) return undefined;
  var pick = function (o, keys) { var x = {}; keys.forEach(function (k) { x[k] = o[k] instanceof Date ? o[k].toISOString() : o[k]; }); return x; };
  var rows = function (name, h, keys) { var t = pqTblMaybe_(name); return t ? t.rows.map(function (r) { return pqObj_(t, r); }).filter(function (o) { return String(o[h]) === me; }).map(function (o) { return pick(o, keys); }) : []; };
  // 紀錄很多：先只讀 person_id 一欄找列號，再讀那幾列；讀到的再確認一次是本人的
  var seen = {}, runs = pqRunGrids_().reverse().reduce(function (a, g) {
    var at = []; pqCol_(g, 'person_id').forEach(function (x, i) { if (String(x) === me) at.push(i + 2); });
    return a.concat(pqRowsAt_(g, at));
  }, []).filter(function (o) { var id = String(o.run_id), ok = String(o.person_id) === me && !seen[id]; seen[id] = 1; return ok; });
  return {
    runs: runs.map(function (o) { return pick(o, ['run_id', 'station_id', 'seed', 'opt_json', 'log_json', 'end_id', 'ok', 'codes', 'state', 'rewound', 'daily', 'created_day']); }),
    tasks: rows('帶回工作', 'person_id', ['station_id', 'state', 'updated_day']),
    notes_received: rows('便條', 'to_person', ['run_id', 'text', 'created_at']),
    notes_written: rows('便條', 'from_person', ['text', 'created_at']),
    shares: rows('重播分享', 'person_id', ['share_id', 'run_id', 'status', 'created_at', 'expires_at']),
    signs: ['A', 'B'].reduce(function (a, k) { return a.concat(rows('關卡', k + '_person', ['station_id', k + '簽核人', k + '意見', k + '日期'])); }, [])
  };
}
var PQ_ISLE_ROWS = [['關卡紀錄', ['person_id']], ['關卡紀錄封存', ['person_id']], ['關卡摘要', ['person_id']], ['重播分享', ['person_id']], ['便條', ['to_person', 'from_person']], ['帶回工作', ['person_id']]];
function pqIslesDelete_(personId, counts) {
  PQ_ISLE_ROWS.forEach(function (x) { if (pqGrid_(x[0])) counts[x[0]] = pqWipe_(x[0], x[1], function (o) { return x[1].some(function (h) { return String(o[h]) === personId; }); }); });
  [['重播分享', ['opened_by']], ['關卡', ['A_person', 'B_person']]].forEach(function (x) {   // 簽核列留著，只清空帳號代碼
    var t = pqTblMaybe_(x[0]);
    if (t) t.rows.forEach(function (r, i) { x[1].forEach(function (h) { if (String(r[t.col(h)]) === personId) pqSetCell_(t, i, h, ''); }); });
  });
}
function pqIslesOrphans_(gone) { return PQ_ISLE_ROWS.reduce(function (n, x) { return n + pqWipe_(x[0], x[1], function (o) { return x[1].some(function (h) { return gone(o[h]); }); }); }, 0); }
function pqIslesPurge_(now) {
  return pqWipe_('重播分享', ['share_id', 'status', 'expires_at'], function (o) { return String(o.share_id) && (String(o.status) !== '有效' || !(pqMs_(o.expires_at) > now)); });
}
function pqIslesTidy_() { return PQ_ISLE_ROWS.reduce(function (n, x) { return n + pqDropBlank_(x[0]); }, 0); }

/* ---------- 選單 14：建立分頁與設定（可重跑；先列出，按確定才做） ---------- */
function pqIslesSetup_(apply) {
  var files = pqIslesFiles_(true);
  if (files.length) return { todo: [], errors: files };
  var ss = SpreadsheetApp.getActive(), todo = [], err = [];
  if (!pqSettings_().schema_version) return { todo: todo, errors: ['控制台還沒遷移，請先執行選單 2'] };
  Object.keys(PQ_ISLES_SHEETS).forEach(function (name) {
    var cols = PQ_ISLES_SHEETS[name], sh = ss.getSheetByName(name);
    if (!sh) {
      todo.push('新增分頁「' + name + '」');
      if (!apply) return;
      sh = ss.insertSheet(name);
      sh.getRange(1, 1, sh.getMaxRows(), cols.length).setNumberFormat('@');   // 全部純文字，指紋與日期才不會被改成數字
      sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold');
      sh.setFrozenRows(1);
      return;
    }
    var hdr = pqHeaders_(sh);
    if (hdr[0] !== cols[0]) { err.push('已經有一張「' + name + '」，第一欄不是 ' + cols[0] + '，為了不蓋掉原來的內容而停止'); return; }
    cols.filter(function (c) { return hdr.indexOf(c) < 0; }).forEach(function (c) {
      todo.push('「' + name + '」補欄位 ' + c); hdr.push(c);
      if (!apply) return;
      if (sh.getMaxColumns() < hdr.length) sh.insertColumnsAfter(sh.getMaxColumns(), hdr.length - sh.getMaxColumns());
      sh.getRange(1, hdr.length).setValue(c).setFontWeight('bold');
    });
  });
  if (err.length) return { todo: todo, errors: err };
  var st = pqTbl_('設定'), have = {};
  st.rows.forEach(function (r) { have[String(r[0])] = 1; });
  PQ_ISLES_SETTINGS.filter(function (x) { return !have[x[0]]; }).forEach(function (x) {
    todo.push('新增設定 ' + x[0] + '＝' + x[1]);
    if (apply) { st.sh.appendRow([x[0], '', x[2]]); st.sh.getRange(st.sh.getLastRow(), 2).setNumberFormat('@').setValue(x[1]); }
  });
  var t = pqTblMaybe_('關卡'), at = {}, add = 0, upd = 0;
  if (t) t.rows.forEach(function (r, i) { at[String(r[t.col('station_id')])] = i; });
  var fresh = [];
  PQIsles.ORDER.forEach(function (id) {
    var d = PQIsles.ST[id], own = { '島': String(d.isle), '顯示名': d.n, '關名': d.k, '能力': d.cap, '院內未核定': d.gate || '' };   // 這幾欄由程式維護，其他欄不動
    if (at[id] === undefined) {
      add++;
      var o = Object.assign({ station_id: id, sim_sha: PQIsles.SHA[id], view_sha: PQ_PACK_VIEW_SHA[id], '簽核狀態': '還沒簽核' }, own); o[PQ_ISLES_OPEN_COL] = pqIslesHeld_(id) ? 'FALSE' : 'TRUE';
      if (apply) fresh.push(t.hdr.map(function (h) { return o[h] === undefined ? '' : o[h]; }));
      return;
    }
    var i = at[id], cur = pqObj_(t, t.rows[i]), g = pqSignState_(cur, id);
    if (!g.any) { own.sim_sha = PQIsles.SHA[id]; own.view_sha = PQ_PACK_VIEW_SHA[id]; }   // 簽過的站保留簽核當下的指紋，才看得出內容改過
    own['簽核狀態'] = g.state;
    var diff = Object.keys(own).filter(function (h) { return String(cur[h]) !== own[h]; });
    if (diff.length) upd++;
    if (apply) diff.forEach(function (h) { pqSetCell_(t, i, h, own[h]); });
  });
  if (add) todo.push('「關卡」新增 ' + add + ' 站');
  if (upd) todo.push('「關卡」更新 ' + upd + ' 站的名稱、指紋或簽核狀態');
  if (fresh.length) t.sh.getRange(t.sh.getLastRow() + 1, 1, fresh.length, t.hdr.length).setNumberFormat('@').setValues(fresh);
  var runs = pqGrid_('關卡紀錄'), sum = pqGrid_('關卡摘要');
  if (runs && runs.sh.getLastRow() > 1 && (!sum || sum.sh.getLastRow() < 2)) { todo.push('用現有的「關卡紀錄」算出「關卡摘要」'); if (apply) pqSumRebuild_(); }
  return { todo: todo, errors: [] };
}
function pqMenuLock_() { try { return pqLock_(20000); } catch (e) { pqSay_('現在有人正在用', '等一分鐘再按一次就好，什麼都還沒有改。'); return null; } }
function pqMenuIslesSetup() {
  var plan = pqIslesSetup_(false), ui = pqUi_();
  if (plan.errors.length) { pqSay_('沒有執行', plan.errors.join('\n')); return; }
  var ready = '檔案檢查：8 座島、' + PQIsles.ORDER.length + ' 站都在，內容和主檔相符。\n\n';
  if (!plan.todo.length) { pqSay_('啟用紙島關卡', ready + '分頁與設定都已經是最新的，沒有要改的地方。\n\n' + pqIslesStatus_()); return; }
  var ans = ui.alert('啟用紙島關卡', ready + '按「確定」會做這些事，現有的分頁與資料不會動：\n\n・' + plan.todo.join('\n・') + '\n\n這一步不會打開紙島，要用選單 15 打開。', ui.ButtonSet.OK_CANCEL);
  if (ans !== ui.Button.OK) return;
  var lock = pqMenuLock_(); if (!lock) return;
  var r, left;
  try { r = pqIslesSetup_(true); left = pqIslesSetup_(false); } finally { pqUnlock_(lock); }
  pqSay_(r.errors.length || left.todo.length ? '沒有全部完成' : '完成', r.errors.concat(left.todo).join('\n') || ('做了 ' + r.todo.length + ' 項。\n\n' + pqIslesStatus_()));
}

/* ---------- 選單 15、16：全部開啟／一鍵退回 ---------- */
function pqIslesStatus_() {
  var s = pqSettings_(), why = pqIslesClosed_(s), files = pqIslesFiles_(false), g = pqGrid_('關卡紀錄'), n = g ? Math.max(0, g.sh.getLastRow() - 1) : 0;
  return (why ? '目前狀態：關閉（' + why + '）。' : '目前狀態：開放，模式＝' + (pqIslesCfg_(s).strict ? '簽核後' : '演練') + (pqGate_(s).open ? '。' : '；但上線閘門還沒全部成立，同仁仍登入不了（看選單 10）。')) +
    (files.length ? '\n' + files.join('\n') : '') +
    (g ? '\n「關卡紀錄」現在 ' + n + ' 列' + (n > PQ_ISLE_BIG ? '，超過 ' + PQ_ISLE_BIG + ' 列了，請找離峰時間按選單 18 封存。' : '；超過約 2 萬列時再按選單 18 封存。') : '');
}
function pqIslesSwitch_(on) {
  if (!('isles_enabled' in pqSettings_())) return { ok: false, error: '還沒建立紙島設定，請先執行選單 14' };
  if (on) {
    var files = pqIslesFiles_(true);
    if (files.length) return { ok: false, error: files.join('\n') };
    var t = pqTblMaybe_('關卡');
    if (!t) return { ok: false, error: '還沒建立紙島分頁，請先執行選單 14' };
    t.rows.forEach(function (r, i) { if (r[t.col('station_id')] && !pqIslesHeld_(String(r[t.col('station_id')])) && !pqBool_(r[t.col(PQ_ISLES_OPEN_COL)])) pqSetCell_(t, i, PQ_ISLES_OPEN_COL, 'TRUE'); });
  }
  pqSetSetting_('isles_enabled', on ? 'TRUE' : 'FALSE');
  var now = new Date().toISOString();
  pqAppend_(pqTbl_('稽核'), { '時間': now, actor: '管理者', '動作': on ? '紙島全部開啟' : '紙島全部關閉', '對象': 'isles_enabled', '結果': on ? 'TRUE' : 'FALSE', action_code: 'ISLES_SWITCH', result_code: 'OK', occurred_at: now, retention_class: 'AUDIT' });
  return { ok: true };
}
function pqIslesShut_(held) {
  var t = pqTblMaybe_('關卡');
  return t ? t.rows.filter(function (r) { var id = String(r[t.col('station_id')] || ''); return id && pqIslesHeld_(id) === held && !pqBool_(r[t.col(PQ_ISLES_OPEN_COL)]); }).map(function (r) { return String(r[t.col('station_id')]); }) : [];
}
function pqMenuIslesOn() {
  var ui = pqUi_(), shut = pqIslesShut_(false), held = pqIslesShut_(true);
  var ans = ui.alert('紙島：全部開啟', '名單內的同仁登入後就能玩。' + (shut.length ? '\n\n注意：這 ' + shut.length + ' 站現在是關著的，會一起打開：' + shut.join('、') : '') +
    (held.length ? '\n\n這 ' + held.length + ' 站等院內核定，不會一起打開：' + held.join('、') + '。核定後到「關卡」分頁，把那一站的「開放」改成 TRUE。' : '') + '\n\n確定打開？', ui.ButtonSet.OK_CANCEL);
  if (ans !== ui.Button.OK) return;
  var r = pqIslesSwitch_(true);
  pqSay_('紙島：全部開啟', r.ok ? pqIslesStatus_() : r.error);
}
function pqMenuIslesOff() { var r = pqIslesSwitch_(false); pqSay_('紙島：全部關閉', r.ok ? '已關閉，立即生效：不再發關卡、不再收紀錄，登入與病例練習不受影響。紀錄都留著，選單 15 可以再打開。' : r.error); }

/* ---------- 選單 17、18：重新整理摘要、封存舊紀錄 ---------- */
function pqMenuIslesRebuild() {
  if (!pqGrid_('關卡摘要') || !pqGrid_('關卡紀錄')) { pqSay_('沒有執行', '還沒建立紙島分頁，請先執行選單 14。'); return; }
  var ui = pqUi_();
  if (ui.alert('紙島：重新整理摘要', '同仁說「走過的站不見了」或數字怪怪的時候才需要按。\n\n會用「關卡紀錄」和封存的紀錄，把「關卡摘要」整張重新算一次；紀錄本身不會動。請找離峰時間做，大約一分鐘內。\n\n確定執行？', ui.ButtonSet.OK_CANCEL) !== ui.Button.OK) return;
  var lock = pqMenuLock_(); if (!lock) return;
  var r; try { r = pqSumRebuild_(); } finally { pqUnlock_(lock); }
  pqSay_('完成', '看過 ' + r.runs + ' 局，整理成 ' + r.rows + ' 列摘要。');
}
// 把超過 30 天的紀錄從「關卡紀錄」最上面搬到「關卡紀錄封存」。先寫、確認寫到了，才刪原來的；中途斷掉再按一次也不會重複
function pqIslesArchive_(apply) {
  var g = pqGrid_('關卡紀錄'), a = pqGrid_('關卡紀錄封存');
  if (!g || !a) return { ok: false, error: '還沒建立紙島分頁，請先執行選單 14。' };
  var cut = PQLearnerCore.ymd(Date.now() - PQ_ISLE_KEEP_DAYS * 86400000), days = pqCol_(g, 'created_day').map(pqDay_), old = function (d) { return !d || d < cut; }, k = 0;
  while (k < days.length && k < PQ_ISLE_MOVE_MAX && old(days[k])) k++;
  var n = days.slice(0, k).filter(String).length;
  if (!n) return { ok: true, moved: 0, more: false };
  if (!apply) return { ok: true, moved: n, more: k < days.length && old(days[k]) };
  var have = {}; pqCol_(a, 'run_id').forEach(function (x) { have[String(x)] = 1; });
  var rows = g.sh.getRange(2, 1, k, g.hdr.length).getValues().map(function (r, i) { return pqRowObj2_(g.hdr, r, i + 2); }).filter(function (o) { return String(o.run_id) && !have[String(o.run_id)]; });
  pqPutText_(a, a.sh.getLastRow() + 1, rows);
  SpreadsheetApp.flush();
  have = {}; pqCol_(a, 'run_id').forEach(function (x) { have[String(x)] = 1; });
  if (rows.some(function (o) { return !have[String(o.run_id)]; })) return { ok: false, error: '封存沒有寫完整，原來的紀錄沒有刪。請再按一次。' };
  if (g.sh.getMaxRows() - 1 <= k) g.sh.insertRowsAfter(g.sh.getMaxRows(), 10);   // 試算表不准把標題以外的列刪光
  g.sh.deleteRows(2, k);
  return { ok: true, moved: n, more: k < days.length && old(days[k]) };
}
function pqMenuIslesArchive() {
  var plan = pqIslesArchive_(false), ui = pqUi_();
  if (!plan.ok) { pqSay_('沒有執行', plan.error); return; }
  if (!plan.moved) { pqSay_('紙島：封存舊紀錄', '沒有超過 30 天的紀錄，現在不用封存。\n\n' + pqIslesStatus_()); return; }
  if (ui.alert('紙島：封存舊紀錄', '會把 ' + plan.moved + ' 局超過 30 天的紀錄，搬到同一個檔案的「關卡紀錄封存」分頁' + (plan.more ? '（一次最多搬 ' + PQ_ISLE_MOVE_MAX + ' 列，做完可以再按一次繼續）' : '') + '。\n\n同仁的畫面、匯出、刪除、看重播都不受影響。請找離峰時間做。\n\n確定執行？', ui.ButtonSet.OK_CANCEL) !== ui.Button.OK) return;
  var lock = pqMenuLock_(); if (!lock) return;
  var r; try { r = pqIslesArchive_(true); } finally { pqUnlock_(lock); }
  pqSay_(r.ok ? '完成' : '沒有全部完成', r.ok ? '搬了 ' + r.moved + ' 局。' + (r.more ? '還有舊的，再按一次選單 18 繼續。' : '') + '\n\n' + pqIslesStatus_() : r.error);
}
