/*
 * R3：儀表板（個人／教師機構／營運）、改善看板、服務日誌（K12）
 * 權限：個人卡給本人；機構卡給「教師」「管理者」且 teacher_board_enabled＝TRUE；營運卡與改善看板只給「管理者」。
 * 角色由邀請碼「發放對象」前綴決定（教師｜、管理者｜），角色不等於可看個人資料：所有群體卡經 10 人門檻與互補抑制。
 */

function pqRoleOf_(who) { return String(who.person['角色'] || '學員'); }

var pqGetMyDashboard_ = pqWithSession_(function (payload, ctx, who, rel) {
  var b = pqGetBootstrapData_(ctx, who, rel);
  return { growth: b.growth, cases: b.cases, task_cards: b.task_cards };
});

// 由各分頁組出指標輸入（只在伺服器內使用 person_id，不外送）
function pqMetricInput_(s, rel) {
  var at = pqTbl_('嘗試');
  var critCases = {};
  Object.keys(rel.cases).concat(Object.keys(rel.reserved || {})).forEach(function (k) {
    var c = (rel.cases[k] || rel.reserved[k]).c;
    critCases[k] = PQEngine.rulesFromCase(c).some(function (r) { return r.critical; });
  });
  var attempts = at.rows.map(function (r) {
    var o = pqObj_(at, r);
    var ms = o.completed_at instanceof Date ? o.completed_at.getTime() : Date.parse(String(o.completed_at || ''));
    var key = String(o.case_id) + '@' + String(o.version);
    return { person_id: String(o.person_id), case_key: key, result: String(o.status), at: isFinite(ms) ? ms : 0, purpose: String(o.purpose || 'PRACTICE'),
      contrast_type: String(o.contrast_type || ''), critical: !!String(o.critical_ids || ''), has_critical_rule: !!critCases[key] };
  }).filter(function (a) { return a.person_id && a.at; });
  var pp = pqTbl_('人員');
  var persons = pp.rows.map(function (r) { var o = pqObj_(pp, r); var v = o['首次登入日']; var ms = v instanceof Date ? v.getTime() : Date.parse(String(v || '') + 'T00:00:00+08:00'); return { person_id: String(o.person_id), first_login: isFinite(ms) ? ms : 0 }; }).filter(function (p) { return p.person_id; });
  var ws = pqTbl_('工作階段');
  var sessions = ws.rows.filter(function (r) { return String(r[ws.col('record_type')]) === 'session'; }).map(function (r) { var v = r[ws.col('issued_at')]; var ms = v instanceof Date ? v.getTime() : Date.parse(String(v || '')); return { person_id: String(r[ws.col('person_id')]), at: ms }; });
  var bl = pqTbl_('盲評');
  var theater = bl.rows.map(function (r) { var o = pqObj_(bl, r); var v = o['提交日']; var ms = v instanceof Date ? v.getTime() : Date.parse(String(v || '') + 'T12:00:00+08:00');
    return { person_id: String(o.person_id), at: ms, in_set: String(o['是否在集合內']) === 'TRUE', direction: String(o['方向(集合內/高於/低於)']), danger: String(o['危險高估']) === 'TRUE', fb: Number(o['回饋四要素自評'] || 0) }; }).filter(function (t) { return t.person_id; });
  var tk = pqTbl_('任務卡');
  var tasks = tk.rows.map(function (r) { var o = pqObj_(tk, r); var v = o.due_at; var ms = v instanceof Date ? v.getTime() : Date.parse(String(v || '')); return { person_id: String(o.person_id), due_at: ms, status: String(o.status) }; }).filter(function (t) { return t.person_id; });
  return { attempts: attempts, persons: persons, sessions: sessions, theater: theater, tasks: tasks, now: Date.now(), threshold: Number(s.small_cell_threshold || 10), period_days: 90 };
}

var pqGetOrgDashboard_ = pqWithSession_(function (payload, ctx, who, rel) {
  var role = pqRoleOf_(who);
  if (role !== '教師' && role !== '管理者') return { __error: 'ERR_FORBIDDEN', message: '僅開放給教師與管理者' };
  if (String(ctx.settings.teacher_board_enabled).toUpperCase() !== 'TRUE') return { __error: 'ERR_NOT_AVAILABLE', message: '匿名彙總看板尚未開放（需告知書載明彙總用途並經核定）' };
  var m = PQMetricsCore.org(pqMetricInput_(ctx.settings, rel));
  // 熱圖（15×8）：每站作答人數（抑制後）；只顯示是否達門檻與比例，不顯示少數人
  var input = pqMetricInput_(ctx.settings, rel);
  var stationOf = {};
  Object.keys(rel.cases).forEach(function (k) { stationOf[k] = rel.cases[k].c.station_ids || []; });
  var cells = {};
  input.attempts.forEach(function (a) { (stationOf[a.case_key] || []).forEach(function (sid) { var c = cells[sid] = cells[sid] || { p: {}, pass: {} }; c.p[a.person_id] = 1; if (a.result === 'PASS') c.pass[a.person_id] = 1; }); });
  var heat = Object.keys(cells).map(function (sid) { var n = Object.keys(cells[sid].p).length; var ok = Object.keys(cells[sid].pass).length;
    return n >= m.threshold ? { station_id: sid, distinct_n: n, pass_people: ok, status: 'VALID' } : { station_id: sid, status: 'SUPPRESSED' }; });
  return { cards: m.cards.map(function (c) { var x = {}; Object.keys(c).forEach(function (k) { if (k !== 'group') x[k] = c[k]; }); return x; }), heat: heat, threshold: m.threshold, period: m.period, as_of: m.as_of, metric_version: m.metric_version };
});

var pqGetPlatformDashboard_ = pqWithSession_(function (payload, ctx, who, rel) {
  if (pqRoleOf_(who) !== '管理者') return { __error: 'ERR_FORBIDDEN', message: '僅開放給管理者' };
  var cs = pqTbl_('病例'), st = pqStatusCol_(cs);
  var cases = cs.rows.map(function (r) { var o = pqObj_(cs, r); var v = o['複審日']; var ms = v instanceof Date ? v.getTime() : Date.parse(String(v || '')); return { status: String(r[cs.col(st)]), review_due: isFinite(ms) ? ms : 0 }; }).filter(function (c) { return c.status; });
  var sv = pqTbl_('服務日誌');
  var svc = sv.rows.map(function (r) { return pqObj_(sv, r); }).map(function (o) { return { day: pqDay_(o.day), request_count: o.request_count, system_error_count: o.system_error_count, latency_histogram_json: String(o.latency_histogram_json || '{}') }; });
  var p = PQMetricsCore.platform({ cases: cases, svc: svc, now: Date.now() });
  var ka = pqTbl_('改善行動');
  var kanban = ka.rows.map(function (r) { var o = pqObj_(ka, r); return { action_id: o.action_id, gap_code: o.gap_code, owner_role: o.owner_role, due_at: pqIso_(o.due_at).slice(0, 10), status: String(o.status || '待釐清'), retest_definition: o.retest_definition, action_plan: o.action_plan }; }).filter(function (k) { return k.action_id; });
  return { k11: p.k11, k12: p.k12, kanban: kanban, release_id: rel.release_id, servable: rel.servable_case_count, reserved: Object.keys(rel.reserved || {}).length, rejected: rel.rejected, as_of: p.as_of, metric_version: p.metric_version };
});

/* ---------- 服務日誌（K12）：每次呼叫在快取計數，每日清除排程寫入「服務日誌」 ---------- */
var PQ_ROUTE_GROUP = { publicInfo: 'public', authChallenge: 'auth', login: 'auth', logout: 'auth', authProbe: 'auth', exportMyData: 'data', deleteMyData: 'data',
  getTeacherCase: 'teacher', submitTeacherAssessment: 'teacher', getOrgDashboard: 'dashboard', getPlatformDashboard: 'dashboard', getMyDashboard: 'dashboard',
  getIsles: 'isles', getPack: 'isles', submitRun: 'isles', shareRun: 'isles', revokeRunShare: 'isles', openSharedRun: 'isles', addRunNote: 'isles', setIsleTask: 'isles', reportIsle: 'isles', getIsleBoard: 'isles', getRuleSigns: 'isles', signRule: 'isles' };

function pqSvcCount_(action, code, ms) {
  try {
    var day = PQLearnerCore.ymd(Date.now());
    var grp = PQ_ROUTE_GROUP[action] || (action ? 'practice' : 'invalid');
    var key = 'svc:' + day + ':' + grp;
    var cache = CacheService.getScriptCache();
    var o = JSON.parse(cache.get(key) || '{}');
    o.request_count = (o.request_count || 0) + 1;
    var k = !code ? 'success_count' : /^ERR_(PAYLOAD|BAD|EMPTY|TOO|API|UNKNOWN|CONFIRM|NOT_FOUND|INVITE|NEED)/.test(code) ? 'validation_error_count' : /^ERR_(SESSION|FORBIDDEN|CLAIMS|STATE|ACCOUNT)/.test(code) ? 'auth_denied_count' : /RATE|_CAP|BUSY/.test(code) ? 'rate_limited_count' : code === 'ERR_SYSTEM' ? 'system_error_count' : 'validation_error_count';
    o[k] = (o[k] || 0) + 1;
    var b = ms < 1000 ? '<1s' : ms < 3000 ? '1-3s' : ms < 10000 ? '3-10s' : '>10s';
    o.h = o.h || {}; o.h[b] = (o.h[b] || 0) + 1;
    cache.put(key, JSON.stringify(o), 21600);
    var idx = JSON.parse(cache.get('svc:index') || '[]');
    if (idx.indexOf(key) < 0) { idx.push(key); cache.put('svc:index', JSON.stringify(idx.slice(-200)), 21600); }
  } catch (e) { /* 計數失敗不影響服務 */ }
}

// 由每日清除排程呼叫：把快取計數寫入服務日誌（同日同組合併）
function pqSvcFlush_() {
  var cache = CacheService.getScriptCache();
  var idx = JSON.parse(cache.get('svc:index') || '[]');
  if (!idx.length) return 0;
  var t = pqTbl_('服務日誌');
  var n = 0;
  idx.forEach(function (key) {
    var o = JSON.parse(cache.get(key) || 'null');
    if (!o) return;
    var parts = key.split(':');
    var day = parts[1], grp = parts[2];
    var row = -1;
    for (var i = 0; i < t.rows.length; i++) if (pqDay_(t.rows[i][t.col('day')]) === day && String(t.rows[i][t.col('route_group')]) === grp) row = i;
    var fields = ['request_count', 'success_count', 'validation_error_count', 'auth_denied_count', 'rate_limited_count', 'system_error_count'];
    if (row < 0) {
      var rec = { day: day, route_group: grp, latency_histogram_json: JSON.stringify(o.h || {}), aggregation_run_id: 'RUN-' + Date.now(), updated_at: new Date().toISOString() };
      fields.forEach(function (f) { rec[f] = o[f] || 0; });
      pqAppend_(t, rec);
    } else {
      // 快取是累計值：直接覆寫為最新累計
      fields.forEach(function (f) { pqSetCell_(t, row, f, o[f] || 0); });
      pqSetCell_(t, row, 'latency_histogram_json', JSON.stringify(o.h || {})); pqSetCell_(t, row, 'updated_at', new Date().toISOString());
    }
    n++;
  });
  return n;
}
