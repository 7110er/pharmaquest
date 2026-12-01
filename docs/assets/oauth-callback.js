// OAuth 回呼：把 code 與 state 交回同源的發起頁，隨即從網址列移除。
// 同源其他頁面即使收到 code 也無法交換：PKCE code_verifier 只存在發起頁的記憶體中。
(function () {
  'use strict';
  var q = new URLSearchParams(location.search);
  var msg = { type: 'pq-oauth', code: q.get('code') || null, state: q.get('state') || null, error: q.get('error') || null };
  try { history.replaceState(null, '', location.pathname); } catch (e) { /* 忽略 */ }
  var sent = false;
  try { if ('BroadcastChannel' in window) { var bc = new BroadcastChannel('pharmaquest-oauth'); bc.postMessage(msg); bc.close(); sent = true; } } catch (e) { /* 忽略 */ }
  try { if (window.opener && !window.opener.closed) { window.opener.postMessage(msg, location.origin); sent = true; } } catch (e) { /* 忽略 */ }
  document.getElementById('msg').textContent = sent ? '已交回原頁面，本視窗即將關閉。若未自動關閉，請手動關閉。' : '無法交回原頁面，請關閉本視窗後重試。';
  setTimeout(function () { window.close(); }, 600);
})();
