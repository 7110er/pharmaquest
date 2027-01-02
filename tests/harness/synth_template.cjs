// 合成的控制台範本：真正的範本是私人檔（PQ_TEMPLATE_VALUES），不在儲存庫。
// 沒有私人檔時，測試用這一份：分頁數、欄位名與真正範本相同，沒有任何公版原文、病例或個資。
'use strict';
const fs = require('node:fs');
const path = require('node:path');
// 真正範本的欄位名：取自 qa/migration_verify.json（離線遷移驗證的輸出，只有欄位名）
function baseHeaders(root) {
  const v = JSON.parse(fs.readFileSync(path.join(root, 'qa/migration_verify.json'), 'utf8'));
  const out = {};
  v.results.forEach((r) => { const m = /^(.+)：原欄位順序保留$/.exec(r.check); if (m) out[m[1]] = r.expected.slice(); });
  return out;
}
const SETTINGS = [['small_cell_threshold', '10'], ['session_minutes', '240'], ['maintenance_mode', 'FALSE'], ['free_tier_enabled', 'TRUE'], ['free_daily_attempt_cap', '30'], ['privacy_notice_version', '1'], ['oauth_client_id', '']];

function synthTemplate(root) {
  const schema = JSON.parse(fs.readFileSync(path.join(root, 'schema/console_schema_v0.6.json'), 'utf8'));
  const names = Object.keys(schema.existing_sheets), BASE = baseHeaders(root);
  const out = {};
  names.forEach((n) => { if (!BASE[n]) throw new Error('合成範本缺分頁 ' + n); out[n] = [BASE[n].slice()]; });
  while (Object.keys(out).length < schema.source_template.sheet_count) out['備用' + Object.keys(out).length] = [['項目']];
  SETTINGS.forEach(([k, v]) => out['設定'].push([k, v, '']));
  for (let i = 1; i <= schema.source_template.check_rows; i++) out['檢核'].push([String(i), '範本公式檢核 ' + i, '', 'PASS']);
  return out;
}
// 有私人範本就用私人範本
function templateValues(root) {
  const p = process.env.PQ_TEMPLATE_VALUES;
  return p && fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : synthTemplate(root);
}
module.exports = { synthTemplate, templateValues };
if (require.main === module) process.stdout.write(JSON.stringify(synthTemplate(path.resolve(__dirname, '../..'))));
