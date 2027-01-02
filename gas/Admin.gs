/*
 * 管理者選單（只能由能編輯控制台的人從試算表選單執行；網頁應用程式不提供這些功能）
 * 6. 產生邀請碼　7. 撤銷邀請碼／停用帳號　8. 登錄病例審查結果　9. 發布練習病例
 * 10. 上線前檢核　11. 安裝每日清除排程　12. 立即執行清除
 * 規則依簽核：B1（院內邀請碼）、B2／3-1（審查人≠作者≠平台負責人）、發布規則（三人不同）、C13（分級 Gate）。
 */
function pqUi_() { return SpreadsheetApp.getUi(); }
function pqAsk_(title, msg) {
  var r = pqUi_().prompt(title, msg, pqUi_().ButtonSet.OK_CANCEL);
  return r.getSelectedButton() === pqUi_().Button.OK ? String(r.getResponseText() || '').trim() : null;
}
function pqSay_(title, msg) { pqUi_().alert(title, msg, pqUi_().ButtonSet.OK); }

/* ---------- 6. 產生邀請碼 ---------- */
function pqMenuMakeInvites() {
  var s = pqSettings_();
  var p = pqProps_();
  if (!p.flags.hmac_key) { pqSay_('無法產生', '指令碼屬性 PERSON_ID_HMAC_KEY 未設定或格式錯誤（須為 64 位十六進位）。'); return; }
  var who = pqAsk_('產生邀請碼（1／2）', '請先核對對象具本院訓練資格。\n每行一位發放對象（姓名或職編），一次最多 30 位：');
  if (!who) return;
  var targets = who.split(/\n|,|、/).map(function (x) { return x.trim(); }).filter(String).slice(0, 30);
  var issuer = pqAsk_('產生邀請碼（2／2）', '發放人姓名：');
  if (!issuer) return;
  var r = pqMakeInvites_(targets, issuer, s, p.hmacKey);
  var html = '<div style="font:14px system-ui"><p><b>以下邀請碼只顯示這一次</b>，控制台只保存無法還原的指紋。請逐一交給本人，勿以群組訊息轉發。有效期限 ' + r.valid_days + ' 日。</p><table border="1" cellpadding="6" style="border-collapse:collapse">' +
    '<tr><th>發放對象</th><th>邀請碼</th><th>code_id</th></tr>' +
    r.items.map(function (x) { return '<tr><td>' + pqEsc_(x.target) + '</td><td style="font:16px monospace">' + x.code + '</td><td>' + x.code_id + '</td></tr>'; }).join('') + '</table></div>';
  pqUi_().showModalDialog(HtmlService.createHtmlOutput(html).setWidth(560).setHeight(480), '邀請碼（關閉後無法再顯示）');
}

function pqEsc_(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

// 亂數來源：Utilities.getUuid()（v4，約 122 位元）→ SHA-256 擴展為位元組
function pqRandomBytes_(n) {
  var out = [];
  while (out.length < n) Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid(), Utilities.Charset.UTF_8).forEach(function (b) { out.push((b + 256) % 256); });
  return out.slice(0, n);
}

function pqMakeInvites_(targets, issuer, s, hmacKey) {
  var len = Number(s.invite_code_length || 12);
  var days = Number(s.invite_valid_days || 30);
  var t = pqTbl_('邀請碼');
  var now = Date.now();
  var items = targets.map(function (target) {
    var code = PQLearnerCore.makeInviteCode(pqRandomBytes_(Math.ceil(len * 5 / 8) + 1), len);
    var id = 'INV-' + Utilities.getUuid().slice(0, 8);
    pqAppend_(t, { code_id: id, code_fingerprint: 'hmac:' + pqHmacHex_('invite|' + code, hmacKey), '發放對象': target, '發放人': issuer,
      issued_at: new Date(now).toISOString(), expires_at: new Date(now + days * 86400000).toISOString(), status: '未使用' });
    return { target: target, code: PQLearnerCore.formatInvite(code), code_id: id };
  });
  return { items: items, valid_days: days };
}

/* ---------- 7. 撤銷邀請碼／停用帳號（離職當日撤權） ---------- */
function pqMenuRevokeInvite() {
  var id = pqAsk_('撤銷邀請碼／停用帳號', '輸入 code_id（INV- 開頭）：');
  if (!id) return;
  var why = pqAsk_('撤銷原因', '例如：離職、誤發、遺失：');
  if (!why) return;
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { var r = pqRevokeInvite_(id, why); pqSay_('撤銷結果', r.ok ? '已撤銷 ' + id + (r.person ? '；綁定帳號已停用並登出全部工作階段' : '；尚未綁定帳號') : r.error); }
  finally { pqUnlock_(lock); }
}

function pqRevokeInvite_(codeId, reason) {
  var t = pqTbl_('邀請碼');
  for (var i = 0; i < t.rows.length; i++) {
    var o = pqObj_(t, t.rows[i]);
    if (String(o.code_id) !== codeId) continue;
    pqSetCell_(t, i, 'status', '已撤銷'); pqSetCell_(t, i, 'revoked_at', new Date().toISOString()); pqSetCell_(t, i, 'revoke_reason', reason);
    var pid = String(o.bound_person_id || '');
    if (pid) {
      var ppl = pqTbl_('人員');
      for (var j = 0; j < ppl.rows.length; j++) if (String(ppl.rows[j][ppl.col('person_id')]) === pid) pqSetCell_(ppl, j, 'account_status', 'REVOKED');
      var ss = pqTbl_('工作階段');
      for (var k = 0; k < ss.rows.length; k++) if (String(ss.rows[k][ss.col('person_id')]) === pid && !ss.rows[k][ss.col('revoked_at')]) pqSetCell_(ss, k, 'revoked_at', new Date().toISOString());
    }
    return { ok: true, person: !!pid };
  }
  return { ok: false, error: '找不到 ' + codeId };
}

/* ---------- 8. 登錄病例審查結果 ---------- */
function pqMenuRecordReview() {
  var key = pqAsk_('登錄病例審查結果（1／4）', '病例版本鍵（case_version_key，例如 ABC-1@1）：'); if (!key) return;
  var author = pqAsk_('登錄病例審查結果（2／4）', '作者姓名（決定病例內容或接受修改建議的人）：'); if (!author) return;
  var cl = pqAsk_('登錄病例審查結果（3／4）', '臨床審查人 reviewer_id（審查者分頁），兩人都已簽「可上線」才登錄：'); if (!cl) return;
  var ed = pqAsk_('登錄病例審查結果（4／4）', '教學審查人 reviewer_id：'); if (!ed) return;
  var r = pqRecordReview_(key, author, cl, ed);
  pqSay_('登錄結果', r.ok ? key + ' 已標為「已核准」；版本指紋 ' + r.review_hash.slice(0, 19) + '…。內容之後若有任何修改，系統即不再提供此病例，須重新審查。' : '未登錄：\n' + r.errors.join('\n'));
}

function pqRecordReview_(key, author, clinicalId, educationId) {
  var s = pqSettings_();
  var cases = pqTbl_('病例'), rv = pqTbl_('審查者');
  var rev = {};
  rv.rows.forEach(function (r) { var o = pqObj_(rv, r); if (o.reviewer_id) rev[String(o.reviewer_id)] = o; });
  var pick = function (id) { var o = rev[id] || {}; return { reviewer_id: o.reviewer_id, name: o['姓名'], cats: o['可擔任審查類別'], active: /啟用|TRUE|是/.test(String(o['啟用狀態'])) }; };
  var single = PQLearnerCore.singleSigner(s);
  var errs = PQLearnerCore.approvalCheck({ author: author, owner: s.platform_owner_name, single_signer: single, clinical: pick(clinicalId), education: pick(educationId) });
  var idx = -1;
  for (var i = 0; i < cases.rows.length; i++) if (String(cases.rows[i][cases.col('case_version_key')]) === key) idx = i;
  if (idx < 0) errs.push('找不到病例 ' + key);
  var json = idx >= 0 ? String(cases.rows[idx][cases.col('內容JSON')]) : '';
  if (idx >= 0) {
    try {
      var c = JSON.parse(json);
      if (!PQEngine.validateCase(c).ok) errs.push('病例結構驗證未通過');
      if (!PQEngine.validateRules(PQEngine.rulesFromCase(c)).ok) errs.push('評量規準驗證未通過（至少需 1 項必要行動）');
    } catch (e) { errs.push('內容JSON 無法解析'); }
  }
  if (errs.length) return { ok: false, errors: errs };
  var hash = 'sha256:' + pqSha256Hex_(json);
  var now = new Date().toISOString();
  pqSetCell_(cases, idx, pqStatusCol_(cases), '已核准');
  pqSetCell_(cases, idx, 'author_id', author);
  pqSetCell_(cases, idx, 'clinical_reviewer_id', clinicalId); pqSetCell_(cases, idx, 'education_reviewer_id', educationId);
  pqSetCell_(cases, idx, '臨床審查人', pick(clinicalId).name); pqSetCell_(cases, idx, '教學審查人', pick(educationId).name);
  pqSetCell_(cases, idx, 'clinical_review_at', now); pqSetCell_(cases, idx, 'education_review_at', now);
  pqSetCell_(cases, idx, 'review_hash', hash);
  if (single) pqSetCell_(cases, idx, '備註', '單人兼任審查（' + s.single_signer_ack + '）；未經第二人獨立審查');
  var au = pqTbl_('稽核');
  pqAppend_(au, { '時間': now, actor: s.platform_owner_name || '管理者', '動作': single ? '登錄病例審查（單人兼任）' : '登錄病例審查（雙人）', '對象': key, '結果': hash, action_code: 'CASE_APPROVE', result_code: 'OK', occurred_at: now, retention_class: 'AUDIT' });
  return { ok: true, review_hash: hash, single: single };
}

/* ---------- 9. 發布練習病例 ---------- */
function pqMenuPublish() {
  var s = pqSettings_();
  var plan = pqPublishPlan_(s);
  if (!plan.keys.length) { pqSay_('無法發布', '沒有可發布的病例。\n' + plan.rejected.join('\n')); return; }
  var ans = pqUi_().alert('發布練習病例', '將發布 ' + plan.keys.length + ' 份：\n' + plan.keys.join('\n') + (plan.rejected.length ? '\n\n不納入：\n' + plan.rejected.join('\n') : '') +
    '\n\n發布者（平台負責人）：' + s.platform_owner_name + '。確定發布？', pqUi_().ButtonSet.OK_CANCEL);
  if (ans !== pqUi_().Button.OK) return;
  var r = pqPublish_(plan, s);
  pqSay_('發布完成', '發布編號 ' + r.release_id + '；設定 active_release_id 已更新。學員端是否開放仍由「10. 上線前檢核」決定。');
}

function pqPublishPlan_(s) {
  var cases = pqTbl_('病例'), rv = pqTbl_('審查者');
  var st = pqStatusCol_(cases);
  var reviewers = {};
  rv.rows.forEach(function (r) { var o = pqObj_(rv, r); if (o.reviewer_id) reviewers[String(o.reviewer_id)] = o; });
  var keys = [], rejected = [], hashes = [];
  cases.rows.forEach(function (r) {
    var o = pqObj_(cases, r);
    if (!o.case_version_key || !/已核准|已發布/.test(String(r[cases.col(st)]))) return;
    var why = pqCaseServable_(o, reviewers, s, String(r[cases.col(st)]), String(o['分區(練習/保留)'] || '練習').indexOf('保留') >= 0 ? 'reserved' : 'practice');
    if (why) rejected.push(o.case_version_key + '：' + why);
    else { keys.push(String(o.case_version_key)); hashes.push(String(o.review_hash)); }
  });
  return { keys: keys, rejected: rejected, content_hash: 'sha256:' + pqSha256Hex_(hashes.join('|')) };
}

function pqPublish_(plan, s) {
  var rel = pqTbl_('發布');
  var id = 'REL-' + PQLearnerCore.ymd(Date.now()).replace(/-/g, '') + '-' + Utilities.getUuid().slice(0, 4);
  var now = new Date().toISOString();
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var st = pqStatusCol_(rel);
    for (var i = 0; i < rel.rows.length; i++) if (/已發布/.test(String(rel.rows[i][rel.col(st)]))) { pqSetCell_(rel, i, st, '停用'); pqSetCell_(rel, i, 'revoked_at', now); }
    var o = { release_id: id, '發布日': PQLearnerCore.ymd(Date.now()), '包含case_id（逗號分隔）': plan.keys.join(','), '雜湊': plan.content_hash, '工程核准': s.platform_owner_name,
      manifest_json: JSON.stringify({ cases: plan.keys }), schema_version: s.schema_version, engine_version: PQEngine.ENGINE_VERSION, metric_version: '1', content_hash: plan.content_hash, active_at: now, prior_release_id: s.active_release_id || '' };
    o[st] = '已發布';
    pqAppend_(rel, o);
    var cs = pqTbl_('病例'), cst = pqStatusCol_(cs);
    for (var j = 0; j < cs.rows.length; j++) if (plan.keys.indexOf(String(cs.rows[j][cs.col('case_version_key')])) >= 0) pqSetCell_(cs, j, cst, '已發布');
    pqSetSetting_('active_release_id', id);
  } finally { pqUnlock_(lock); }
  return { release_id: id };
}

function pqSetSetting_(key, value) {
  var t = pqTbl_('設定');
  var ki = t.hdr.indexOf('key') >= 0 ? t.hdr.indexOf('key') : 0, vi = t.hdr.indexOf('value') >= 0 ? t.hdr.indexOf('value') : 1;
  for (var i = 0; i < t.rows.length; i++) if (String(t.rows[i][ki]) === key) { t.sh.getRange(i + 2, vi + 1).setNumberFormat('@').setValue(value); return; }
  throw new Error('設定分頁缺 ' + key);
}

/* ---------- 10. 上線前檢核 ---------- */
function pqMenuGateCheck() {
  var s = pqSettings_();
  var rel = pqActiveRelease_(s);
  var g = pqGate_(s, rel);
  var lines = [g.open ? '結果：全部成立，學員可登入（免費練習已開放）。' : '結果：未開放（' + g.unmet.length + '／' + g.total + ' 項未成立）。學員端顯示「尚未開放」。'];
  if (g.single_signer) lines.push('⚠ 單人兼任模式生效中：' + s.single_signer_ack + '。病例未經第二人獨立審查，學員畫面會揭露。');
  g.unmet.forEach(function (u) { lines.push('✗ ' + u.id + ' ' + u.label); });
  if (rel.rejected.length) { lines.push(''); lines.push('發布中但無法提供的病例：'); rel.rejected.forEach(function (x) { lines.push('・' + x); }); }
  lines.push(''); lines.push('紙島關卡。' + pqIslesStatus_());
  pqSay_('上線前檢核（C13 分級 Gate：免費練習）', lines.join('\n'));
}

/* ---------- 11、12. 保存期限清除 ---------- */
function pqMenuInstallPurge() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'pqPurgeExpired_') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('pqPurgeExpired_').timeBased().everyDays(1).atHour(3).create();
  // 服務日誌（K12）：快取計數最多保留 6 小時，故每小時寫入一次
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'pqSvcFlushJob') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('pqSvcFlushJob').timeBased().everyHours(1).create();
  pqSay_('已安裝', '每日凌晨 3 點自動清除：學習紀錄超過保存天數、登入紀錄超過 30 日、過期邀請碼。每小時寫入一次服務日誌（呼叫次數與延遲分布，不含個人資料）。');
}
function pqMenuPurgeNow() { var r = pqPurgeExpired_(); pqSay_('清除結果', '刪除使用者 ' + r.persons + ' 位、登入紀錄 ' + r.sessions + ' 筆、邀請碼標為過期 ' + r.invites_expired + ' 組。'); }

function pqSvcFlushJob() { var lock = LockService.getScriptLock(); lock.waitLock(20000); try { pqSvcFlush_(); } finally { pqUnlock_(lock); } }

/* ---------- 13. 產生教師／管理者邀請碼（角色由發放對象前綴決定） ---------- */
function pqMenuMakeRoleInvites() {
  var role = pqAsk_('產生教師／管理者邀請碼（1／2）', '輸入角色：教師 或 管理者\n教師：開放教師劇場、任務卡與匿名彙總看板（需設定開啟）。\n管理者：另開營運看板與改善看板。');
  if (!role) return;
  role = role.trim();
  if (role !== '教師' && role !== '管理者') { pqSay_('無法產生', '角色只能是「教師」或「管理者」。'); return; }
  var s = pqSettings_(); var p = pqProps_();
  if (!p.flags.hmac_key) { pqSay_('無法產生', '指令碼屬性 PERSON_ID_HMAC_KEY 未設定或格式錯誤。'); return; }
  var who = pqAsk_('產生' + role + '邀請碼（2／2）', '每行一位發放對象（姓名或職編），一次最多 10 位。已登入過的帳號用此邀請碼再登入一次即升級角色。');
  if (!who) return;
  var targets = who.split(/\n+/).map(function (x) { return x.trim(); }).filter(String).slice(0, 10).map(function (x) { return role + '｜' + x; });
  var r = pqMakeInvites_(targets, s.platform_owner_name || '管理者', s, p.hmacKey);
  var au = pqTbl_('稽核');
  pqAppend_(au, { '時間': new Date().toISOString(), actor: s.platform_owner_name || '管理者', '動作': '產生' + role + '邀請碼', '對象': r.items.length + ' 組', '結果': 'OK', action_code: 'ROLE_INVITE', result_code: 'OK', occurred_at: new Date().toISOString(), retention_class: 'AUDIT' });
  pqSay_(role + '邀請碼（只顯示這一次）', r.items.map(function (x) { return x.target + '：' + x.code + '（' + x.code_id + '）'; }).join('\n') + '\n\n有效 ' + r.valid_days + ' 天；請個別交付，勿群發。');
}
