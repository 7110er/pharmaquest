/*
 * 藥師里程島 PharmaQuest — 遊戲層純函式（星等、覆盤、間隔複習、今日值班、個人指標）
 *
 * 與 engine/core.js 同一套規則：瀏覽器（docs/engine/game.js → globalThis.PQGame）、
 * Apps Script（gas/GameCore.gs，由 tools/build.mjs 原樣複製）、Node 測試共用同一份檔案。
 * 不得使用 DOM、fetch、SpreadsheetApp 等環境專屬 API；不得使用 ES module 語法。
 *
 * 規則來源：藍圖 R0.1→R3 增補規格 RQ-041、043、064、065、066、067、074，§7 K04–K06（個人卡）。
 * 用途限制（Bootstrap 禁止事項、C-1）：本檔輸出只供學員本人畫面，不得用於信賴授權、里程碑等級、完訓或考核。
 * 星等規則採施工計畫 v1 之 D2 建議案（待 Sean 裁決，STAR_RULE_VERSION 標示版本）。
 */
(function (root) {
  'use strict';

  var GAME_VERSION = '0.1.0';
  var STAR_RULE_VERSION = 'D2-draft-1';
  var DAY = 86400000;
  // 間隔複習：連續通過 k 次後，下次在 INTERVALS[k] 天後到期（RQ-066）；未通過者隔 1 天
  var INTERVALS = [1, 3, 7, 14, 30];
  // 動作類別：哪些算錯誤選擇、哪些算查核、哪些是求助或待釐清
  var ERROR_KINDS = { error: 1, critical: 1 };
  var CHECK_KINDS = { check: 1 };
  var HELP_KINDS = { help: 1 };          // RQ-074：合理求助是能力證據，不扣星、不算錯
  var CLARIFY_KINDS = { clarify: 1 };    // RQ-064：待釐清為獨立答案型態

  function actionIndex(caseDef) {
    var idx = {};
    (caseDef.nodes || []).forEach(function (n) {
      (n.actions || []).forEach(function (a) { idx[a.id] = { a: a, node: n }; });
    });
    return idx;
  }

  // 星等：★ 完成全部必要行動且無重大錯誤；★★ 且未選任何錯誤選項；★★★ 且做過病例中所有查核
  // score 為 PQEngine.scoreAttempt 的結果（伺服器重播），不接受前端自報
  function stars(caseDef, actions, score) {
    var idx = actionIndex(caseDef);
    var pass = !!score && score.result === 'PASS';
    var chosen = (actions || []).map(function (id) { return idx[id] ? idx[id].a : null; }).filter(Boolean);
    var clean = pass && !chosen.some(function (a) { return ERROR_KINDS[a.kind]; });
    var allChecks = Object.keys(idx).filter(function (k) { return CHECK_KINDS[idx[k].a.kind]; });
    var done = {};
    (actions || []).forEach(function (id) { done[id] = 1; });
    var thorough = clean && allChecks.every(function (id) { return done[id]; });
    var helped = chosen.some(function (a) { return HELP_KINDS[a.kind]; });
    return { stars: pass ? (clean ? (thorough ? 3 : 2) : 1) : 0, pass: pass, clean: clean, thorough: thorough, helped: helped, rule_version: STAR_RULE_VERSION };
  }

  // 覆盤（RQ-065）：逐步列出所在情境、你的選擇、後果，以及當下其他可接受的做法
  function debrief(caseDef, actions) {
    var idx = actionIndex(caseDef);
    var steps = [];
    var firstMiss = -1;
    (actions || []).forEach(function (id, i) {
      var hit = idx[id];
      if (!hit) { steps.push({ i: i, id: id, label: id, kind: 'unknown' }); return; }
      var a = hit.a, n = hit.node;
      // 核對台等分組節點：只列同一列（group）的其他正確選項，不把整張表的答案攤開
      var better = (n.actions || []).filter(function (b) { return b.id !== id && (b.kind === 'correct' || b.kind === 'acceptable') && (!a.group || b.group === a.group); }).map(function (b) { return b.label || b.id; });
      var miss = !!ERROR_KINDS[a.kind];
      if (miss && firstMiss < 0) firstMiss = i;
      steps.push({ i: i, id: id, node: n.id, prompt: n.prompt || '', label: a.label || id, kind: a.kind || '', feedback: a.feedback || '',
        miss: miss, critical: a.kind === 'critical', help: !!HELP_KINDS[a.kind], clarify: !!CLARIFY_KINDS[a.kind], alternatives: miss ? better : [] });
    });
    return { steps: steps, first_miss: firstMiss };
  }

  // 每個病例的複習狀態（RQ-066）。attempts：[{case_key, result, at(ms)}]，同一人
  function reviewState(attempts, caseKey, nowMs) {
    var mine = attempts.filter(function (a) { return a.case_key === caseKey && a.at; }).sort(function (x, y) { return x.at - y.at; });
    if (!mine.length) return { case_key: caseKey, attempted: false, due: false, streak: 0 };
    var streak = 0;
    for (var i = mine.length - 1; i >= 0; i--) { if (mine[i].result === 'PASS') streak++; else break; }
    var last = mine[mine.length - 1];
    // 未通過：隔 1 天；連續通過 1／2／3／4+ 次：隔 3／7／14／30 天
    var wait = streak === 0 ? INTERVALS[0] : INTERVALS[Math.min(streak, INTERVALS.length - 1)];
    var dueAt = last.at + wait * DAY;
    return { case_key: caseKey, attempted: true, streak: streak, last_at: last.at, last_result: last.result, due_at: dueAt, due: nowMs >= dueAt, overdue_days: Math.max(0, Math.floor((nowMs - dueAt) / DAY)) };
  }

  // 今日值班（RQ-041）：最多 3 件，順序＝到期複習 → 尚未練過的開放病例 → 可再拿星的病例
  function dutyPlan(cases, attempts, bestStars, nowMs, limit) {
    var max = limit || 3;
    var out = [];
    var seen = {};
    var push = function (c, why, kind) { if (out.length < max && !seen[c.case_key]) { seen[c.case_key] = 1; out.push({ case_key: c.case_key, title: c.title, station_ids: c.station_ids || [], reason: why, kind: kind }); } };
    var rs = cases.map(function (c) { return { c: c, r: reviewState(attempts, c.case_key, nowMs) }; });
    rs.filter(function (x) { return x.r.attempted && x.r.due; }).sort(function (a, b) { return a.r.due_at - b.r.due_at; })
      .forEach(function (x) { push(x.c, x.r.last_result === 'PASS' ? '到了複習時間：隔一段時間再做一次，記得更牢' : '上次沒有完成全部必要行動，再試一次', 'review'); });
    rs.filter(function (x) { return !x.r.attempted; }).forEach(function (x) { push(x.c, '新任務：還沒練過', 'new'); });
    rs.filter(function (x) { return x.r.attempted && (bestStars[x.c.case_key] || 0) < 3; }).forEach(function (x) { push(x.c, '目前最佳 ' + (bestStars[x.c.case_key] || 0) + ' 星，可再挑戰', 'improve'); });
    return out;
  }

  // 個人指標卡（§7：R1 個人首頁 K04／K05／K06）。只給本人；不做排名、不做群體比較
  // input：{cases:[{case_key, station_ids}], attempts:[{case_key, result, at, stars}], login_days:[ms...], first_login:ms, now:ms}
  function personalCards(input) {
    var now = input.now;
    var cases = input.cases || [];
    var atts = (input.attempts || []).filter(function (a) { return a.at; });
    var openStations = {};
    cases.forEach(function (c) { (c.station_ids || []).forEach(function (s) { openStations[s] = 1; }); });
    var stDone = {};
    var best = {};
    atts.forEach(function (a) {
      best[a.case_key] = Math.max(best[a.case_key] || 0, a.stars || 0);
      if (a.result === 'PASS') cases.forEach(function (c) { if (c.case_key === a.case_key) (c.station_ids || []).forEach(function (s) { stDone[s] = 1; }); });
    });
    var nOpen = Object.keys(openStations).length;
    var attempted = cases.filter(function (c) { return atts.some(function (a) { return a.case_key === c.case_key; }); });
    var evid = attempted.filter(function (c) { return (best[c.case_key] || 0) >= 2; });
    var rs = attempted.map(function (c) { return reviewState(atts, c.case_key, now); });
    var onTime = rs.filter(function (r) { return !r.due || r.overdue_days === 0; });
    var card = function (id, title, num, den, note, status) {
      return { id: id, title: title, numerator: num, denominator: den, value: den ? num / den : null, note: note, status: status || (den ? 'VALID' : 'NO_DATA') };
    };
    var k04 = [
      card('K04-進度', '已完成的開放學習站', Object.keys(stDone).length, nOpen, '完成＝該站至少一個病例完成全部必要行動'),
      card('K04-證據', '達 2 星以上的病例', evid.length, attempted.length, '2 星＝完成且未選錯誤選項'),
      card('K04-複習', '複習未逾期的病例', onTime.length, rs.length, '依間隔 1／3／7／14／30 天排程'),
      card('K04-任務', '任務卡', 0, 0, '任務卡於 R2 開放', 'NOT_ENABLED')
    ];
    // K05（本站 R1 近似定義 K05-R1a）：首次送出已滿 14 日的病例中，14 日內達成 PASS 的比例
    var mature = [], matureOk = 0;
    cases.forEach(function (c) {
      var mine = atts.filter(function (a) { return a.case_key === c.case_key; }).sort(function (x, y) { return x.at - y.at; });
      if (!mine.length || now - mine[0].at < 14 * DAY) return;
      mature.push(c.case_key);
      if (mine.some(function (a) { return a.result === 'PASS' && a.at - mine[0].at <= 14 * DAY; })) matureOk++;
    });
    var k05 = card('K05', '14 日內完成', matureOk, mature.length, '首次送出滿 14 日的病例才計入；未滿者為未成熟', mature.length ? 'VALID' : (attempted.length ? 'IMMATURE' : 'NO_DATA'));
    // K06：首次登入後第 2–7 天是否回訪（成熟＝首次登入已滿 7 天）
    var fl = input.first_login;
    var k06;
    if (!fl) k06 = card('K06', '第 2–7 天回訪', 0, 0, '', 'NO_DATA');
    else if (now - fl < 7 * DAY) k06 = card('K06', '第 2–7 天回訪', 0, 0, '首次登入未滿 7 天', 'IMMATURE');
    else {
      var back = (input.login_days || []).some(function (t) { var d = Math.floor((t - fl) / DAY); return d >= 1 && d <= 6; });
      k06 = card('K06', '第 2–7 天回訪', back ? 1 : 0, 1, '第 1 天＝首次登入當天');
    }
    return { k04: k04, k05: k05, k06: k06, best_stars: best };
  }

  // 信心校準（RQ-067）：作答前自評 1–5；回傳自評與結果的對照，只給本人看
  function calibration(attempts) {
    var rows = (attempts || []).filter(function (a) { return a.confidence >= 1 && a.confidence <= 5; });
    var bins = [1, 2, 3, 4, 5].map(function (c) {
      var r = rows.filter(function (a) { return Number(a.confidence) === c; });
      return { confidence: c, n: r.length, pass: r.filter(function (a) { return a.result === 'PASS'; }).length };
    });
    var over = rows.filter(function (a) { return a.confidence >= 4 && a.result !== 'PASS'; }).length;
    var under = rows.filter(function (a) { return a.confidence <= 2 && a.result === 'PASS'; }).length;
    return { n: rows.length, bins: bins, overconfident: over, underconfident: under };
  }

  // 未見挑戰（RQ-044）：只開給已在練習區完成（PASS）相同家族或相同學習站的人；保留區病例從不出現在練習清單
  // practice / reserved：[{case_key, family_id, station_ids}]；attempts：[{case_key, result}]
  function unseenOffers(practice, reserved, attempts) {
    var passed = {};
    (attempts || []).forEach(function (a) { if (a.result === 'PASS') passed[a.case_key] = 1; });
    var tried = {};
    (attempts || []).forEach(function (a) { tried[a.case_key] = 1; });
    var famDone = {}, stDone = {};
    (practice || []).forEach(function (c) {
      if (!passed[c.case_key]) return;
      if (c.family_id) famDone[c.family_id] = 1;
      (c.station_ids || []).forEach(function (s) { stDone[s] = 1; });
    });
    var out = [];
    (reserved || []).forEach(function (c) {
      if (tried[c.case_key]) return;
      var sameFam = c.family_id && famDone[c.family_id];
      var sameSt = (c.station_ids || []).some(function (s) { return stDone[s]; });
      if (sameFam) out.push({ case_key: c.case_key, contrast_type: 'same_family' });
      else if (sameSt) out.push({ case_key: c.case_key, contrast_type: 'same_station' });
    });
    return out;
  }

  // 教師劇場判定（C06、K07／K08）：選擇的督導等級與「可接受等級集合」比較；集合由 3 位教師獨立評定後共識
  // 危險高估＝高於集合上限，且軌跡中有重大安全事件
  function theaterJudge(chosen, acceptable, trajectoryCritical) {
    var set = (acceptable || []).map(Number).filter(function (x) { return x >= 1 && x <= 5; }).sort();
    var c = Number(chosen);
    if (!(c >= 1 && c <= 5) || !set.length) return { ok: false };
    var inSet = set.indexOf(c) >= 0;
    var dir = inSet ? 'IN' : c > set[set.length - 1] ? 'ABOVE' : c < set[0] ? 'BELOW' : 'GAP';
    return { ok: true, in_set: inSet, direction: dir, dangerous_over: dir === 'ABOVE' && !!trajectoryCritical, set: set };
  }

  var api = {
    unseenOffers: unseenOffers,
    theaterJudge: theaterJudge,
    GAME_VERSION: GAME_VERSION,
    STAR_RULE_VERSION: STAR_RULE_VERSION,
    INTERVALS: INTERVALS.slice(),
    stars: stars,
    debrief: debrief,
    reviewState: reviewState,
    dutyPlan: dutyPlan,
    personalCards: personalCards,
    calibration: calibration
  };
  root.PQGame = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
