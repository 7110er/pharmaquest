/*
 * 控制台遷移與驗證（選單「里程島管理」）
 * 讀 Schema.gs 的 PQ_SCHEMA（由 schema/console_schema_v0.6.json 產生），與 tools/migrate_console.py 規則相同：
 * 欄名對照、只在最右側附加、不刪既有欄與公式、可重跑。
 */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('里程島管理')
    .addItem('0. 從種子建立控制台（僅限空白試算表）', 'pqMenuSeed')
    .addItem('1. 遷移試跑（不修改）', 'pqMenuDryRun')
    .addItem('2. 執行遷移', 'pqMenuApply')
    .addItem('3. 驗證控制台', 'pqMenuVerify')
    .addSeparator()
    .addItem('4. 載入病例草稿（從工作表1）', 'pqMenuLoadCases')
    .addItem('5. 病例預覽（審查用）', 'pqMenuPreview')
    .addSeparator()
    .addItem('6. 產生邀請碼', 'pqMenuMakeInvites')
    .addItem('7. 撤銷邀請碼／停用帳號', 'pqMenuRevokeInvite')
    .addItem('8. 登錄病例審查結果', 'pqMenuRecordReview')
    .addItem('9. 發布練習病例', 'pqMenuPublish')
    .addItem('10. 上線前檢核', 'pqMenuGateCheck')
    .addSeparator()
    .addItem('11. 安裝每日清除排程', 'pqMenuInstallPurge')
    .addItem('12. 立即執行清除', 'pqMenuPurgeNow')
    .addSeparator()
    .addItem('13. 產生教師／管理者邀請碼', 'pqMenuMakeRoleInvites')
    .addSeparator()
    .addItem('14. 啟用紙島關卡（建立分頁與設定）', 'pqMenuIslesSetup')
    .addItem('15. 紙島：全部開啟', 'pqMenuIslesOn')
    .addItem('16. 紙島：全部關閉（一鍵退回）', 'pqMenuIslesOff')
    .addItem('17. 紙島：重新整理摘要', 'pqMenuIslesRebuild')
    .addItem('18. 紙島：封存舊紀錄', 'pqMenuIslesArchive')
    .addToUi();
}

function pqMenuDryRun() { pqShowReport_('遷移試跑結果（未修改任何內容）', pqMigrate_(false)); }

function pqMenuApply() {
  var ui = SpreadsheetApp.getUi();
  var dry = pqMigrate_(false);
  if (dry.errors.length) { pqShowReport_('遷移中止：有錯誤', dry); return; }
  var ans = ui.alert('執行遷移', '將新增 ' + (dry.summary.add_column || 0) + ' 欄、' + (dry.summary.add_sheet || 0) + ' 張分頁、更新 ' +
    (dry.summary.update_setting || 0) + ' 項設定、新增 ' + (dry.summary.add_setting || 0) + ' 項設定、移除 ' + (dry.summary.remove_example_row || 0) +
    ' 列範例。既有欄位與公式不會被刪除。確定執行？', ui.ButtonSet.OK_CANCEL);
  if (ans !== ui.Button.OK) return;
  var lock = LockService.getDocumentLock();
  lock.waitLock(20000);
  try {
    var done = pqMigrate_(true);
    var again = pqMigrate_(false);
    done.rerun_changes = again.changes.length;
    CacheService.getScriptCache().remove('publicInfo:v1');
    pqShowReport_('遷移完成（重跑變更數應為 0）', done);
  } finally { lock.releaseLock(); }
}

function pqMenuVerify() {
  var r = pqVerify_();
  pqWriteChecks_(r.results);
  var fails = r.results.filter(function (x) { return x.result === 'FAIL'; });
  SpreadsheetApp.getUi().alert('驗證控制台：' + (fails.length ? 'FAIL（' + fails.length + ' 項）' : 'PASS') ,
    '共 ' + r.results.length + ' 項；結果已寫入「檢核」分頁右側欄位（check_id 起）。\n' +
    fails.slice(0, 10).map(function (f) { return '✗ ' + f.check_id + '：預期 ' + f.expected + '，實際 ' + f.actual; }).join('\n'),
    SpreadsheetApp.getUi().ButtonSet.OK);
}

function pqShowReport_(title, rep) {
  var lines = Object.keys(rep.summary).map(function (k) { return k + '：' + rep.summary[k]; });
  if (rep.rerun_changes !== undefined) lines.push('重跑變更數：' + rep.rerun_changes);
  rep.errors.forEach(function (e) { lines.push('錯誤：' + e.sheet + ' ' + e.detail); });
  rep.changes.filter(function (c) { return c.type === 'update_setting'; }).forEach(function (c) { lines.push('設定 ' + c.key + '：' + c.old + ' → ' + c.new); });
  SpreadsheetApp.getUi().alert(title, lines.join('\n') || '無任何變更', SpreadsheetApp.getUi().ButtonSet.OK);
}

function pqHeaders_(sh) {
  var lc = sh.getLastColumn();
  if (lc < 1) return [];
  return sh.getRange(1, 1, 1, lc).getValues()[0].map(function (h) { return h === '' ? null : String(h); });
}

function pqMigrate_(apply) {
  var ss = SpreadsheetApp.getActive();
  var S = PQ_SCHEMA;
  var changes = [];
  // 1. 既有分頁
  Object.keys(S.existing_sheets).forEach(function (name) {
    var spec = S.existing_sheets[name];
    var sh = ss.getSheetByName(name);
    if (!sh) { changes.push({ type: 'ERROR', sheet: name, detail: '缺少既有分頁' }); return; }
    var hdr = pqHeaders_(sh);
    while (hdr.length && hdr[hdr.length - 1] === null) hdr.pop();
    (spec.add_columns || []).forEach(function (col) {
      if (hdr.indexOf(col) >= 0) return;
      hdr.push(col);
      changes.push({ type: 'add_column', sheet: name, column: col, index: hdr.length });
      if (apply) {
        if (sh.getMaxColumns() < hdr.length) sh.insertColumnsAfter(sh.getMaxColumns(), hdr.length - sh.getMaxColumns());
        sh.getRange(1, hdr.length).setValue(col).setFontWeight('bold');
      }
    });
    var rows = spec.append_rows || [];
    if (rows.length) {
      var existing = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map(function (r) { return r[0]; }) : [];
      rows.forEach(function (r) {
        if (existing.indexOf(r[0]) >= 0) return;
        changes.push({ type: 'append_row', sheet: name, key: r[0] });
        if (apply) sh.appendRow(r);
      });
    }
  });
  // 2. 新分頁
  Object.keys(S.new_sheets).forEach(function (name) {
    var spec = S.new_sheets[name];
    var sh = ss.getSheetByName(name);
    if (sh) {
      var hdr = pqHeaders_(sh).filter(function (h) { return h !== null; });
      spec.columns.forEach(function (col) {
        if (hdr.indexOf(col) >= 0) return;
        hdr.push(col);
        changes.push({ type: 'add_column', sheet: name, column: col });
        if (apply) sh.getRange(1, hdr.length).setValue(col).setFontWeight('bold');
      });
      return;
    }
    changes.push({ type: 'add_sheet', sheet: name, columns: spec.columns });
    if (apply) {
      sh = ss.insertSheet(name);
      sh.getRange(1, 1, 1, spec.columns.length).setValues([spec.columns]).setFontWeight('bold');
      sh.setFrozenRows(1);
      // 系統寫入分頁的文字欄一律設為純文字，避免時間戳記、雜湊被自動轉型
      sh.getRange(1, 1, sh.getMaxRows(), spec.columns.length).setNumberFormat('@');
    }
  });
  // 3. 設定
  var st = ss.getSheetByName('設定');
  var sv = st.getDataRange().getValues();
  var sh0 = sv[0].map(String);
  var kc = sh0.indexOf('key'), vc = sh0.indexOf('value');
  var rowOf = {};
  for (var i = 1; i < sv.length; i++) if (sv[i][kc]) rowOf[String(sv[i][kc])] = i + 1;
  // 初始值覆寫只在首次遷移（尚無 schema_version）執行；上線後重跑不得把維護模式、免費開關等營運設定改回初始值（DEF-R2-01）
  var firstRun = !rowOf['schema_version'];
  S.settings.update.forEach(function (u) {
    if (!firstRun) return;
    var r = rowOf[u.key];
    if (!r) { changes.push({ type: 'ERROR', sheet: '設定', detail: '缺少設定 ' + u.key }); return; }
    var old = String(sv[r - 1][vc]).toUpperCase() === String(u.value).toUpperCase() ? u.value : String(sv[r - 1][vc]);
    if (old !== u.value) {
      changes.push({ type: 'update_setting', key: u.key, old: old, new: u.value, reason: u.reason });
      if (apply) st.getRange(r, vc + 1).setNumberFormat('@').setValue(u.value);
    }
  });
  S.settings.add.forEach(function (a) {
    if (rowOf[a.key]) return;
    changes.push({ type: 'add_setting', key: a.key, value: a.value });
    if (apply) { st.appendRow([a.key, '', a.note]); st.getRange(st.getLastRow(), 2).setNumberFormat('@').setValue(a.value); rowOf[a.key] = st.getLastRow(); }
  });
  // 4. 範例列
  S.remove_example_rows.forEach(function (rr) {
    var sh = ss.getSheetByName(rr.sheet);
    var v = sh.getDataRange().getValues();
    var ci = v[0].map(String).indexOf(rr.match_header);
    for (var r = v.length - 1; r >= 1; r--) {
      if (typeof v[r][ci] === 'string' && v[r][ci].indexOf(rr.contains) >= 0) {
        changes.push({ type: 'remove_example_row', sheet: rr.sheet, row: r + 1, first_cell: String(v[r][0]) });
        if (apply) sh.deleteRow(r + 1);
      }
    }
  });
  var summary = {};
  changes.forEach(function (c) { summary[c.type] = (summary[c.type] || 0) + 1; });
  return { mode: apply ? 'apply' : 'dry-run', schema_version: S.schema_version, summary: summary, errors: changes.filter(function (c) { return c.type === 'ERROR'; }), changes: changes };
}

function pqVerify_() {
  var ss = SpreadsheetApp.getActive();
  var S = PQ_SCHEMA;
  var res = [];
  var add = function (id, scope, expected, actual) {
    res.push({ check_id: id, scope: scope, expected: String(expected), actual: String(actual), result: String(expected) === String(actual) ? 'PASS' : 'FAIL' });
  };
  add('V01', '分頁總數', S.source_template.sheet_count + Object.keys(S.new_sheets).length, ss.getSheets().filter(function (x) { return !PQ_ISLES_SHEETS[x.getName()]; }).length);
  Object.keys(S.existing_sheets).forEach(function (name, i) {
    var sh = ss.getSheetByName(name);
    var hdr = sh ? pqHeaders_(sh).filter(function (h) { return h !== null; }) : [];
    var want = S.existing_sheets[name].add_columns || [];
    var missing = want.filter(function (c) { return hdr.indexOf(c) < 0; });
    add('V10-' + (i + 1), name + '：新增欄位齊全', 0, missing.length);
  });
  Object.keys(S.new_sheets).forEach(function (name, i) {
    var sh = ss.getSheetByName(name);
    add('V20-' + (i + 1), name + '：新表欄位', S.new_sheets[name].columns.join('|'), sh ? pqHeaders_(sh).filter(function (h) { return h !== null; }).join('|') : '(缺)');
  });
  // 紙島分頁由選單 14 另外建立，不屬 0.6 結構；有建立才驗
  Object.keys(PQ_ISLES_SHEETS).forEach(function (name, i) {
    var sh = ss.getSheetByName(name);
    if (sh) add('V80-' + (i + 1), name + '：紙島分頁欄位', PQ_ISLES_SHEETS[name].join('|'), pqHeaders_(sh).filter(function (h) { return h !== null; }).join('|'));
  });
  var s = pqSettings_();
  // 首次遷移後，營運設定由平台負責人調整，只驗存在不驗初始值（DEF-R2-01）
  S.settings.update.forEach(function (u, i) { add('V30-' + (i + 1), '設定 ' + u.key + ' 存在', true, u.key in s); });
  S.settings.add.forEach(function (a, i) { add('V31-' + (i + 1), '設定 ' + a.key + ' 存在', true, a.key in s); });
  add('V32', '學會授權前摘要開關', 'FALSE', s.summary_display_enabled);
  // 範本 16 項公式檢核（Google 試算表實際重算的結果）
  var ck = ss.getSheetByName('檢核').getRange(2, 1, S.source_template.check_rows, 4).getValues();
  add('V40', '範本 16 項公式檢核全為 PASS', S.source_template.check_rows, ck.filter(function (r) { return r[3] === 'PASS'; }).length);
  // 公開目錄（S1 拒發布規則在真實 Google 試算表資料上重跑）
  var built = pqBuildCatalogFromSheets_(s);
  add('V50', '公開目錄完整性檢查', 'ok', built.ok ? 'ok' : JSON.stringify(built.errors.slice(0, 3)));
  if (built.ok) res.push({ check_id: 'V51', scope: '公開目錄摘要碼（H1 連通測試頁會與網站 public_catalog.json 比對）', expected: '（H1 比對）', actual: PQEngine.digest(PQEngine.canonical(built.catalog)), result: 'INFO' });
  // 密鑰只在指令碼屬性
  var props = PropertiesService.getScriptProperties();
  add('V60', '指令碼屬性 OAUTH_CLIENT_SECRET 已設定', true, !!props.getProperty('OAUTH_CLIENT_SECRET'));
  add('V61', '指令碼屬性 PERSON_ID_HMAC_KEY 為 64 位十六進位', true, /^[0-9a-f]{64}$/.test(props.getProperty('PERSON_ID_HMAC_KEY') || ''));
  // 引擎自測：結構夾具（無臨床內容）
  var fx = { case_id: 'SELFTEST', version: 1, initial_node: 'A', nodes: [{ id: 'A', actions: [{ id: 'GO', next: 'Z' }] }, { id: 'Z', terminal: true }] };
  add('V70', '共用引擎在 Apps Script 可執行（版本 ' + PQEngine.ENGINE_VERSION + '）', true, PQEngine.validateCase(fx).ok);
  var now = new Date().toISOString();
  res.forEach(function (r) { r.run_at = now; r.evidence_ref = 'pqVerify_'; });
  return { results: res };
}

function pqWriteChecks_(results) {
  var sh = SpreadsheetApp.getActive().getSheetByName('檢核');
  var hdr = pqHeaders_(sh);
  var start = hdr.indexOf('check_id') + 1;
  if (start < 1) throw new Error('檢核分頁缺 check_id 欄，請先執行遷移');
  var cols = ['check_id', 'scope', 'expected', 'actual', 'result', 'evidence_ref', 'run_at'];
  var last = Math.max(sh.getLastRow(), 2);
  sh.getRange(2, start, last - 1, cols.length).clearContent();
  var rows = results.map(function (r) { return cols.map(function (c) { return r[c] === undefined ? '' : r[c]; }); });
  sh.getRange(2, start, rows.length, cols.length).setNumberFormat('@').setValues(rows);
}
