// 里程島地圖：原創 2D 等角 SVG 群島（EPA 視角）與能力航線表（能力視角）
const SVGNS = 'http://www.w3.org/2000/svg';

export const DOMAIN_STYLE = {
  PC: { label: '病人照護', cls: 'd-pc' },
  PK: { label: '藥學知識', cls: 'd-pk' },
  SBP: { label: '系統下執業', cls: 'd-sbp' },
  CPD: { label: '持續的專業發展', cls: 'd-cpd' },
  PROF: { label: '專業素養', cls: 'd-prof' },
  ICS: { label: '人際關係與溝通技巧', cls: 'd-ics' }
};
const domainOf = (code) => code.replace(/\d+$/, '');

// 站點狀態：公開示範一律「準備中」；學員端傳入 opts.status（sid → {state:'open'|'done', stars}）
export function stationState(sid, opts) {
  const st = opts && opts.status && opts.status[sid];
  if (!st) return { state: 'locked', label: '準備中', stars: 0 };
  const stars = Math.max(0, Math.min(3, st.stars || 0));
  if (st.state === 'done') return { state: 'done', label: `已完成・${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`, stars };
  return { state: 'open', label: '可練習', stars };
}

function s(tag, attrs, ...kids) {
  const n = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v !== null && v !== undefined) n.setAttribute(k, String(v));
  kids.flat().forEach((k) => k && n.append(k));
  return n;
}

const TW = 64, TH = 32, DEPTH = 20, CUBE = 0.56, CUBE_H = 16;
const iso = (x, y) => [(x - y) * TW / 2, (x + y) * TH / 2];
const pts = (arr) => arr.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

function prism(x0, y0, w, d, h, lift) {
  // 回傳等角長方體三個可見面（頂、左、右），lift 為底面離地高度
  const P = (x, y, z) => { const [a, b] = iso(x, y); return [a, b - z]; };
  const top = [P(x0, y0, lift + h), P(x0 + w, y0, lift + h), P(x0 + w, y0 + d, lift + h), P(x0, y0 + d, lift + h)];
  const left = [P(x0, y0 + d, lift + h), P(x0 + w, y0 + d, lift + h), P(x0 + w, y0 + d, lift), P(x0, y0 + d, lift)];
  const right = [P(x0 + w, y0, lift + h), P(x0 + w, y0 + d, lift + h), P(x0 + w, y0 + d, lift), P(x0 + w, y0, lift)];
  return { top, left, right };
}

// 8 座島的位置（等角格座標）：兩列交錯，像群島而非表格
const LAYOUT = [[0, 0], [4.6, -4.6], [9.2, -9.2], [13.8, -13.8], [7.55, 2.95], [12.15, -1.65], [16.75, -6.25], [21.35, -10.85]];

// 窄螢幕：兩欄四列，避免島過小
const LAYOUT_COMPACT = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
  const d = (i % 2) * 9.2, sum = Math.floor(i / 2) * 10.5;
  return [(d + sum) / 2, (sum - d) / 2];
});

export function renderArchipelago(catalog, onSelect, opts) {
  const compact = !!(opts && opts.compact);
  const svg = s('svg', { class: 'iso', role: 'group', 'aria-label': 'EPA 群島：8 座島，每座島上的方塊代表一個學習站' });
  const defs = s('defs');
  defs.append(s('pattern', { id: 'wave', width: 24, height: 12, patternUnits: 'userSpaceOnUse' }, s('path', { d: 'M0 9 q6 -5 12 0 t12 0', class: 'wave' })));
  svg.append(defs);
  const sea = s('rect', { x: -2000, y: -2000, width: 4000, height: 4000, fill: 'url(#wave)', class: 'sea' });
  svg.append(sea);
  const all = [];
  catalog.epas.forEach((e, i) => {
    const [gx, gy] = (compact ? LAYOUT_COMPACT : LAYOUT)[i];
    const stations = catalog.stations.filter((x) => x.epa === e.epa);
    const openN = stations.filter((x) => stationState(x.station_id, opts).state !== 'locked').length;
    const g = s('g', { class: `island${openN ? ' has-open' : ''}`, tabindex: 0, role: 'button', 'data-epa': e.epa,
      'aria-label': `EPA ${e.epa} ${e.title}，${stations.length} 個學習站，${openN ? openN + ' 站可練習' : '全部準備中'}` });
    const base = prism(gx, gy, 3, 3, DEPTH, -DEPTH);
    g.append(s('polygon', { points: pts(base.left), class: 'land-l' }));
    g.append(s('polygon', { points: pts(base.right), class: 'land-r' }));
    g.append(s('polygon', { points: pts(base.top), class: 'land-t' }));
    g.append(s('polygon', { points: pts(base.top), class: 'hl' }));
    stations.forEach((st, k) => {
      const cx = gx + 0.22 + (k % 3) * 0.95, cy = gy + 0.22 + Math.floor(k / 3) * 0.95;
      const c = prism(cx, cy, CUBE, CUBE, CUBE_H + (st.release_batch === 1 ? 6 : 0), 0);
      const cls = DOMAIN_STYLE[domainOf(st.competency)].cls;
      const ss = stationState(st.station_id, opts);
      const cube = s('g', { class: `cube ${cls} st-${ss.state}` },
        s('polygon', { points: pts(c.left), class: 'c-l' }),
        s('polygon', { points: pts(c.right), class: 'c-r' }),
        s('polygon', { points: pts(c.top), class: 'c-t' }));
      cube.append(s('title', {}, document.createTextNode(`${st.station_id}（第 ${st.release_batch} 批・${ss.label}）`)));
      if (ss.state !== 'locked') {
        const [bx, by] = iso(cx + CUBE / 2, cy + CUBE / 2);
        cube.append(s('circle', { cx: bx, cy: by - CUBE_H - 22, r: 7, class: `beacon b-${ss.state}` }));
      }
      if (st.release_batch === 1) {
        const [fx, fy] = iso(cx + CUBE / 2, cy + CUBE / 2);
        const topY = fy - (CUBE_H + 6);
        cube.append(s('line', { x1: fx, y1: topY, x2: fx, y2: topY - 16, class: 'pole' }));
        cube.append(s('polygon', { points: pts([[fx, topY - 16], [fx + 11, topY - 12], [fx, topY - 8]]), class: 'flag' }));
      }
      g.append(cube);
    });
    const [lx, ly] = iso(gx + 3, gy + 3);
    const label = s('text', { x: lx, y: ly + 30, class: 'il-k', 'text-anchor': 'middle' });
    label.textContent = `EPA ${e.epa}`;
    const title = s('text', { x: lx, y: ly + 56, class: 'il-t', 'text-anchor': 'middle' });
    title.textContent = e.title.length > 9 ? e.title.replace('(TDM)', '') : e.title;
    g.append(label, title);
    const act = () => {
      svg.querySelectorAll('.island[aria-pressed="true"]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      g.setAttribute('aria-pressed', 'true');
      onSelect(e.epa);
    };
    g.addEventListener('click', act);
    g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); act(); } });
    svg.append(g);
    all.push(base.top, base.left, base.right, [[lx - 110, ly + 66], [lx + 110, ly + 66]], [[lx, iso(gx, gy)[1] - 60]]);
  });
  const flat = all.flat();
  const xs = flat.map((p) => p[0]), ys = flat.map((p) => p[1]);
  const pad = 16;
  const minX = Math.min(...xs) - pad, minY = Math.min(...ys) - pad;
  svg.setAttribute('viewBox', `${minX.toFixed(0)} ${minY.toFixed(0)} ${(Math.max(...xs) - minX + pad).toFixed(0)} ${(Math.max(...ys) - minY + pad).toFixed(0)}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  return svg;
}

export function renderCompetencyGrid(catalog, onSelect, opts) {
  const wrap = document.createElement('div');
  wrap.className = 'route-wrap';
  wrap.setAttribute('role', 'region');
  wrap.setAttribute('aria-label', '能力航線：15 項次核心能力 × 8 項 EPA，可橫向捲動');
  wrap.tabIndex = 0;
  const t = document.createElement('table');
  t.className = 'route';
  const cap = document.createElement('caption');
  cap.className = 'sr-only';
  cap.textContent = '能力航線表：列為次核心能力，欄為 EPA；有站號的格子是學習站，「—」為公版未對應。';
  t.append(cap);
  const thead = document.createElement('thead');
  const hr = document.createElement('tr');
  const corner = document.createElement('th');
  corner.scope = 'col';
  corner.textContent = '次核心能力';
  hr.append(corner);
  catalog.epas.forEach((e) => {
    const th = document.createElement('th');
    th.scope = 'col';
    th.title = e.title;
    th.textContent = `EPA ${e.epa}`;
    hr.append(th);
  });
  thead.append(hr);
  t.append(thead);
  const tb = document.createElement('tbody');
  const idx = new Set(catalog.stations.map((x) => x.station_id));
  let lastDomain = '';
  catalog.competencies.forEach((c) => {
    const d = domainOf(c.code);
    if (d !== lastDomain) {
      const gr = document.createElement('tr');
      gr.className = 'route-group';
      const gh = document.createElement('th');
      gh.colSpan = catalog.epas.length + 1;
      gh.scope = 'colgroup';
      gh.textContent = `${DOMAIN_STYLE[d].label}（${d}）`;
      gr.append(gh);
      tb.append(gr);
      lastDomain = d;
    }
    const tr = document.createElement('tr');
    tr.className = `route-row ${DOMAIN_STYLE[d].cls}`;
    const th = document.createElement('th');
    th.scope = 'row';
    const code = document.createElement('span');
    code.className = 'mono';
    code.textContent = c.code;
    th.append(code, document.createTextNode(` ${c.name}`));
    tr.append(th);
    catalog.epas.forEach((e) => {
      const td = document.createElement('td');
      const sid = `E${e.epa}-${c.code}`;
      if (idx.has(sid)) {
        const b = document.createElement('button');
        b.type = 'button';
        const ss = stationState(sid, opts);
        b.className = `node st-${ss.state}`;
        b.dataset.station = sid;
        b.setAttribute('aria-label', `${sid}：EPA ${e.epa} ${e.title} × ${c.code} ${c.name}，${ss.label}`);
        b.textContent = sid.split('-')[0] + (ss.state === 'done' ? '★' : ss.state === 'open' ? '●' : '');
        b.addEventListener('click', () => {
          wrap.querySelectorAll('.node[aria-pressed="true"]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
          b.setAttribute('aria-pressed', 'true');
          onSelect(sid);
        });
        td.append(b);
      } else {
        td.className = 'void';
        const sp = document.createElement('span');
        sp.setAttribute('aria-label', '非對應');
        sp.textContent = '—';
        td.append(sp);
      }
      tr.append(td);
    });
    tb.append(tr);
  });
  t.append(tb);
  wrap.append(t);
  return wrap;
}

// 窄螢幕的能力航線（RQ-024）：每項次核心能力一張卡，卡內列出對應學習站按鈕；與矩陣同一份資料
export function renderCompetencyCards(catalog, onSelect, opts) {
  const ul = document.createElement('ul');
  ul.className = 'route-cards';
  const idx = new Set(catalog.stations.map((x) => x.station_id));
  catalog.competencies.forEach((c) => {
    const d = domainOf(c.code);
    const li = document.createElement('li');
    li.className = `route-card ${DOMAIN_STYLE[d].cls}`;
    const h = document.createElement('h2');
    h.className = 'rc-t';
    h.textContent = `${c.code} ${c.name}`;
    const sub = document.createElement('p');
    sub.className = 'muted';
    sub.textContent = DOMAIN_STYLE[d].label;
    const row = document.createElement('div');
    row.className = 'rc-row';
    catalog.epas.forEach((e) => {
      const sid = `E${e.epa}-${c.code}`;
      if (!idx.has(sid)) return;
      const ss = stationState(sid, opts);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `node st-${ss.state}`;
      b.dataset.station = sid;
      b.textContent = `EPA ${e.epa}` + (ss.state === 'done' ? ' ★' : ss.state === 'open' ? ' ●' : '');
      b.setAttribute('aria-label', `${sid}：EPA ${e.epa} ${e.title}，${ss.label}`);
      b.addEventListener('click', () => onSelect(sid));
      row.append(b);
    });
    li.append(h, sub, row);
    ul.append(li);
  });
  return ul;
}
