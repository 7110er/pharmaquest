/*
 * 藥師里程島 PharmaQuest — 共用引擎核心（狀態機、守衛條件、規準判定）
 *
 * 同一份檔案同時供：
 *   1. 瀏覽器（docs/engine/core.js，以一般 <script> 載入，掛在 globalThis.PQEngine）
 *   2. Apps Script（gas/EngineCore.gs，由 tools/build.mjs 原樣複製）
 *   3. Node 測試（module.exports）
 * 不得使用 DOM、fetch、SpreadsheetApp、Utilities 等環境專屬 API；不得使用 ES module 語法。
 * tools/build.mjs 會比對三份的 sha256，不一致則建置失敗。
 */
(function (root) {
  'use strict';

  var ENGINE_VERSION = '0.1.0';
  var DEFAULT_MAX_STEPS = 200;
  var DEFAULT_MAX_VISITS = 5;
  var DEFAULT_MAX_STATES = 20000;

  var ERR = {
    UNKNOWN_ACTION: 'UNKNOWN_ACTION',
    ACTION_NOT_ENABLED: 'ACTION_NOT_ENABLED',
    REQUIRES_NOT_MET: 'REQUIRES_NOT_MET',
    TERMINAL_STATE: 'TERMINAL_STATE',
    STEP_LIMIT: 'STEP_LIMIT',
    VISIT_LIMIT: 'VISIT_LIMIT',
    BRANCH_CONFLICT: 'BRANCH_CONFLICT',
    NO_BRANCH: 'NO_BRANCH',
    UNKNOWN_NODE: 'UNKNOWN_NODE',
    VERSION_MISMATCH: 'VERSION_MISMATCH',
    STATE_MISMATCH: 'STATE_MISMATCH',
    SCHEMA: 'SCHEMA',
    DUPLICATE_ID: 'DUPLICATE_ID',
    DEAD_END: 'DEAD_END',
    TRAP_STATE: 'TRAP_STATE',
    UNREACHABLE_NODE: 'UNREACHABLE_NODE',
    NO_TERMINAL_REACHABLE: 'NO_TERMINAL_REACHABLE',
    STATE_SPACE_EXCEEDED: 'STATE_SPACE_EXCEEDED',
    UNKNOWN_GUARD: 'UNKNOWN_GUARD',
    RULE_SCHEMA: 'RULE_SCHEMA'
  };

  /* ---------- 小工具：純函式、無環境相依 ---------- */

  function isObj(x) { return x !== null && typeof x === 'object' && !Array.isArray(x); }

  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  // 以鍵名排序的 canonical JSON，供雜湊與比較。
  function canonical(x) {
    if (Array.isArray(x)) return '[' + x.map(canonical).join(',') + ']';
    if (isObj(x)) {
      var keys = Object.keys(x).sort();
      return '{' + keys.map(function (k) { return JSON.stringify(k) + ':' + canonical(x[k]); }).join(',') + '}';
    }
    return JSON.stringify(x === undefined ? null : x);
  }

  // FNV-1a 32-bit；僅作完整性比對，不作安全用途。
  function digest(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return ('00000000' + h.toString(16)).slice(-8);
  }

  function fail(code, detail) { return { ok: false, error: { code: code, detail: detail || null } }; }

  /* ---------- 守衛條件 ---------- */

  // 語法：true | {all:[g]} | {any:[g]} | {not:g} | {flag:k, eq:v} | {done:actionId} | {visited:node, min:n}
  function evalGuard(g, state) {
    if (g === undefined || g === null || g === true) return true;
    if (g === false) return false;
    if (!isObj(g)) throw new Error(ERR.UNKNOWN_GUARD);
    if (g.all) return g.all.every(function (s) { return evalGuard(s, state); });
    if (g.any) return g.any.some(function (s) { return evalGuard(s, state); });
    if (Object.prototype.hasOwnProperty.call(g, 'not')) return !evalGuard(g.not, state);
    if (typeof g.flag === 'string') {
      var v = Object.prototype.hasOwnProperty.call(state.flags, g.flag) ? state.flags[g.flag] : null;
      return Object.prototype.hasOwnProperty.call(g, 'eq') ? v === g.eq : v === true;
    }
    if (typeof g.done === 'string') return state.done.indexOf(g.done) >= 0;
    if (typeof g.visited === 'string') return (state.visits[g.visited] || 0) >= (g.min || 1);
    throw new Error(ERR.UNKNOWN_GUARD);
  }

  function checkGuardSyntax(g, path, errors) {
    try { evalGuard(g, { flags: {}, done: [], visits: {} }); }
    catch (e) { errors.push({ code: ERR.UNKNOWN_GUARD, at: path }); }
  }

  /* ---------- 病例結構 ---------- */

  function initialNodeId(caseDef) {
    if (caseDef.initial_node) return caseDef.initial_node;
    if (caseDef.initial_state && caseDef.initial_state.stage) return caseDef.initial_state.stage;
    return null;
  }

  function indexNodes(caseDef) {
    var map = {};
    (caseDef.nodes || []).forEach(function (n) { map[n.id] = n; });
    return map;
  }

  function initState(caseDef) {
    var start = initialNodeId(caseDef);
    var visits = {};
    visits[start] = 1;
    return {
      case_id: caseDef.case_id,
      case_version: caseDef.version,
      node: start,
      flags: clone(caseDef.flags_init || {}),
      done: [],
      visits: visits,
      steps: 0,
      actions: [],
      terminal: !!(indexNodes(caseDef)[start] || {}).terminal
    };
  }

  function findAction(node, actionId) {
    var list = (node && node.actions) || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === actionId) return list[i];
    return null;
  }

  function actionEnabled(action, state) {
    if (action.requires && !action.requires.every(function (a) { return state.done.indexOf(a) >= 0; })) return false;
    return evalGuard(action.guard, state);
  }

  function enabledActions(caseDef, state) {
    if (state.terminal) return [];
    var node = indexNodes(caseDef)[state.node];
    return ((node && node.actions) || []).filter(function (a) { return actionEnabled(a, state); }).map(function (a) { return a.id; });
  }

  // 解析下一節點：單一 next，或 branches（守衛互斥，或以 priority 明確排序）。
  function resolveNext(action, state) {
    if (typeof action.next === 'string') return { ok: true, next: action.next };
    var br = action.branches || [];
    var matched = br.filter(function (b) { return evalGuard(b.guard, state); });
    if (matched.length === 0) return fail(ERR.NO_BRANCH, { action: action.id });
    if (matched.length === 1) return { ok: true, next: matched[0].next };
    var withPri = matched.filter(function (b) { return typeof b.priority === 'number'; });
    if (withPri.length !== matched.length) return fail(ERR.BRANCH_CONFLICT, { action: action.id, count: matched.length });
    withPri.sort(function (a, b) { return a.priority - b.priority; });
    if (withPri[0].priority === withPri[1].priority) return fail(ERR.BRANCH_CONFLICT, { action: action.id, priority: withPri[0].priority });
    return { ok: true, next: withPri[0].next };
  }

  function step(caseDef, state, actionId) {
    var nodes = indexNodes(caseDef);
    if (state.terminal) return fail(ERR.TERMINAL_STATE, { node: state.node });
    var node = nodes[state.node];
    if (!node) return fail(ERR.UNKNOWN_NODE, { node: state.node });
    var action = findAction(node, actionId);
    if (!action) return fail(ERR.UNKNOWN_ACTION, { node: state.node, action: actionId });
    if (action.requires && !action.requires.every(function (a) { return state.done.indexOf(a) >= 0; })) {
      return fail(ERR.REQUIRES_NOT_MET, { action: actionId, requires: action.requires });
    }
    if (!evalGuard(action.guard, state)) return fail(ERR.ACTION_NOT_ENABLED, { action: actionId });
    var maxSteps = caseDef.max_steps || DEFAULT_MAX_STEPS;
    if (state.steps + 1 > maxSteps) return fail(ERR.STEP_LIMIT, { max_steps: maxSteps });

    var s = clone(state);
    if (action.set) Object.keys(action.set).forEach(function (k) { s.flags[k] = action.set[k]; });
    if (s.done.indexOf(actionId) < 0) s.done.push(actionId);
    var r = resolveNext(action, s);
    if (!r.ok) return r;
    var nextNode = nodes[r.next];
    if (!nextNode) return fail(ERR.UNKNOWN_NODE, { node: r.next });
    var maxVisits = nextNode.max_visits || caseDef.max_visits || DEFAULT_MAX_VISITS;
    var v = (s.visits[r.next] || 0) + 1;
    if (v > maxVisits) return fail(ERR.VISIT_LIMIT, { node: r.next, max_visits: maxVisits });
    s.visits[r.next] = v;
    s.node = r.next;
    s.steps += 1;
    s.actions.push(actionId);
    s.terminal = !!nextNode.terminal;
    return { ok: true, state: s };
  }

  // 重播：版本必須相符；任一步失敗即整體失敗（不默默回上一節點）。
  function replay(caseDef, trace) {
    if (!trace || trace.case_id !== caseDef.case_id) return fail(ERR.VERSION_MISMATCH, { reason: 'case_id' });
    if (trace.case_version !== caseDef.version) {
      return fail(ERR.VERSION_MISMATCH, { expected: caseDef.version, got: trace.case_version });
    }
    var s = initState(caseDef);
    var acts = trace.actions || [];
    for (var i = 0; i < acts.length; i++) {
      var r = step(caseDef, s, acts[i]);
      if (!r.ok) { r.error.at_index = i; return r; }
      s = r.state;
    }
    return { ok: true, state: s };
  }

  function stateDigest(state) { return digest(canonical(state)); }

  // 斷線恢復：以動作序列重播，比對保存的狀態雜湊，不信任保存的狀態本體。
  function resume(caseDef, saved) {
    var r = replay(caseDef, { case_id: saved.case_id, case_version: saved.case_version, actions: saved.actions });
    if (!r.ok) return r;
    if (saved.state_digest && saved.state_digest !== stateDigest(r.state)) return fail(ERR.STATE_MISMATCH, {});
    return r;
  }

  function stateKey(s) {
    return canonical({ n: s.node, f: s.flags, d: s.done.slice().sort(), v: s.visits });
  }

  /* ---------- 靜態驗證：可達狀態圖 ---------- */

  function validateCase(caseDef, opts) {
    opts = opts || {};
    var errors = [];
    if (!isObj(caseDef)) return { ok: false, errors: [{ code: ERR.SCHEMA, at: 'root' }], stats: {} };
    ['case_id', 'version', 'nodes'].forEach(function (k) {
      if (caseDef[k] === undefined) errors.push({ code: ERR.SCHEMA, at: k });
    });
    var nodes = caseDef.nodes || [];
    var ids = {};
    nodes.forEach(function (n, i) {
      if (!n || typeof n.id !== 'string') { errors.push({ code: ERR.SCHEMA, at: 'nodes[' + i + ']' }); return; }
      if (ids[n.id]) errors.push({ code: ERR.DUPLICATE_ID, at: 'node:' + n.id });
      ids[n.id] = true;
      var aids = {};
      (n.actions || []).forEach(function (a) {
        if (aids[a.id]) errors.push({ code: ERR.DUPLICATE_ID, at: 'action:' + n.id + '/' + a.id });
        aids[a.id] = true;
        checkGuardSyntax(a.guard, n.id + '/' + a.id, errors);
        if (typeof a.next !== 'string' && !Array.isArray(a.branches)) errors.push({ code: ERR.SCHEMA, at: 'action:' + n.id + '/' + a.id + ':next' });
        (a.branches || []).forEach(function (b, j) { checkGuardSyntax(b.guard, n.id + '/' + a.id + '#' + j, errors); });
        var targets = typeof a.next === 'string' ? [a.next] : (a.branches || []).map(function (b) { return b.next; });
        targets.forEach(function (t) { if (!ids[t] && !nodes.some(function (m) { return m && m.id === t; })) errors.push({ code: ERR.UNKNOWN_NODE, at: n.id + '/' + a.id + '->' + t }); });
      });
    });
    var start = initialNodeId(caseDef);
    if (!start || !ids[start]) errors.push({ code: ERR.UNKNOWN_NODE, at: 'initial:' + start });
    if (errors.length) return { ok: false, errors: errors, stats: {} };

    // 廣度優先遍歷所有可達狀態。
    var maxStates = opts.max_states || DEFAULT_MAX_STATES;
    var seen = {}; var order = []; var edges = {};
    var s0 = initState(caseDef);
    var queue = [s0]; seen[stateKey(s0)] = s0; order.push(stateKey(s0));
    var nodeSeen = {}; nodeSeen[s0.node] = true;
    var terminals = 0; var exceeded = false;
    while (queue.length) {
      var s = queue.shift(); var k = stateKey(s);
      edges[k] = [];
      if (s.terminal) { terminals++; continue; }
      var node = indexNodes(caseDef)[s.node];
      var any = false;
      (node.actions || []).forEach(function (a) {
        if (!actionEnabled(a, s)) return;
        var r = step(caseDef, s, a.id);
        if (!r.ok) {
          // 達步數或造訪上限屬「有界迴圈」的正常截止，不視為錯誤；其他失敗為結構錯誤。
          if (r.error.code === ERR.STEP_LIMIT || r.error.code === ERR.VISIT_LIMIT) return;
          errors.push({ code: r.error.code, at: s.node + '/' + a.id, detail: r.error.detail });
          return;
        }
        any = true;
        var nk = stateKey(r.state);
        edges[k].push(nk);
        nodeSeen[r.state.node] = true;
        if (!seen[nk]) {
          if (order.length >= maxStates) { exceeded = true; return; }
          seen[nk] = r.state; order.push(nk); queue.push(r.state);
        }
      });
      if (!any) errors.push({ code: ERR.DEAD_END, at: s.node, detail: { done: s.done, flags: s.flags } });
    }
    if (exceeded) errors.push({ code: ERR.STATE_SPACE_EXCEEDED, at: 'max_states=' + maxStates });
    nodes.forEach(function (n) { if (!nodeSeen[n.id]) errors.push({ code: ERR.UNREACHABLE_NODE, at: n.id }); });
    if (terminals === 0) errors.push({ code: ERR.NO_TERMINAL_REACHABLE, at: start });

    // 陷阱狀態：可達但無法再抵達任何終點（無出口迴圈）。
    var canFinish = {};
    order.forEach(function (key) { if (seen[key].terminal) canFinish[key] = true; });
    var changed = true;
    while (changed) {
      changed = false;
      order.forEach(function (key) {
        if (canFinish[key]) return;
        if ((edges[key] || []).some(function (t) { return canFinish[t]; })) { canFinish[key] = true; changed = true; }
      });
    }
    var traps = order.filter(function (key) { return !canFinish[key] && (edges[key] || []).length > 0; });
    if (traps.length) errors.push({ code: ERR.TRAP_STATE, at: traps.slice(0, 5).map(function (k) { return seen[k].node; }).join(','), detail: { count: traps.length } });

    // 去重
    var uniq = {}; errors = errors.filter(function (e) { var key = e.code + '|' + e.at; if (uniq[key]) return false; uniq[key] = true; return true; });
    return { ok: errors.length === 0, errors: errors, stats: { reachable_states: order.length, terminal_states: terminals } };
  }

  /* ---------- 規準判定 ---------- */

  // rule: {rule_id, version, kind: required|safety|acceptable, when: guard, critical?: bool}
  // 重大錯誤（safety 且 critical）觸發即未通過，不可被任何其他項目抵銷（簽核 3-3）。
  function validateRules(rules) {
    var errors = [];
    var keys = {};
    (rules || []).forEach(function (r, i) {
      if (!r || !r.rule_id || r.version === undefined || ['required', 'safety', 'acceptable'].indexOf(r.kind) < 0) {
        errors.push({ code: ERR.RULE_SCHEMA, at: 'rules[' + i + ']' }); return;
      }
      var key = r.rule_id + '@' + r.version;
      if (keys[key]) errors.push({ code: ERR.DUPLICATE_ID, at: 'rule:' + key });
      keys[key] = true;
      checkGuardSyntax(r.when, 'rule:' + key, errors);
    });
    return { ok: errors.length === 0, errors: errors };
  }

  function scoreAttempt(caseDef, rules, finalState) {
    var v = validateRules(rules);
    if (!v.ok) return { ok: false, error: { code: ERR.RULE_SCHEMA, detail: v.errors } };
    if (finalState.case_id !== caseDef.case_id || finalState.case_version !== caseDef.version) {
      return fail(ERR.VERSION_MISMATCH, {});
    }
    var out = { required_passed: [], required_failed: [], critical_triggered: [], safety_triggered: [], acceptable_seen: [] };
    rules.forEach(function (r) {
      var hit = evalGuard(r.when, finalState);
      var key = r.rule_id + '@' + r.version;
      if (r.kind === 'required') (hit ? out.required_passed : out.required_failed).push(key);
      else if (r.kind === 'safety' && hit) { out.safety_triggered.push(key); if (r.critical) out.critical_triggered.push(key); }
      else if (r.kind === 'acceptable' && hit) out.acceptable_seen.push(key);
    });
    var completed = !!finalState.terminal;
    var result;
    if (out.critical_triggered.length) result = 'FAIL_CRITICAL';
    else if (!completed) result = 'INCOMPLETE';
    else if (out.required_failed.length) result = 'FAIL_REQUIRED';
    else result = 'PASS';
    out.result = result;
    out.completed = completed;
    out.engine_version = ENGINE_VERSION;
    return { ok: true, score: out };
  }

  var api = {
    ENGINE_VERSION: ENGINE_VERSION,
    ERR: ERR,
    canonical: canonical,
    digest: digest,
    evalGuard: evalGuard,
    initState: initState,
    enabledActions: enabledActions,
    step: step,
    replay: replay,
    resume: resume,
    stateDigest: stateDigest,
    validateCase: validateCase,
    validateRules: validateRules,
    scoreAttempt: scoreAttempt
  };

  root.PQEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
