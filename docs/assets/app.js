// 藥師里程島 R0 公開示範：地圖（EPA 群島／能力航線）、清單、圖鑑、搜尋、使用前請先閱讀
// 規則：所有文字以 textContent 寫入；外部連結只允許 https；不使用任何瀏覽器儲存空間；不呼叫後端。
import { renderArchipelago, renderCompetencyGrid, renderCompetencyCards, DOMAIN_STYLE } from './map.js';

const NARROW = '(max-width: 640px)';

const state = { catalog: null, appendixB: null };
const $view = () => document.getElementById('view');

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

function safeHref(url) {
  try { const u = new URL(url); return u.protocol === 'https:' ? u.href : null; } catch { return null; }
}

function officialLink(kind, label) {
  const href = safeHref(state.catalog.official_links[kind]);
  if (!href) return el('span', { class: 'muted', text: '官方連結待補' });
  return el('a', { href, target: '_blank', rel: 'noopener noreferrer', class: 'ext' }, label || '臺灣臨床藥學會官方公告', el('span', { class: 'sr-only', text: '（另開新視窗）' }));
}

const compByCode = () => Object.fromEntries(state.catalog.competencies.map((c) => [c.code, c]));
const epaById = () => Object.fromEntries(state.catalog.epas.map((e) => [e.epa, e]));

function summaryPlaceholder() {
  return el('p', { class: 'summary-off' }, '摘要：臺灣臨床藥學會書面授權前不顯示。請參閱官方公告原文。');
}

function draftBanner() {
  return el('p', { class: 'notice', role: 'note' }, state.catalog.notice);
}

function setNav(name) {
  document.querySelectorAll('[data-nav]').forEach((a) => {
    if (a.dataset.nav === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const [pathPart, query = ''] = h.split('?');
  const parts = pathPart.split('/').filter(Boolean);
  return { route: parts[0] || 'map', sub: parts[1] || '', params: new URLSearchParams(query) };
}

/* ---------------- 地圖 ---------------- */
function viewMap(params) {
  const mode = params.get('view') === 'competency' ? 'competency' : 'epa';
  const root = el('section', { class: 'view-map', 'aria-labelledby': 'h-map' });
  root.append(el('h1', { id: 'h-map', text: '里程島地圖' }));
  root.append(el('p', { class: 'lede' }, '臺灣藥師 8 項 EPA 與 15 項次核心能力交會成 55 個學習站。公開示範只能瀏覽；已開放的練習病例需登入「病例練習」，登入後地圖會標示可練習與已完成的站。'));
  const tabs = el('div', { class: 'seg', role: 'group', 'aria-label': '地圖視角' },
    el('a', { href: '#/map?view=epa', class: 'seg-btn', 'aria-current': mode === 'epa' ? 'page' : null }, 'EPA 群島'),
    el('a', { href: '#/map?view=competency', class: 'seg-btn', 'aria-current': mode === 'competency' ? 'page' : null }, '能力航線'));
  root.append(tabs);
  const stage = el('div', { class: 'map-stage' });
  const panel = el('aside', { class: 'map-panel', 'aria-live': 'polite', 'aria-label': '選取內容' });
  panel.append(el('p', { class: 'muted', text: mode === 'epa' ? '點選或以 Tab 選取一座島，查看其學習站。' : '點選任一格，查看該站所屬 EPA 與能力。' }));
  const narrow = window.matchMedia(NARROW).matches;
  // 手機：選取後把面板捲到眼前並移入焦點（RQ-023），不必捲過整張地圖
  const reveal = () => { if (window.matchMedia(NARROW).matches) { panel.scrollIntoView({ block: 'start' }); const h = panel.querySelector('h2'); if (h) h.focus({ preventScroll: true }); } };
  if (mode === 'epa') {
    stage.append(renderArchipelago(state.catalog, (epa) => { showEpaPanel(panel, epa); reveal(); }, { compact: narrow }));
  } else if (narrow) {
    stage.append(renderCompetencyCards(state.catalog, (sid) => { showStationPanel(panel, sid); reveal(); }));
  } else {
    stage.append(renderCompetencyGrid(state.catalog, (sid) => showStationPanel(panel, sid)));
  }
  root.append(el('div', { class: 'map-wrap' }, stage, panel));
  root.append(legend(mode));
  root.append(draftBanner());
  return root;
}

function legend(mode) {
  const box = el('div', { class: 'legend', 'aria-label': '圖例' });
  Object.entries(DOMAIN_STYLE).forEach(([k, v]) => box.append(el('span', { class: 'lg' }, el('i', { class: `sw ${v.cls}`, 'aria-hidden': 'true' }), `${v.label}（${k}）`)));
  if (mode === 'epa') box.append(el('span', { class: 'lg' }, el('i', { class: 'sw flag', 'aria-hidden': 'true' }), '第 1 批預定開放站'));
  else box.append(el('span', { class: 'lg' }, el('i', { class: 'sw empty', 'aria-hidden': 'true' }), '非對應（公版未將此能力對應到該 EPA）'));
  return box;
}

function stationRow(s) {
  const comp = compByCode()[s.competency];
  return el('li', { class: 'st-row' },
    el('a', { class: 'mono', href: `#/station/${s.station_id}`, text: s.station_id }),
    el('span', { text: `${comp.code} ${comp.name}` }),
    el('span', { class: 'chip', text: `第 ${s.release_batch} 批・準備中` }));
}

function showEpaPanel(panel, epaId) {
  const e = epaById()[epaId];
  const sts = state.catalog.stations.filter((s) => s.epa === epaId);
  panel.replaceChildren(
    el('h2', { text: `EPA ${e.epa}　${e.title}` }),
    el('p', { class: 'kv' }, `任務步驟 ${e.task_step_count} 項｜對應次核心能力 ${e.competency_count} 項`),
    summaryPlaceholder(),
    el('ul', { class: 'st-list' }, sts.map(stationRow)),
    el('p', null, officialLink('epas', 'EPA 公版官方公告')));
  panel.querySelector('h2').setAttribute('tabindex', '-1');
}

function showStationPanel(panel, sid) {
  const s = state.catalog.stations.find((x) => x.station_id === sid);
  const e = epaById()[s.epa];
  const c = compByCode()[s.competency];
  panel.replaceChildren(
    el('h2', { class: 'mono', text: s.station_id }),
    el('dl', { class: 'dl' },
      el('dt', { text: 'EPA' }), el('dd', { text: `${e.epa}　${e.title}` }),
      el('dt', { text: '次核心能力' }), el('dd', { text: `${c.code}　${c.name}` }),
      el('dt', { text: '預定批次' }), el('dd', { text: `第 ${s.release_batch} 批` }),
      el('dt', { text: '狀態' }), el('dd', { text: '公開示範不顯示練習；登入「病例練習」可見已開放病例' })),
    el('p', null, el('a', { href: `#/station/${s.station_id}`, text: '學習站詳細頁' })),
    summaryPlaceholder(),
    el('p', null, officialLink('epas', 'EPA 公版官方公告')));
  panel.querySelector('h2').setAttribute('tabindex', '-1');
}

/* ---------------- 學習站詳細頁（RQ-025、RQ-027 直達） ---------------- */
function viewStation(sid) {
  const s = state.catalog.stations.find((x) => x.station_id === sid);
  if (!s) return viewNotFound(`找不到學習站「${sid}」。`);
  const e = epaById()[s.epa];
  const c = compByCode()[s.competency];
  const ms = state.catalog.milestones.filter((m) => m.competency === s.competency);
  const root = el('section', { 'aria-labelledby': 'h-st' });
  root.append(el('p', { class: 'crumb' }, el('a', { href: '#/list', text: '學習站清單' }), ' ／ ', s.station_id));
  root.append(el('h1', { id: 'h-st', class: 'mono', text: s.station_id }));
  root.append(el('dl', { class: 'dl' },
    el('dt', { text: 'EPA' }), el('dd', null, el('a', { href: `#/codex/epa?focus=epa-${e.epa}`, text: `EPA ${e.epa}　${e.title}` })),
    el('dt', { text: '次核心能力' }), el('dd', null, el('a', { href: `#/codex/comp?focus=comp-${c.code}`, text: `${c.code}　${c.name}` })),
    el('dt', { text: '相關里程碑' }), el('dd', null, el('a', { href: `#/codex/ms?comp=${c.code}`, text: `${ms.length} 項（Level 1–5）` })),
    el('dt', { text: '預定批次' }), el('dd', { text: `第 ${s.release_batch} 批` }),
    el('dt', { text: '練習' }), el('dd', null, el('a', { href: 'learn.html', text: '登入病例練習查看本站是否已開放' }))));
  root.append(el('div', { class: 'btnrow' },
    el('a', { class: 'btn btn-2', href: `#/map?view=competency`, text: '回能力航線' }),
    el('a', { class: 'btn btn-2', href: `#/list?epa=${s.epa}`, text: `EPA ${s.epa} 的其他學習站` })));
  root.append(summaryPlaceholder());
  return root;
}

function viewNotFound(text) {
  return el('section', { 'aria-labelledby': 'h-404' },
    el('h1', { id: 'h-404', text: '找不到這個頁面' }),
    el('p', { text: text || '網址可能打錯或已變更。' }),
    el('p', null, el('a', { class: 'btn', href: '#/map', text: '回里程島地圖' })));
}

/* ---------------- 清單 ---------------- */
function viewList(params) {
  let fe = params.get('epa') || '';
  let fc = params.get('comp') || '';
  let fb = params.get('batch') || '';
  // 非法篩選值（RQ-028）：清除並告知，不靜默顯示 0 列
  const bad = [];
  if (fe && !state.catalog.epas.some((e) => String(e.epa) === fe)) { bad.push(`EPA「${fe}」`); fe = ''; }
  if (fc && !state.catalog.competencies.some((c) => c.code === fc)) { bad.push(`能力「${fc}」`); fc = ''; }
  if (fb && !/^[1-8]$/.test(fb)) { bad.push(`批次「${fb}」`); fb = ''; }
  const root = el('section', { 'aria-labelledby': 'h-list' });
  if (bad.length) root.append(el('p', { class: 'notice', role: 'status', text: `網址中的篩選值無效，已忽略：${bad.join('、')}。` }));
  root.append(el('h1', { id: 'h-list', text: '學習站清單' }));
  root.append(el('p', { class: 'lede', text: '與地圖相同的 55 站，以表格呈現，適合手機、鍵盤與螢幕報讀器使用。' }));
  const mkSel = (id, label, opts, val) => el('label', { class: 'field' }, label,
    el('select', { id, onchange: applyFilter }, el('option', { value: '', text: '全部' }), opts.map(([v, t]) => el('option', { value: v, text: t, selected: String(v) === val }))));
  const form = el('div', { class: 'filters' },
    mkSel('f-epa', 'EPA', state.catalog.epas.map((e) => [e.epa, `EPA ${e.epa} ${e.title}`]), fe),
    mkSel('f-comp', '次核心能力', state.catalog.competencies.map((c) => [c.code, `${c.code} ${c.name}`]), fc),
    mkSel('f-batch', '預定批次', [1, 2, 3, 4, 5, 6, 7, 8].map((b) => [b, `第 ${b} 批`]), fb));
  root.append(form);
  const rows = state.catalog.stations.filter((s) => (!fe || String(s.epa) === fe) && (!fc || s.competency === fc) && (!fb || String(s.release_batch) === fb));
  const comp = compByCode(); const ep = epaById();
  root.append(el('p', { class: 'count', role: 'status', text: `共 ${rows.length} 站` }));
  if (fe || fc || fb) root.append(el('p', null, el('a', { href: '#/list', text: '清除全部篩選' })));
  const table = el('table', { class: 'tbl' },
    el('caption', { class: 'sr-only', text: '學習站清單' }),
    el('thead', null, el('tr', null, ['站號', 'EPA', '次核心能力', '預定批次', '狀態'].map((h) => el('th', { scope: 'col', text: h })))),
    el('tbody', null, rows.map((s) => el('tr', null,
      el('th', { scope: 'row', class: 'mono' }, el('a', { href: `#/station/${s.station_id}`, text: s.station_id })),
      el('td', { text: `${s.epa} ${ep[s.epa].title}` }),
      el('td', { text: `${s.competency} ${comp[s.competency].name}` }),
      el('td', { class: 'num', text: String(s.release_batch) }),
      el('td', { 'data-label': '狀態', text: '準備中' })))));
  root.append(el('div', { class: 'tbl-wrap', tabindex: '0', role: 'region', 'aria-label': '學習站表格（可橫向捲動）' }, table));
  return root;
}

function applyFilter() {
  const p = new URLSearchParams();
  const v = (id) => document.getElementById(id).value;
  if (v('f-epa')) p.set('epa', v('f-epa'));
  if (v('f-comp')) p.set('comp', v('f-comp'));
  if (v('f-batch')) p.set('batch', v('f-batch'));
  location.hash = `#/list${p.toString() ? '?' + p : ''}`;
}

/* ---------------- 圖鑑 ---------------- */
function viewCodex(sub, params) {
  const tab = ['epa', 'comp', 'ms'].includes(sub) ? sub : 'epa';
  const root = el('section', { 'aria-labelledby': 'h-codex' });
  root.append(el('h1', { id: 'h-codex', text: '圖鑑' }));
  root.append(el('p', { class: 'lede', text: '只列編號、名稱與官方連結。自撰摘要須經臺灣臨床藥學會書面授權並逐項比對公版後才會開放；本頁各項不再重複此說明（RQ-026）。' }));
  root.append(el('div', { class: 'seg', role: 'group', 'aria-label': '圖鑑分類' },
    [['epa', `EPA（${state.catalog.epas.length}）`], ['comp', `次核心能力（${state.catalog.competencies.length}）`], ['ms', `里程碑（${state.catalog.milestones.length}）`]]
      .map(([k, t]) => el('a', { href: `#/codex/${k}`, class: 'seg-btn', 'aria-current': tab === k ? 'page' : null }, t))));
  if (tab === 'epa') {
    root.append(el('ul', { class: 'cards' }, state.catalog.epas.map((e) => el('li', { class: 'card', id: `epa-${e.epa}` },
      el('p', { class: 'card-k', text: `EPA ${e.epa}` }),
      el('h2', { class: 'card-t', text: e.title }),
      el('p', { class: 'kv', text: `任務步驟 ${e.task_step_count} 項｜次核心能力 ${e.competency_count} 項｜學習站 ${e.station_ids.length} 站` }),
      el('p', null, el('a', { href: `#/list?epa=${e.epa}`, text: '本 EPA 的學習站' }), '　', officialLink('epas', '官方公告'))))));
  } else if (tab === 'comp') {
    root.append(el('ul', { class: 'cards' }, state.catalog.competencies.map((c) => el('li', { class: `card dom-${DOMAIN_STYLE[domainKey(c.code)].cls}`, id: `comp-${c.code}` },
      el('p', { class: 'card-k', text: `${c.code}｜${c.domain}` }),
      el('h2', { class: 'card-t', text: c.name }),
      el('p', { class: 'kv', text: `里程碑 ${c.ms_count} 項｜對應 EPA ${c.station_ids.length} 項` }),
      el('p', null, el('a', { href: `#/codex/ms?comp=${c.code}`, text: '本能力的里程碑' }), '　', el('a', { href: `#/list?comp=${c.code}`, text: '學習站' }), '　', officialLink('milestones', '官方公告'))))));
  } else {
    const fc = params.get('comp') || '';
    const fl = params.get('level') || '';
    const sel = (id, label, opts, val) => el('label', { class: 'field' }, label, el('select', { id, onchange: () => {
      const p = new URLSearchParams();
      const a = document.getElementById('ms-comp').value, b = document.getElementById('ms-level').value;
      if (a) p.set('comp', a); if (b) p.set('level', b);
      location.hash = `#/codex/ms${p.toString() ? '?' + p : ''}`;
    } }, el('option', { value: '', text: '全部' }), opts.map(([v, t]) => el('option', { value: v, text: t, selected: String(v) === val }))));
    root.append(el('div', { class: 'filters' },
      sel('ms-comp', '次核心能力', state.catalog.competencies.map((c) => [c.code, `${c.code} ${c.name}`]), fc),
      sel('ms-level', 'Level', [1, 2, 3, 4, 5].map((l) => [l, `Level ${l}`]), fl)));
    const comp = compByCode();
    const list = state.catalog.milestones.filter((m) => (!fc || m.competency === fc) && (!fl || String(m.level) === fl));
    root.append(el('p', { class: 'count', role: 'status', text: `共 ${list.length} 項` }));
    // 依次核心能力分組（RQ-026），組內依 Level 排序；每組可收合，手機不再是一整頁長卡片
    const groups = state.catalog.competencies.map((c) => [c, list.filter((m) => m.competency === c.code)]).filter(([, ms]) => ms.length);
    root.append(el('div', { class: 'ms-groups' }, groups.map(([c, ms]) => el('details', { class: 'ms-group', open: groups.length <= 3 || ms.some((m) => params.get('focus') === `ms-${m.ms}`) },
      el('summary', null, el('span', { class: 'mono', text: c.code }), ` ${c.name}（${ms.length} 項）`),
      el('ul', { class: 'ms-grid' }, ms.slice().sort((a, b) => a.level - b.level || a.ms - b.ms).map((m) => el('li', { class: 'ms', id: `ms-${m.ms}` },
        el('span', { class: 'ms-id mono', text: `MS ${m.ms}` }),
        el('span', { class: 'ms-l', text: `Level ${m.level}｜公版第 ${m.pdf_page} 頁` }))))))));
    root.append(el('p', null, officialLink('milestones', '里程碑官方公告')));
  }
  root.append(draftBanner());
  focusTarget(root, params.get('focus'));
  return root;
}

// 搜尋結果精確定位（RQ-027）：只接受本頁產生的 id 樣式
function focusTarget(root, id) {
  if (!id || !/^(epa-\d|comp-[A-Z]{2,4}\d|ms-\d{1,3})$/.test(id)) return;
  setTimeout(() => {
    const t = root.querySelector(`#${id}`);
    if (!t) return;
    t.classList.add('focus-hit');
    t.setAttribute('tabindex', '-1');
    t.scrollIntoView({ block: 'center' });
    t.focus({ preventScroll: true });
  }, 0);
}

function domainKey(code) { return code.replace(/\d+$/, ''); }

/* ---------------- 搜尋 ---------------- */
function norm(s) {
  return String(s).normalize('NFKC').toLowerCase().replace(/\s+/g, '');
}

export function search(catalog, q) {
  const k = norm(q);
  if (!k) return { epas: [], competencies: [], milestones: [], stations: [] };
  const msNum = k.match(/^(?:ms|里程碑)?(\d{1,3})$/);
  const epaNum = k.match(/^epa(\d)$/);
  return {
    epas: catalog.epas.filter((e) => (epaNum && String(e.epa) === epaNum[1]) || norm(e.title).includes(k)),
    competencies: catalog.competencies.filter((c) => norm(c.code) === k || norm(c.name).includes(k) || norm(c.domain).includes(k)),
    milestones: catalog.milestones.filter((m) => (msNum && String(m.ms) === msNum[1]) || norm(m.competency) === k),
    stations: catalog.stations.filter((s) => norm(s.station_id).includes(k) && k.length >= 2)
  };
}

function viewSearch(params) {
  const q = params.get('q') || '';
  const root = el('section', { 'aria-labelledby': 'h-search' });
  root.append(el('h1', { id: 'h-search', text: '搜尋' }));
  const input = el('input', { id: 'q', type: 'search', value: q, autocomplete: 'off', 'aria-describedby': 'q-hint', enterkeyhint: 'search' });
  const formEl = el('form', { class: 'searchbar', role: 'search', onsubmit: (ev) => { ev.preventDefault(); location.hash = `#/search?q=${encodeURIComponent(input.value.trim())}`; } },
    el('label', { for: 'q', class: 'sr-only', text: '搜尋關鍵字' }), input, el('button', { type: 'submit', class: 'btn', text: '搜尋' }));
  root.append(formEl);
  root.append(el('p', { id: 'q-hint', class: 'muted', text: '可輸入：EPA 名稱（如「處方評估」）、EPA 編號（如 EPA1）、能力代碼或名稱（如 PC2、衛教）、里程碑編號（如 MS14 或 14）、站號（如 E6-PC4）。' }));
  if (q) {
    const r = search(state.catalog, q);
    const total = r.epas.length + r.competencies.length + r.milestones.length + r.stations.length;
    root.append(el('p', { class: 'count', role: 'status', text: total ? `找到 ${total} 筆` : '找不到相符項目。請改用編號或較短的關鍵字。' }));
    const comp = compByCode(); const ep = epaById();
    const group = (title, items, render) => items.length ? el('section', { class: 'res' }, el('h2', { text: `${title}（${items.length}）` }), el('ul', { class: 'res-list' }, items.map(render))) : null;
    // DOM append 會把 null 轉成文字「null」，先濾掉空群組
    [
      group('EPA', r.epas, (e) => el('li', null, el('a', { href: `#/codex/epa?focus=epa-${e.epa}`, text: `EPA ${e.epa}　${e.title}` }))),
      group('次核心能力', r.competencies, (c) => el('li', null, el('a', { href: `#/codex/comp?focus=comp-${c.code}`, text: `${c.code}　${c.name}` }))),
      group('里程碑', r.milestones, (m) => el('li', null, el('a', { href: `#/codex/ms?comp=${m.competency}&focus=ms-${m.ms}`, text: `MS ${m.ms}　${m.competency} ${comp[m.competency].name}　Level ${m.level}` }))),
      group('學習站', r.stations, (s) => el('li', null, el('a', { href: `#/station/${s.station_id}`, text: `${s.station_id}　EPA ${s.epa} ${ep[s.epa].title}／${comp[s.competency].name}` })))
    ].filter(Boolean).forEach((g) => root.append(g));
  }
  setTimeout(() => input.focus(), 0);
  return root;
}

/* ---------------- 使用前請先閱讀 ---------------- */
function viewAbout() {
  const root = el('section', { 'aria-labelledby': 'h-about' });
  root.append(el('h1', { id: 'h-about', text: state.appendixB.title }));
  root.append(el('ol', { class: 'disc-items', 'data-testid': 'appendix-b-main' }, state.appendixB.items.map((t) => el('li', { text: t }))));
  root.append(el('h2', { text: '公版來源' }));
  root.append(el('ul', { class: 'plain' }, state.catalog.sources.map((s) => el('li', null, `${s.name}｜${s.version}｜本站使用檔案的狀態：${s.status}｜檔案 SHA-256 前 12 碼 `, el('span', { class: 'mono', text: s.sha256_12 })))));
  root.append(draftBanner());
  root.append(el('p', null, officialLink('epas', 'EPA 公版官方公告'), '　', officialLink('milestones', '里程碑官方公告')));
  root.append(el('h2', { text: '公開示範版的範圍' }));
  root.append(el('ul', { class: 'plain' },
    el('li', { text: '可瀏覽：地圖兩種視角、清單、圖鑑、搜尋。' }),
    el('li', { text: '本頁不提供登入與練習；病例練習在另一頁「病例練習（登入）」，須同意告知書並使用院內邀請碼。' }),
    el('li', { text: '本頁不使用 Cookie、不寫入瀏覽器儲存空間，也不傳送任何資料到伺服器。' })));
  return root;
}

/* ---------------- 路由 ---------------- */
function render() {
  if (!state.catalog) return;
  const { route, sub, params } = parseHash();
  let node;
  if (route === 'list') node = viewList(params);
  else if (route === 'codex') node = viewCodex(sub, params);
  else if (route === 'search') node = viewSearch(params);
  else if (route === 'about') node = viewAbout();
  else if (route === 'station') node = viewStation(sub);
  else if (route === 'map' || route === 'main') node = viewMap(params);   // main：跳到主要內容連結
  else node = viewNotFound();
  setNav(['list', 'codex', 'search', 'about'].includes(route) ? route : route === 'station' ? 'list' : 'map');
  const activeId = document.activeElement && document.activeElement.id;
  $view().replaceChildren(node);
  // 篩選後重繪時，把焦點還給同一個控制項（鍵盤與報讀器使用者不會失去位置）
  if (activeId && activeId !== 'main') { const again = document.getElementById(activeId); if (again) again.focus(); }
  const h1 = node.querySelector('h1');
  document.title = `${h1 ? h1.textContent : '藥師里程島'}｜藥師里程島`;
}

function renderFooter() {
  const ol = document.getElementById('disclaimer-list');
  ol.replaceChildren(...state.appendixB.items.map((t) => el('li', { text: t })));
  document.getElementById('disc-title').textContent = state.appendixB.title;
  document.getElementById('source-line').textContent = state.catalog.notice;  // 簽核 B3：來源狀態文字單一來源，避免頁尾與目錄說法不一
}

async function boot() {
  $view().replaceChildren(el('p', { class: 'muted', role: 'status', text: '載入中……' }));
  try {
    const [cat, ab] = await Promise.all([
      fetch('data/public_catalog.json', { credentials: 'omit', cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error('catalog'); return r.json(); }),
      fetch('data/appendix_b.json', { credentials: 'omit', cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error('appendix'); return r.json(); })
    ]);
    if (cat.summary_display_enabled !== false) throw new Error('summary flag');
    // 最小結構檢查（RQ-031）：缺欄位就停，不畫出半套畫面
    if (!Array.isArray(cat.epas) || !Array.isArray(cat.competencies) || !Array.isArray(cat.milestones) || !Array.isArray(cat.stations) || !cat.official_links) throw new Error('schema');
    if (!Array.isArray(ab.items) || !ab.title) throw new Error('appendix schema');
    state.catalog = cat; state.appendixB = ab;
    renderFooter();
    render();
    // 「跳到主要內容」不經過路由（RQ-029），避免把目前頁面換成地圖
    const skip = document.querySelector('.skip');
    if (skip) skip.addEventListener('click', (ev) => { ev.preventDefault(); document.getElementById('main').focus(); });
    let last = parseHash().route + '/' + parseHash().sub;
    window.addEventListener('hashchange', () => {
      const now = parseHash().route + '/' + parseHash().sub;
      render();
      // 只有換頁時才把焦點移到主內容；同頁篩選保留在原控制項
      if (now !== last) document.getElementById('main').focus({ preventScroll: true });
      last = now;
    });
    // 視窗跨越手機斷點時重畫（RQ-029），地圖與航線改用對應版型
    window.matchMedia(NARROW).addEventListener('change', () => { const r = parseHash().route; if (r === 'map' || r === 'main') render(); });
  } catch (e) {
    $view().replaceChildren(el('p', { class: 'error', role: 'alert', text: '資料載入失敗。請檢查網路後重試；若持續發生，請回報平台管理者。' }),
      el('button', { class: 'btn', type: 'button', onclick: () => boot(), text: '重試' }));
  }
}

boot();
