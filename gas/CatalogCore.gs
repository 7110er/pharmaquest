/*
 * 公開目錄建置核心（白名單 DTO ＋ 發布前完整性檢查）
 * 同一份檔案供 Node 建置工具（tools/build_catalog.mjs）與 Apps Script（gas/CatalogCore.gs）使用。
 * 輸入：控制台各分頁的列物件（以表頭為鍵）。輸出：只含白名單欄位的公開目錄；任何檢查失敗即不產出（fail-closed）。
 * 純函式：不得使用 DOM、SpreadsheetApp、fs。
 */
(function (root) {
  'use strict';

  var CATALOG_SCHEMA = '1';
  var EXPECT = { competencies: 15, milestones: 143, epas: 8, task_steps: 34, mappings: 55, stations: 55,
    levels: { '1': 32, '2': 28, '3': 30, '4': 27, '5': 26 },
    batch_cumulative: [9, 16, 21, 29, 35, 42, 49, 55],
    batch_epa_order: [[1], [2], [3], [5], [7], [8], [6], [4]] };

  function s(v) { return v === null || v === undefined ? '' : String(v).trim(); }
  function n(v) { var x = Number(s(v)); return isFinite(x) && s(v) !== '' ? x : NaN; }

  function buildPublicCatalog(tables, settings, opts) {
    opts = opts || {};
    var errors = [];
    var E = function (code, detail) { errors.push({ code: code, detail: detail }); };
    var t = function (name) { var r = tables[name]; if (!Array.isArray(r)) { E('MISSING_SHEET', name); return []; } return r; };

    // 公開欄位不得出現日期型別：試算表把文字自動轉日期會讓前後端目錄不一致（2026-12-01 H1 實測）
    Object.keys(tables).forEach(function (name) {
      (tables[name] || []).forEach(function (row, i) {
        Object.keys(row).forEach(function (k) {
          if (Object.prototype.toString.call(row[k]) === '[object Date]') E('DATE_TYPE_IN_TABLE', name + '!' + k + '@row' + (i + 2));
        });
      });
    });

    var compRows = t('公版_次核心能力'), msRows = t('公版_里程碑'), epaRows = t('公版_EPA'),
      stepRows = t('公版_任務步驟'), mapRows = t('公版_對應'), stRows = t('站點'), srcRows = t('來源登錄');

    // --- 次核心能力 ---
    var comps = {}; var compList = [];
    compRows.forEach(function (r) {
      var code = s(r['代碼']);
      if (!code) return;
      if (comps[code]) E('DUP_COMPETENCY', code);
      comps[code] = true;
      compList.push({ code: code, domain: s(r['核心能力']), name: s(r['名稱']) });
    });
    if (compList.length !== EXPECT.competencies) E('COUNT_COMPETENCY', compList.length);

    // --- EPA ---
    var epas = {}; var epaList = [];
    epaRows.forEach(function (r) {
      var id = n(r['EPA']);
      if (isNaN(id)) return;
      if (epas[id]) E('DUP_EPA', id);
      epas[id] = { epa: id, title: s(r['標題']), declared_steps: n(r['任務步驟數']), declared_comps: n(r['對應能力數']) };
      epaList.push(epas[id]);
    });
    if (epaList.length !== EXPECT.epas) E('COUNT_EPA', epaList.length);

    // --- 任務步驟：複合鍵 (EPA, 步驟序) 唯一，只輸出數量 ---
    var stepKeys = {}; var stepCount = {};
    stepRows.forEach(function (r) {
      var e = n(r['EPA']), k = n(r['步驟序']);
      if (isNaN(e)) return;
      var key = e + '#' + k;
      if (stepKeys[key]) E('DUP_TASK_STEP', key);
      stepKeys[key] = true;
      if (!epas[e]) E('TASK_STEP_BAD_EPA', key);
      stepCount[e] = (stepCount[e] || 0) + 1;
    });
    if (Object.keys(stepKeys).length !== EXPECT.task_steps) E('COUNT_TASK_STEP', Object.keys(stepKeys).length);
    epaList.forEach(function (x) { if ((stepCount[x.epa] || 0) !== x.declared_steps) E('EPA_STEP_COUNT_MISMATCH', x.epa); });

    // --- 公版對應（官方 EPA×能力）---
    var officialMap = {}; var epaCompCount = {};
    mapRows.forEach(function (r) {
      var sid = s(r['站號']), e = n(r['EPA']), c = s(r['能力']);
      if (!sid) return;
      if (officialMap[sid]) E('DUP_MAPPING', sid);
      if (!epas[e]) E('MAPPING_BAD_EPA', sid);
      if (!comps[c]) E('MAPPING_BAD_COMPETENCY', sid);
      if (sid !== 'E' + e + '-' + c) E('MAPPING_ID_MISMATCH', sid);
      officialMap[sid] = { epa: e, competency: c };
      epaCompCount[e] = (epaCompCount[e] || 0) + 1;
    });
    if (Object.keys(officialMap).length !== EXPECT.mappings) E('COUNT_MAPPING', Object.keys(officialMap).length);
    epaList.forEach(function (x) { if ((epaCompCount[x.epa] || 0) !== x.declared_comps) E('EPA_COMP_COUNT_MISMATCH', x.epa); });

    // --- 站點：集合必須與官方對應完全相同 ---
    var stations = []; var stSeen = {};
    stRows.forEach(function (r) {
      var sid = s(r['站號']);
      if (!sid) return;
      if (stSeen[sid]) E('DUP_STATION', sid);
      stSeen[sid] = true;
      var e = n(r['EPA']), c = s(r['能力']), b = n(r['發布批次']);
      var m = officialMap[sid];
      if (!m) E('STATION_NOT_IN_OFFICIAL_MAP', sid);
      else if (m.epa !== e || m.competency !== c) E('STATION_MAP_MISMATCH', sid);
      if (!(b >= 1 && b <= 8)) E('STATION_BAD_BATCH', sid);
      stations.push({ station_id: sid, epa: e, competency: c, release_batch: b });
    });
    Object.keys(officialMap).forEach(function (sid) { if (!stSeen[sid]) E('OFFICIAL_MAP_MISSING_STATION', sid); });
    if (stations.length !== EXPECT.stations) E('COUNT_STATION', stations.length);
    // 發布批次：累計站數與 EPA 順序（凍結覆寫表）
    var cum = 0;
    EXPECT.batch_cumulative.forEach(function (target, i) {
      var inBatch = stations.filter(function (x) { return x.release_batch === i + 1; });
      cum += inBatch.length;
      if (cum !== target) E('BATCH_CUMULATIVE_MISMATCH', { batch: i + 1, expected: target, actual: cum });
      var epasIn = {};
      inBatch.forEach(function (x) { epasIn[x.epa] = true; });
      var expectEpas = EXPECT.batch_epa_order[i];
      if (i === 0) {
        var okFirst = inBatch.every(function (x) { return x.epa === 1 || x.station_id === 'E5-PC2' || x.station_id === 'E6-PC2'; });
        if (!okFirst) E('BATCH1_CONTENT_MISMATCH', null);
      } else if (Object.keys(epasIn).length !== 1 || !epasIn[expectEpas[0]]) {
        E('BATCH_EPA_ORDER_MISMATCH', { batch: i + 1, expected: expectEpas, actual: Object.keys(epasIn) });
      }
    });

    // --- 里程碑 ---
    var msSeen = {}; var msList = []; var levelCount = {}; var compMsCount = {};
    msRows.forEach(function (r) {
      var id = n(r['MS']);
      if (isNaN(id)) return;
      if (msSeen[id]) E('DUP_MS', id);
      msSeen[id] = true;
      var c = s(r['能力']), lv = n(r['Level']), pg = n(r['PDF頁']);
      if (!comps[c]) E('MS_BAD_COMPETENCY', id);
      if (!(lv >= 1 && lv <= 5) || Math.floor(lv) !== lv) E('MS_BAD_LEVEL', id);
      if (!(pg >= 1)) E('MS_BAD_PAGE', id);
      levelCount[lv] = (levelCount[lv] || 0) + 1;
      compMsCount[c] = (compMsCount[c] || 0) + 1;
      msList.push({ ms: id, competency: c, level: lv, pdf_page: pg });
    });
    if (msList.length !== EXPECT.milestones) E('COUNT_MS', msList.length);
    for (var i = 1; i <= 143; i++) if (!msSeen[i]) { E('MS_ID_GAP', i); break; }
    Object.keys(EXPECT.levels).forEach(function (lv) { if ((levelCount[lv] || 0) !== EXPECT.levels[lv]) E('LEVEL_COUNT_MISMATCH', { level: lv, actual: levelCount[lv] || 0 }); });

    // --- 來源 ---
    var sources = srcRows.filter(function (r) { return s(r['source_id']); }).map(function (r) {
      return { source_id: s(r['source_id']), name: s(r['名稱']), version: s(r['版本/日期']), sha256: s(r['SHA-256']), status: s(r['狀態']) };
    });
    if (opts.expected_source_sha256) {
      Object.keys(opts.expected_source_sha256).forEach(function (sid) {
        var src = sources.filter(function (x) { return x.source_id === sid; })[0];
        if (!src || src.sha256 !== opts.expected_source_sha256[sid]) E('SOURCE_HASH_MISMATCH', sid);
      });
    }

    settings = settings || {};
    if (s(settings.summary_display_enabled).toUpperCase() === 'TRUE') E('SUMMARY_DISPLAY_NOT_AUTHORIZED', '學會書面授權前摘要開關必須為 FALSE');

    if (errors.length) return { ok: false, errors: errors };

    var byEpa = {}; var byComp = {};
    stations.forEach(function (x) {
      (byEpa[x.epa] = byEpa[x.epa] || []).push(x.station_id);
      (byComp[x.competency] = byComp[x.competency] || []).push(x.station_id);
    });
    stations.sort(function (a, b) { return a.epa - b.epa || compList.map(function (c) { return c.code; }).indexOf(a.competency) - compList.map(function (c) { return c.code; }).indexOf(b.competency); });
    msList.sort(function (a, b) { return a.ms - b.ms; });

    var catalog = {
      catalog_schema: CATALOG_SCHEMA,
      notice: 'EPA：臺灣臨床藥學會已於 2024 年 7 月 1 日正式公告 EPA 公版（2023 年第一版）；本站目錄依 2023 年 11 月 2 日草案公告版建立，尚未與正式版逐項比對。里程碑：2025 年 2 月 13 日公告之第一版草案，最新核定狀態待確認。內容以學會公告為準；未經授權之原文或摘要不顯示。',
      summary_display_enabled: false,
      official_links: { milestones: s(settings.ms_official_url), epas: s(settings.epa_official_url) },
      source_versions: { milestones: s(settings.ms_source_version), epas: s(settings.epa_source_version) },
      sources: sources.map(function (x) { return { source_id: x.source_id, name: x.name, version: x.version, sha256_12: x.sha256.slice(0, 12), status: x.status }; }),
      epas: epaList.sort(function (a, b) { return a.epa - b.epa; }).map(function (x) {
        return { epa: x.epa, title: x.title, task_step_count: stepCount[x.epa] || 0, competency_count: epaCompCount[x.epa] || 0, station_ids: byEpa[x.epa] || [] };
      }),
      competencies: compList.map(function (c) {
        return { code: c.code, domain: c.domain, name: c.name, ms_count: compMsCount[c.code] || 0, station_ids: byComp[c.code] || [] };
      }),
      milestones: msList,
      stations: stations.map(function (x) { return { station_id: x.station_id, epa: x.epa, competency: x.competency, release_batch: x.release_batch, status: 'PROTOTYPE' }; })
    };
    return { ok: true, catalog: catalog };
  }

  // 洩漏檢查：公開目錄中不得出現任何禁止欄位的儲存格文字（長度 ≥ minLen 的值）。
  // 值若完全由公開識別碼（站號、能力代碼）組成則不算洩漏，例如「E8-PC1, E2-PC1」。
  function findLeaks(catalogJson, tables, forbiddenHeaders, minLen) {
    minLen = minLen || 4;
    var text = typeof catalogJson === 'string' ? catalogJson : JSON.stringify(catalogJson);
    var cat = typeof catalogJson === 'string' ? JSON.parse(catalogJson) : catalogJson;
    var publicIds = {};
    (cat.stations || []).forEach(function (x) { publicIds[x.station_id] = true; });
    (cat.competencies || []).forEach(function (x) { publicIds[x.code] = true; });
    function onlyIds(v) { return v.split(/[\s,、，]+/).filter(Boolean).every(function (tok) { return publicIds[tok]; }); }
    var leaks = [];
    Object.keys(tables).forEach(function (name) {
      (tables[name] || []).forEach(function (row, i) {
        forbiddenHeaders.forEach(function (h) {
          var v = s(row[h]);
          if (v.length >= minLen && v !== '公版未列' && !onlyIds(v) && text.indexOf(v) >= 0) leaks.push({ sheet: name, row: i + 2, header: h, value: v.slice(0, 30) });
        });
      });
    });
    return leaks;
  }

  var api = { CATALOG_SCHEMA: CATALOG_SCHEMA, EXPECT: EXPECT, buildPublicCatalog: buildPublicCatalog, findLeaks: findLeaks };
  root.PQCatalog = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
