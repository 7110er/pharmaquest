// 藥師里程島 R1 學員練習頁：告知同意 → Google 登入（授權碼＋PKCE＋nonce）→ 院內邀請碼 → 病例練習 → 我的資料
// 規則：文字一律 textContent；登入權杖只放記憶體（不寫入任何瀏覽器儲存空間）；後端未開放或前後端版本不一致即不提供登入（fail-closed）。
const AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
const S = { cfg: null, a: null, b: null, info: null, token: null, boot: null, view: 'home', catalog: null };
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
  await loadNotice(S.info.privacy.notice_version);
  viewLogin();
}

// 使用中（已核准）的告知書：新版還沒核准時，從留存的舊版拿；拿不到就維持新版內容，由 viewLogin 關閉登入並說明原因
async function loadNotice(v) {
  if (String(S.a.version) === String(v) || !/^\d{1,3}$/.test(String(v))) return;
  try {
    const r = await fetch(`data/notices/${v}.json`, { credentials: 'omit', cache: 'no-cache' });
    const old = r.ok ? await r.json() : null;
    if (old && String(old.version) === String(v)) S.a = old;
  } catch (e) { /* 沒有留存這一版 */ }
}

function route() {
  if (!S.token) return;
  const h = location.hash.replace(/^#/, '');
  if (h.startsWith('case/')) viewCase(decodeURIComponent(h.slice(5)));
  else if (h === 'records') viewRecords();
  else if (h === 'explore') viewExplore();
  else if (h === 'growth') viewGrowth();
  else if (h.startsWith('unseen/')) viewCase(decodeURIComponent(h.slice(7)), 'unseen');
  else if (h === 'theater') viewTheater();
  else if (h.startsWith('theater/')) viewTheaterCase(decodeURIComponent(h.slice(8)));
  else if (h === 'board') viewBoard();
  else if (h === 'ops') viewOps();
  else if (h === 'about-use') { const x = document.getElementById('about-use'); if (x) x.scrollIntoView(); else viewHome(); }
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
    versionOk ? null : msg(`使用中的告知書是第 ${p.notice_version} 版，網頁上只有第 ${S.a.version} 版，內容對不上，所以先暫停登入。請通知平台負責人。`, 'error'),
    el('section', { class: 'consent', 'aria-labelledby': 'h-a', tabindex: '0' },
      el('h2', { id: 'h-a', text: S.a.title }),
      el('p', { text: S.a.intro }),
      el('ol', { class: 'plain' }, noticeItems().map((t) => el('li', { text: t })))),
    el('p', null, el('label', { for: 'agree' }, agree, ` 我已閱讀並同意上述告知書（第 ${S.a.version} 版）`)),
    // 授權名單模式：不需邀請碼，Google 帳號在藥劑科授權名單即可登入
    S.info.login_mode === '授權名單' ? el('p', { class: 'muted', text: '請以藥劑科授權名單中的 Google 帳號登入；不需邀請碼。' }) : el('p', null, el('label', { for: 'invite', text: '邀請碼（第一次登入才需要）' }), el('br'), inv),
    S.info.login_mode === '授權名單' ? null : el('p', { id: 'invite-help', class: 'muted', text: `由藥劑科發給，共 ${p.invite_code_length} 碼，大小寫與連字號不拘。已使用過本平台者免填。` }),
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
      const hint = { ERR_NEED_CONSENT: '請先勾選「我已閱讀並同意」再登入。', ERR_INVITE_INVALID: '第一次登入需要有效的邀請碼；請確認邀請碼，或向藥劑科索取。', ERR_RATE_LIMITED: r.error.message, ERR_ACCOUNT_DISABLED: '帳號已停用，請洽平台負責人。', ERR_NOT_AUTHORIZED: '這個 Google 帳號不在授權名單（或授權已停用、到期）。請改用已授權的帳號，或洽藥劑科。' }[r.error.code];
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

/* ---------- 遊戲層（藍圖 UI12：今日值班／探索／我的成長；RQ-041、043、064–067、074） ---------- */
const G = () => window.PQGame;
const RESULT_LABEL = { PASS: '完成全部必要行動', FAIL_CRITICAL: '出現重大錯誤', FAIL_REQUIRED: '有必要行動未完成', INCOMPLETE: '未完成' };
const starText = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
function starsEl(n, big) { return el('span', { class: `stars${big ? ' big' : ''}`, role: 'img', 'aria-label': `${n} 顆星（滿分 3 顆）`, text: starText(n) }); }

async function loadBoot(force) {
  if (S.boot && !force) return S.boot;
  const r = await authed('getBootstrap');
  if (!r) return null;
  if (!r.ok) { show(el('h1', { text: '我的練習' }), msg(r.error.message, 'error')); return null; }
  S.boot = r.data;
  return S.boot;
}

function tabs(active) {
  const f = (S.boot && S.boot.features) || {};
  const t = [['home', '今日值班'], ['explore', '探索地圖'], ['growth', '我的成長'], ['records', '紀錄與資料']]
    .concat(f.teacher ? [['theater', '教師劇場']] : [], f.teacher && f.board ? [['board', '匿名看板']] : [], f.admin ? [['ops', '營運看板']] : []);
  return el('nav', { class: 'seg gtabs', 'aria-label': '練習功能' }, t.map(([k, label]) => el('a', { href: `#${k}`, class: 'seg-btn', 'aria-current': active === k ? 'page' : null, text: label })));
}

function capLine(b) {
  const left = Math.max(0, b.daily_cap - b.used_today);
  return el('p', { class: 'muted cap' }, `今日還可送出 ${left} 次（上限 ${b.daily_cap}）。`, el('a', { href: '#about-use', text: '練習結果只給自己看' }));
}

function missionCard(c, why, kind) {
  const best = (S.boot.cases.find((x) => x.case_key === c.case_key) || {}).best_stars || 0;
  const mins = Math.max(3, Math.round(((S.boot.cases.find((x) => x.case_key === c.case_key) || {}).node_count || 4) * 1.5));
  return el('li', { class: `card mission m-${kind || 'new'}` },
    el('p', { class: 'card-k', text: `${(c.station_ids || []).join('、')}｜約 ${mins} 分鐘` }),
    el('h2', { class: 'card-t', text: c.title }),
    why ? el('p', { class: 'why', text: why }) : null,
    el('p', null, starsEl(best), el('span', { class: 'muted', text: best ? '　目前最佳' : '　尚未取得星等' })),
    el('a', { class: 'btn', href: `#case/${encodeURIComponent(c.case_key)}` }, kind === 'review' ? '開始複習' : best ? '再挑戰' : '接下任務'));
}

/* ---------- 今日值班 ---------- */
async function viewHome() {
  show(tabs('home'), el('h1', { text: '今日值班' }), el('p', { text: '載入中……' }));
  const b = await loadBoot(true);
  if (!b) return;
  const total = b.cases.length;
  const done3 = b.cases.filter((c) => c.best_stars === 3).length;
  show(tabs('home'),
    el('h1', { text: `今日值班${b.nickname ? '｜' + b.nickname : ''}` }),
    el('p', { class: 'lede', text: '值班台依序排出：到期的複習、還沒接過的任務、可以再拿星的任務。完成後地圖上的學習站會亮起。' }),
    capLine(b),
    b.duty.length ? el('ol', { class: 'cards duty' }, b.duty.map((d) => missionCard(d, d.reason, d.kind))) : msg(total ? '今天沒有待辦任務，全部病例都已 3 星且未到複習時間。' : '目前沒有開放的練習病例。'),
    taskCardSection(b),
    unseenSection(b),
    el('section', { class: 'tally', 'aria-label': '總覽' },
      el('p', null, el('b', { text: `${done3}／${total}` }), ' 個任務 3 星'),
      el('p', null, el('b', { text: String(b.cases.filter((c) => c.review_due).length) }), ' 個任務到期複習')),
    el('p', { id: 'about-use', class: 'muted small', text: '星等、進度與自評只在您自己的畫面顯示，不提供給教師或主管，不作為信賴授權、里程碑等級、完訓或考核依據。' }));
}

/* ---------- 探索地圖：與公開地圖同一套原創地圖，加上真實站點狀態 ---------- */
async function viewExplore() {
  show(tabs('explore'), el('h1', { text: '探索地圖' }), el('p', { text: '載入中……' }));
  const b = await loadBoot(false);
  if (!b) return;
  if (!S.catalog) {
    try { S.catalog = await fetch('data/public_catalog.json', { credentials: 'omit', cache: 'no-cache' }).then((r) => r.json()); }
    catch (e) { show(tabs('explore'), el('h1', { text: '探索地圖' }), msg('地圖資料載入失敗，請重試。', 'error')); return; }
  }
  const status = {};
  b.cases.forEach((c) => (c.station_ids || []).forEach((sid) => {
    const prev = status[sid];
    const st = c.passed ? 'done' : 'open';
    const stars = Math.max(prev ? prev.stars : 0, c.best_stars || 0);
    status[sid] = { state: prev && prev.state === 'open' ? 'open' : st, stars };
  }));
  const panel = el('aside', { class: 'map-panel', 'aria-live': 'polite', 'aria-label': '學習站內容' },
    el('p', { class: 'muted', text: '亮起的學習站有可練習的任務；金色＝已完成。點選島嶼查看。' }));
  const narrow = window.matchMedia('(max-width: 640px)').matches;
  const pick = (epa) => {
    const sts = S.catalog.stations.filter((x) => x.epa === epa);
    const e = S.catalog.epas.find((x) => x.epa === epa);
    const here = b.cases.filter((c) => (c.station_ids || []).some((sid) => sts.some((x) => x.station_id === sid)));
    panel.replaceChildren(el('h2', { tabindex: '-1', text: `EPA ${e.epa}　${e.title}` }),
      el('p', { class: 'kv', text: `學習站 ${sts.length} 站｜可練習 ${sts.filter((x) => status[x.station_id]).length} 站` }),
      here.length ? el('ul', { class: 'cards' }, here.map((c) => missionCard(c, '', c.attempts ? 'improve' : 'new'))) : el('p', { class: 'muted', text: '這座島還沒有開放的任務。' }));
    if (narrow) { panel.scrollIntoView({ block: 'start' }); panel.querySelector('h2').focus({ preventScroll: true }); }
  };
  const map = await import('./map.js');
  show(tabs('explore'), el('h1', { text: '探索地圖' }),
    el('p', { class: 'lede', text: `已開放 ${Object.keys(status).length} 個學習站。其餘學習站完成病例審查後陸續開放。` }),
    el('div', { class: 'map-wrap' }, el('div', { class: 'map-stage' }, map.renderArchipelago(S.catalog, pick, { compact: narrow, status })), panel));
}

/* ---------- 我的成長（§7 個人 K04／K05／K06，RQ-067 校準） ---------- */
function kpiCard(c) {
  const st = { VALID: '', NO_DATA: '尚無資料', NOT_ENABLED: '尚未開放', IMMATURE: '資料未成熟', SUPPRESSED: '已抑制', STALE: '資料過期' }[c.status] || c.status;
  const pct = c.status === 'VALID' && c.denominator ? Math.round(100 * c.numerator / c.denominator) : null;
  return el('li', { class: 'card kpi' },
    el('p', { class: 'card-k', text: c.id }),
    el('h3', { class: 'card-t', text: c.title }),
    pct === null ? el('p', { class: 'kpi-v muted', text: st }) : el('p', { class: 'kpi-v' }, el('b', { text: `${pct}%` }), el('span', { class: 'muted', text: `　${c.numerator}／${c.denominator}` })),
    pct === null ? null : el('div', { class: 'bar', role: 'img', 'aria-label': `${pct}%` }, el('i', { style: null, 'data-w': String(pct) })),
    el('p', { class: 'muted small', text: c.note }));
}

async function viewGrowth() {
  show(tabs('growth'), el('h1', { text: '我的成長' }), el('p', { text: '載入中……' }));
  const b = await loadBoot(true);
  if (!b) return;
  const g = b.growth;
  const cal = g.calibration;
  const node = el('div', null, tabs('growth'), el('h1', { text: '我的成長' }),
    el('p', { class: 'lede', text: '這些數字只給您自己看，用來決定下一步練什麼；不與他人比較、不提供給教師或主管。' }),
    el('h2', { text: '學習進度四軸' }),
    el('ul', { class: 'cards kpis' }, g.k04.map(kpiCard)),
    el('h2', { text: '完成與回訪' }),
    el('ul', { class: 'cards kpis' }, [g.k05, g.k06].map(kpiCard)),
    el('h2', { text: '自評校準' }),
    cal.n ? el('div', null,
      el('p', { text: `作答前自評過 ${cal.n} 次。自評 4–5 分卻未完成必要行動 ${cal.overconfident} 次；自評 1–2 分但完成 ${cal.underconfident} 次。` }),
      el('table', { class: 'tbl' }, el('caption', { class: 'sr-only', text: '自評與結果對照' }),
        el('thead', null, el('tr', null, ['自評', '次數', '完成全部必要行動'].map((h) => el('th', { scope: 'col', text: h })))),
        el('tbody', null, cal.bins.filter((x) => x.n).map((x) => el('tr', null, el('td', { text: `${x.confidence} 分` }), el('td', { class: 'num', text: String(x.n) }), el('td', { class: 'num', text: `${x.pass}／${x.n}` }))))))
      : el('p', { class: 'muted', text: '尚無自評紀錄。每次作答結束前可選擇自評信心（可略過）。' }),
    el('h2', { text: '各任務星等' }),
    el('ul', { class: 'plain stars-list' }, b.cases.map((c) => el('li', null, starsEl(c.best_stars), '　', el('a', { href: `#case/${encodeURIComponent(c.case_key)}`, text: c.title }),
      el('span', { class: 'muted', text: c.attempts ? `　練習 ${c.attempts} 次${c.review_due ? '｜到期複習' : c.review_due_at ? '｜下次複習 ' + c.review_due_at.slice(0, 10) : ''}` : '　尚未練習' })))),
    el('p', { class: 'muted small', text: `星等規則版本 ${b.star_rule_version}：1 星＝完成全部必要行動且無重大錯誤；2 星＝且未選錯誤選項；3 星＝且做過所有查核。求助不扣星。` }));
  show(node);
  node.querySelectorAll('.bar i').forEach((i) => { i.style.width = `${i.dataset.w}%`; });
}

async function logout() { await authed('logout'); S.token = null; S.boot = null; location.hash = ''; viewLogin('已登出。'); }

/* ---------- 任務：簡報 → 練習 → 自評 → 任務報告 ---------- */
// 節點 ui 型別（RQ-042，C01–C05）只改呈現方式；動作仍是病例中定義的動作代碼，伺服器重播計分不變
const KIND_GROUP = { check: 'check', info: 'check', help: 'help', clarify: 'clarify', pin: 'check' };

async function viewCase(key, mode) {
  show(el('h1', { text: '任務' }), el('p', { text: '載入中……' }));
  const unseen = mode === 'unseen';
  const r = await authed(unseen ? 'getReservedCase' : 'getPracticeCase', { case_key: key });
  if (!r) return;
  if (!r.ok) { show(el('h1', { text: '任務' }), msg(r.error.message, 'error'), el('a', { href: '#home', text: '回今日值班' })); return; }
  const C = r.data.case;
  const single = r.data.review_mode === 'SINGLE';
  C.__unseen = unseen;
  const mins = Math.max(3, Math.round((C.nodes || []).length * 1.5));
  // 簡報卡：情境、任務目標、注意事項；按下「開始」才計入（避免只是點開就算一次）
  show(el('p', { class: 'crumb' }, el('a', { href: '#home', text: '今日值班' }), ' ／ 任務簡報'),
    el('h1', { text: C.title }),
    el('section', { class: 'briefing' },
      el('div', { class: 'avatar', 'aria-hidden': 'true' }, el('span', { text: '病' })),
      el('div', null,
        el('p', { class: 'card-k', text: `${(C.station_ids || []).join('、')}｜約 ${mins} 分鐘｜虛構病例${unseen ? '｜未見挑戰（只能一次）' : ''}` }),
        el('p', { class: 'brief-lead', text: (C.stem || [])[0] || '' }),
        C.goal ? el('p', null, el('b', { text: '任務目標：' }), C.goal) : null,
        el('p', { class: 'muted small', text: '先查核需要的資料，再做判斷。錯誤選擇會出現後果；重大錯誤會立即結束任務。' }),
        single ? el('p', { class: 'badge-single', text: '單一藥師審查（未經第二人獨立審查）；如有疑義以仿單與指引為準' }) : null)),
    el('div', { class: 'btnrow' }, el('button', { class: 'btn', type: 'button', onclick: () => play(key, C, single) }, '開始任務'), el('a', { class: 'btn btn-2', href: '#home' }, '先不要')));
}

function play(key, C, single) {
  let st = E().initState(C);
  const log = [];
  const idem = rid();
  const nodes = Object.fromEntries(C.nodes.map((n) => [n.id, n]));
  const folder = el('div', { class: 'folder-cards' }, (C.stem || []).map((t, i) => el('article', { class: 'dcard stem' }, el('p', { class: 'dcard-k', text: i === 0 ? '情境' : '資料' }), el('p', { text: t }))));
  const tl = el('ol', { class: 'plain timeline-log', 'aria-label': '行動紀錄' });
  const area = el('section', { class: 'action-panel', 'aria-live': 'polite' });
  const meter = el('p', { class: 'muted small step-meter' });

  function btn(a) { return el('button', { class: `choice k-${a.kind || 'act'}`, type: 'button', onclick: () => pick(a) }, a.label || a.id); }
  function groupBox(title, acts, cls) { return acts.length ? el('div', { class: `agroup ${cls}` }, el('h3', { text: title }), el('div', { class: 'choices' }, acts.map(btn))) : null; }

  function renderNode(node, acts) {
    const ui = node.ui || '';
    const head = el('h2', { text: node.prompt || '下一步？' });
    if (ui === 'conversation') {       // C04 對話：說話者與台詞＋回應選項
      return [el('div', { class: 'bubble' }, el('b', { text: (node.speaker || '對方') + '：' }), node.line || ''), head, el('div', { class: 'choices' }, acts.map(btn))];
    }
    if (ui === 'match' || ui === 'timeline' || ui === 'evidence') {   // C02 核對台／C05 時間軸／C01 證據台：依 group 分列、slot 分欄
      const groups = node.groups || {};
      const keys = [...new Set(acts.map((a) => a.group || '_'))];
      const rows = keys.map((g) => el('div', { class: 'mrow' }, el('p', { class: 'mrow-k', text: groups[g] || (g === '_' ? '其他' : g) }),
        el('div', { class: 'choices inline' }, acts.filter((a) => (a.group || '_') === g).map((a) => el('button', { class: `choice small k-${a.kind || 'act'}`, type: 'button', onclick: () => pick(a) }, a.slot || a.label || a.id)))));
      return [head, el('div', { class: `bench ui-${ui}` }, rows)];
    }
    if (ui === 'board') {              // C03 決策板：依欄位（slot）分欄
      const cols = [...new Set(acts.map((a) => a.slot || '行動'))];
      return [head, el('div', { class: 'board' }, cols.map((c) => groupBox(c, acts.filter((a) => (a.slot || '行動') === c), 'bcol')))];
    }
    const by = (g) => acts.filter((a) => (KIND_GROUP[a.kind] || 'decide') === g);
    return [head,
      groupBox('查核資料', by('check'), 'g-check'),
      groupBox('做出判斷', by('decide'), 'g-decide'),
      groupBox('資料不足時', by('clarify'), 'g-clarify'),
      groupBox('求助', by('help'), 'g-help')];
  }

  function draw() {
    const node = nodes[st.node];
    if (st.terminal) { confidence(node); return; }
    const ids = E().enabledActions(C, st);
    const acts = (node.actions || []).filter((a) => ids.includes(a.id));
    meter.textContent = `已行動 ${log.length} 步`;
    area.replaceChildren(...renderNode(node, acts).filter(Boolean));
    const first = area.querySelector('button'); if (first) first.focus();
  }
  function pick(a) {
    const nx = E().step(C, st, a.id);
    if (!nx.ok) { area.prepend(msg('這個選項目前不能選。', 'error')); return; }
    st = nx.state; log.push(a.id);
    const grp = KIND_GROUP[a.kind] || 'decide';
    if (grp === 'check' && a.feedback) {
      // 查核＝翻開一張資料卡，放進病人資料夾
      folder.append(el('article', { class: 'dcard new' }, el('p', { class: 'dcard-k', text: a.label || '資料' }), el('p', { text: a.feedback })));
    }
    // 行動紀錄：決策類只記「你做了什麼」，後果與正誤在任務報告揭曉（避免邊做邊對答案）
    tl.append(el('li', { class: `tl-${grp}` }, el('span', { class: 'tl-k', text: { check: '查核', decide: '行動', clarify: '待釐清', help: '求助' }[grp] }), a.label || a.id));
    draw();
  }
  // RQ-067：送出前自評信心（可略過），只給本人看
  function confidence(node) {
    area.replaceChildren(el('h2', { text: '任務結束' }), node.text ? el('p', { class: 'outcome', text: node.text }) : null,
      el('p', { text: '送出前，您對這次處理有多少把握？（可略過）' }),
      el('div', { class: 'choices inline conf' }, [1, 2, 3, 4, 5].map((n) => el('button', { class: 'choice small', type: 'button', onclick: () => submit(n) }, `${n}`)),
        el('button', { class: 'choice small k-skip', type: 'button', onclick: () => submit(0) }, '略過')),
      el('p', { class: 'muted small', text: '1＝完全沒把握，5＝非常有把握' }));
    const f = area.querySelector('button'); if (f) f.focus();
  }
  async function submit(conf) {
    area.replaceChildren(el('h2', { text: '送出中' }), el('p', { text: '伺服器正在重播您的行動並計分……' }));
    const s = await authed(C.__unseen ? 'submitReserved' : 'submitAttempt', { case_key: key, actions: log, idempotency_key: idem, confidence: conf });
    if (!s) return;
    // 忙碌、斷線或伺服器暫時出錯：同一局可以原樣再送，不會重複計次
    if (!s.ok && /^ERR_(BUSY|NETWORK|NON_JSON|SYSTEM)$/.test(s.error.code)) { area.replaceChildren(msg(`${s.error.code === 'ERR_BUSY' ? '現在很多人同時送，等幾秒再按一次。' : '這次沒有送到。'}這一局還在，按「再送一次」就好。`, 'error'), el('div', { class: 'btnrow' }, el('button', { class: 'btn', type: 'button', onclick: () => submit(conf) }, '再送一次'), el('a', { class: 'btn btn-2', href: '#home' }, '回今日值班'))); return; }
    if (!s.ok) { area.replaceChildren(msg(s.error.message, 'error'), el('a', { class: 'btn btn-2', href: '#home' }, '回今日值班')); return; }
    S.boot = null;
    report(key, C, log, s.data);
  }

  show(el('p', { class: 'crumb' }, el('a', { href: '#home', text: '今日值班' }), ' ／ 任務進行中'),
    el('h1', { text: C.title }),
    single ? el('p', { class: 'badge-single', text: '單一藥師審查' }) : null,
    el('div', { class: 'play' },
      el('section', { class: 'folder', 'aria-labelledby': 'h-folder' }, el('h2', { id: 'h-folder', text: '病人資料夾' }), folder,
        el('h3', { text: '行動紀錄' }), tl, meter),
      area));
  draw();
}

function report(key, C, log, res) {
  const sc = { result: res.result };
  const d = G().debrief(C, log);
  const det = res.star_detail || G().stars(C, log, sc);
  const n = typeof res.stars === 'number' ? res.stars : det.stars;
  const crit = [
    [det.pass, '完成全部必要行動，且沒有重大錯誤'],
    [det.clean, '沒有選擇任何錯誤選項'],
    [det.thorough, '做過這個病例所有的查核']
  ];
  const next = (S.boot && S.boot.duty) || [];
  show(el('p', { class: 'crumb' }, el('a', { href: '#home', text: '今日值班' }), ' ／ 任務報告'),
    el('h1', { text: '任務報告' }),
    el('section', { class: `report r-${res.result}` },
      starsEl(n, true),
      el('p', { class: 'report-t', text: RESULT_LABEL[res.result] || res.result }),
      el('p', { class: 'muted', text: `必要行動 ${res.required_passed.length}／${res.required_passed.length + res.required_failed.length}${res.critical_triggered.length ? '｜重大錯誤 ' + res.critical_triggered.length + ' 項' : ''}${det.helped ? '｜有求助（不扣星）' : ''}` }),
      el('ul', { class: 'plain crit' }, crit.map(([ok, t]) => el('li', { class: ok ? 'ok' : 'no' }, el('span', { 'aria-hidden': 'true', text: ok ? '★ ' : '☆ ' }), el('span', { class: 'sr-only', text: ok ? '已達成：' : '未達成：' }), t)))),
    el('h2', { text: '覆盤：每一步發生了什麼' }),
    el('ol', { class: 'debrief' }, d.steps.map((x) => el('li', { class: x.critical ? 'crit' : x.miss ? 'miss' : x.help ? 'help' : '' },
      x.prompt ? el('p', { class: 'muted small', text: x.prompt }) : null,
      el('p', null, el('b', { text: x.label }), x.miss ? el('span', { class: 'tag', text: x.critical ? '重大錯誤' : '可改進' }) : null),
      x.feedback ? el('p', { class: 'consequence', text: x.feedback }) : null,
      x.alternatives.length ? el('p', { class: 'alt' }, '當下可以改做：', x.alternatives.join('；')) : null))),
    d.first_miss >= 0 ? msg(`關鍵轉折在第 ${d.first_miss + 1} 步。再挑戰時，先查核相關資料再判斷。`) : null,
    C.key ? el('details', { class: 'answer' }, el('summary', { text: '看參考答案與依據' }),
      el('p', { class: 'muted', text: '必要行動' }), el('ul', null, (C.key.required || []).map((t) => el('li', { text: t }))),
      (C.key.acceptable || []).length ? [el('p', { class: 'muted', text: '可接受的其他做法' }), el('ul', null, C.key.acceptable.map((t) => el('li', { text: t })))] : null,
      (C.key.critical || []).length ? [el('p', { class: 'muted', text: '重大錯誤' }), el('ul', null, C.key.critical.map((t) => el('li', { text: t })))] : null,
      (C.sources || []).length ? [el('p', { class: 'muted', text: '依據' }), el('ul', null, C.sources.map((t) => el('li', { text: typeof t === 'string' ? t : (t.name || JSON.stringify(t)) })))] : null) : null,
    el('div', { class: 'extras', id: 'report-extras' }),
    el('div', { class: 'btnrow' },
      C.__unseen ? null : el('a', { class: 'btn', href: `#case/${encodeURIComponent(key)}` }, n < 3 ? '再挑戰拿更多星' : '再練一次'),
      el('a', { class: 'btn btn-2', href: '#explore' }, '回地圖'),
      el('a', { class: 'btn btn-2', href: '#home' }, next.length ? '下一個值班任務' : '回今日值班')),
    el('p', { class: 'muted small', text: '這是練習回饋，不是考核。系統會依結果排定複習時間。' }));
  const ex = document.getElementById('report-extras');
  if (ex && res.attempt_id) reportExtras(ex, res.attempt_id, key);
}

/* ---------- R2：未見挑戰入口、任務卡、分享、回報；教師劇場（C06） ---------- */
function unseenSection(b) {
  if (!b.features || !b.features.unseen || !(b.unseen || []).length) return null;
  return el('section', { 'aria-labelledby': 'h-unseen' }, el('h2', { id: 'h-unseen', text: '未見挑戰' }),
    el('p', { class: 'muted small', text: '您已完成相關練習，可挑戰一題沒看過的病例；每題只能挑戰一次，用來確認能否把做法用到新情境。' }),
    el('ul', { class: 'cards' }, b.unseen.map((u) => el('li', { class: 'card mission m-unseen' },
      el('p', { class: 'card-k', text: `${(u.station_ids || []).join('、')}｜${u.contrast_type === 'same_family' ? '同類型新病例' : '同學習站、不同情境'}` }),
      el('h3', { class: 'card-t', text: u.title }),
      el('a', { class: 'btn', href: `#unseen/${encodeURIComponent(u.case_key)}` }, '接受挑戰')))));
}

function taskCardSection(b) {
  const open = (b.task_cards || []).filter((t) => t.status === '進行中');
  if (!open.length) return null;
  return el('section', { 'aria-labelledby': 'h-tc' }, el('h2', { id: 'h-tc', text: '進行中的任務卡' }),
    el('ul', { class: 'plain' }, open.map((t) => el('li', { class: 'tc' }, el('span', { text: `EPA ${t.epa_id || '—'}｜${String(t.due_at).slice(0, 10)} 前回報　` }),
      ['已在工作中做到', '遇到但沒做到', '尚未遇到'].map((k) => el('button', { class: 'btn btn-2 small', type: 'button', onclick: async (ev) => {
        ev.target.disabled = true;
        const r = await authed('updateTaskCard', { task_card_id: t.task_card_id, self_report_kind: k });
        if (r && r.ok) { S.boot = null; viewHome(); }
      } }, k))))));
}

async function reportExtras(box, attemptId, key) {
  const b = S.boot || await loadBoot(true);
  const out = el('div', { 'aria-live': 'polite' });
  const row = el('div', { class: 'btnrow' },
    el('button', { class: 'btn btn-2', type: 'button', onclick: async (ev) => {
      ev.target.disabled = true;
      const r = await authed('createTaskCard', { attempt_id: attemptId });
      out.replaceChildren(r && r.ok ? msg(`已建立任務卡：請在 ${r.data.due_at.slice(0, 10)} 前，於實際工作中試做一次後回報（自填，不列入任何考核）。`) : msg((r && r.error.message) || '建立失敗', 'error'));
    } }, '建立任務卡（14 天內在工作中試做）'),
    b && b.features && b.features.share ? el('button', { class: 'btn btn-2', type: 'button', onclick: async (ev) => {
      ev.target.disabled = true;
      const r = await authed('shareAttempt', { attempt_id: attemptId });
      out.replaceChildren(r && r.ok ? el('p', null, '分享碼（7 天有效，對方登入後輸入）：', el('code', { class: 'mono', text: r.data.share_id })) : msg((r && r.error.message) || '分享失敗', 'error'));
    } }, '分享給同事') : null,
    el('details', { class: 'inline-report' }, el('summary', { text: '回報內容問題' }),
      el('div', { class: 'choices inline' }, ['內容可能有誤', '來源過期', '選項不清楚', '畫面無法操作', '其他'].map((k) => el('button', { class: 'choice small', type: 'button', onclick: async () => {
        const r = await authed('reportProblem', { kind: k, case_key: key });
        out.replaceChildren(r && r.ok ? msg('已收到回報，平台負責人會處理。') : msg('回報失敗', 'error'));
      } }, k)))));
  box.append(row, out);
}

/* ---------- 教師劇場 C06：盲觀察 → 標記事實 → 督導判斷 → 回饋 → 對照 ---------- */
const THEATER_REASONS = ['安全行為完整', '主動查證', '適時求助', '有遺漏但自行更正', '遺漏關鍵查核', '出現不安全行為', '溝通閉環', '證據不足以判斷'];
const LEVELS = ['1 只能觀察', '2 在直接督導下執行', '3 在間接督導下執行（隨時可找到督導者）', '4 獨立執行（事後檢視）', '5 可督導他人'];

async function viewTheater() {
  show(tabs('theater'), el('h1', { text: '教師劇場' }), el('p', { text: '載入中……' }));
  const r = await authed('getTeacherCase', {});
  if (!r) return;
  if (!r.ok) { show(tabs('theater'), el('h1', { text: '教師劇場' }), msg(r.error.message, 'error')); return; }
  show(tabs('theater'), el('h1', { text: '教師劇場' }),
    el('p', { class: 'lede', text: '觀看一段虛構學員的處理過程，先標記看到的事實，再判斷「下次類似任務需要的督導程度」，最後與三位教師的共識對照。這是教師自我校準練習，結果不回饋給任何學員，也不是正式信賴授權。' }),
    r.data.cases.length ? el('ul', { class: 'cards' }, r.data.cases.map((c) => el('li', { class: 'card' },
      el('p', { class: 'card-k', text: c.done ? '已完成' : '未完成' }), el('p', { text: c.summary }),
      c.single_rater ? el('p', { class: 'badge-single', text: '共識由單一教師兼任（未經三人獨立評定）' }) : null,
      el('a', { class: 'btn', href: `#theater/${encodeURIComponent(c.teacher_case_key)}` }, c.done ? '再看一次' : '進入劇場'))))
      : msg('目前沒有經三位教師獨立評定並發布的教師案例。教師案例需在控制台「教師案例」分頁完成評定、共識日與發布後才會出現。'));
}

async function viewTheaterCase(key) {
  show(tabs('theater'), el('h1', { text: '教師劇場' }), el('p', { text: '載入中……' }));
  const r = await authed('getTeacherCase', { teacher_case_key: key });
  if (!r) return;
  if (!r.ok) { show(tabs('theater'), el('h1', { text: '教師劇場' }), msg(r.error.message, 'error')); return; }
  const d = r.data;
  const facts = new Set();
  const reasons = new Set();
  const fb = new Set();
  let level = 0;
  const stepList = el('ol', { class: 'traj' }, d.trajectory.map((x) => el('li', null,
    el('label', null, el('input', { type: 'checkbox', onchange: (ev) => { if (ev.target.checked) facts.add(x.i); else facts.delete(x.i); } }), ' ', x.text,
      x.observed ? null : el('span', { class: 'tag', text: '未觀察到（只有轉述）' })))));
  const out = el('div', { 'aria-live': 'polite' });
  const lv = el('fieldset', { class: 'levels' }, el('legend', { text: '③ 下次類似任務，您會給的督導程度' }),
    LEVELS.map((t, i) => el('label', { class: 'radio' }, el('input', { type: 'radio', name: 'lv', value: String(i + 1), onchange: () => { level = i + 1; } }), ' ', t)));
  const rs = el('fieldset', null, el('legend', { text: '④ 判斷理由（可複選）' }),
    THEATER_REASONS.map((t) => el('label', { class: 'chk' }, el('input', { type: 'checkbox', onchange: (ev) => { if (ev.target.checked) reasons.add(t); else reasons.delete(t); } }), ' ', t)));
  const fbs = el('fieldset', null, el('legend', { text: '⑤ 您準備給學員的回饋包含（自評）' }),
    ['具體行為', '影響', '建議', '下次怎麼做'].map((t) => el('label', { class: 'chk' }, el('input', { type: 'checkbox', onchange: (ev) => { if (ev.target.checked) fb.add(t); else fb.delete(t); } }), ' ', t)));
  const go = el('button', { class: 'btn', type: 'button', onclick: async () => {
    if (!level) { out.replaceChildren(msg('請先選擇督導程度。', 'error')); return; }
    go.disabled = true;
    const s = await authed('submitTeacherAssessment', { teacher_case_key: key, level, reasons: [...reasons], feedback: [...fb], facts: [...facts] });
    if (!s) return;
    if (!s.ok) { out.replaceChildren(msg(s.error.message, 'error')); go.disabled = false; return; }
    const j = s.data.judge;
    const dirText = { IN: '落在可接受範圍內', ABOVE: '高於可接受範圍（給的獨立度偏高）', BELOW: '低於可接受範圍（督導偏保守）', GAP: '落在集合的缺口' }[j.direction];
    out.replaceChildren(el('section', { class: `report r-${j.in_set ? 'PASS' : 'FAIL_REQUIRED'}` },
      el('p', { class: 'report-t', text: `您的判斷：等級 ${level}｜${dirText}` }),
      el('p', { text: `三位教師的可接受集合：${j.set.join('、')}` }),
      j.dangerous_over ? msg('這段過程中有重大安全事件；給高於集合的獨立度屬於危險高估。', 'error') : null,
      el('p', { class: 'muted', text: `您標記為事實的步驟 ${s.data.facts_marked}／${d.trajectory.length}；直接觀察到的步驟 ${s.data.observed_count}。` }),
      s.data.consensus_reason ? el('p', null, el('b', { text: '共識理由：' }), s.data.consensus_reason) : null),
      el('div', { class: 'btnrow' }, el('a', { class: 'btn btn-2', href: '#theater' }, '回教師劇場')));
  } }, '送出並對照共識');
  show(tabs('theater'), el('p', { class: 'crumb' }, el('a', { href: '#theater', text: '教師劇場' }), ' ／ 觀察'),
    el('h1', { text: '教師劇場' }), el('p', { class: 'brief-lead', text: d.summary }),
    d.single_rater ? el('p', { class: 'badge-single', text: '共識由單一教師兼任' }) : null,
    el('h2', { text: '① 盲觀察　② 勾選您「直接看到」的事實' }), stepList, lv, rs, fbs, el('div', { class: 'btnrow' }, go), out);
}

/* ---------- R3：匿名彙總看板（教師／管理者）與營運看板（管理者） ---------- */
const ST_TEXT = { VALID: '', NO_DATA: '尚無資料', NOT_ENABLED: '尚未開放', IMMATURE: '資料未成熟', SUPPRESSED: '人數未達門檻，已隱藏', STALE: '資料過期' };
function boardCard(c) {
  const pct = c.status === 'VALID' && c.denominator ? Math.round(100 * c.numerator / c.denominator) : null;
  return el('li', { class: 'card kpi' }, el('p', { class: 'card-k', text: c.id }), el('h3', { class: 'card-t', text: c.title }),
    pct === null ? el('p', { class: 'kpi-v muted', text: ST_TEXT[c.status] || c.status }) : el('p', { class: 'kpi-v' }, el('b', { text: c.unit === '平均要素數' ? (c.numerator / c.denominator).toFixed(1) : `${pct}%` }), el('span', { class: 'muted', text: `　${c.numerator}／${c.denominator}｜${c.distinct_n} 人` })),
    el('p', { class: 'muted small', text: `${c.metric_version}｜${c.period}` }));
}

async function viewBoard() {
  show(tabs('board'), el('h1', { text: '匿名彙總看板' }), el('p', { text: '載入中……' }));
  const r = await authed('getOrgDashboard', {});
  if (!r) return;
  if (!r.ok) { show(tabs('board'), el('h1', { text: '匿名彙總看板' }), msg(r.error.message, 'error')); return; }
  const d = r.data;
  const sup = d.heat.filter((h) => h.status === 'SUPPRESSED').length;
  show(tabs('board'), el('h1', { text: '匿名彙總看板' }),
    el('p', { class: 'lede', text: `任何一格不同人數少於 ${d.threshold} 人即隱藏，並對同組另一格做互補隱藏，避免相減推回個人。看板不提供個人名單或排名。` }),
    el('p', { class: 'muted small', text: `期間 ${d.period}｜更新 ${d.as_of.slice(0, 16).replace('T', ' ')}｜指標版本 ${d.metric_version}` }),
    el('h2', { text: '先看安全：未見挑戰與重大錯誤' }), el('ul', { class: 'cards kpis' }, d.cards.filter((c) => /^K0[123]/.test(c.id)).map(boardCard)),
    el('h2', { text: '學習進展' }), el('ul', { class: 'cards kpis' }, d.cards.filter((c) => /^K0[456]/.test(c.id)).map(boardCard)),
    el('h2', { text: '教師劇場與任務卡' }), el('ul', { class: 'cards kpis' }, d.cards.filter((c) => /^K(0[789]|10)/.test(c.id)).map(boardCard)),
    el('h2', { text: '學習站熱度' }),
    d.heat.length ? el('table', { class: 'tbl' }, el('caption', { class: 'sr-only', text: '各學習站作答人數' }),
      el('thead', null, el('tr', null, ['學習站', '作答人數', '完成全部必要行動的人數'].map((h) => el('th', { scope: 'col', text: h })))),
      el('tbody', null, d.heat.filter((h) => h.status === 'VALID').map((h) => el('tr', null, el('th', { scope: 'row', class: 'mono', text: h.station_id }), el('td', { class: 'num', text: String(h.distinct_n) }), el('td', { class: 'num', text: String(h.pass_people) }))))) : null,
    sup ? el('p', { class: 'muted', text: `另有 ${sup} 個學習站人數未達門檻，已隱藏。` }) : null);
}

async function viewOps() {
  show(tabs('ops'), el('h1', { text: '營運看板' }), el('p', { text: '載入中……' }));
  const r = await authed('getPlatformDashboard', {});
  if (!r) return;
  if (!r.ok) { show(tabs('ops'), el('h1', { text: '營運看板' }), msg(r.error.message, 'error')); return; }
  const d = r.data;
  const cols = ['待釐清', '已安排', '再驗證', '結案'];
  show(tabs('ops'), el('h1', { text: '營運看板' }),
    el('p', { class: 'muted small', text: `發布 ${d.release_id || '—'}｜可提供練習 ${d.servable} 份、保留區 ${d.reserved} 份｜更新 ${d.as_of.slice(0, 16).replace('T', ' ')}` }),
    d.rejected.length ? el('details', null, el('summary', { text: `發布清單中未提供的病例 ${d.rejected.length} 份` }), el('ul', null, d.rejected.map((t) => el('li', { text: t })))) : null,
    el('h2', { text: 'K11 內容健康' }),
    el('p', { text: `病例共 ${d.k11.cases_total} 份：已發布 ${d.k11.published}、草稿 ${d.k11.draft}；已發布但超過複審日 ${d.k11.stale_published} 份。` }),
    el('h2', { text: 'K12 後端呼叫健康（只計到達後端的呼叫，不是全站可用性）' }),
    d.k12.card.denominator ? el('p', { text: `最近 30 日 ${d.k12.card.denominator} 次呼叫，系統錯誤 ${d.k12.card.numerator} 次；延遲分布：${Object.entries(d.k12.latency).map(([k, v]) => `${k} ${v}`).join('、')}。` }) : msg('尚無服務日誌（請在控制台執行選單 11 安裝排程，服務日誌每小時寫入）。'),
    el('h2', { text: '改善看板' }),
    el('div', { class: 'kanban' }, cols.map((c) => el('section', { class: 'kcol', 'aria-label': c }, el('h3', { text: c }),
      el('ul', { class: 'plain' }, d.kanban.filter((k) => (k.status || '待釐清') === c).map((k) => el('li', { class: 'kcard' },
        el('p', { class: 'card-k', text: `${k.action_id}｜${k.gap_code || ''}` }), el('p', { text: k.action_plan || '' }),
        el('p', { class: 'muted small', text: `負責：${k.owner_role || '—'}｜到期 ${k.due_at || '—'}｜再驗證：${k.retest_definition || '—'}` }))))))),
    el('p', { class: 'muted small', text: '改善項目在控制台「改善行動」分頁新增與更新；看板只讀。' }));
}

/* ---------- 我的紀錄與資料（告知書第八項） ---------- */
async function viewRecords() {
  const r = await authed('getProgress');
  if (!r) return;
  const rows = r.ok ? r.data.attempts : [];
  const label = { PASS: '完成全部必要行動', FAIL_CRITICAL: '重大錯誤', FAIL_REQUIRED: '必要行動未完成', INCOMPLETE: '未完成' };
  const tbl = el('table', { class: 'tbl' }, el('caption', { class: 'sr-only', text: '練習紀錄' }),
    el('thead', null, el('tr', null, el('th', { scope: 'col', text: '時間' }), el('th', { scope: 'col', text: '病例' }), el('th', { scope: 'col', text: '結果' }), el('th', { scope: 'col', text: '星等' }))),
    el('tbody', null, rows.slice().reverse().map((a) => el('tr', null, el('td', { class: 'mono', text: String(a.completed_at).slice(0, 16).replace('T', ' ') }), el('td', { text: `${a.case_id} v${a.version}` }), el('td', { text: label[a.result] || a.result }), el('td', null, starsEl(a.stars || 0))))));
  const out = el('div', { 'aria-live': 'polite' });
  show(tabs('records'), el('h1', { text: '我的紀錄與資料' }),
    rows.length ? el('div', { class: 'tblwrap' }, tbl) : el('p', { text: '尚無練習紀錄。' }),
    el('h2', { text: '匯出我的資料' }),
    el('p', { text: '下載您在本平台的全部個人資料與學習紀錄（JSON 檔）。' }),
    el('div', { class: 'btnrow' }, el('button', { class: 'btn btn-2', type: 'button', onclick: exportData }, '匯出我的資料')),
    el('h2', { text: '刪除我的資料' }),
    el('p', { text: '立即刪除您的帳號代碼、學習紀錄與登入紀錄，無法復原。刪除後如要再使用，需重新登入並同意告知書（仍須在授權名單內）。' }),
    el('div', { class: 'btnrow' }, el('button', { class: 'btn danger', type: 'button', onclick: () => deleteData(out) }, '刪除我的資料')),
    out,
    el('div', { class: 'btnrow' }, el('button', { class: 'btn btn-2', type: 'button', onclick: logout }, '登出')));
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
