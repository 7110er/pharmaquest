/*
 * 審查者病例預覽（主規格 §5「分支預覽」、M02 作者流程：草稿→預覽→雙審→發布）
 * - 只能從綁定試算表的選單開啟；能用的人＝能編輯控制台的人。網頁應用程式（doGet／doPost）不提供任何病例內容。
 * - 預覽不寫入嘗試、進度或人員分頁；審查意見寫入「回報」分頁。
 * - 病例草稿以「病例種子」貼入第一個分頁 A 欄載入：前 64 字元為其餘內容的 SHA-256，截斷或貼錯即拒絕。
 */
function pqMenuLoadCases() {
  var r = pqLoadCasesFromCells_();
  SpreadsheetApp.getUi().alert('載入病例草稿', r.ok ? '完成：新增 ' + r.added + ' 份、更新 ' + r.updated + ' 份、略過（已發布）' + r.skipped + ' 份。狀態一律為「草稿」。' : '未執行：' + r.error, SpreadsheetApp.getUi().ButtonSet.OK);
}

function pqMenuPreview() {
  var html = PQ_PREVIEW_HTML.replace('/*__ENGINE__*/', PQ_ENGINE_SRC);
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(html).setWidth(1180).setHeight(780), '病例預覽（審查用）');
}

function pqLoadCasesFromCells_() {
  var ss = SpreadsheetApp.getActive();
  var src = null;
  PQ_SEED_SHEETS.forEach(function (n) { if (!src && ss.getSheetByName(n)) src = ss.getSheetByName(n); });
  if (!src) return { ok: false, error: '找不到「工作表1」分頁' };
  var n = src.getLastRow();
  if (n < 1) return { ok: false, error: '工作表1 的 A 欄是空的' };
  var text = src.getRange(1, 1, n, 1).getValues().map(function (r) { return String(r[0]).replace(/\s+/g, ''); }).join('');
  var want = text.slice(0, 64), body = text.slice(64);
  if (!/^[0-9a-f]{64}$/.test(want) || pqSha256Hex_(body) !== want) return { ok: false, error: '病例種子雜湊不符（可能貼錯或被截斷），長度 ' + text.length };
  var data = JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(body), 'application/x-gzip')).getDataAsString('UTF-8'));
  if (data.kind !== 'pharmaquest-case-drafts' || !Array.isArray(data.cases)) return { ok: false, error: '不是病例草稿種子' };
  var limit = Number(pqSettings_().cell_char_limit || 30000);
  for (var i = 0; i < data.cases.length; i++) {
    var c = data.cases[i];
    var v = PQEngine.validateCase(c);
    if (!v.ok) return { ok: false, error: c.case_id + ' 結構驗證未通過：' + JSON.stringify(v.errors).slice(0, 200) };
    if (JSON.stringify(c).length > limit) return { ok: false, error: c.case_id + ' 超過單格上限 ' + limit };
  }
  var sh = ss.getSheetByName('病例');
  var all = sh.getDataRange().getValues();
  var hdr = all[0].map(String);
  var col = function (h) { var i = hdr.indexOf(h); if (i < 0) throw new Error('病例分頁缺欄位 ' + h); return i; };
  var statusCol = hdr.filter(function (h) { return h.indexOf('狀態') === 0; })[0];
  var added = 0, updated = 0, skipped = 0;
  data.cases.forEach(function (c) {
    var key = c.case_id + '@' + c.version;
    var rowIdx = -1;
    for (var r = 1; r < all.length; r++) if (String(all[r][col('case_version_key')]) === key) { rowIdx = r; break; }
    if (rowIdx > 0 && /已發布|已核准/.test(String(all[rowIdx][hdr.indexOf(statusCol)]))) { skipped++; return; }
    var row = rowIdx > 0 ? all[rowIdx].slice() : hdr.map(function () { return ''; });
    var set = function (h, v) { row[col(h)] = v; };
    set('family_id', c.family_id); set('case_id', c.case_id); set('version', c.version); set('標題', c.title);
    set(hdr.filter(function (h) { return h.indexOf('方案') === 0; })[0], '免費');
    set(hdr.filter(function (h) { return h.indexOf('分區') === 0; })[0], '練習');
    set('模式', '引導'); set('主要站號', (c.station_ids || [])[0] || ''); set(statusCol, '草稿');
    set('內容JSON', JSON.stringify(c)); set('備註', 'AI 依審查單轉換之預覽草稿；未發布；臨床與教學審查人須為審查者分頁中兩位不同且非作者之 reviewer_id');
    set('case_version_key', key); set('purpose', 'PRACTICE'); set('scope', 'STATION');
    set('epa_ids', (c.station_ids || []).map(function (s) { return s.split('-')[0].slice(1); }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(','));
    set('station_ids', (c.station_ids || []).join(',')); set('author_id', 'AI'); set('derived_family_group', c.family_id);
    if (rowIdx > 0) { sh.getRange(rowIdx + 1, 1, 1, row.length).setValues([row]); updated++; }
    else { sh.appendRow(row); added++; }
  });
  ss.deleteSheet(src);
  return { ok: true, added: added, updated: updated, skipped: skipped };
}

function pqPreviewRows_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('病例');
  var all = sh.getDataRange().getValues();
  var hdr = all[0].map(String);
  var ci = hdr.indexOf('內容JSON'), ki = hdr.indexOf('case_version_key');
  var si = hdr.indexOf(hdr.filter(function (h) { return h.indexOf('狀態') === 0; })[0]);
  var out = [];
  for (var r = 1; r < all.length; r++) {
    if (!all[r][ci]) continue;
    try { var c = JSON.parse(all[r][ci]); out.push({ key: String(all[r][ki] || (c.case_id + '@' + c.version)), case_id: c.case_id, title: c.title, status: String(all[r][si]), json: all[r][ci] }); }
    catch (e) { out.push({ key: 'row' + (r + 1), case_id: '第 ' + (r + 1) + ' 列', title: '內容JSON 無法解析', status: '錯誤', json: null }); }
  }
  return out;
}

function pqPreviewList() {
  return pqPreviewRows_().map(function (x) { return { key: x.key, case_id: x.case_id, title: x.title, status: x.status }; });
}

function pqPreviewCase(key) {
  var hit = pqPreviewRows_().filter(function (x) { return x.key === key; })[0];
  if (!hit || !hit.json) throw new Error('找不到病例或內容無法解析');
  return hit.json;
}

function pqPreviewComment(caseId, version, text, trace) {
  var t = String(text || '').slice(0, 2000);
  if (!t) throw new Error('意見是空的');
  var sh = SpreadsheetApp.getActive().getSheetByName('回報');
  var hdr = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
  var row = hdr.map(function () { return ''; });
  var set = function (h, v) { var i = hdr.indexOf(h); if (i >= 0) row[i] = v; };
  set('report_id', 'RV-' + Utilities.getUuid().slice(0, 8));
  set('case_id', String(caseId)); set('case_version', String(version)); set('類別', '審查意見');
  set('說明', t + (trace ? '｜作答軌跡：' + String(trace).slice(0, 500) : ''));
  set('建立時間', new Date().toISOString()); set('處理狀態', '待處理'); set('reviewer_role', '預覽審查');
  sh.appendRow(row);
  return true;
}
