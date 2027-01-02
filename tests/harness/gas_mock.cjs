// LOCAL_MOCK：在 Node 內模擬 Apps Script 服務與 Google OAuth 端點，用來在 H1 前抓程式錯誤。
// 這不是 H1 實測，也不能把任何 H1 項目標為 PASS。
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

const toSigned = (buf) => Array.from(buf, (b) => (b > 127 ? b - 256 : b));
const fromSigned = (arr) => Buffer.from(arr.map((b) => (b + 256) % 256));

class MockRange {
  constructor(sheet, r, c, nr, nc) { Object.assign(this, { sheet, r, c, nr, nc }); }
  getValues() {
    const out = [];
    for (let i = 0; i < this.nr; i++) {
      const row = this.sheet.data[this.r - 1 + i] || [];
      const o = [];
      for (let j = 0; j < this.nc; j++) { const v = row[this.c - 1 + j]; o.push(v === undefined || v === null ? '' : v); }
      out.push(o);
    }
    return out;
  }
  setValues(v) { v.forEach((row, i) => row.forEach((x, j) => this.sheet.set(this.r + i, this.c + j, x))); return this; }
  setValue(x) { this.sheet.set(this.r, this.c, x); return this; }
  clearContent() { for (let i = 0; i < this.nr; i++) for (let j = 0; j < this.nc; j++) this.sheet.set(this.r + i, this.c + j, ''); return this; }
  setFontWeight() { return this; }
  setFormula(f) { this.sheet.set(this.r, this.c, f); return this; }
  setNumberFormat(f) { this.sheet.fmt.push([this.r, this.c, this.r + this.nr - 1, this.c + this.nc - 1, f]); return this; }
}

class MockSheet {
  // 匯入的分頁以「剛好用到的欄數」為上限（最嚴格情境），新分頁為 Google 預設 26 欄
  constructor(name, data, maxCols) { this.name = name; this.data = (data || []).map((r) => r.map((v) => (v === null ? '' : v))); this.maxCols = maxCols || Math.max(1, ...this.data.map((r) => r.length)); this.fmt = []; this.coerce = false; this.maxRows = 1000; }
  // coerce＝true 時模擬試算表的自動轉型：不是純文字格式的格子，像數字的字串會變成數字（1234e5 → 123400000）
  isText(r, c) { for (let i = this.fmt.length - 1; i >= 0; i--) { const f = this.fmt[i]; if (r >= f[0] && r <= f[2] && c >= f[1] && c <= f[3]) return f[4] === '@'; } return false; }
  set(r, c, v) {
    if (this.coerce && typeof v === 'string' && /^\d+(\.\d+)?(e\d+)?$/i.test(v) && !this.isText(r, c)) v = Number(v);
    if (r > this.getMaxRows() && r > 1000 && this.strictRows) throw new Error(`寫入超出列數 ${this.name}!${r}（未先 insertRowsAfter）`);
    while (this.data.length < r) this.data.push([]); const row = this.data[r - 1]; while (row.length < c) row.push(''); row[c - 1] = v; if (c > this.maxCols) throw new Error(`寫入超出欄數 ${this.name}!C${c}（未先 insertColumnsAfter）`); }
  getName() { return this.name; }
  getLastRow() { for (let i = this.data.length; i > 0; i--) if (this.data[i - 1].some((v) => v !== '' && v !== null && v !== undefined)) return i; return 0; }
  getLastColumn() { let m = 0; this.data.forEach((r) => r.forEach((v, j) => { if (v !== '' && v !== null && v !== undefined) m = Math.max(m, j + 1); })); return m; }
  getMaxColumns() { return this.maxCols; }
  getMaxRows() { return Math.max(this.maxRows, this.data.length); }
  insertRowsAfter(after, n) { this.maxRows = this.getMaxRows() + n; }
  insertColumnsAfter(after, n) { this.maxCols += n; }
  getDataRange() { return new MockRange(this, 1, 1, Math.max(this.getLastRow(), 1), Math.max(this.getLastColumn(), 1)); }
  getRange(r, c, nr, nc) { return new MockRange(this, r, c, nr || 1, nc || 1); }
  appendRow(arr) { const r = this.getLastRow() + 1; arr.forEach((v, j) => this.set(r, j + 1, v)); }
  deleteRow(r) { this.data.splice(r - 1, 1); }
  deleteRows(r, n) { if (n >= this.getMaxRows() - 1) throw new Error('不能刪光標題以外的列'); this.maxRows = Math.max(2, this.getMaxRows() - n); this.data.splice(r - 1, n); }
  getRangeList(list) {
    const col = (x) => [...x].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);
    const rs = list.map((a) => { const m = /^([A-Z]+)(\d+):([A-Z]+)(\d+)$/.exec(a); if (!m) throw new Error('範圍寫法錯誤 ' + a); return new MockRange(this, +m[2], col(m[1]), +m[4] - +m[2] + 1, col(m[3]) - col(m[1]) + 1); });
    return { clearContent() { rs.forEach((r) => r.clearContent()); return this; } };
  }
  setFrozenRows() {}
}

function createMockGoogle() {
  const codes = new Map();
  const g = {
    clientId: 'mock-client-1.apps.googleusercontent.com',
    clientSecret: 'mock-secret',
    authorize(query) {
      const code = '4/0Mock' + crypto.randomBytes(12).toString('hex');
      codes.set(code, { nonce: query.get('nonce'), challenge: query.get('code_challenge'), method: query.get('code_challenge_method'), client_id: query.get('client_id'), redirect_uri: query.get('redirect_uri'), used: false });
      return code;
    },
    token(form) {
      const c = codes.get(form.code);
      if (!c || c.used) return { status: 400, body: { error: 'invalid_grant' } };
      c.used = true;
      if (form.client_secret !== g.clientSecret || form.client_id !== c.client_id) return { status: 401, body: { error: 'invalid_client' } };
      if (form.redirect_uri !== c.redirect_uri) return { status: 400, body: { error: 'redirect_uri_mismatch' } };
      const s256 = crypto.createHash('sha256').update(form.code_verifier || '').digest('base64url');
      if (c.method !== 'S256' || s256 !== c.challenge) return { status: 400, body: { error: 'invalid_grant', error_description: 'code_verifier' } };
      const now = Math.floor(Date.now() / 1000);
      const payload = { iss: g.iss || 'https://accounts.google.com', aud: c.client_id, azp: c.client_id, sub: g.sub || '112233445566', iat: now, exp: now + 3600, nonce: c.nonce, email: g.email || 'tester@example.com', email_verified: g.email_verified === undefined ? true : g.email_verified };
      const b = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
      return { status: 200, body: { id_token: `${b({ alg: 'RS256', kid: 'mock' })}.${b(payload)}.mocksig`, scope: 'openid https://www.googleapis.com/auth/userinfo.email', token_type: 'Bearer', access_token: 'mock-at' } };
    }
  };
  return g;
}

function createGas({ root, templateValues, settingsOverride, props, files }) {
  const sheets = Object.entries(templateValues).map(([n, rows]) => new MockSheet(n, rows.map((r) => r.map((v) => (n === '設定' && (v === 'TRUE' || v === 'FALSE') ? v === 'TRUE' : v)))));
  const ss = {
    getSheetByName: (n) => sheets.find((s) => s.name === n) || null,
    getSheets: () => sheets,
    insertSheet: (n) => { if (sheets.some((s) => s.name === n)) throw new Error('重複分頁 ' + n); const s = new MockSheet(n, [], 26); sheets.push(s); return s; },
    deleteSheet: (sh) => { const i = sheets.indexOf(sh); if (i >= 0) sheets.splice(i, 1); }
  };
  const google = createMockGoogle();
  const cache = new Map();
  const propStore = Object.assign({}, props || {});
  const ctx = {
    console, Date, JSON, Math,
    SpreadsheetApp: { getActive: () => ss, flush: () => {}, getUi: () => { throw new Error('UI 不可用於 mock'); } },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) || null, put: (k, v) => cache.set(k, v), remove: (k) => cache.delete(k) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }), getDocumentLock: () => ({ waitLock() {}, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k in propStore ? propStore[k] : null) }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (s) => ({ content: s, setMimeType() { return this; } }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
      getUuid: () => crypto.randomUUID(),
      computeDigest: (alg, s) => toSigned(crypto.createHash('sha256').update(s, 'utf8').digest()),
      computeHmacSha256Signature: (v, k) => toSigned(crypto.createHmac('sha256', k).update(v, 'utf8').digest()),
      base64DecodeWebSafe: (s) => toSigned(Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64')),
      newBlob: (bytes) => ({ bytes, getDataAsString: () => fromSigned(bytes).toString('utf8') }),
      base64Decode: (s) => toSigned(Buffer.from(s, 'base64')),
      ungzip: (blob) => ({ getDataAsString: () => require('node:zlib').gunzipSync(fromSigned(blob.bytes)).toString('utf8') })
    },
    UrlFetchApp: {
      fetch: (url, opts) => {
        if (url !== 'https://oauth2.googleapis.com/token') throw new Error('非預期的外部呼叫 ' + url);
        const r = google.token(opts.payload);
        return { getResponseCode: () => r.status, getContentText: () => JSON.stringify(r.body) };
      }
    }
  };
  vm.createContext(ctx);
  // files＝改載入這幾個檔（分檔貼上版、缺檔、不同順序的測試用）
  (files || fs.readdirSync(path.join(root, 'gas')).filter((f) => f.endsWith('.gs')).sort().map((f) => path.join(root, 'gas', f))).forEach((f) => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: path.basename(f) }));
  const api = {
    ctx, ss, google, propStore,
    migrate: (apply) => ctx.pqMigrate_(apply),
    seed: () => ctx.pqSeedFromCells_(),
    verify: () => ctx.pqVerify_(),
    setSetting(key, value) {
      const st = ss.getSheetByName('設定');
      const i = st.data.findIndex((r) => r[0] === key);
      if (i < 0) throw new Error('無設定 ' + key);
      st.data[i][1] = value;
    },
    doPost: (body) => JSON.parse(ctx.doPost({ postData: { contents: body } }).content),
    doGet: () => JSON.parse(ctx.doGet().content)
  };
  if (settingsOverride) Object.entries(settingsOverride).forEach(([k, v]) => api.setSetting(k, v));
  return api;
}

module.exports = { createGas, MockSheet };
