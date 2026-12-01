/*
 * 從種子建立控制台（只用於全新空白試算表）
 * 種子＝控制台範本 v0.5 全部分頁的值與公式（JSON → gzip → base64），由管理者貼入第一個分頁的 A 欄（可分多格）。
 * 種子含公版原文，只存在私人試算表，不放 GitHub；本檔只保存其 SHA-256，貼錯或截斷即拒絕。
 */
var PQ_SEED_SHA256 = 'e57a97dd43e378ca8a694d5cc1bab5c1d32865f3be799480d640612d611af641';
var PQ_SEED_SHEETS = ['工作表1', 'Sheet1'];

function pqMenuSeed() {
  var r = pqSeedFromCells_();
  SpreadsheetApp.getUi().alert('從種子建立控制台', r.ok ? '完成：建立 ' + r.sheets + ' 張分頁、寫入 ' + r.formulas + ' 個公式。下一步請執行「1. 遷移試跑」。' : '未執行：' + r.error, SpreadsheetApp.getUi().ButtonSet.OK);
}

function pqSeedFromCells_() {
  var ss = SpreadsheetApp.getActive();
  var src = null;
  PQ_SEED_SHEETS.forEach(function (n) { if (!src && ss.getSheetByName(n)) src = ss.getSheetByName(n); });
  if (!src) return { ok: false, error: '找不到「工作表1」分頁' };
  var n = src.getLastRow();
  if (n < 1) return { ok: false, error: '工作表1 的 A 欄是空的' };
  var text = src.getRange(1, 1, n, 1).getValues().map(function (r) { return String(r[0]).replace(/\s+/g, ''); }).join('');
  if (pqSha256Hex_(text) !== PQ_SEED_SHA256) return { ok: false, error: '種子雜湊不符（可能貼錯或被截斷），長度 ' + text.length };
  var json = Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(text), 'application/x-gzip')).getDataAsString('UTF-8');
  var data = JSON.parse(json);
  var exists = data.filter(function (d) { return ss.getSheetByName(d[0]); }).map(function (d) { return d[0]; });
  if (exists.length) return { ok: false, error: '已有同名分頁，為避免覆寫而停止：' + exists.join('、') };
  var formulas = [];
  data.forEach(function (d) {
    var name = d[0], rows = d[1];
    var width = rows.reduce(function (m, r) { return Math.max(m, r.length); }, 1);
    var sh = ss.insertSheet(name);
    if (sh.getMaxColumns() < width) sh.insertColumnsAfter(sh.getMaxColumns(), width - sh.getMaxColumns());
    var vals = rows.map(function (r, i) {
      var o = [];
      for (var j = 0; j < width; j++) {
        var v = j < r.length ? r[j] : '';
        if (typeof v === 'string' && v.charAt(0) === '=') { formulas.push({ sheet: name, row: i + 1, col: j + 1, f: v }); o.push(''); }
        else o.push(v);
      }
      return o;
    });
    // 日期樣式的文字（如 2023-11-02）先設為純文字格式，避免被試算表自動轉成日期（2026-12-01 H1 實測發現）
    vals.forEach(function (row, i) { row.forEach(function (v, j) { if (typeof v === 'string' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(v)) sh.getRange(i + 1, j + 1).setNumberFormat('@'); }); });
    if (vals.length) sh.getRange(1, 1, vals.length, width).setValues(vals);
    sh.getRange(1, 1, 1, width).setFontWeight('bold');
    sh.setFrozenRows(1);
  });
  // 公式在所有分頁建立後才寫入，避免跨分頁參照變成 #REF!
  formulas.forEach(function (f) { ss.getSheetByName(f.sheet).getRange(f.row, f.col).setFormula(f.f); });
  ss.deleteSheet(src);
  SpreadsheetApp.flush();
  return { ok: true, sheets: data.length, formulas: formulas.length };
}
