/*
 * R2：未見挑戰（RQ-044）、教師劇場 C06（K07／K08）、任務卡（K10）、分享、內容問題回報
 * 規則：
 *   - 全部經 pqWithSession_（上線閘門＋工作階段）；教師功能另檢查 人員.角色＝教師（教師角色不等於資料權限）
 *   - 不收自由文字（RQ-075：審查或回饋文字可能夾帶病人線索）；理由、回饋一律為結構化選項
 *   - 結果只給本人；不得用於信賴授權、里程碑等級、完訓或考核（Bootstrap 禁止事項）
 */

/* ---------- 未見挑戰 ---------- */
function pqUnseenFor_(rel, ga) {
  if (!rel || !rel.reserved) return [];
  var meta = function (m) { return Object.keys(m).map(function (k) { var c = m[k].c; return { case_key: k, family_id: c.family_id || m[k].row.family_id || '', station_ids: c.station_ids || [] }; }); };
  return PQGame.unseenOffers(meta(rel.cases), meta(rel.reserved), ga);
}

var pqGetReservedCase_ = pqWithSession_(function (payload, ctx, who, rel) {
  if (String(ctx.settings.unseen_enabled).toUpperCase() === 'FALSE') return { __error: 'ERR_NOT_AVAILABLE', message: '未見挑戰尚未開放' };
  var offers = pqUnseenFor_(rel, pqGameAttempts_(pqMyAttempts_(who.personId)));
  var hit = offers.filter(function (o) { return o.case_key === payload.case_key; })[0];
  if (!hit) return { __error: 'ERR_NOT_FOUND', message: '這個未見挑戰目前不開放給您（需先完成相關練習，且每題只能挑戰一次）' };
  return { case_key: hit.case_key, release_id: rel.release_id, contrast_type: hit.contrast_type, review_mode: 'SINGLE_OR_DUAL', case: PQLearnerCore.learnerCase(rel.reserved[hit.case_key].c) };
});

var pqSubmitReserved_ = pqWithSession_(function (payload, ctx, who, rel) {
  if (String(ctx.settings.unseen_enabled).toUpperCase() === 'FALSE') return { __error: 'ERR_NOT_AVAILABLE', message: '未見挑戰尚未開放' };
  if (typeof payload.case_key !== 'string' || !rel.reserved[payload.case_key]) return { __error: 'ERR_NOT_FOUND', message: '找不到病例' };
  var mine = pqMyAttempts_(who.personId);
  // 重送：第一次其實已經存到，挑戰已從清單消失，仍要回得出同一份報告
  if (typeof payload.idempotency_key === 'string' && mine.some(function (a) { return String(a.idempotency_key) === payload.idempotency_key; })) return pqSubmitCore_(payload, ctx, who, rel, rel.reserved[payload.case_key].c, { contrast_type: '' });
  var offers = pqUnseenFor_(rel, pqGameAttempts_(mine));
  var hit = offers.filter(function (o) { return o.case_key === payload.case_key; })[0];
  if (!hit) return { __error: 'ERR_NOT_FOUND', message: '這個未見挑戰已完成或未開放' };
  return pqSubmitCore_(payload, ctx, who, rel, rel.reserved[payload.case_key].c, { contrast_type: hit.contrast_type });
});

/* ---------- 教師劇場 C06 ---------- */
// 可提供的教師案例：狀態含「已發布」、3 位不同評定教師與共識日（單人兼任模式下允許同一人並揭露）、軌跡與集合可解析
function pqTheaterCases_(s) {
  var t = pqTbl_('教師案例');
  var st = pqStatusCol_(t);
  var single = PQLearnerCore.singleSigner(s);
  var out = {};
  t.rows.forEach(function (r) {
    var o = pqObj_(t, r);
    if (!o.teacher_case_id || !/已發布/.test(String(r[t.col(st)]))) return;
    var raters = [o['評定教師1'], o['評定教師2'], o['評定教師3']].map(function (x) { return String(x || '').trim(); }).filter(String);
    var distinct = raters.filter(function (x, i) { return raters.indexOf(x) === i; }).length;
    if (!o['共識日'] || raters.length < 3 || (distinct < 3 && !single)) return;
    var traj, set;
    try { traj = JSON.parse(String(o['軌跡JSON'])); } catch (e) { return; }
    set = String(o['可接受信賴等級集合'] || '').split(/[,，、\s]+/).map(Number).filter(function (x) { return x >= 1 && x <= 5; });
    if (!Array.isArray(traj) || !traj.length || !set.length) return;
    out[String(o.teacher_case_id) + '@' + String(o.version)] = { row: o, traj: traj, set: set, single_rater: distinct < 3 };
  });
  return out;
}

function pqRequireTeacher_(who) { return /^(教師|管理者)$/.test(String(who.person['角色'])) ? null : { __error: 'ERR_FORBIDDEN', message: '教師劇場僅開放給教師帳號' }; }

// payload.teacher_case_key 缺省 → 回清單；有值 → 回單一案例（不含可接受集合與共識理由，提交後才揭曉）
var pqGetTeacherCase_ = pqWithSession_(function (payload, ctx, who) {
  var deny = pqRequireTeacher_(who); if (deny) return deny;
  var all = pqTheaterCases_(ctx.settings);
  var mine = pqMyTheater_(who.personId);
  if (!payload.teacher_case_key) {
    return { cases: Object.keys(all).sort().map(function (k) { return { teacher_case_key: k, summary: String(all[k].row['情境摘要'] || ''), done: mine.some(function (m) { return m.key === k; }), single_rater: all[k].single_rater }; }) };
  }
  var hit = all[payload.teacher_case_key];
  if (!hit) return { __error: 'ERR_NOT_FOUND', message: '找不到教師案例' };
  // 軌跡只送出「觀察得到的行為」；critical 標記留在伺服器判斷危險高估
  return { teacher_case_key: payload.teacher_case_key, summary: String(hit.row['情境摘要'] || ''), single_rater: hit.single_rater,
    trajectory: hit.traj.map(function (x, i) { return { i: i, text: String(x.text || x.t || ''), observed: x.observed !== false }; }) };
});

var PQ_THEATER_REASONS = ['安全行為完整', '主動查證', '適時求助', '有遺漏但自行更正', '遺漏關鍵查核', '出現不安全行為', '溝通閉環', '證據不足以判斷'];

var pqSubmitTeacherAssessment_ = pqWithSession_(function (payload, ctx, who) {
  var deny = pqRequireTeacher_(who); if (deny) return deny;
  var all = pqTheaterCases_(ctx.settings);
  var hit = all[payload.teacher_case_key];
  if (!hit) return { __error: 'ERR_NOT_FOUND', message: '找不到教師案例' };
  var reasons = Array.isArray(payload.reasons) ? payload.reasons.filter(function (r) { return PQ_THEATER_REASONS.indexOf(r) >= 0; }) : [];
  var fb = Array.isArray(payload.feedback) ? payload.feedback.filter(function (x) { return ['具體行為', '影響', '建議', '下次怎麼做'].indexOf(x) >= 0; }) : [];
  var facts = Array.isArray(payload.facts) ? payload.facts.filter(function (x) { return typeof x === 'number' && x >= 0 && x < hit.traj.length; }) : [];
  var j = PQGame.theaterJudge(payload.level, hit.set, hit.traj.some(function (x) { return x.critical === true; }));
  if (!j.ok) return { __error: 'ERR_PAYLOAD', message: '請選擇督導等級 1–5' };
  var t = pqTbl_('盲評');
  var id = 'TA-' + Utilities.getUuid().slice(0, 13);
  pqAppend_(t, { assessment_id: id, person_id: who.personId, teacher_case_id: hit.row.teacher_case_id, version: hit.row.version, '選擇等級': Number(payload.level),
    '是否在集合內': j.in_set ? 'TRUE' : 'FALSE', '方向(集合內/高於/低於)': { IN: '集合內', ABOVE: '高於', BELOW: '低於', GAP: '集合缺口' }[j.direction], '危險高估': j.dangerous_over ? 'TRUE' : 'FALSE',
    '理由適切': reasons.join('、'), '回饋四要素自評': String(fb.length), '提交日': PQLearnerCore.ymd(Date.now()) });
  return { assessment_id: id, judge: j, consensus_reason: String(hit.row['理由'] || ''), facts_marked: facts.length,
    observed_count: hit.traj.filter(function (x) { return x.observed !== false; }).length, single_rater: hit.single_rater };
});

function pqMyTheater_(personId) {
  var t = pqTbl_('盲評');
  return t.rows.filter(function (r) { return String(r[t.col('person_id')]) === personId; }).map(function (r) { var o = pqObj_(t, r); return { key: String(o.teacher_case_id) + '@' + String(o.version) }; });
}

/* ---------- 任務卡（K10）：把練習帶回實際工作，14 日內自填 ---------- */
var PQ_TASK_REPORTS = ['已在工作中做到', '遇到但沒做到', '尚未遇到'];

function pqMyTaskCards_(personId) {
  var t = pqTbl_('任務卡');
  return t.rows.filter(function (r) { return String(r[t.col('person_id')]) === personId; }).map(function (r) {
    var o = pqObj_(t, r);
    return { task_card_id: o.task_card_id, epa_id: o.epa_id, source_attempt_id: o.source_attempt_id, due_at: pqIso_(o.due_at), status: String(o.status), self_report_kind: String(o.self_report_kind || '') };
  });
}

var pqCreateTaskCard_ = pqWithSession_(function (payload, ctx, who) {
  var att = pqMyAttempts_(who.personId).filter(function (a) { return String(a.attempt_id) === payload.attempt_id; })[0];
  if (!att) return { __error: 'ERR_NOT_FOUND', message: '找不到這次練習' };
  var t = pqTbl_('任務卡');
  if (t.rows.some(function (r) { return String(r[t.col('source_attempt_id')]) === payload.attempt_id; })) return { __error: 'ERR_DUPLICATE', message: '這次練習已建立任務卡' };
  var open = pqMyTaskCards_(who.personId).filter(function (x) { return x.status === '進行中'; }).length;
  if (open >= 5) return { __error: 'ERR_LIMIT', message: '進行中的任務卡最多 5 張，請先回報' };
  var now = Date.now();
  var id = 'TC-' + Utilities.getUuid().slice(0, 13);
  var epa = String(att['主要站號'] || '').replace(/^E(\d).*/, '$1');
  pqAppend_(t, { task_card_id: id, person_id: who.personId, org_id_snapshot: who.person['機構代碼'] || '', epa_id: epa, source_attempt_id: payload.attempt_id,
    created_at: new Date(now).toISOString(), due_at: new Date(now + 14 * 86400000).toISOString(), status: '進行中', reported_at: '', self_report_kind: '', version: '1' });
  return { task_card_id: id, due_at: new Date(now + 14 * 86400000).toISOString() };
});

var pqUpdateTaskCard_ = pqWithSession_(function (payload, ctx, who) {
  if (PQ_TASK_REPORTS.indexOf(payload.self_report_kind) < 0) return { __error: 'ERR_PAYLOAD', message: '回報選項錯誤' };
  var t = pqTbl_('任務卡');
  for (var i = 0; i < t.rows.length; i++) {
    var o = pqObj_(t, t.rows[i]);
    if (String(o.task_card_id) !== payload.task_card_id || String(o.person_id) !== who.personId) continue;
    pqSetCell_(t, i, 'status', '已回報'); pqSetCell_(t, i, 'reported_at', new Date().toISOString()); pqSetCell_(t, i, 'self_report_kind', payload.self_report_kind);
    return { task_card_id: payload.task_card_id, status: '已回報' };
  }
  return { __error: 'ERR_NOT_FOUND', message: '找不到任務卡' };
});

/* ---------- 分享（預設關閉：需告知書載明後由設定 share_enabled 開啟） ---------- */
function pqShareOn_(s) { return String(s.share_enabled).toUpperCase() === 'TRUE'; }

var pqShareAttempt_ = pqWithSession_(function (payload, ctx, who) {
  if (!pqShareOn_(ctx.settings)) return { __error: 'ERR_NOT_AVAILABLE', message: '分享功能尚未開放' };
  var att = pqMyAttempts_(who.personId).filter(function (a) { return String(a.attempt_id) === payload.attempt_id; })[0];
  if (!att) return { __error: 'ERR_NOT_FOUND', message: '找不到這次練習' };
  var id = 'SH-' + pqRandomHex_(12);
  var now = Date.now();
  pqAppend_(pqTbl_('分享'), { share_id: id, attempt_id: payload.attempt_id, '分享者person_id': who.personId, '受領者person_id': '', '到期日': new Date(now + 7 * 86400000).toISOString(), '狀態': '有效', '建立時間': new Date(now).toISOString(), '撤回時間': '' });
  return { share_id: id, expires_days: 7 };
});

var pqRevokeShare_ = pqWithSession_(function (payload, ctx, who) {
  var t = pqTbl_('分享');
  for (var i = 0; i < t.rows.length; i++) {
    var o = pqObj_(t, t.rows[i]);
    if (String(o.share_id) !== payload.share_id || String(o['分享者person_id']) !== who.personId) continue;
    pqSetCell_(t, i, '狀態', '已撤回'); pqSetCell_(t, i, '撤回時間', new Date().toISOString());
    return { share_id: payload.share_id, status: '已撤回' };
  }
  return { __error: 'ERR_NOT_FOUND', message: '找不到分享' };
});

// 受領者只看到：病例標題、結果、星等、行動標籤序列；看不到分享者身分
var pqGetSharedAttempt_ = pqWithSession_(function (payload, ctx, who, rel) {
  if (!pqShareOn_(ctx.settings)) return { __error: 'ERR_NOT_AVAILABLE', message: '分享功能尚未開放' };
  var t = pqTbl_('分享');
  for (var i = 0; i < t.rows.length; i++) {
    var o = pqObj_(t, t.rows[i]);
    if (String(o.share_id) !== payload.share_id) continue;
    var exp = o['到期日'] instanceof Date ? o['到期日'].getTime() : Date.parse(String(o['到期日']));
    if (String(o['狀態']) !== '有效' || !(exp > Date.now())) return { __error: 'ERR_NOT_FOUND', message: '分享已過期或已撤回' };
    if (!o['受領者person_id']) pqSetCell_(t, i, '受領者person_id', who.personId);
    else if (String(o['受領者person_id']) !== who.personId && String(o['分享者person_id']) !== who.personId) return { __error: 'ERR_FORBIDDEN', message: '此分享已由他人開啟' };
    var at = pqTbl_('嘗試');
    var a = null;
    at.rows.forEach(function (r) { if (String(r[at.col('attempt_id')]) === String(o.attempt_id)) a = pqObj_(at, r); });
    if (!a) return { __error: 'ERR_NOT_FOUND', message: '原練習紀錄已刪除' };
    var key = String(a.case_id) + '@' + String(a.version);
    var c = (rel.cases[key] || rel.reserved[key] || {}).c;
    var labels = {};
    if (c) c.nodes.forEach(function (n) { (n.actions || []).forEach(function (x) { labels[x.id] = x.label || x.id; }); });
    var trace = [];
    try { trace = JSON.parse(String(a.trace_json || '[]')); } catch (e) { trace = []; }
    var snap = {};
    try { snap = JSON.parse(String(a.context_snapshot || '{}')) || {}; } catch (e) { snap = {}; }
    return { title: c ? c.title : key, result: String(a.status), stars: Number(snap.stars || 0), steps: trace.map(function (id) { return labels[id] || id; }) };
  }
  return { __error: 'ERR_NOT_FOUND', message: '找不到分享' };
});

/* ---------- 內容問題回報（寫入「回報」分頁，只收結構化類別） ---------- */
var PQ_REPORT_KINDS = ['內容可能有誤', '來源過期', '選項不清楚', '畫面無法操作', '其他'];
var pqReportProblem_ = pqWithSession_(function (payload, ctx, who) {
  if (PQ_REPORT_KINDS.indexOf(payload.kind) < 0) return { __error: 'ERR_PAYLOAD', message: '回報類別錯誤' };
  if (typeof payload.case_key !== 'string' || !PQ_CASE_KEY_RE.test(payload.case_key)) return { __error: 'ERR_PAYLOAD', message: '參數格式錯誤' };
  pqWriteReport_(payload.kind, payload.case_key);
  return { received: true };
});

function pqWriteReport_(kind, objectKey) {
  var t = pqTbl_('回報');
  var row = {};
  t.hdr.forEach(function (h) { row[h] = ''; });
  var put = function (cands, v) { for (var i = 0; i < cands.length; i++) if (t.hdr.indexOf(cands[i]) >= 0) { row[cands[i]] = v; return; } };
  put(['report_id', '回報ID', 'id'], 'RP-' + Utilities.getUuid().slice(0, 13));
  put(['類別', 'kind', '問題類別'], kind);
  put(['對象', 'case_id', 'object_key'], objectKey);
  put(['回報時間', 'created_at', '建立時間', '時間'], new Date().toISOString());   // 控制台欄名是「建立時間」「處理狀態」，原本沒有列到，兩格一直是空白
  put(['狀態', 'status', '處理狀態'], '待處理');
  pqAppend_(t, row);
}

function pqRandomHex_(n) {
  var b = pqRandomBytes_(n);
  return b.map(function (x) { return ('0' + ((x + 256) % 256).toString(16)).slice(-2); }).join('');
}
