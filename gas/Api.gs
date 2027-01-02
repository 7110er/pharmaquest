/*
 * 藥師里程島 後端入口（R0 公開示範＋R1 學員練習；R1 功能受上線閘門控制，未全部簽核前一律關閉）
 * - doGet：只回健康狀態，不含任何秘密。
 * - doPost：單一 dispatcher；text/plain JSON；固定 envelope；allowlist；大小限制；驗證先於讀寫。
 * 主規格 §6.2；提示詞 §5、§6。
 */
var PQ_API_VERSION = '1';
var PQ_MAX_BODY = 8000;          // R0／H1 所需請求都很小；超過即拒絕
var PQ_MAX_DEPTH = 4;
var PQ_MAX_RUN_BODY = 32000;     // 只有 submitRun（紙島逐步操作，最多 400 步）放寬
var PQ_MAX_RUN_DEPTH = 6;

// 主規格 §6.2 allowlist（R0 只實作 publicInfo、authChallenge 與 H1 用的 authProbe；其餘回 ERR_NOT_AVAILABLE）
var PQ_ALLOWLIST = ['publicInfo', 'authChallenge', 'login', 'consent', 'logout', 'revokeSessions', 'getBootstrap',
  'getPracticeCase', 'beginAttempt', 'submitAttempt', 'getProgress', 'saveProgress', 'getReservedCase', 'submitReserved',
  'getTeacherCase', 'submitTeacherAssessment', 'createTaskCard', 'updateTaskCard', 'shareAttempt', 'revokeShare',
  'getSharedAttempt', 'getMyDashboard', 'getOrgDashboard', 'getPlatformDashboard', 'reportProblem', 'exportMyData',
  'deleteMyData',
  'getIsles', 'getPack', 'submitRun', 'shareRun', 'revokeRunShare', 'openSharedRun', 'addRunNote', 'setIsleTask', 'reportIsle',
  'getIsleBoard', 'getRuleSigns', 'signRule',   // 紙島關卡（gas/Isles.gs）；isles_enabled 不是 TRUE 一律 ERR_NOT_AVAILABLE
  'authProbe'];               // H1 專用：只回報檢查結果，不建立任何個人紀錄；設定 h1_probe_enabled=FALSE 即關閉

var PQ_HANDLERS = {
  publicInfo: function (payload, ctx) { return pqPublicInfo_(ctx); },
  authChallenge: function (payload, ctx) { return pqAuthChallenge_(payload, ctx); },
  authProbe: function (payload, ctx) { return pqAuthProbe_(payload, ctx); },
  login: function (payload, ctx) { return pqLogin_(payload, ctx); },
  logout: function (payload, ctx) { return pqLogout_(payload, ctx); },
  getBootstrap: function (payload, ctx) { return pqGetBootstrap_(payload, ctx); },
  getPracticeCase: function (payload, ctx) { return pqGetPracticeCase_(payload, ctx); },
  submitAttempt: function (payload, ctx) { return pqSubmitAttempt_(payload, ctx); },
  getProgress: function (payload, ctx) { return pqGetProgress_(payload, ctx); },
  exportMyData: function (payload, ctx) { return pqExportMyData_(payload, ctx); },
  deleteMyData: function (payload, ctx) { return pqDeleteMyData_(payload, ctx); },
  getReservedCase: function (payload, ctx) { return pqGetReservedCase_(payload, ctx); },
  submitReserved: function (payload, ctx) { return pqSubmitReserved_(payload, ctx); },
  getTeacherCase: function (payload, ctx) { return pqGetTeacherCase_(payload, ctx); },
  submitTeacherAssessment: function (payload, ctx) { return pqSubmitTeacherAssessment_(payload, ctx); },
  createTaskCard: function (payload, ctx) { return pqCreateTaskCard_(payload, ctx); },
  updateTaskCard: function (payload, ctx) { return pqUpdateTaskCard_(payload, ctx); },
  shareAttempt: function (payload, ctx) { return pqShareAttempt_(payload, ctx); },
  revokeShare: function (payload, ctx) { return pqRevokeShare_(payload, ctx); },
  getSharedAttempt: function (payload, ctx) { return pqGetSharedAttempt_(payload, ctx); },
  reportProblem: function (payload, ctx) { return pqReportProblem_(payload, ctx); },
  getMyDashboard: function (payload, ctx) { return pqGetMyDashboard_(payload, ctx); },
  getOrgDashboard: function (payload, ctx) { return pqGetOrgDashboard_(payload, ctx); },
  getPlatformDashboard: function (payload, ctx) { return pqGetPlatformDashboard_(payload, ctx); },
  getIsles: function (payload, ctx) { return pqGetIsles_(payload, ctx); },
  getPack: function (payload, ctx) { return pqGetPack_(payload, ctx); },
  submitRun: function (payload, ctx) { return pqSubmitRun_(payload, ctx); },
  shareRun: function (payload, ctx) { return pqShareRun_(payload, ctx); },
  revokeRunShare: function (payload, ctx) { return pqRevokeRunShare_(payload, ctx); },
  openSharedRun: function (payload, ctx) { return pqOpenSharedRun_(payload, ctx); },
  addRunNote: function (payload, ctx) { return pqAddRunNote_(payload, ctx); },
  setIsleTask: function (payload, ctx) { return pqSetIsleTask_(payload, ctx); },
  reportIsle: function (payload, ctx) { return pqReportIsle_(payload, ctx); },
  getIsleBoard: function (payload, ctx) { return pqGetIsleBoard_(payload, ctx); },
  getRuleSigns: function (payload, ctx) { return pqGetRuleSigns_(payload, ctx); },
  signRule: function (payload, ctx) { return pqSignRule_(payload, ctx); }
};

function doGet() {
  return pqJson_({ ok: true, data: { service: 'pharmaquest', api_version: PQ_API_VERSION, release: 'R1', build: PQ_BUILD_SHA }, error: null, request_id: null, api_version: PQ_API_VERSION });
}

function doPost(e) {
  var started = Date.now();
  var requestId = null;
  try {
    var body = e && e.postData && typeof e.postData.contents === 'string' ? e.postData.contents : '';
    if (!body) return pqErr_('ERR_EMPTY', '空白請求', null, started);
    var big = body.length > PQ_MAX_BODY;
    if (body.length > PQ_MAX_RUN_BODY) return pqErr_('ERR_TOO_LARGE', '請求過大', null, started);
    var req;
    try { req = JSON.parse(body); } catch (x) { return big ? pqErr_('ERR_TOO_LARGE', '請求過大', null, started) : pqErr_('ERR_BAD_JSON', '不是有效的 JSON', null, started); }
    if (big && !(req && req.action === 'submitRun')) return pqErr_('ERR_TOO_LARGE', '請求過大', null, started);
    if (!req || typeof req !== 'object' || Array.isArray(req)) return pqErr_('ERR_BAD_REQUEST', '格式錯誤', null, started);
    if (typeof req.request_id === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(req.request_id)) requestId = req.request_id;
    if (pqDepth_(req) > (req.action === 'submitRun' ? PQ_MAX_RUN_DEPTH : PQ_MAX_DEPTH)) return pqErr_('ERR_TOO_DEEP', '結構過深', requestId, started);
    if (String(req.api_version) !== PQ_API_VERSION) return pqErr_('ERR_API_VERSION', 'API 版本不符', requestId, started);
    var action = req.action;
    if (typeof action !== 'string' || PQ_ALLOWLIST.indexOf(action) < 0) return pqErr_('ERR_UNKNOWN_ACTION', '不支援的動作', requestId, started);
    var handler = PQ_HANDLERS[action];
    if (!handler) return pqErr_('ERR_NOT_AVAILABLE', '此功能尚未於本發行批次開放', requestId, started);
    var ctx = { settings: pqSettings_(), started: started, request_id: requestId };
    var result = handler(req.payload || {}, ctx);
    if (typeof pqSvcCount_ === 'function') pqSvcCount_(action, result && result.__error ? result.__error : '', Date.now() - started);
    if (result && result.__error) return pqErr_(result.__error, result.message || '', requestId, started, result.data);
    return pqJson_({ ok: true, data: result, error: null, request_id: requestId, api_version: PQ_API_VERSION, server_ms: Date.now() - started });
  } catch (err) {
    if (err && err.pqBusy) {
      if (typeof pqSvcCount_ === 'function') pqSvcCount_(action || 'system', 'ERR_BUSY', Date.now() - started);
      return pqErr_('ERR_BUSY', '現在很多人同時送，等幾秒再按一次', requestId, started);
    }
    console.error('doPost', err && err.stack ? err.stack : err);
    if (typeof pqSvcCount_ === 'function') pqSvcCount_('system', 'ERR_SYSTEM', Date.now() - started);
    return pqErr_('ERR_SYSTEM', '系統錯誤', requestId, started);
  }
}

function pqJson_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function pqErr_(code, message, requestId, started, data) {
  return pqJson_({ ok: false, data: data || null, error: { code: code, message: message }, request_id: requestId, api_version: PQ_API_VERSION, server_ms: Date.now() - started });
}

function pqDepth_(x, d) {
  d = d || 0;
  if (d > 16) return d;
  if (x && typeof x === 'object') {
    var m = d;
    Object.keys(x).forEach(function (k) { m = Math.max(m, pqDepth_(x[k], d + 1)); });
    return m;
  }
  return d;
}

/* ---------- 設定：一次讀取 ---------- */
function pqSettings_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('設定');
  var vals = sh.getDataRange().getValues();
  var out = {};
  for (var i = 1; i < vals.length; i++) {
    if (!vals[i][0]) continue;
    var v = vals[i][1];
    // 匯入 xlsx 時 TRUE/FALSE 可能被轉成布林值；一律正規化為大寫字串
    out[String(vals[i][0]).trim()] = typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : String(v === null ? '' : v).trim();
  }
  return out;
}

function pqSha256Hex_(s) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8);
  return bytes.map(function (b) { var v = (b + 256) % 256; return (v < 16 ? '0' : '') + v.toString(16); }).join('');
}

/* ---------- publicInfo：連通測試＋公開目錄一致性 ---------- */
function pqPublicInfo_(ctx) {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('publicInfo:v1');
  var info;
  if (hit) {
    info = JSON.parse(hit);
    info.cache = 'hit';
  } else {
    var built = pqBuildCatalogFromSheets_(ctx.settings);
    info = built.ok
      ? { catalog_ok: true, catalog_digest: PQEngine.digest(PQEngine.canonical(built.catalog)),
          counts: { epas: built.catalog.epas.length, competencies: built.catalog.competencies.length, milestones: built.catalog.milestones.length, stations: built.catalog.stations.length } }
      : { catalog_ok: false, catalog_errors: built.errors.slice(0, 20) };
    cache.put('publicInfo:v1', JSON.stringify(info), 600);   // 只為效能；公開資料
    info.cache = 'miss';
  }
  var s = ctx.settings;
  info.schema_version = s.schema_version || '(未遷移)';
  info.api_version = PQ_API_VERSION;
  info.engine_version = PQEngine.ENGINE_VERSION;
  info.maintenance_mode = s.maintenance_mode === 'TRUE';
  info.free_tier_enabled = s.free_tier_enabled === 'TRUE';
  info.summary_display_enabled = s.summary_display_enabled === 'TRUE';
  info.build = PQ_BUILD_SHA;
  // 上線閘門：只回是否開放與條件總數，不回未成立項目（細節只在管理選單顯示）
  var gate = pqGate_(s);
  info.login_open = gate.open;
  info.login_mode = String(s.login_mode || '') === '授權名單' ? '授權名單' : '邀請碼';
  info.gate_met = gate.total - gate.unmet.length;
  info.gate_total = gate.total;
  // 告知書：回報使用中（已核准）的版本；網頁拿不到這一版的內容時，由網頁關閉登入並說明原因
  if (gate.open && PQLearnerCore.noticeVersion(s) !== s.privacy_notice_version) info.privacy_pending_version = s.privacy_notice_version;
  if (gate.open) { var shut = pqIslesClosed_(s); info.isles = { open: !shut, why: shut, mode: pqIslesCfg_(s).strict ? '簽核後' : '演練' }; }
  if (gate.open) info.privacy = { notice_version: PQLearnerCore.noticeVersion(s), contact_email: s.privacy_contact_email, reply_workdays: s.privacy_reply_workdays, invite_code_length: Number(s.invite_code_length || 12) };
  info.server_time = new Date().toISOString();
  return info;
}

function pqReadTable_(name) {
  var sh = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sh) return null;
  var v = sh.getDataRange().getValues();
  var hdr = v[0];
  var rows = [];
  for (var i = 1; i < v.length; i++) {
    if (v[i].every(function (x) { return x === '' || x === null; })) continue;
    var o = {};
    for (var j = 0; j < hdr.length; j++) if (hdr[j] !== '') o[hdr[j]] = v[i][j];
    rows.push(o);
  }
  return rows;
}

function pqBuildCatalogFromSheets_(settings) {
  var names = ['公版_次核心能力', '公版_里程碑', '公版_EPA', '公版_任務步驟', '公版_對應', '站點', '來源登錄'];
  var tables = {};
  names.forEach(function (n) { tables[n] = pqReadTable_(n); });
  return PQCatalog.buildPublicCatalog(tables, settings, {
    expected_source_sha256: {
      'SRC-MS': 'e8c36ea6083c4808e03b02f02413165a23f296bd31ffa3cf3069b5c1a96ac6db',
      'SRC-EPA': '675b2813211e3080e6c427ff40b44530bec99ddd553a35ec35e3c17498994269'
    }
  });
}
