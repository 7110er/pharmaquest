/* 紙島連線：登入（授權碼＋PKCE＋nonce）、領關卡包、送出逐步操作、分享與便條、簽核、我的資料
 * - 權杖只放在記憶體，重新整理就登出。走法存在這支手機，綁定本人的不可逆短代號；換人登入不送也不顯示。
 * - 失敗時關上：前後端版本不同、後端沒開放、告知書內容對不上，一律不提供登入，只能玩示範站。
 */
(() => {
'use strict';
const AUTH = 'https://accounts.google.com/o/oauth2/v2/auth', PUB = globalThis.PQISLES || null, WEEK_MS = 7 * 864e5, STASH = 'pq3@';
const demo = () => (globalThis.PQISLES || PUB || { demo: {} }).demo;
let cfg = null, info = null, doc = null, status = '正在連線……', busy = false;   // status 空白＝可以登入
let token = null, me = null, role = null, data = null, signs = null, X = null, panel = null, outEl = null;
let shaOf = {}, viewOf = {}, packs = {}, flushing = null, tries = 0, timer = 0, shared = null, leftover = '';

/* ---------- 後端 ---------- */
const rid = () => crypto.randomUUID().replace(/-/g, '').slice(0, 24);
async function api(action, payload) {
  let res;
  try { res = await fetch(cfg.backend_url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', redirect: 'follow', cache: 'no-store', body: JSON.stringify({ api_version: '1', action, request_id: rid(), payload: payload || {} }) }); }
  catch (e) { return { ok: false, error: { code: 'ERR_NETWORK', message: '連不上網路，等一下再試' } }; }
  try { const j = await res.json(); if (j && (j.ok || (j.error && j.error.code))) return j; } catch (e) { /* 下面一起處理 */ }
  return { ok: false, error: { code: 'ERR_NETWORK', message: '伺服器回應異常，等一下再試' } };
}
async function authed(action, payload) {
  if (!token) return { ok: false, error: { code: 'ERR_SESSION', message: '請先到設定頁登入' } };
  const used = token, r = await api(action, Object.assign({ session_token: token }, payload || {}));
  if (!r.ok && used === token && /^ERR_(SESSION|ACCOUNT_DISABLED|NOT_AVAILABLE|NEED_CONSENT)/.test(r.error.code)) expire(r.error.message);
  return r;
}
// 登入逾時或後端關閉：收起權杖，這支手機上的紀錄留著，同一個人再登入會補送
function expire(why) { token = null; role = null; data = null; signs = null; packs = {}; shared = null; if (info && /還沒開放|核准後才開放|後端沒有|還沒建立/.test(why || '')) status = why; paint(why); }

/* ---------- 開啟時：設定檔 → 後端狀態 → 告知書 ---------- */
const json = p => fetch(p, { credentials: 'omit', cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(p); return r.json(); });
async function noticeDoc(v) {   // 使用中（已核准）的那一版；新版還沒核准時，從留存的舊版拿
  const cur = await json('data/appendix_a.json');
  if (String(cur.version) === String(v)) return cur;
  if (/^\d{1,3}$/.test(String(v))) try { const old = await json(`data/notices/${v}.json`); if (String(old.version) === String(v)) return old; } catch (e) { /* 沒有留存 */ }
  return { missing: `使用中的告知書是第 ${v} 版，網頁上只有第 ${cur.version} 版，內容對不上，所以先暫停登入。請通知藥劑科。` };
}
async function connect() {
  status = '正在連線……'; paint();
  try {
    cfg = await json('data/site_config.json');
    if (new URLSearchParams(location.search).get('env') === 'test') { cfg.backend_url = cfg.test_backend_url; cfg.test = true; }
    if (!cfg.backend_url) { status = '後端還沒設定，現在只能玩示範站。'; return paint(); }
    const r = await api('publicInfo', {});
    if (!r.ok) { status = r.error.message; info = null; return paint(); }
    info = r.data;
    if (info.build !== cfg.build) status = `網頁和伺服器的版本不同（${cfg.build}／${info.build || '不明'}），先暫停登入。請重新整理；一直這樣的話，請通知藥劑科。`;
    else if (!info.login_open || !info.privacy) status = '登入還沒開放。現在可以先玩示範站。';
    else if (!info.isles || !info.isles.open) status = `${(info.isles && info.isles.why) || '紙島還沒開放'}。現在可以先玩示範站。`;
    else { doc = await noticeDoc(info.privacy.notice_version); status = doc.missing || ''; }
  } catch (e) { status = '資料載入失敗，請重新整理。'; info = null; }
  paint();
}

/* ---------- 登入（與病例練習頁同一套流程） ---------- */
const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const rand43 = () => b64(crypto.getRandomValues(new Uint8Array(32)));
const s256 = async v => b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))));
const waitForCode = state => new Promise((ok, no) => {
  const bc = 'BroadcastChannel' in globalThis ? new BroadcastChannel('pharmaquest-oauth') : null;
  const end = () => { clearTimeout(tm); removeEventListener('message', on); if (bc) bc.close(); };
  const got = m => { if (!m || m.type !== 'pq-oauth' || m.state !== state) return; end(); ok(m); };
  const on = ev => { if (ev.origin === location.origin) got(ev.data); };
  const tm = setTimeout(() => { end(); no(new Error('等 Google 回應太久了，請再按一次')); }, 180000);
  addEventListener('message', on); if (bc) bc.onmessage = ev => got(ev.data);
});
async function login(agreed, invite, say) {
  if (busy) return; busy = true; say('正在打開 Google 登入視窗……');
  const pop = open('about:blank', 'pq-login', 'width=480,height=640');
  try {
    if (!pop) throw new Error('瀏覽器擋住了登入視窗，請允許這個網站開新視窗，再按一次');
    const state = rand43(), nonce = rand43(), verifier = rand43(), ch = await api('authChallenge', { state, nonce });
    if (!ch.ok) throw new Error(ch.error.message || '現在不能登入');
    pop.location.href = `${AUTH}?${new URLSearchParams({ client_id: ch.data.client_id, redirect_uri: ch.data.redirect_uri, response_type: 'code', scope: 'openid email', state, nonce, code_challenge: await s256(verifier), code_challenge_method: 'S256', prompt: 'select_account' })}`;
    const m = await waitForCode(state);
    if (m.error || !m.code) throw new Error('Google 那邊沒有完成登入，請再按一次');
    const p = { code: m.code, state, code_verifier: verifier };
    if (agreed) p.consent_version = String(doc.version);
    if (invite) p.invite_code = invite;
    const r = await api('login', p);
    if (!r.ok) throw new Error({ ERR_NEED_CONSENT: '請先看過告知書，勾選「我已閱讀並同意」再登入。', ERR_INVITE_INVALID: '第一次登入要有邀請碼，請向藥劑科索取。', ERR_NOT_AUTHORIZED: '這個 Google 帳號不在授權名單，請換一個帳號，或找藥劑科。', ERR_ACCOUNT_DISABLED: '這個帳號已經停用，請找藥劑科。' }[r.error.code] || r.error.message || '登入失敗，請再試一次');
    token = r.data.session_token;
    const q = await authed('getIsles');
    if (!q.ok) { token = null; throw new Error(q.error.message); }
    adopt(q.data);
    if (teacher()) loadSigns();
    paint(); if (X.at() === 'set') X.go('set');
    flush();
  } catch (e) { try { pop && pop.close(); } catch (x) { /* 忽略 */ } say(e.message); }
  finally { busy = false; }
}
const teacher = () => !!token && /^(教師|管理者)$/.test(role || '');

/* ---------- 這支手機的紀錄：綁定本人、合併伺服器紀錄 ---------- */
const fresh = set => ({ runs: [], card: {}, task: {}, day: {}, n: {}, ends: {}, first: 1, set: set || {} });
const store = f => { try { return f(localStorage); } catch (e) { return null; } };
const stashKeys = () => store(ls => Object.keys(ls).filter(k => k.startsWith(STASH))) || [];
function sweep() { stashKeys().forEach(k => { let t = 0; try { t = JSON.parse(localStorage.getItem(k)).t; } catch (e) { /* 壞掉的直接清 */ } if (!(Date.now() - t < WEEK_MS)) store(ls => ls.removeItem(k)); }); }
function adopt(d) {
  const DB = X.DB; data = d; role = d.role; me = d.who; tries = 0;
  if (DB.d.who && DB.d.who !== me) { store(ls => ls.setItem(STASH + DB.d.who, JSON.stringify({ t: Date.now(), d: DB.d }))); X.drop(); DB.d = fresh(DB.d.set); }   // 換人：前一位的先收起來，7 天內本人再登入才拿出來
  const old = store(ls => JSON.parse(ls.getItem(STASH + me) || 'null'));
  if (old && old.d && old.d.runs) { const seen = new Set(old.d.runs.map(r => r.id)); old.d.runs.push(...DB.d.runs.filter(r => !seen.has(r.id))); DB.d = Object.assign(fresh(DB.d.set), old.d, { set: DB.d.set }); store(ls => ls.removeItem(STASH + me)); }
  const D = DB.d; D.who = me; D.good = D.good || {};
  for (const [id, m] of Object.entries(d.mine || {})) {
    const e = D.ends[id] = D.ends[id] || {}; m.ends.forEach(k => { e[k] = 1; });
    if (m.ok) D.good[id] = 1;
    const day = Math.floor(Date.parse(m.day + 'T00:00:00Z') / 864e5); if (!(D.card[id] <= day)) D.card[id] = day;
  }
  const S = { '試試': 0, '做到了': 1, '遇到了，還沒做到': 2, '還沒遇到': 3 };
  (d.tasks || []).forEach(t => { if (t.state in S && !D.task[t.station] && !(D.tq && D.tq[t.station])) D.task[t.station] = { wk: t.week, s: S[t.state] }; });
  DB.save();
}
function wipePhone() { stashKeys().forEach(k => store(ls => ls.removeItem(k))); X.drop(); X.DB.wipe(); me = null; shaOf = {}; viewOf = {}; packs = {}; clearTimeout(timer); }

/* ---------- 送出：一次一局；斷網或擠的時候隔 5 到 25 秒再試 ---------- */
const waiting = () => X.DB.d.runs.filter(r => r.u && r.who === me);
const RETRY = /^ERR_(NETWORK|BUSY|SYSTEM|SESSION|NOT_AVAILABLE|DAILY_CAP|RATE_LIMITED|NEED_CONSENT|ACCOUNT_DISABLED)/;
function flush() { return flushing || (flushing = flush_().finally(() => { flushing = null; paint(); })); }
async function flush_() {
  const DB = X.DB;
  DB.d.runs.forEach(r => { if (r.u && Date.now() - r.at > WEEK_MS) { delete r.u; r.x = '過了七天，沒有存到'; } });
  if (!token || !me) return DB.save();
  for (const [id, state] of Object.entries(DB.d.tq || {})) { const r = await authed('setIsleTask', { station: id, state }); if (!r.ok && RETRY.test(r.error.code)) return again(); if (DB.d.tq && DB.d.tq[id] === state) delete DB.d.tq[id]; DB.save(); }
  for (const r of waiting()) {
    const who = me, a = await authed('submitRun', { station: r.st, seed: r.seed, opt: r.opt || {}, log: r.log, sim_sha: r.sha, idempotency_key: r.id, rewound: !!r.rw, daily: !!r.daily });
    if (who !== me) return;   // 送到一半登出或換人
    if (a.ok) { r.sid = a.data.run_id; if (a.data.state !== '核算') r.x = a.data.message; delete r.u; tries = 0; }
    else if (RETRY.test(a.error.code)) { if (!/DAILY_CAP|RATE_LIMITED/.test(a.error.code)) again(); return; }
    else { delete r.u; r.x = a.error.message || '沒有存到'; }
    DB.save();
  }
}
function again() { clearTimeout(timer); if (token && tries++ < 5) timer = setTimeout(flush, 5000 + Math.random() * 20000); }

/* ---------- 關卡包：以 blob 載入，不用 eval ---------- */
function runPack(js) {
  return new Promise((ok, no) => {
    const u = URL.createObjectURL(new Blob([js], { type: 'text/javascript;charset=utf-8' })), n = document.createElement('script');
    const end = f => () => { URL.revokeObjectURL(u); n.remove(); f(new Error('load')); };
    n.onload = end(ok); n.onerror = end(no); n.src = u; document.head.append(n);
  });
}
async function pack_(isle) {
  const r = await authed('getPack', teacher() ? { isle, review: true } : { isle });
  if (!r.ok) return r.error.message || '這座島現在拿不到，請再試一次。';
  try { await runPack(r.data.js); } catch (e) { return '這座島的紙打不開，請重新整理再試。'; }
  if (!token) return '登入已經結束，請重新登入。';
  if (Object.keys(r.data.sha).some(id => !X.ST[id] || !X.VIEW[id])) return '這座島的紙不完整，請重新整理再試。';
  Object.assign(shaOf, r.data.sha); Object.assign(viewOf, r.data.view_sha); return true;
}
const find = id => data && data.stations.find(x => x.id === id);

const NET = {
  get meta() { return data ? data.stations : (globalThis.PQISLES || {}).meta; },
  get role() { return token ? role : null; },
  get teacher() { return teacher(); },
  get signs() { return signs; },
  can: id => { const f = find(id); return f ? f.open : id in demo(); },
  why: id => { const f = find(id); return f ? f.why || '這一站現在沒有開放' : status && status !== '正在連線……' ? '還沒開放' : '登入後開放'; },
  signed: id => !!(find(id) || {}).signed,
  async pack(isle) {
    if (!token) return status || '登入後開放。請到設定頁登入。';
    if (packs[isle] === true) return true;
    const p = packs[isle] || (packs[isle] = pack_(isle)), r = await p;
    if (packs[isle] === p) packs[isle] = r === true ? true : undefined;
    return r;
  },
  // 沒登入走的（示範站）不記名、不送；登入後走的才綁定本人
  submit(r) {
    if (!me) return;
    r.who = me; r.sha = shaOf[r.st] || demo()[r.st]; r.u = 1;
    if (X.DB.d.runs.some(x => x !== r && x.st === r.st && x.seed === r.seed && x.at < r.at)) r.rw = 1;
    X.DB.d.who = me; X.DB.save(); return flush();
  },
  task(id, state) { if (!me) return; const D = X.DB.d; (D.tq = D.tq || {})[id] = state; X.DB.save(); return flush(); },
  async share(r) {
    if (r.who !== me || !me) return { ok: false, msg: '這一局是登入前走的，沒有送出，不能分享。登入後再走一次就可以。' };
    if (!r.sid && r.u) await flush();
    if (!r.sid) return { ok: false, msg: r.x || '這一局還沒送到，連上網路再試一次。' };
    const a = await authed('shareRun', { run_id: r.sid });
    return a.ok ? { ok: true, code: a.data.share_id } : { ok: false, msg: a.error.message };
  },
  async unshare(code) { const a = await authed('revokeRunShare', { share_id: code }); return a.ok; },
  async report(id, kind, P) {
    const seed = P ? P.seed : 0, line = `這行字可以複製給藥劑科：${id}#${seed} ${kind}`;
    if (!token) return `還沒登入，沒有自動送出。${line}`;
    const a = await authed('reportIsle', { station: id, kind, seed });
    return a.ok ? '收到了，謝謝。藥劑科會看這一站。' : `${a.error.message}。${line}`;
  },
  get sign() { return teacher() ? sign : undefined; },
  teachPage, setPanel,
  bind(x) { X = x; sweep(); X.DB.d.runs.forEach(r => { if (r.u && Date.now() - r.at > WEEK_MS) { delete r.u; r.x = '過了七天，沒有存到'; } }); },
  start() { return connect(); }
};

/* ---------- 簽核 ---------- */
async function loadSigns() { const a = await authed('getRuleSigns'); if (a.ok) signs = a.data.signs; }
async function sign(id, v, name, comment) {
  if (!name) return '請先填姓名。';
  // 簽的是「現在看到的這一版」：規則和畫面的指紋都要送
  if (!viewOf[id]) { const r = await NET.pack(X.M(id).isle); if (r !== true) return r; }
  if (!shaOf[id] || !viewOf[id]) return '這一站現在關著，不能簽。';
  const a = await authed('signRule', { station: id, verdict: v, name, comment, sim_sha: shaOf[id], view_sha: viewOf[id] });
  if (!a.ok) return a.error.message;
  if (signs) signs[id] = { state: a.data.state, list: a.data.list };
  return `收到「${v}」。目前：${a.data.state}。`;
}

/* ---------- 設定頁的登入區 ---------- */
function setPanel() { panel = X.el('div', { class: 'sheet', id: 'net' }); paint(); return panel; }
function paint(why) {
  if (why) leftover = why;
  if (!panel || !X) return;
  if (token && data && panel.querySelector('input')) return;   // 正在輸入「刪除」，背景送出完成時不要重畫
  const { el, B, note } = X, out = outEl = el('div', { 'aria-live': 'polite' }), say = m => outEl.replaceChildren(note(m));
  const more = el('p', {}, el('a', { href: 'learn.html' }, '病例練習'), '　', el('a', { href: 'index.html' }, '公開示範'));
  if (token && data) return panel.replaceChildren(...inside(out, say).flat(), out, more);
  if (status) return panel.replaceChildren(el('h3', { text: '登入' }), note(status), /連線……|還沒|暫停/.test(status) ? '' : B('再連一次', connect, 'white'), more);
  const agree = el('input', { type: 'checkbox', id: 'agree' }), list = info.login_mode === '授權名單', inv = el('input', { type: 'text', id: 'invite', autocomplete: 'off', maxlength: 40 }), rw = String(info.privacy.reply_workdays || '');
  const fill = x => x.replace('{contact_email}', info.privacy.contact_email).replace('{reply_workdays}', /^\d+$/.test(rw) ? `其他一般詢問於 ${rw} 個工作天內回覆。` : rw);
  panel.replaceChildren(el('h3', { text: '登入' }), leftover ? note(leftover) : '', cfg.test ? note('這是試玩環境，資料和正式的分開。') : '',
    el('p', { class: 'w', text: '登入後八座島都能玩，走過的站換手機也看得到。' }),
    el('div', { class: 'notice-doc', tabindex: 0, role: 'region', 'aria-label': '告知暨同意書全文' }, el('h4', { text: doc.title }), el('p', { text: doc.intro }), el('ol', {}, doc.items.map(x => el('li', { text: fill(x) })))),
    el('label', { class: 'agree' }, agree, el('span', { text: `我已閱讀並同意上面的告知書（第 ${doc.version} 版）` })),
    list ? el('p', { class: 'dim', text: '請用藥劑科授權名單裡的 Google 帳號。' }) : el('label', { class: 'field' }, '邀請碼（第一次登入才需要）', inv),
    B('以 Google 帳號登入', () => { leftover = ''; login(agree.checked, inv.value.trim(), say); }, 'lime'), out, more);
}
function inside(out, say) {
  const { el, B, note } = X, u = waiting().length, lost = X.DB.d.runs.filter(r => r.who === me && r.x).length;
  const name = id => { const m = X.M(id); return m.n ? `${X.ISLES[m.isle - 1].n}｜${m.n}` : ''; };
  return [el('h3', { text: `已登入（${role}）` }),
    data.mode === '演練' ? el('p', { class: 'gate soft', text: '現在是演練：內容還沒有全部經過藥師簽核，不能拿來決定真正病人的用藥。' }) : '',
    (data.notes || []).slice().reverse().map(n => el('div', { class: 'memo' }, el('b', { text: `帶教的人留的便條${n.is_new ? '（新）' : ''}　${n.day}　${name(n.station)}` }), el('p', { class: 'w', text: n.text }))),
    u ? el('p', {}, `還有 ${u} 局沒送出。`, B('現在送', async () => { tries = 0; await flush(); }, 'white small')) : el('p', { class: 'dim', text: '走過的都送到了。' }),
    lost ? el('p', { class: 'dim', text: `有 ${lost} 局沒有存到或沒有核算，走法還留在這支手機。` }) : '',
    el('p', { class: 'dim', text: data.light.status === 'VALID' ? `科內燈塔：這週一起點亮約 ${data.light.runs} 盞。` : '科內燈塔：這週滿十位不同的人才會亮。' }),
    el('p', { class: 'row' }, B('航海圖', () => X.go('map'), 'lime'), B('匯出我的資料', () => exportMine(say), 'white'), B('登出', () => logout(say), 'white'), B('刪除我的資料', () => askDelete(out), 'white')),
    el('p', { class: 'dim', text: '登出會把這支手機上的走法一起清掉；送到的紀錄還在，下次登入就回來。' })];
}
async function exportMine(say) {
  const r = await authed('exportMyData'); if (!r.ok) return say(r.error.message);
  const u = URL.createObjectURL(new Blob([JSON.stringify(r.data, null, 1)], { type: 'application/json' })), a = X.el('a', { href: u, download: `藥師里程島_我的資料_${String(r.data.exported_at).slice(0, 10)}.json` });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000);
}
let sureOut = 0;
async function logout(say) {
  if (waiting().length) await flush();
  if (!token) return;
  if (waiting().length && !sureOut) { sureOut = 1; return say(`還有 ${waiting().length} 局沒送到，現在登出就沒有了。要登出請再按一次。`); }
  sureOut = 0; const t = token; token = null; role = null; data = null; signs = null; shared = null; leftover = '已登出，這支手機上的走法也清掉了。';
  wipePhone(); api('logout', { session_token: t }); X.go('set');
}
function askDelete(out) {
  const { el, B, note } = X, i = el('input', { type: 'text', autocomplete: 'off', maxlength: 8 }), m = el('div', {});
  out.replaceChildren(el('label', { class: 'field' }, '帳號代碼、所有紀錄、分享與便條會立刻刪除，救不回來。要刪除請輸入「刪除」：', i), B('確定刪除', async () => {
    if (i.value.trim() !== '刪除') return m.replaceChildren(note('請輸入「刪除」兩個字。'));
    const r = await authed('deleteMyData', { confirm: 'DELETE' });
    if (!r.ok) return m.replaceChildren(note(r.error.message));
    token = null; role = null; data = null; signs = null; shared = null; leftover = '您的資料已經刪除，這支手機上的也清掉了。'; wipePhone(); X.go('set');
  }, 'white'), m); i.focus();
}

/* ---------- 帶教的人 ---------- */
function teachPage(page) {
  const { el, B, note } = X, i = el('input', { type: 'text', autocomplete: 'off', maxlength: 14, placeholder: '例如 K7Q2-9MXT' }), out = el('div', { 'aria-live': 'polite' }), board = el('div', {});
  const show = () => {
    if (!shared) return; const m = X.M(shared.station), tx = el('textarea', { maxlength: 200, rows: 3, placeholder: '一次談一件事。先寫看到的，再問他怎麼想。不要寫病人資料。' }), res = el('div', { 'aria-live': 'polite' });
    out.replaceChildren(el('div', { class: 'sheet' }, el('p', { class: 'k', text: `${X.ISLES[m.isle - 1].n}｜${m.n}` }), el('p', { class: 'w', text: `走到「${shared.end.t}」，共 ${shared.log.length} 步。畫面不會顯示他是誰。` }),
      B('看重播', () => X.go('play', shared.station, { seed: shared.seed, opt: shared.opt, watch: shared.log, back: () => X.go('teach') }), 'lime'),
      el('label', { class: 'field' }, '留一張便條（200 字內，他下次登入會看到）', tx),
      B('貼上去', async () => { const r = await authed('addRunNote', { share_id: shared.share_id, text: tx.value }); if (r.ok) tx.value = ''; res.replaceChildren(note(r.ok ? '貼好了。' : r.error.message)); }, 'white'), res));
  };
  page.append(el('div', { class: 'sheet' }, el('h3', { text: '看同仁的重播' }), el('label', { class: 'field' }, '他給您的號碼', i),
    B('打開', async () => { const r = await authed('openSharedRun', { share_id: i.value }); if (!r.ok) return out.replaceChildren(note(r.error.message)); shared = r.data; show(); }, 'blue')), out,
  el('div', { class: 'sheet' }, el('h3', { text: '科內彙整' }), el('p', { class: 'dim', text: '不記名，只算每題第一次走過的。每週第一次打開時算一次，整週看到同一份；人數取 5 的倍數。滿十位不同的人才顯示；另一邊不到十位時，只顯示總人數。' }), el('p', { class: 'gate soft', text: '這些是同仁在自己手機上走的，不能當成效證據。' }), B('打開彙整', async () => {
    const r = await authed('getIsleBoard'); if (!r.ok) return board.replaceChildren(note(r.error.message));
    const a = r.data.stations.filter(x => x.status === 'VALID');
    board.replaceChildren(el('p', { class: 'dim', text: `這一份是 ${r.data.made_on} 算的，下週一以後第一次打開時更新。` }), a.length ? el('table', { class: 'board' }, el('thead', {}, el('tr', {}, ['站', '走過', '顧到', '最常走到'].map(x => el('th', { scope: 'col', text: x })))), el('tbody', {}, a.map(x => el('tr', {}, el('td', { text: X.M(x.station).n }), el('td', { text: `約 ${x.people} 人` }), el('td', { text: x.ok_people === null ? '人數不足' : `約 ${x.ok_people} 人` }), el('td', { text: x.top_end || '人數不足' }))))) : note('算的時候還沒有任何一站滿十位。'));
  }, 'white'), board),
  el('p', { class: 'row' }, B('規則卡審核', () => X.go('rule'), 'white'), B('早會', () => X.go('meet'), 'white')));
  show();
}

globalThis.PQNET = NET;
})();
