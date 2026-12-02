// 藥師里程島 R1 學員練習頁：告知同意 → Google 登入（授權碼＋PKCE＋nonce）→ 院內邀請碼 → 病例練習 → 我的資料
// 規則：文字一律 textContent；登入權杖只放記憶體（不寫入任何瀏覽器儲存空間）；後端未開放或前後端版本不一致即不提供登入（fail-closed）。
const AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
const S = { cfg: null, a: null, b: null, info: null, token: null, boot: null, view: 'home' };
const E = () => window.PQEngine;
const $v = () => document.getElementById('view');

function el(tag, attrs, ...children) {
  const n = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children.flat()) if (c !== null && c !== undefined && c !== false) n.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return n;
}
function show(...nodes) {
  $v().replaceChildren(...nodes.flat().filter((n) => n !== null && n !== undefined && n !== false));
  const h = $v().querySelector('h1');
  document.title = `${h ? h.textContent : '練習'}｜藥師里程島`;
  $v().focus({ preventScroll: false });
}
function msg(text, kind) { return el('p', { class: kind === 'error' ? 'error' : 'notice', role: kind === 'error' ? 'alert' : 'status', text }); }

/* ---------- 後端呼叫 ---------- */
function rid() { return crypto.randomUUID().replace(/-/g, '').slice(0, 24); }
async function api(action, payload) {
  const body = JSON.stringify({ api_version: '1', action, request_id: rid(), payload: payload || {} });
  let res;
  try {
    res = await fetch(S.cfg.backend_url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', redirect: 'follow', cache: 'no-store', body });
  } catch (e) { return { ok: false, error: { code: 'ERR_NETWORK', message: '無法連線，請確認網路後重試' } }; }
  try { return await res.json(); } catch (e) { return { ok: false, error: { code: 'ERR_NON_JSON', message: '伺服器回應異常' } }; }
}
async function authed(action, payload) {
  const r = await api(action, Object.assign({ session_token: S.token }, payload || {}));
  if (!r.ok && /^ERR_SESSION|ERR_ACCOUNT_DISABLED|ERR_NOT_AVAILABLE/.test(r.error.code)) {
    S.token = null; S.boot = null;
    viewLogin(r.error.message || '請重新登入');
    return null;
  }
  return r;
}

/* ---------- PKCE 與亂數 ---------- */
function b64url(bytes) { return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function rand43() { return b64url(crypto.getRandomValues(new Uint8Array(32))); }
async function s256(v) { return b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))); }
function waitForCode(state) {
  return new Promise((resolve, reject) => {
    const bc = 'BroadcastChannel' in window ? new BroadcastChannel('pharmaquest-oauth') : null;
    const done = (m) => { if (!m || m.type !== 'pq-oauth' || m.state !== state) return; cleanup(); resolve(m); };
    const onMsg = (ev) => { if (ev.origin === location.origin) done(ev.data); };
    const timer = setTimeout(() => { cleanup(); reject(new Error('等待 Google 回應逾時，請重試')); }, 180000);
    function cleanup() { clearTimeout(timer); window.removeEventListener('message', onMsg); if (bc) bc.close(); }
    window.addEventListener('message', onMsg);
    if (bc) bc.onmessage = (ev) => done(ev.data);
  });
}

/* ---------- 啟動 ---------- */
async function boot() {
  try {
    const get = (p) => fetch(p, { credentials: 'omit', cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(p); return r.json(); });
    [S.cfg, S.a, S.b] = await Promise.all([get('data/site_config.json'), get('data/appendix_a.json'), get('data/appendix_b.json')]);
  } catch (e) { show(msg('資料載入失敗，請重新整理頁面。', 'error')); return; }
  document.getElementById('disclaimer-list').replaceChildren(...S.b.items.map((t) => el('li', { text: t })));
  document.getElementById('build-line').textContent = `　版本 ${S.cfg.build}`;
  window.addEventListener('hashchange', route);
  // 試玩模式（C11）：learn.html?env=test 連到副本控制台；畫面全程標示，資料與正式環境完全分開
  S.test = new URLSearchParams(location.search).get('env') === 'test';
  if (S.test) { S.cfg.backend_url = S.cfg.test_backend_url; document.querySelector('.brand-sub').textContent = '試玩環境｜資料與正式環境分開，試玩結束後全部刪除'; document.body.classList.add('env-test'); }
  if (!S.cfg.backend_url) { show(el('h1', { text: '練習功能尚未開放' }), msg(S.test ? '試玩環境尚未設定。' : '後端尚未設定。')); return; }
  const r = await api('publicInfo', {});
  if (!r.ok) { show(el('h1', { text: '練習功能暫時無法使用' }), msg(r.error.message || '連線失敗', 'error')); return; }
  S.info = r.data;
  if (S.info.build !== S.cfg.build) {
    show(el('h1', { text: '系統更新中' }), msg('網頁與伺服器版本不一致，暫停提供登入。請稍後再試；若持續發生，請通知平台負責人。'), el('p', { class: 'muted mono', text: `網頁 ${S.cfg.build}／伺服器 ${S.info.build || '未知'}` }));
    return;
  }
  if (!S.info.login_open) {
    show(el('h1', { text: '練習功能尚未開放' }),
      el('p', null, '上線前簽核進行中（已完成 ', el('span', { class: 'mono', text: `${S.info.gate_met}／${S.info.gate_total}` }), ' 項上線條件）。全部完成並經藥劑科主任與院方個資窗口核准後才會開放。'),
      el('p', null, el('a', { href: 'index.html#/map', text: '先逛公開示範的里程島地圖' })));
    return;
  }
  viewLogin();
}

function route() {
  if (!S.token) return;
  const h = location.hash.replace(/^#/, '');
  if (h.startsWith('case/')) viewCase(decodeURIComponent(h.slice(5)));
  else if (h === 'records') viewRecords();
  else viewHome();
}

/* ---------- 登入頁（告知書在蒐集前顯示） ---------- */
function noticeItems() {
  const p = S.info.privacy;
  const rw = String(p.reply_workdays || '');
  return S.a.items.map((t) => t.replace('{contact_email}', p.contact_email).replace('{reply_workdays}', /^\d+$/.test(rw) ? `其他一般詢問於 ${rw} 個工作天內回覆。` : rw));
}

function viewLogin(note) {
  const p = S.info.privacy;
  const versionOk = String(p.notice_version) === String(S.a.version);
  const agree = el('input', { type: 'checkbox', id: 'agree' });
  const inv = el('input', { id: 'invite', type: 'text', inputmode: 'text', autocomplete: 'off', spellcheck: 'false', maxlength: '40', class: 'mono', 'aria-describedby': 'invite-help' });
  const out = el('div', { id: 'login-out', 'aria-live': 'polite' });
  const btn = el('button', { class: 'btn', type: 'button', disabled: !versionOk, onclick: () => doLogin(agree.checked, inv.value, out, btn) }, '以 Google 帳號登入');
  show(
    el('h1', { text: '登入練習' }),
    note ? msg(note) : null,
    versionOk ? null : msg('告知書版本與伺服器設定不一致，暫停登入。請通知平台負責人。', 'error'),
    el('section', { class: 'consent', 'aria-labelledby': 'h-a', tabindex: '0' },
      el('h2', { id: 'h-a', text: S.a.title }),
      el('p', { text: S.a.intro }),
      el('ol', { class: 'plain' }, noticeItems().map((t) => el('li', { text: t })))),
    el('p', null, el('label', { for: 'agree' }, agree, ` 我已閱讀並同意上述告知書（第 ${S.a.version} 版）`)),
    el('p', null, el('label', { for: 'invite', text: '邀請碼（第一次登入才需要）' }), el('br'), inv),
    el('p', { id: 'invite-help', class: 'muted', text: `由藥劑科發給，共 ${p.invite_code_length} 碼，大小寫與連字號不拘。已使用過本平台者免填。` }),
    el('div', { class: 'btnrow' }, btn), out);
}

async function doLogin(agreed, invite, out, btn) {
  btn.disabled = true;
  out.replaceChildren(msg('正在開啟 Google 登入視窗……'));
  const popup = window.open('about:blank', 'pq-login', 'width=480,height=640');
  if (!popup) { out.replaceChildren(msg('瀏覽器擋住了登入視窗，請允許本網站的彈出視窗後重試。', 'error')); btn.disabled = false; return; }
  try {
    const state = rand43(), nonce = rand43(), verifier = rand43();
    const ch = await api('authChallenge', { state, nonce });
    if (!ch.ok) throw new Error(ch.error.message || '無法開始登入');
    const q = new URLSearchParams({ client_id: ch.data.client_id, redirect_uri: ch.data.redirect_uri, response_type: 'code', scope: 'openid email', state, nonce,
      code_challenge: await s256(verifier), code_challenge_method: 'S256', prompt: 'select_account' });
    popup.location.href = `${AUTH_ENDPOINT}?${q}`;
    const m = await waitForCode(state);
    if (m.error || !m.code) throw new Error('Google 未完成登入（' + (m.error || '無授權碼') + '）');
    const payload = { code: m.code, state, code_verifier: verifier };
    if (agreed) payload.consent_version = String(S.a.version);
    if (invite.trim()) payload.invite_code = invite.trim();
    const r = await api('login', payload);
    if (!r.ok) {
      const hint = { ERR_NEED_CONSENT: '請先勾選「我已閱讀並同意」再登入。', ERR_INVITE_INVALID: '第一次登入需要有效的邀請碼；請確認邀請碼，或向藥劑科索取。', ERR_RATE_LIMITED: r.error.message, ERR_ACCOUNT_DISABLED: '帳號已停用，請洽平台負責人。' }[r.error.code];
      throw new Error(hint || r.error.message || '登入失敗');
    }
    S.token = r.data.session_token;
    location.hash = 'home';
    viewHome();
  } catch (e) {
    try { popup.close(); } catch (x) { /* 忽略 */ }
    out.replaceChildren(msg(e.message, 'error'));
    btn.disabled = false;
  }
}

/* ---------- 我的練習 ---------- */
async function viewHome() {
  show(el('h1', { text: '我的練習' }), el('p', { text: '載入中……' }));
  const r = await authed('getBootstrap');
  if (!r) return;
  if (!r.ok) { show(el('h1', { text: '我的練習' }), msg(r.error.message, 'error')); return; }
  S.boot = r.data;
  const list = el('ul', { class: 'cards' }, r.data.cases.map((c) => el('li', { class: 'card' },
    el('p', { class: 'card-k', text: c.station_ids.join('、') }),
    el('h2', { class: 'card-t', text: c.title }),
    el('p', { class: 'muted', text: c.attempts ? `已練習 ${c.attempts} 次${c.passed ? '，曾完成全部必要行動' : ''}` : '尚未練習' }),
    el('a', { class: 'btn', href: `#case/${encodeURIComponent(c.case_key)}` }, c.attempts ? '再練一次' : '開始練習'))));
  show(el('h1', { text: '我的練習' }),
    el('p', { class: 'muted', text: `今日已練習 ${r.data.used_today}／${r.data.daily_cap} 次。練習結果只供自我學習，不作為任何考核依據。` }),
    r.data.cases.length ? list : msg('目前沒有開放的練習病例。'),
    el('div', { class: 'btnrow' },
      el('a', { class: 'btn btn-2', href: '#records' }, '我的紀錄與資料'),
      el('button', { class: 'btn btn-2', type: 'button', onclick: logout }, '登出')));
}

async function logout() { await authed('logout'); S.token = null; S.boot = null; location.hash = ''; viewLogin('已登出。'); }

/* ---------- 病例練習（瀏覽器用共用引擎即時回饋；送出後以伺服器重播計分為準） ---------- */
async function viewCase(key) {
  show(el('h1', { text: '病例練習' }), el('p', { text: '載入中……' }));
  const r = await authed('getPracticeCase', { case_key: key });
  if (!r) return;
  if (!r.ok) { show(el('h1', { text: '病例練習' }), msg(r.error.message, 'error'), el('a', { href: '#home', text: '回我的練習' })); return; }
  const C = r.data.case;
  let st = E().initState(C);
  const log = [];
  const idem = rid();
  const nodes = Object.fromEntries(C.nodes.map((n) => [n.id, n]));
  const stem = el('section', { class: 'stem', 'aria-labelledby': 'h-stem' }, el('h2', { id: 'h-stem', text: '病例' }), (C.stem || []).map((t) => el('p', { text: t })));
  const area = el('section', { 'aria-live': 'polite' });
  const feed = el('ol', { class: 'plain feed' });

  function draw() {
    const node = nodes[st.node];
    if (st.terminal) { finish(node); return; }
    const ids = E().enabledActions(C, st);
    const acts = (node.actions || []).filter((a) => ids.includes(a.id));
    area.replaceChildren(el('h2', { text: node.prompt || '下一步？' }),
      el('div', { class: 'choices' }, acts.map((a) => el('button', { class: 'choice', type: 'button', onclick: () => pick(a) }, a.label || a.id))));
    const first = area.querySelector('button'); if (first) first.focus();
  }
  function pick(a) {
    const nx = E().step(C, st, a.id);
    if (!nx.ok) { area.prepend(msg('這個選項目前不能選。', 'error')); return; }
    st = nx.state; log.push(a.id);
    if (a.kind === 'check' && a.feedback) feed.append(el('li', null, el('b', { text: a.label + '：' }), a.feedback));
    draw();
  }
  async function finish(node) {
    area.replaceChildren(el('h2', { text: '作答完成' }), node.text ? el('p', { text: node.text }) : null, el('p', { text: '正在送出並由伺服器重新計分……' }));
    const s = await authed('submitAttempt', { case_key: key, actions: log, idempotency_key: idem });
    if (!s) return;
    if (!s.ok) { area.append(msg(s.error.message, 'error')); return; }
    const res = s.data.result;
    const label = { PASS: '完成全部必要行動', FAIL_CRITICAL: '出現重大錯誤', FAIL_REQUIRED: '有必要行動未完成', INCOMPLETE: '未完成' }[res] || res;
    const chosen = log.map((id) => { for (const n of C.nodes) for (const a of n.actions || []) if (a.id === id) return a; return { id, label: id }; });
    area.replaceChildren(
      el('h2', { text: `結果：${label}` }),
      el('p', { class: 'muted', text: `必要行動完成 ${s.data.required_passed.length}／${s.data.required_passed.length + s.data.required_failed.length}${s.data.critical_triggered.length ? '；重大錯誤 ' + s.data.critical_triggered.length + ' 項' : ''}。這是練習回饋，不是考核。` }),
      el('h3', { text: '你的選擇與回饋' }),
      el('ol', { class: 'plain' }, chosen.map((a) => el('li', null, el('b', { text: a.label || a.id }), a.feedback ? '：' + a.feedback : ''))),
      C.key ? el('section', null, el('h3', { text: '參考答案' }),
        el('p', { class: 'muted', text: '必要行動' }), el('ul', null, (C.key.required || []).map((t) => el('li', { text: t }))),
        (C.key.acceptable || []).length ? [el('p', { class: 'muted', text: '可接受的其他做法' }), el('ul', null, C.key.acceptable.map((t) => el('li', { text: t })))] : null,
        (C.key.critical || []).length ? [el('p', { class: 'muted', text: '重大錯誤' }), el('ul', null, C.key.critical.map((t) => el('li', { text: t })))] : null) : null,
      (C.sources || []).length ? el('section', null, el('h3', { text: '依據' }), el('ul', null, C.sources.map((t) => el('li', { text: typeof t === 'string' ? t : (t.name || JSON.stringify(t)) })))) : null,
      el('div', { class: 'btnrow' }, el('a', { class: 'btn', href: '#home' }, '回我的練習')));
  }
  show(el('h1', { text: C.title }), el('p', { class: 'muted', text: '病例為虛構，不對應任何真實病人。請勿輸入任何病人資料。' }),
    r.data.review_mode === 'SINGLE' ? msg('本病例由單一藥師審查，尚未經第二人獨立審查；內容如有疑義請以仿單與指引為準，並回報平台負責人。') : null, stem,
    el('section', { 'aria-labelledby': 'h-feed' }, el('h2', { id: 'h-feed', text: '已查證' }), feed), area);
  draw();
}

/* ---------- 我的紀錄與資料（告知書第八項） ---------- */
async function viewRecords() {
  const r = await authed('getProgress');
  if (!r) return;
  const rows = r.ok ? r.data.attempts : [];
  const label = { PASS: '完成全部必要行動', FAIL_CRITICAL: '重大錯誤', FAIL_REQUIRED: '必要行動未完成', INCOMPLETE: '未完成' };
  const tbl = el('table', { class: 'tbl' }, el('caption', { class: 'sr-only', text: '練習紀錄' }),
    el('thead', null, el('tr', null, el('th', { scope: 'col', text: '時間' }), el('th', { scope: 'col', text: '病例' }), el('th', { scope: 'col', text: '結果' }))),
    el('tbody', null, rows.slice().reverse().map((a) => el('tr', null, el('td', { class: 'mono', text: String(a.completed_at).slice(0, 16).replace('T', ' ') }), el('td', { text: `${a.case_id} v${a.version}` }), el('td', { text: label[a.result] || a.result })))));
  const out = el('div', { 'aria-live': 'polite' });
  show(el('h1', { text: '我的紀錄與資料' }),
    rows.length ? el('div', { class: 'tblwrap' }, tbl) : el('p', { text: '尚無練習紀錄。' }),
    el('h2', { text: '匯出我的資料' }),
    el('p', { text: '下載您在本平台的全部個人資料與學習紀錄（JSON 檔）。' }),
    el('div', { class: 'btnrow' }, el('button', { class: 'btn btn-2', type: 'button', onclick: exportData }, '匯出我的資料')),
    el('h2', { text: '刪除我的資料' }),
    el('p', { text: '立即刪除您的帳號代碼、學習紀錄與登入紀錄，無法復原。刪除後如要再使用，需重新取得邀請碼。' }),
    el('div', { class: 'btnrow' }, el('button', { class: 'btn danger', type: 'button', onclick: () => deleteData(out) }, '刪除我的資料')),
    out,
    el('p', null, el('a', { href: '#home', text: '回我的練習' })));
}

async function exportData() {
  const r = await authed('exportMyData');
  if (!r || !r.ok) return;
  const blob = new Blob([JSON.stringify(Object.assign({ disclaimer: S.b.items }, r.data), null, 1)], { type: 'application/json' });
  const a = el('a', { href: URL.createObjectURL(blob), download: `pharmaquest_我的資料_${r.data.exported_at.slice(0, 10)}.json` });
  document.body.append(a); a.click(); a.remove();
}

async function deleteData(out) {
  const input = el('input', { id: 'confirm-del', type: 'text', autocomplete: 'off' });
  const go = el('button', { class: 'btn danger', type: 'button', onclick: async () => {
    if (input.value.trim() !== '刪除') { out.append(msg('請輸入「刪除」兩字確認。', 'error')); return; }
    go.disabled = true;
    const r = await authed('deleteMyData', { confirm: 'DELETE' });
    if (!r) return;
    if (!r.ok) { out.replaceChildren(msg(r.error.message, 'error')); go.disabled = false; return; }
    S.token = null; S.boot = null; location.hash = '';
    show(el('h1', { text: '資料已刪除' }), msg('您的帳號代碼、學習紀錄與登入紀錄已刪除。'), el('p', null, el('a', { href: 'index.html#/map', text: '回公開示範' })));
  } }, '確認刪除');
  out.replaceChildren(el('p', null, el('label', { for: 'confirm-del', text: '請輸入「刪除」確認：' }), input), el('div', { class: 'btnrow' }, go));
  input.focus();
}

boot();
