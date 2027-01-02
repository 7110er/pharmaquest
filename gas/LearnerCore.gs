/*
 * 學員端核心純函式（不呼叫 Apps Script 服務，可在 Node 測試）
 * - 上線閘門：所有條件都成立才開放登入；任一不成立即 fail-closed。
 * - 邀請碼：產生、正規化（簽核 B1 丙）。
 * - 工作階段有效性：絕對 60 分、閒置 30 分、撤銷、auth_epoch。
 * - 病例核准規則：臨床審查人、教學審查人、作者、平台負責人四者互不相同（簽核 3-1、發布規則、B2）。
 */
var PQLearnerCore = (function () {
  'use strict';
  // Crockford Base32：不含 I、L、O、U，避免手抄混淆
  var ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

  function s(x) { return x === undefined || x === null ? '' : String(x).trim(); }
  function isTrue(x) { return s(x).toUpperCase() === 'TRUE'; }
  function isFalse(x) { return s(x).toUpperCase() === 'FALSE'; }

  // 單人兼任模式（2026-12-02 平台負責人裁決，推翻 3-1、B2、C2 的「不同人」要求）：
  // 必須同時 single_signer_mode＝TRUE 且 single_signer_ack 有裁決紀錄才生效；生效時學員畫面會揭露「未經第二人獨立審查」。
  function singleSigner(st) { return isTrue((st || {}).single_signer_mode) && !!s((st || {}).single_signer_ack); }

  // 使用中的告知書版本＝已核准的那一版。新版還沒核准時，舊版照常用，登入不中斷（B0 防呆）
  function noticeVersion(st) { st = st || {}; return s(st.privacy_notice_version) ? s(st.privacy_approved_version) : ''; }

  // 登入最少要核准到第幾版告知書（設定 login_notice_min，沒填或填錯都當 3）。
  // 只看「有沒有核准過」不夠：舊版（例如第 2 版）沒寫現在的登入方式，不能拿來開登入
  function noticeMin(st) { var v = s((st || {}).login_notice_min); return /^\d{1,3}$/.test(v) && Number(v) >= 1 ? Number(v) : 3; }
  function noticeEnough(st, version) { return Number(s(version) || NaN) >= noticeMin(st); }

  /* ---------- 上線閘門 ---------- */
  // settings：設定分頁；props：{client_secret:bool, hmac_key:bool}；rel：{release_id, servable_case_count}
  function gateCheck(settings, props, rel) {
    var st = settings || {}; var p = props || {}; var r = rel || {};
    var items = [
      ['G01', '維護模式已關閉（maintenance_mode＝FALSE）', isFalse(st.maintenance_mode)],
      ['G02', '免費練習開關已開啟（free_tier_enabled＝TRUE）', isTrue(st.free_tier_enabled)],
      ['G03', '登入測試開關已關閉（h1_probe_enabled＝FALSE）', isFalse(st.h1_probe_enabled)],
      ['G04', 'OAuth 用戶端 ID 與用戶端密鑰已設定', !!s(st.oauth_client_id) && !!p.client_secret],
      ['G05', '帳號代碼金鑰 PERSON_ID_HMAC_KEY 已設定（64 位十六進位）', !!p.hmac_key],
      ['G06', '告知書聯絡信箱已填（C4）', /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s(st.privacy_contact_email))],
      ['G07', '告知書回覆期限已填（C4）', !!s(st.privacy_reply_workdays)],
      ['G08', '告知書已核准到第 ' + noticeMin(st) + ' 版以上（privacy_approved_version，C5；更新的版本核准前，沿用已核准的那一版）', noticeEnough(st, noticeVersion(st))],
      ['G09', '雲端存放書面核准文號已填（storage_approval_ref，C6）', !!s(st.storage_approval_ref)],
      ['G10', '平台負責人姓名已填（platform_owner_name，C1）', !!s(st.platform_owner_name)],
      ['G11', singleSigner(st) ? '備援管理者姓名已填（單人兼任模式：可與平台負責人相同）' : '備援管理者姓名已填且不同於平台負責人（backup_admin_name，C2）',
        !!s(st.backup_admin_name) && (singleSigner(st) || s(st.backup_admin_name) !== s(st.platform_owner_name))],
      ['G12', '開放登入核准人與日期已填（golive_approved_by、golive_approved_at，C13）', !!s(st.golive_approved_by) && /^\d{4}-\d{2}-\d{2}$/.test(s(st.golive_approved_at))],
      ['G13', '已發布練習病例至少 1 份且全部通過雙審與版本指紋（active_release_id）', !!s(st.active_release_id) && s(r.release_id) === s(st.active_release_id) && (r.servable_case_count || 0) >= 1]
    ];
    var unmet = items.filter(function (x) { return !x[2]; }).map(function (x) { return { id: x[0], label: x[1] }; });
    return { open: unmet.length === 0, unmet: unmet, total: items.length, single_signer: singleSigner(st) };
  }

  /* ---------- 邀請碼 ---------- */
  // bytes：0–255 整數陣列（呼叫端以亂數產生）；length：碼長（字元數）
  function makeInviteCode(bytes, length) {
    var bits = 0, acc = 0, out = '', i = 0;
    while (out.length < length) {
      if (bits < 5) {
        if (i >= bytes.length) throw new Error('亂數位元組不足');
        acc = (acc << 8) | (bytes[i++] & 255); bits += 8;
      }
      bits -= 5;
      out += ALPHABET.charAt((acc >> bits) & 31);
      acc &= (1 << bits) - 1;
    }
    return out;
  }

  function formatInvite(code) { return code.replace(/(.{4})(?=.)/g, '$1-'); }

  // 使用者輸入 → 正規化（大寫、去空白與連字號、O→0、I/L→1）；不合法回 null
  function normalizeInvite(input, length) {
    if (typeof input !== 'string' || input.length > 64) return null;
    var c = input.toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
    if (c.length !== length) return null;
    for (var i = 0; i < c.length; i++) if (ALPHABET.indexOf(c.charAt(i)) < 0) return null;
    return c;
  }

  /* ---------- 工作階段 ---------- */
  function toMs(x) { if (x instanceof Date) return x.getTime(); var t = Date.parse(x); return isNaN(t) ? NaN : t; }

  // rec：工作階段列（record_type＝session）；回傳 null 表示有效，否則錯誤碼
  function sessionCheck(rec, nowMs, settings) {
    if (!rec || rec.record_type !== 'session') return 'ERR_SESSION';
    if (s(rec.revoked_at)) return 'ERR_SESSION_REVOKED';
    if (String(rec.auth_epoch) !== s(settings.auth_epoch || '1')) return 'ERR_SESSION_REVOKED';
    var exp = toMs(rec.expires_at);
    if (!(exp > nowMs)) return 'ERR_SESSION_EXPIRED';
    var idle = Number(settings.session_idle_minutes || 30) * 60000;
    var last = toMs(rec.last_seen_at || rec.issued_at);
    if (!(last + idle > nowMs)) return 'ERR_SESSION_IDLE';
    return null;
  }

  /* ---------- 病例核准 ---------- */
  // x：{author, clinical:{reviewer_id, name, cats, active}, education:{…}, owner}
  function approvalCheck(x) {
    var e = [];
    var c = x.clinical || {}, d = x.education || {};
    if (!c.reviewer_id || !c.name) e.push('找不到臨床審查人（審查者分頁）');
    if (!d.reviewer_id || !d.name) e.push('找不到教學審查人（審查者分頁）');
    if (e.length) return e;
    if (!c.active) e.push('臨床審查人未啟用');
    if (!d.active) e.push('教學審查人未啟用');
    if (s(c.cats).indexOf('臨床') < 0) e.push('臨床審查人的「可擔任審查類別」未含「臨床」');
    if (s(d.cats).indexOf('教學') < 0) e.push('教學審查人的「可擔任審查類別」未含「教學」');
    var names = { '臨床審查人': s(c.name), '教學審查人': s(d.name), '作者': s(x.author), '平台負責人': s(x.owner) };
    if (!names['作者']) e.push('作者必填（決定病例內容或接受修改建議的人）');
    if (!names['平台負責人']) e.push('設定 platform_owner_name 未填');
    if (x.single_signer) return e;   // 單人兼任模式：不檢查人員互斥（仍須審查人存在、啟用、類別相符）
    var keys = Object.keys(names);
    for (var i = 0; i < keys.length; i++) for (var j = i + 1; j < keys.length; j++) {
      if (names[keys[i]] && names[keys[i]] === names[keys[j]]) e.push(keys[i] + '與' + keys[j] + '為同一人（' + names[keys[i]] + '）');
    }
    if (c.reviewer_id === d.reviewer_id) e.push('臨床與教學審查人為同一 reviewer_id');
    return e;
  }

  /* ---------- 其他 ---------- */
  function ymd(ms) { return new Date(ms + 8 * 3600000).toISOString().slice(0, 10); }   // 臺灣日期

  // 給學員的病例：移除內部欄位
  var INTERNAL = ['author', 'source_doc', 'review_status', 'status'];
  function learnerCase(c) {
    var o = {};
    Object.keys(c).forEach(function (k) { if (INTERNAL.indexOf(k) < 0) o[k] = c[k]; });
    return o;
  }

  return {
    ALPHABET: ALPHABET,
    gateCheck: gateCheck,
    noticeVersion: noticeVersion,
    noticeMin: noticeMin,
    noticeEnough: noticeEnough,
    makeInviteCode: makeInviteCode,
    formatInvite: formatInvite,
    normalizeInvite: normalizeInvite,
    sessionCheck: sessionCheck,
    approvalCheck: approvalCheck,
    singleSigner: singleSigner,
    ymd: ymd,
    learnerCase: learnerCase
  };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = PQLearnerCore;
