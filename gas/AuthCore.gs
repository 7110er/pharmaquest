/*
 * 登入核心純函式（不呼叫任何 Apps Script 服務，可在 Node 測試）。
 * 依據：提示詞 §5；主規格 §6.1。後端以用戶端密鑰經 HTTPS 直接向 Google 權杖端點取得 ID token，
 * 因此不驗 RSA 簽章（Google OIDC 文件：直接取自 Google 的權杖可信任其來源），只驗 claims。
 */
var PQAuthCore = (function () {
  'use strict';
  var ISSUERS = ['accounts.google.com', 'https://accounts.google.com'];
  var B64URL_43 = /^[A-Za-z0-9_-]{43}$/;           // 32 bytes base64url（Web Crypto 產生）
  var CODE_RE = /^[A-Za-z0-9\/_.\-]{10,512}$/;      // Google 授權碼字元集
  var VERIFIER_RE = /^[A-Za-z0-9\-._~]{43,128}$/;  // RFC 7636

  function checkChallengeInput(p) {
    if (!p || typeof p !== 'object') return 'ERR_PAYLOAD';
    if (!B64URL_43.test(p.state || '')) return 'ERR_STATE_FORMAT';
    if (!B64URL_43.test(p.nonce || '')) return 'ERR_NONCE_FORMAT';
    return null;
  }

  function checkProbeInput(p) {
    if (!p || typeof p !== 'object') return 'ERR_PAYLOAD';
    if (!B64URL_43.test(p.state || '')) return 'ERR_STATE_FORMAT';
    if (!CODE_RE.test(p.code || '')) return 'ERR_CODE_FORMAT';
    if (!VERIFIER_RE.test(p.code_verifier || '')) return 'ERR_VERIFIER_FORMAT';
    return null;
  }

  // record：工作階段分頁中的一列（物件）。回傳 null 表示可消耗，否則為錯誤碼。
  function checkChallengeRecord(record, nowMs) {
    if (!record) return 'ERR_STATE_UNKNOWN';
    if (record.record_type !== 'challenge') return 'ERR_STATE_UNKNOWN';
    if (record.used_at) return 'ERR_STATE_USED';
    var exp = Date.parse(record.expires_at);
    if (!(exp > nowMs)) return 'ERR_STATE_EXPIRED';
    return null;
  }

  function base64UrlJsonPart(part, decodeFn) {
    // decodeFn: (base64url 字串, 已補 padding) → UTF-8 字串
    var pad = part.length % 4 === 0 ? '' : new Array(5 - (part.length % 4)).join('=');
    return JSON.parse(decodeFn(part + pad));
  }

  // claims：ID token payload；expected：{aud, nonce_hash, now_sec, skew_sec}；hashFn：字串→sha256 hex
  function validateClaims(claims, expected, hashFn) {
    var skew = expected.skew_sec === undefined ? 300 : expected.skew_sec;
    var now = expected.now_sec;
    var c = claims || {};
    var checks = {
      aud: c.aud === expected.aud,
      azp: c.azp === undefined || c.azp === expected.aud,
      iss: ISSUERS.indexOf(c.iss) >= 0,
      exp: typeof c.exp === 'number' && c.exp + skew > now,
      iat: typeof c.iat === 'number' && c.iat - skew <= now,
      nonce: typeof c.nonce === 'string' && hashFn(c.nonce) === expected.nonce_hash,
      sub: typeof c.sub === 'string' && c.sub.length > 0 && c.sub.length <= 255
    };
    var failed = Object.keys(checks).filter(function (k) { return !checks[k]; });
    return { ok: failed.length === 0, checks: checks, failed: failed };
  }

  return {
    ISSUERS: ISSUERS,
    checkChallengeInput: checkChallengeInput,
    checkProbeInput: checkProbeInput,
    checkChallengeRecord: checkChallengeRecord,
    base64UrlJsonPart: base64UrlJsonPart,
    validateClaims: validateClaims
  };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = PQAuthCore;
