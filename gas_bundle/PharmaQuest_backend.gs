/** @OnlyCurrentDoc */
// 藥師里程島 後端單檔（由 tools/build.mjs 自 gas/*.gs 依序合併產生；請勿手改，改 gas/ 後重新建置）

// ===== Schema.gs =====
// 由 tools/build.mjs 自 schema/console_schema_v0.6.json 產生；請勿手改。
// schema sha256: 48c68d6238bfac2f4f11a5b31e2514bc75bd42aa02a385545af8549f833fd566
var PQ_SCHEMA = {
  "schema_version": "0.6.0",
  "description": "控制台 v0.5 → v0.6 遷移契約（唯一來源）。tools/migrate_console.py 與 gas/Migrate.gs 皆讀此檔；欄名對照，不依欄位索引；append-only；可重跑。",
  "source_template": {
    "file": "控制台範本_v0.5.xlsx",
    "sha256": "b46738389a7e3fc6d8d09337e0143ca7024acc989988a6f9ad1a981deb22e435",
    "sheet_count": 25,
    "check_rows": 16
  },
  "existing_sheets": {
    "說明": {
      "add_columns": [],
      "append_rows": [
        [
          "v0.6 結構版本",
          "本控制台已依藥師里程島 v0.6 遷移（schema_version 見「設定」）。遷移由選單「里程島管理」執行，可重跑，不刪除既有欄位與公式。"
        ],
        [
          "v0.6 更正：授權方式",
          "上方「授權方式」一列為 v0.5 說法，已停用：授權名單的電子郵件只用於首次邀請比對，比對成功後綁定 person_id，之後不再以電子郵件授權。"
        ],
        [
          "v0.6 更正：緊急停用與發布",
          "上方「緊急停用」一列為 v0.5 說法，已停用：發布、停用、撤銷一律使用選單；直接改儲存格不構成發布。"
        ],
        [
          "v0.6 新增分頁",
          "工作階段、內容快照、任務卡、改善行動、服務日誌、審查者。前五張由系統寫入；「審查者」由管理者維護。"
        ],
        [
          "密鑰位置",
          "OAuth 用戶端密鑰與 HMAC 金鑰只放在 Apps Script 的「指令碼屬性」，不得寫入任何分頁。"
        ],
        [
          "用途限制",
          "本平台的學習紀錄不作為信賴授權、里程碑等級評定、完訓或任何考核的依據。"
        ]
      ]
    },
    "設定": {
      "add_columns": []
    },
    "授權名單": {
      "add_columns": [
        "grant_id",
        "bound_person_id",
        "permission_scope",
        "cohort_id",
        "approved_by",
        "updated_at",
        "grant_version",
        "binding_status"
      ]
    },
    "機構": {
      "add_columns": [
        "org_status_version",
        "aggregate_enabled",
        "approved_at"
      ]
    },
    "公版_次核心能力": {
      "add_columns": [
        "source_ref",
        "source_version",
        "normalized_id"
      ]
    },
    "公版_里程碑": {
      "add_columns": [
        "learning_media",
        "formal_evidence_required",
        "route_type",
        "summary_review_status",
        "route_review_version",
        "source_ref"
      ]
    },
    "公版_EPA": {
      "add_columns": [
        "scope_summary",
        "source_ref",
        "summary_review_status"
      ]
    },
    "公版_任務步驟": {
      "add_columns": [
        "task_id",
        "public_summary",
        "source_ref",
        "summary_review_status"
      ]
    },
    "公版_對應": {
      "add_columns": [
        "source_ref",
        "mapping_kind"
      ]
    },
    "站點": {
      "add_columns": [
        "station_version",
        "task_ids",
        "anchor_ids",
        "primary_construct",
        "contrast_ids",
        "review_by",
        "review_at",
        "source_ref",
        "intl_candidate_json"
      ]
    },
    "病例": {
      "add_columns": [
        "case_version_key",
        "purpose",
        "scope",
        "epa_ids",
        "station_ids",
        "task_ids",
        "contrast_set_id",
        "contrast_type",
        "scenario_public_json",
        "review_hash",
        "clinical_reviewer_id",
        "education_reviewer_id",
        "author_id",
        "clinical_review_at",
        "education_review_at",
        "derived_family_group"
      ]
    },
    "規準": {
      "add_columns": [
        "case_version",
        "anchor_id",
        "task_id",
        "ms_ids",
        "opportunity_predicate",
        "criticality",
        "valid_from",
        "review_at",
        "score_kind"
      ]
    },
    "教師案例": {
      "add_columns": [
        "case_version",
        "teacher_family_id",
        "purpose",
        "assessment_kind",
        "expected_context_json",
        "anchor_ids",
        "independent_ratings_json",
        "rater_reviewer_ids",
        "safe_supervision_set",
        "accepted_reason_ids",
        "observed_status_json",
        "review_hash",
        "approved_at"
      ]
    },
    "發布": {
      "add_columns": [
        "manifest_json",
        "schema_version",
        "engine_version",
        "metric_version",
        "content_hash",
        "active_at",
        "revoked_at",
        "prior_release_id"
      ]
    },
    "來源登錄": {
      "add_columns": [
        "record_type",
        "claim_id",
        "parent_source_id",
        "url",
        "locator",
        "applicability",
        "review_due",
        "reviewer",
        "verified_at",
        "license_scope",
        "status_v06"
      ]
    },
    "KPI定義": {
      "add_columns": [
        "metric_version",
        "unit",
        "purpose",
        "eligible_rule",
        "missing_rule",
        "distinct_threshold",
        "comparison_rule",
        "source_fields",
        "owner_role",
        "action_rule",
        "release_batch"
      ]
    },
    "人員": {
      "add_columns": [
        "identity_key_version",
        "account_status",
        "consent_at",
        "consent_policy_version",
        "deleted_at"
      ]
    },
    "進度": {
      "add_columns": [
        "station_key",
        "state_version",
        "release_id"
      ]
    },
    "嘗試": {
      "add_columns": [
        "release_id",
        "metric_version",
        "purpose",
        "scope",
        "context_snapshot",
        "started_at",
        "completed_at",
        "status",
        "exposure_id",
        "first_family_exposure",
        "contrast_type",
        "contrast_set_id",
        "participation_source",
        "eligible_anchor_ids",
        "passed_anchor_ids",
        "critical_ids",
        "reason_ids",
        "trace_json",
        "payload_hash",
        "commit_state"
      ]
    },
    "盲評": {
      "add_columns": [
        "org_id",
        "role_snapshot",
        "grant_id",
        "teacher_family_id",
        "release_id",
        "rubric_version",
        "assessment_kind",
        "purpose",
        "first_exposure",
        "trust_class",
        "observation_ids",
        "reason_ids",
        "feedback_structured_json",
        "review_status",
        "unsafe_flag",
        "status",
        "started_at",
        "completed_at",
        "idempotency_key",
        "payload_hash"
      ]
    },
    "分享": {
      "add_columns": [
        "snapshot_json",
        "source_release_id",
        "recipient_grant_id",
        "scope",
        "consent_at",
        "revoked_at"
      ]
    },
    "回報": {
      "add_columns": [
        "release_id",
        "case_version",
        "severity",
        "reviewer_role",
        "resolution",
        "closed_at"
      ]
    },
    "稽核": {
      "add_columns": [
        "request_id",
        "action_code",
        "release_id",
        "result_code",
        "occurred_at",
        "retention_class"
      ]
    },
    "彙總": {
      "add_columns": [
        "metric_version",
        "snapshot_id",
        "unit",
        "value",
        "distinct_n",
        "eligible_n",
        "missing_n",
        "invalid_n",
        "cohort_window",
        "as_of",
        "release_scope",
        "suppression_reason",
        "status"
      ]
    },
    "檢核": {
      "add_columns": [
        "check_id",
        "scope",
        "expected",
        "actual",
        "result",
        "evidence_ref",
        "run_at"
      ]
    }
  },
  "new_sheets": {
    "工作階段": {
      "writer": "system",
      "columns": [
        "record_type",
        "session_hash",
        "person_id",
        "auth_epoch",
        "issued_at",
        "expires_at",
        "last_seen_at",
        "revoked_at",
        "key_version",
        "consent_scope",
        "nonce_hash",
        "used_at"
      ]
    },
    "內容快照": {
      "writer": "system",
      "columns": [
        "release_id",
        "object_type",
        "object_key",
        "object_version",
        "chunk_no",
        "chunk_count",
        "payload_json",
        "sha256",
        "visibility",
        "status"
      ]
    },
    "任務卡": {
      "writer": "system",
      "columns": [
        "task_card_id",
        "person_id",
        "org_id_snapshot",
        "epa_id",
        "source_attempt_id",
        "created_at",
        "due_at",
        "status",
        "reported_at",
        "self_report_kind",
        "version"
      ]
    },
    "改善行動": {
      "writer": "admin",
      "columns": [
        "action_id",
        "org_id",
        "metric_snapshot_id",
        "gap_code",
        "owner_role",
        "due_at",
        "action_plan",
        "status",
        "retest_definition",
        "retest_snapshot_id",
        "closure_reason",
        "updated_at"
      ]
    },
    "服務日誌": {
      "writer": "system",
      "columns": [
        "day",
        "route_group",
        "request_count",
        "success_count",
        "validation_error_count",
        "auth_denied_count",
        "rate_limited_count",
        "system_error_count",
        "latency_histogram_json",
        "aggregation_run_id",
        "updated_at"
      ]
    },
    "審查者": {
      "writer": "admin",
      "columns": [
        "reviewer_id",
        "姓名",
        "機構",
        "可擔任審查類別",
        "資格說明",
        "啟用狀態"
      ]
    }
  },
  "settings": {
    "update": [
      {
        "key": "small_cell_threshold",
        "value": "10",
        "reason": "凍結覆寫表：小樣本門檻不重複人數 10；簽核 2-7"
      },
      {
        "key": "session_minutes",
        "value": "60",
        "reason": "凍結覆寫表：工作階段絕對上限 60 分鐘（原 240）"
      },
      {
        "key": "maintenance_mode",
        "value": "TRUE",
        "reason": "主規格 §7：初始維護 TRUE，H3 上線核准後才關閉"
      },
      {
        "key": "free_tier_enabled",
        "value": "FALSE",
        "reason": "主規格 §7：合法核准與實測前 free FALSE"
      }
    ],
    "add": [
      {
        "key": "schema_version",
        "value": "0.6.0",
        "note": "控制台結構版本；由遷移寫入，請勿手改"
      },
      {
        "key": "api_version",
        "value": "1",
        "note": "前後端 API 版本"
      },
      {
        "key": "session_idle_minutes",
        "value": "30",
        "note": "閒置逾時分鐘數（凍結值 30）"
      },
      {
        "key": "retention_days",
        "value": "365",
        "note": "學習紀錄自最後使用日起保存天數（簽核 2-4）"
      },
      {
        "key": "log_retention_days",
        "value": "30",
        "note": "登入紀錄（工作階段）與服務日誌保存天數（簽核 2-4）"
      },
      {
        "key": "k05_window_days",
        "value": "14",
        "note": "K05 首關完成率成熟窗（凍結值 14 日）"
      },
      {
        "key": "cell_char_limit",
        "value": "30000",
        "note": "單一儲存格字元上限，超過則分片（凍結值）"
      },
      {
        "key": "active_release_id",
        "value": "",
        "note": "目前生效的發布快照；由選單切換"
      },
      {
        "key": "auth_epoch",
        "value": "1",
        "note": "調高即令全部工作階段失效（資安事件用，簽核 2-8）"
      },
      {
        "key": "privacy_approved_version",
        "value": "",
        "note": "H3 審定後填入已核准的告知書版本；空白時不得開放登入"
      },
      {
        "key": "capacity_mode",
        "value": "normal",
        "note": "normal／degraded；容量 90% 時降載"
      },
      {
        "key": "policy_version",
        "value": "1",
        "note": "資料保存與權限政策版本"
      },
      {
        "key": "publish_lock",
        "value": "FALSE",
        "note": "發布鎖；由選單控制"
      },
      {
        "key": "summary_display_enabled",
        "value": "FALSE",
        "note": "里程碑／EPA 自撰摘要顯示開關；學會書面授權前必須 FALSE（簽核 1-5、4-1）"
      },
      {
        "key": "org_display_name",
        "value": "衛生福利部桃園醫院藥劑科",
        "note": "蒐集者與主辦名義（簽核 1-1）"
      },
      {
        "key": "privacy_contact_email",
        "value": "",
        "note": "附件 A 第一項聯絡信箱【待填，擋 R1】"
      },
      {
        "key": "privacy_reply_workdays",
        "value": "",
        "note": "附件 A 第五項回覆工作天數【待填，擋 R1】"
      },
      {
        "key": "oauth_redirect_uri",
        "value": "https://7110er.github.io/pharmaquest/oauth-callback.html",
        "note": "OAuth 重新導向 URI；須與 Google Cloud 設定逐字相同"
      },
      {
        "key": "ms_official_url",
        "value": "https://www.tshp.org.tw/ehc-tshp/s/w/normal/article?articleId=9ba387095ced41e5b3974173702e72ac",
        "note": "里程碑官方公告頁（2025-02-13 第一版草案公告；2026-12-02 查證）"
      },
      {
        "key": "epa_official_url",
        "value": "https://www.tshp.org.tw/ehc-tshp/s/w/tshp_announce/article?articleId=5a8408b837e44c2ebff49908330ec9a6",
        "note": "EPA 公版官方公告頁（2024-07-01 公告）"
      },
      {
        "key": "public_catalog_version",
        "value": "",
        "note": "前端公開目錄版本；由建置工具寫入比對"
      },
      {
        "key": "h1_probe_enabled",
        "value": "TRUE",
        "note": "H1 連通與登入探針開關；H1 通過並回報後改為 FALSE"
      }
    ]
  },
  "remove_example_rows": [
    {
      "sheet": "授權名單",
      "match_header": "備註",
      "contains": "範例",
      "reason": "主規格 §7：示範列不匯入正式"
    },
    {
      "sheet": "病例",
      "match_header": "備註",
      "contains": "範例",
      "reason": "主規格 §7：正式空白病例不能算交付；範例列移除"
    }
  ],
  "public_dto_whitelist": {
    "epa": [
      "epa",
      "title",
      "task_step_count",
      "competency_count"
    ],
    "competency": [
      "code",
      "domain",
      "name"
    ],
    "milestone": [
      "ms",
      "competency",
      "level",
      "pdf_page"
    ],
    "station": [
      "station_id",
      "epa",
      "competency",
      "release_batch"
    ],
    "forbidden_source_headers": [
      "摘要（可外顯，自撰）",
      "原文（內部，不外送）",
      "任務步驟（公版）",
      "操作",
      "行為證據",
      "反例一",
      "反例二",
      "教師焦點",
      "學員候選路由",
      "候選站",
      "證據上限",
      "期待獨立執行時機",
      "重評期限",
      "適用限制",
      "公版建議_直接觀察",
      "公版建議_個案分析",
      "公版建議_學習紀錄",
      "公版建議_筆試"
    ]
  }
};

// ===== EngineCore.gs =====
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

// ===== CatalogCore.gs =====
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

// ===== AuthCore.gs =====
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

// ===== Api.gs =====
/*
 * 藥師里程島 後端入口（R0 + H1 連通測試）
 * - doGet：只回健康狀態，不含任何秘密。
 * - doPost：單一 dispatcher；text/plain JSON；固定 envelope；allowlist；大小限制；驗證先於讀寫。
 * 主規格 §6.2；提示詞 §5、§6。
 */
var PQ_API_VERSION = '1';
var PQ_MAX_BODY = 8000;          // R0／H1 所需請求都很小；超過即拒絕
var PQ_MAX_DEPTH = 4;

// 主規格 §6.2 allowlist（R0 只實作 publicInfo、authChallenge 與 H1 用的 authProbe；其餘回 ERR_NOT_AVAILABLE）
var PQ_ALLOWLIST = ['publicInfo', 'authChallenge', 'login', 'consent', 'logout', 'revokeSessions', 'getBootstrap',
  'getPracticeCase', 'beginAttempt', 'submitAttempt', 'getProgress', 'saveProgress', 'getReservedCase', 'submitReserved',
  'getTeacherCase', 'submitTeacherAssessment', 'createTaskCard', 'updateTaskCard', 'shareAttempt', 'revokeShare',
  'getSharedAttempt', 'getMyDashboard', 'getOrgDashboard', 'getPlatformDashboard', 'reportProblem', 'exportMyData',
  'deleteMyData',
  'authProbe'];               // H1 專用：只回報檢查結果，不建立任何個人紀錄；設定 h1_probe_enabled=FALSE 即關閉

var PQ_HANDLERS = {
  publicInfo: function (payload, ctx) { return pqPublicInfo_(ctx); },
  authChallenge: function (payload, ctx) { return pqAuthChallenge_(payload, ctx); },
  authProbe: function (payload, ctx) { return pqAuthProbe_(payload, ctx); }
};

function doGet() {
  return pqJson_({ ok: true, data: { service: 'pharmaquest', api_version: PQ_API_VERSION, release: 'R0' }, error: null, request_id: null, api_version: PQ_API_VERSION });
}

function doPost(e) {
  var started = Date.now();
  var requestId = null;
  try {
    var body = e && e.postData && typeof e.postData.contents === 'string' ? e.postData.contents : '';
    if (!body) return pqErr_('ERR_EMPTY', '空白請求', null, started);
    if (body.length > PQ_MAX_BODY) return pqErr_('ERR_TOO_LARGE', '請求過大', null, started);
    var req;
    try { req = JSON.parse(body); } catch (x) { return pqErr_('ERR_BAD_JSON', '不是有效的 JSON', null, started); }
    if (!req || typeof req !== 'object' || Array.isArray(req)) return pqErr_('ERR_BAD_REQUEST', '格式錯誤', null, started);
    if (typeof req.request_id === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(req.request_id)) requestId = req.request_id;
    if (pqDepth_(req) > PQ_MAX_DEPTH) return pqErr_('ERR_TOO_DEEP', '結構過深', requestId, started);
    if (String(req.api_version) !== PQ_API_VERSION) return pqErr_('ERR_API_VERSION', 'API 版本不符', requestId, started);
    var action = req.action;
    if (typeof action !== 'string' || PQ_ALLOWLIST.indexOf(action) < 0) return pqErr_('ERR_UNKNOWN_ACTION', '不支援的動作', requestId, started);
    var handler = PQ_HANDLERS[action];
    if (!handler) return pqErr_('ERR_NOT_AVAILABLE', '此功能尚未於本發行批次開放', requestId, started);
    var ctx = { settings: pqSettings_(), started: started, request_id: requestId };
    var result = handler(req.payload || {}, ctx);
    if (result && result.__error) return pqErr_(result.__error, result.message || '', requestId, started, result.data);
    return pqJson_({ ok: true, data: result, error: null, request_id: requestId, api_version: PQ_API_VERSION, server_ms: Date.now() - started });
  } catch (err) {
    console.error('doPost', err && err.stack ? err.stack : err);
    return pqErr_('ERR_SYSTEM', '系統錯誤', requestId, started);
  }
}

function pqJson_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function pqErr_(code, message, requestId, started, data) {
  return pqJson_({ ok: false, data: data || null, error: { code: code, message: message }, request_id: requestId, api_version: PQ_API_VERSION, server_ms: Date.now() - started });
}

function pqDepth_(x, d) {
  d = d || 0;
  if (d > 16) return d;
  if (x && typeof x === 'object') {
    var m = d;
    Object.keys(x).forEach(function (k) { m = Math.max(m, pqDepth_(x[k], d + 1)); });
    return m;
  }
  return d;
}

/* ---------- 設定：一次讀取 ---------- */
function pqSettings_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('設定');
  var vals = sh.getDataRange().getValues();
  var out = {};
  for (var i = 1; i < vals.length; i++) {
    if (!vals[i][0]) continue;
    var v = vals[i][1];
    // 匯入 xlsx 時 TRUE/FALSE 可能被轉成布林值；一律正規化為大寫字串
    out[String(vals[i][0]).trim()] = typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : String(v === null ? '' : v).trim();
  }
  return out;
}

function pqSha256Hex_(s) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8);
  return bytes.map(function (b) { var v = (b + 256) % 256; return (v < 16 ? '0' : '') + v.toString(16); }).join('');
}

/* ---------- publicInfo：連通測試＋公開目錄一致性 ---------- */
function pqPublicInfo_(ctx) {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('publicInfo:v1');
  var info;
  if (hit) {
    info = JSON.parse(hit);
    info.cache = 'hit';
  } else {
    var built = pqBuildCatalogFromSheets_(ctx.settings);
    info = built.ok
      ? { catalog_ok: true, catalog_digest: PQEngine.digest(PQEngine.canonical(built.catalog)),
          counts: { epas: built.catalog.epas.length, competencies: built.catalog.competencies.length, milestones: built.catalog.milestones.length, stations: built.catalog.stations.length } }
      : { catalog_ok: false, catalog_errors: built.errors.slice(0, 20) };
    cache.put('publicInfo:v1', JSON.stringify(info), 600);   // 只為效能；公開資料
    info.cache = 'miss';
  }
  var s = ctx.settings;
  info.schema_version = s.schema_version || '(未遷移)';
  info.api_version = PQ_API_VERSION;
  info.engine_version = PQEngine.ENGINE_VERSION;
  info.maintenance_mode = s.maintenance_mode === 'TRUE';
  info.free_tier_enabled = s.free_tier_enabled === 'TRUE';
  info.summary_display_enabled = s.summary_display_enabled === 'TRUE';
  info.server_time = new Date().toISOString();
  return info;
}

function pqReadTable_(name) {
  var sh = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sh) return null;
  var v = sh.getDataRange().getValues();
  var hdr = v[0];
  var rows = [];
  for (var i = 1; i < v.length; i++) {
    if (v[i].every(function (x) { return x === '' || x === null; })) continue;
    var o = {};
    for (var j = 0; j < hdr.length; j++) if (hdr[j] !== '') o[hdr[j]] = v[i][j];
    rows.push(o);
  }
  return rows;
}

function pqBuildCatalogFromSheets_(settings) {
  var names = ['公版_次核心能力', '公版_里程碑', '公版_EPA', '公版_任務步驟', '公版_對應', '站點', '來源登錄'];
  var tables = {};
  names.forEach(function (n) { tables[n] = pqReadTable_(n); });
  return PQCatalog.buildPublicCatalog(tables, settings, {
    expected_source_sha256: {
      'SRC-MS': 'e8c36ea6083c4808e03b02f02413165a23f296bd31ffa3cf3069b5c1a96ac6db',
      'SRC-EPA': '675b2813211e3080e6c427ff40b44530bec99ddd553a35ec35e3c17498994269'
    }
  });
}

// ===== Auth.gs =====
/*
 * 授權碼流程（OIDC authorization code ＋ PKCE S256 ＋ state ＋ nonce）— H1 探針版
 * - state、nonce、code_verifier 由瀏覽器 Web Crypto 產生；後端只存 state 與 nonce 的 SHA-256，單次使用、5 分鐘有效。
 * - 後端以用戶端密鑰（指令碼屬性 OAUTH_CLIENT_SECRET）向 Google 權杖端點交換；不驗 RSA 簽章、不引入 JWT 函式庫。
 * - 探針只回報檢查結果與耗時，不回傳 sub、email、person_id，不寫入人員或稽核分頁。
 */
var PQ_CHALLENGE_TTL_MS = 5 * 60 * 1000;
var PQ_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';

function pqProbeEnabled_(s) { return s.h1_probe_enabled === 'TRUE'; }

function pqSessionsSheet_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('工作階段');
  if (!sh) throw new Error('缺少工作階段分頁，請先執行遷移');
  return sh;
}

function pqAuthChallenge_(payload, ctx) {
  var s = ctx.settings;
  if (!pqProbeEnabled_(s)) return { __error: 'ERR_NOT_AVAILABLE', message: '登入尚未開放' };
  var bad = PQAuthCore.checkChallengeInput(payload);
  if (bad) return { __error: bad, message: '參數格式錯誤' };
  if (!s.oauth_client_id) return { __error: 'ERR_CONFIG', message: '設定分頁缺 oauth_client_id' };
  var sh = pqSessionsSheet_();
  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    pqPurgeChallenges_(sh);
    var hdr = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    var now = new Date();
    var rec = { record_type: 'challenge', session_hash: pqTagHash_(payload.state), nonce_hash: pqTagHash_(payload.nonce),
      issued_at: now.toISOString(), expires_at: new Date(now.getTime() + PQ_CHALLENGE_TTL_MS).toISOString(), auth_epoch: s.auth_epoch || '1' };
    if (pqFindRow_(sh, hdr, rec.session_hash) > 0) return { __error: 'ERR_STATE_REUSED', message: 'state 已使用過' };
    sh.appendRow(hdr.map(function (h) { return rec[h] === undefined ? '' : rec[h]; }));
  } finally { lock.releaseLock(); }
  return { client_id: s.oauth_client_id, redirect_uri: s.oauth_redirect_uri, expires_in: PQ_CHALLENGE_TTL_MS / 1000, scope: 'openid email' };
}

function pqAuthProbe_(payload, ctx) {
  var s = ctx.settings;
  if (!pqProbeEnabled_(s)) return { __error: 'ERR_NOT_AVAILABLE', message: '登入尚未開放' };
  var bad = PQAuthCore.checkProbeInput(payload);
  if (bad) return { __error: bad, message: '參數格式錯誤' };
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty('OAUTH_CLIENT_SECRET');
  var hmacKey = props.getProperty('PERSON_ID_HMAC_KEY');
  var t = { started: Date.now() };
  var report = { config: { client_id: !!s.oauth_client_id, client_secret: !!secret, hmac_key: !!hmacKey && /^[0-9a-f]{64}$/.test(hmacKey), redirect_uri: s.oauth_redirect_uri } };
  if (!secret) return { __error: 'ERR_CONFIG', message: '指令碼屬性缺 OAUTH_CLIENT_SECRET', data: report };

  // 1. 消耗 state（先消耗再交換：同一 state 不可能成功兩次）
  var sh = pqSessionsSheet_();
  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  var rec;
  try {
    var all = sh.getDataRange().getValues();
    var hdr = all[0];
    var h = pqTagHash_(payload.state);
    var rowIdx = -1;
    for (var i = 1; i < all.length; i++) if (all[i][hdr.indexOf('session_hash')] === h) { rowIdx = i; break; }
    rec = rowIdx > 0 ? pqRowObj_(hdr, all[rowIdx]) : null;
    if (rec) {
      ['issued_at', 'expires_at', 'used_at'].forEach(function (k) { if (rec[k] instanceof Date) rec[k] = rec[k].toISOString(); });
    }
    var why = PQAuthCore.checkChallengeRecord(rec, Date.now());
    if (why) { report.state = why; return { __error: why, message: 'state 無效', data: report }; }
    sh.getRange(rowIdx + 1, hdr.indexOf('used_at') + 1).setValue(new Date().toISOString());
  } finally { lock.releaseLock(); }
  report.state = 'consumed';
  t.state_ms = Date.now() - t.started;

  // 2. 以授權碼＋PKCE verifier＋用戶端密鑰交換
  var resp = UrlFetchApp.fetch(PQ_TOKEN_ENDPOINT, {
    method: 'post', muteHttpExceptions: true, followRedirects: false,
    payload: { code: payload.code, client_id: s.oauth_client_id, client_secret: secret, redirect_uri: s.oauth_redirect_uri,
      grant_type: 'authorization_code', code_verifier: payload.code_verifier }
  });
  t.exchange_ms = Date.now() - t.started - t.state_ms;
  var status = resp.getResponseCode();
  var body;
  try { body = JSON.parse(resp.getContentText()); } catch (x) { body = {}; }
  report.token_exchange = { http_status: status, ok: status === 200 && typeof body.id_token === 'string', google_error: body.error || null };
  if (!report.token_exchange.ok) { report.timing_ms = t; return { __error: 'ERR_TOKEN_EXCHANGE', message: '授權碼交換失敗', data: report }; }

  // 3. 驗 claims（不驗簽章；見檔頭說明）
  var claims;
  try {
    claims = PQAuthCore.base64UrlJsonPart(body.id_token.split('.')[1], function (b64) {
      return Utilities.newBlob(Utilities.base64DecodeWebSafe(b64)).getDataAsString('UTF-8');
    });
  } catch (x) { return { __error: 'ERR_ID_TOKEN_PARSE', message: 'ID token 無法解析', data: report }; }
  var v = PQAuthCore.validateClaims(claims, { aud: s.oauth_client_id, nonce_hash: rec.nonce_hash, now_sec: Math.floor(Date.now() / 1000) }, pqTagHash_);
  report.claims = v.checks;
  report.claims_ok = v.ok;
  report.scopes = String(body.scope || '').split(' ').filter(function (x) { return x; }).sort();
  // 4. person_id 可計算性（只回布林，不回值）
  if (report.config.hmac_key && v.ok) {
    var sig = Utilities.computeHmacSha256Signature(claims.iss + '|' + claims.sub, hmacKey);
    report.person_id_computable = sig.length === 32;
  } else report.person_id_computable = false;
  // 權杖立即丟棄，不保存、不記錄
  body = null; claims = null;
  t.total_ms = Date.now() - t.started;
  report.timing_ms = t;
  if (!v.ok) return { __error: 'ERR_CLAIMS', message: 'ID token 檢查未通過：' + v.failed.join(','), data: report };
  return report;
}

// 雜湊加前綴，避免試算表把純數字樣式的字串自動轉成數值
function pqTagHash_(s) { return 'sha256:' + pqSha256Hex_(s); }

function pqRowObj_(hdr, row) { var o = {}; hdr.forEach(function (h, i) { o[h] = row[i]; }); return o; }

function pqFindRow_(sh, hdr, hash) {
  var col = hdr.indexOf('session_hash') + 1;
  var n = sh.getLastRow();
  if (n < 2) return -1;
  var vals = sh.getRange(2, col, n - 1, 1).getValues();
  for (var i = 0; i < vals.length; i++) if (vals[i][0] === hash) return i + 2;
  return -1;
}

// 刪除超過 1 日的 challenge 列（只刪 challenge，不碰其他紀錄）
function pqPurgeChallenges_(sh) {
  var all = sh.getDataRange().getValues();
  if (all.length < 2) return;
  var hdr = all[0], ti = hdr.indexOf('record_type'), ei = hdr.indexOf('expires_at');
  var cutoff = Date.now() - 24 * 3600 * 1000;
  for (var i = all.length - 1; i >= 1; i--) {
    var exp = all[i][ei] instanceof Date ? all[i][ei].getTime() : Date.parse(all[i][ei]);
    if (all[i][ti] === 'challenge' && exp < cutoff) sh.deleteRow(i + 1);
  }
}

// ===== Migrate.gs =====
/*
 * 控制台遷移與驗證（選單「里程島管理」）
 * 讀 Schema.gs 的 PQ_SCHEMA（由 schema/console_schema_v0.6.json 產生），與 tools/migrate_console.py 規則相同：
 * 欄名對照、只在最右側附加、不刪既有欄與公式、可重跑。
 */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('里程島管理')
    .addItem('0. 從種子建立控制台（僅限空白試算表）', 'pqMenuSeed')
    .addItem('1. 遷移試跑（不修改）', 'pqMenuDryRun')
    .addItem('2. 執行遷移', 'pqMenuApply')
    .addItem('3. 驗證控制台', 'pqMenuVerify')
    .addSeparator()
    .addItem('4. 載入病例草稿（從工作表1）', 'pqMenuLoadCases')
    .addItem('5. 病例預覽（審查用）', 'pqMenuPreview')
    .addToUi();
}

function pqMenuDryRun() { pqShowReport_('遷移試跑結果（未修改任何內容）', pqMigrate_(false)); }

function pqMenuApply() {
  var ui = SpreadsheetApp.getUi();
  var dry = pqMigrate_(false);
  if (dry.errors.length) { pqShowReport_('遷移中止：有錯誤', dry); return; }
  var ans = ui.alert('執行遷移', '將新增 ' + (dry.summary.add_column || 0) + ' 欄、' + (dry.summary.add_sheet || 0) + ' 張分頁、更新 ' +
    (dry.summary.update_setting || 0) + ' 項設定、新增 ' + (dry.summary.add_setting || 0) + ' 項設定、移除 ' + (dry.summary.remove_example_row || 0) +
    ' 列範例。既有欄位與公式不會被刪除。確定執行？', ui.ButtonSet.OK_CANCEL);
  if (ans !== ui.Button.OK) return;
  var lock = LockService.getDocumentLock();
  lock.waitLock(20000);
  try {
    var done = pqMigrate_(true);
    var again = pqMigrate_(false);
    done.rerun_changes = again.changes.length;
    CacheService.getScriptCache().remove('publicInfo:v1');
    pqShowReport_('遷移完成（重跑變更數應為 0）', done);
  } finally { lock.releaseLock(); }
}

function pqMenuVerify() {
  var r = pqVerify_();
  pqWriteChecks_(r.results);
  var fails = r.results.filter(function (x) { return x.result === 'FAIL'; });
  SpreadsheetApp.getUi().alert('驗證控制台：' + (fails.length ? 'FAIL（' + fails.length + ' 項）' : 'PASS') ,
    '共 ' + r.results.length + ' 項；結果已寫入「檢核」分頁右側欄位（check_id 起）。\n' +
    fails.slice(0, 10).map(function (f) { return '✗ ' + f.check_id + '：預期 ' + f.expected + '，實際 ' + f.actual; }).join('\n'),
    SpreadsheetApp.getUi().ButtonSet.OK);
}

function pqShowReport_(title, rep) {
  var lines = Object.keys(rep.summary).map(function (k) { return k + '：' + rep.summary[k]; });
  if (rep.rerun_changes !== undefined) lines.push('重跑變更數：' + rep.rerun_changes);
  rep.errors.forEach(function (e) { lines.push('錯誤：' + e.sheet + ' ' + e.detail); });
  rep.changes.filter(function (c) { return c.type === 'update_setting'; }).forEach(function (c) { lines.push('設定 ' + c.key + '：' + c.old + ' → ' + c.new); });
  SpreadsheetApp.getUi().alert(title, lines.join('\n') || '無任何變更', SpreadsheetApp.getUi().ButtonSet.OK);
}

function pqHeaders_(sh) {
  var lc = sh.getLastColumn();
  if (lc < 1) return [];
  return sh.getRange(1, 1, 1, lc).getValues()[0].map(function (h) { return h === '' ? null : String(h); });
}

function pqMigrate_(apply) {
  var ss = SpreadsheetApp.getActive();
  var S = PQ_SCHEMA;
  var changes = [];
  // 1. 既有分頁
  Object.keys(S.existing_sheets).forEach(function (name) {
    var spec = S.existing_sheets[name];
    var sh = ss.getSheetByName(name);
    if (!sh) { changes.push({ type: 'ERROR', sheet: name, detail: '缺少既有分頁' }); return; }
    var hdr = pqHeaders_(sh);
    while (hdr.length && hdr[hdr.length - 1] === null) hdr.pop();
    (spec.add_columns || []).forEach(function (col) {
      if (hdr.indexOf(col) >= 0) return;
      hdr.push(col);
      changes.push({ type: 'add_column', sheet: name, column: col, index: hdr.length });
      if (apply) {
        if (sh.getMaxColumns() < hdr.length) sh.insertColumnsAfter(sh.getMaxColumns(), hdr.length - sh.getMaxColumns());
        sh.getRange(1, hdr.length).setValue(col).setFontWeight('bold');
      }
    });
    var rows = spec.append_rows || [];
    if (rows.length) {
      var existing = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map(function (r) { return r[0]; }) : [];
      rows.forEach(function (r) {
        if (existing.indexOf(r[0]) >= 0) return;
        changes.push({ type: 'append_row', sheet: name, key: r[0] });
        if (apply) sh.appendRow(r);
      });
    }
  });
  // 2. 新分頁
  Object.keys(S.new_sheets).forEach(function (name) {
    var spec = S.new_sheets[name];
    var sh = ss.getSheetByName(name);
    if (sh) {
      var hdr = pqHeaders_(sh).filter(function (h) { return h !== null; });
      spec.columns.forEach(function (col) {
        if (hdr.indexOf(col) >= 0) return;
        hdr.push(col);
        changes.push({ type: 'add_column', sheet: name, column: col });
        if (apply) sh.getRange(1, hdr.length).setValue(col).setFontWeight('bold');
      });
      return;
    }
    changes.push({ type: 'add_sheet', sheet: name, columns: spec.columns });
    if (apply) {
      sh = ss.insertSheet(name);
      sh.getRange(1, 1, 1, spec.columns.length).setValues([spec.columns]).setFontWeight('bold');
      sh.setFrozenRows(1);
      // 系統寫入分頁的文字欄一律設為純文字，避免時間戳記、雜湊被自動轉型
      sh.getRange(1, 1, sh.getMaxRows(), spec.columns.length).setNumberFormat('@');
    }
  });
  // 3. 設定
  var st = ss.getSheetByName('設定');
  var sv = st.getDataRange().getValues();
  var sh0 = sv[0].map(String);
  var kc = sh0.indexOf('key'), vc = sh0.indexOf('value');
  var rowOf = {};
  for (var i = 1; i < sv.length; i++) if (sv[i][kc]) rowOf[String(sv[i][kc])] = i + 1;
  S.settings.update.forEach(function (u) {
    var r = rowOf[u.key];
    if (!r) { changes.push({ type: 'ERROR', sheet: '設定', detail: '缺少設定 ' + u.key }); return; }
    var old = String(sv[r - 1][vc]).toUpperCase() === String(u.value).toUpperCase() ? u.value : String(sv[r - 1][vc]);
    if (old !== u.value) {
      changes.push({ type: 'update_setting', key: u.key, old: old, new: u.value, reason: u.reason });
      if (apply) st.getRange(r, vc + 1).setNumberFormat('@').setValue(u.value);
    }
  });
  S.settings.add.forEach(function (a) {
    if (rowOf[a.key]) return;
    changes.push({ type: 'add_setting', key: a.key, value: a.value });
    if (apply) { st.appendRow([a.key, '', a.note]); st.getRange(st.getLastRow(), 2).setNumberFormat('@').setValue(a.value); rowOf[a.key] = st.getLastRow(); }
  });
  // 4. 範例列
  S.remove_example_rows.forEach(function (rr) {
    var sh = ss.getSheetByName(rr.sheet);
    var v = sh.getDataRange().getValues();
    var ci = v[0].map(String).indexOf(rr.match_header);
    for (var r = v.length - 1; r >= 1; r--) {
      if (typeof v[r][ci] === 'string' && v[r][ci].indexOf(rr.contains) >= 0) {
        changes.push({ type: 'remove_example_row', sheet: rr.sheet, row: r + 1, first_cell: String(v[r][0]) });
        if (apply) sh.deleteRow(r + 1);
      }
    }
  });
  var summary = {};
  changes.forEach(function (c) { summary[c.type] = (summary[c.type] || 0) + 1; });
  return { mode: apply ? 'apply' : 'dry-run', schema_version: S.schema_version, summary: summary, errors: changes.filter(function (c) { return c.type === 'ERROR'; }), changes: changes };
}

function pqVerify_() {
  var ss = SpreadsheetApp.getActive();
  var S = PQ_SCHEMA;
  var res = [];
  var add = function (id, scope, expected, actual) {
    res.push({ check_id: id, scope: scope, expected: String(expected), actual: String(actual), result: String(expected) === String(actual) ? 'PASS' : 'FAIL' });
  };
  add('V01', '分頁總數', S.source_template.sheet_count + Object.keys(S.new_sheets).length, ss.getSheets().length);
  Object.keys(S.existing_sheets).forEach(function (name, i) {
    var sh = ss.getSheetByName(name);
    var hdr = sh ? pqHeaders_(sh).filter(function (h) { return h !== null; }) : [];
    var want = S.existing_sheets[name].add_columns || [];
    var missing = want.filter(function (c) { return hdr.indexOf(c) < 0; });
    add('V10-' + (i + 1), name + '：新增欄位齊全', 0, missing.length);
  });
  Object.keys(S.new_sheets).forEach(function (name, i) {
    var sh = ss.getSheetByName(name);
    add('V20-' + (i + 1), name + '：新表欄位', S.new_sheets[name].columns.join('|'), sh ? pqHeaders_(sh).filter(function (h) { return h !== null; }).join('|') : '(缺)');
  });
  var s = pqSettings_();
  S.settings.update.forEach(function (u, i) { add('V30-' + (i + 1), '設定 ' + u.key, u.value, s[u.key]); });
  S.settings.add.forEach(function (a, i) { add('V31-' + (i + 1), '設定 ' + a.key + ' 存在', true, a.key in s); });
  add('V32', '學會授權前摘要開關', 'FALSE', s.summary_display_enabled);
  // 範本 16 項公式檢核（Google 試算表實際重算的結果）
  var ck = ss.getSheetByName('檢核').getRange(2, 1, S.source_template.check_rows, 4).getValues();
  add('V40', '範本 16 項公式檢核全為 PASS', S.source_template.check_rows, ck.filter(function (r) { return r[3] === 'PASS'; }).length);
  // 公開目錄（S1 拒發布規則在真實 Google 試算表資料上重跑）
  var built = pqBuildCatalogFromSheets_(s);
  add('V50', '公開目錄完整性檢查', 'ok', built.ok ? 'ok' : JSON.stringify(built.errors.slice(0, 3)));
  if (built.ok) res.push({ check_id: 'V51', scope: '公開目錄摘要碼（H1 連通測試頁會與網站 public_catalog.json 比對）', expected: '（H1 比對）', actual: PQEngine.digest(PQEngine.canonical(built.catalog)), result: 'INFO' });
  // 密鑰只在指令碼屬性
  var props = PropertiesService.getScriptProperties();
  add('V60', '指令碼屬性 OAUTH_CLIENT_SECRET 已設定', true, !!props.getProperty('OAUTH_CLIENT_SECRET'));
  add('V61', '指令碼屬性 PERSON_ID_HMAC_KEY 為 64 位十六進位', true, /^[0-9a-f]{64}$/.test(props.getProperty('PERSON_ID_HMAC_KEY') || ''));
  // 引擎自測：結構夾具（無臨床內容）
  var fx = { case_id: 'SELFTEST', version: 1, initial_node: 'A', nodes: [{ id: 'A', actions: [{ id: 'GO', next: 'Z' }] }, { id: 'Z', terminal: true }] };
  add('V70', '共用引擎在 Apps Script 可執行（版本 ' + PQEngine.ENGINE_VERSION + '）', true, PQEngine.validateCase(fx).ok);
  var now = new Date().toISOString();
  res.forEach(function (r) { r.run_at = now; r.evidence_ref = 'pqVerify_'; });
  return { results: res };
}

function pqWriteChecks_(results) {
  var sh = SpreadsheetApp.getActive().getSheetByName('檢核');
  var hdr = pqHeaders_(sh);
  var start = hdr.indexOf('check_id') + 1;
  if (start < 1) throw new Error('檢核分頁缺 check_id 欄，請先執行遷移');
  var cols = ['check_id', 'scope', 'expected', 'actual', 'result', 'evidence_ref', 'run_at'];
  var last = Math.max(sh.getLastRow(), 2);
  sh.getRange(2, start, last - 1, cols.length).clearContent();
  var rows = results.map(function (r) { return cols.map(function (c) { return r[c] === undefined ? '' : r[c]; }); });
  sh.getRange(2, start, rows.length, cols.length).setNumberFormat('@').setValues(rows);
}

// ===== Seed.gs =====
/*
 * 從種子建立控制台（只用於全新空白試算表）
 * 種子＝控制台範本 v0.5 全部分頁的值與公式（JSON → gzip → base64），由管理者貼入第一個分頁的 A 欄（可分多格）。
 * 種子含公版原文，只存在私人試算表，不放 GitHub；本檔只保存其 SHA-256，貼錯或截斷即拒絕。
 */
var PQ_SEED_SHA256 = 'e57a97dd43e378ca8a694d5cc1bab5c1d32865f3be799480d640612d611af641';
var PQ_SEED_SHEETS = ['工作表1', 'Sheet1'];

function pqMenuSeed() {
  var r = pqSeedFromCells_();
  SpreadsheetApp.getUi().alert('從種子建立控制台', r.ok ? '完成：建立 ' + r.sheets + ' 張分頁、寫入 ' + r.formulas + ' 個公式。下一步請執行「1. 遷移試跑」。' : '未執行：' + r.error, SpreadsheetApp.getUi().ButtonSet.OK);
}

function pqSeedFromCells_() {
  var ss = SpreadsheetApp.getActive();
  var src = null;
  PQ_SEED_SHEETS.forEach(function (n) { if (!src && ss.getSheetByName(n)) src = ss.getSheetByName(n); });
  if (!src) return { ok: false, error: '找不到「工作表1」分頁' };
  var n = src.getLastRow();
  if (n < 1) return { ok: false, error: '工作表1 的 A 欄是空的' };
  var text = src.getRange(1, 1, n, 1).getValues().map(function (r) { return String(r[0]).replace(/\s+/g, ''); }).join('');
  if (pqSha256Hex_(text) !== PQ_SEED_SHA256) return { ok: false, error: '種子雜湊不符（可能貼錯或被截斷），長度 ' + text.length };
  var json = Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(text), 'application/x-gzip')).getDataAsString('UTF-8');
  var data = JSON.parse(json);
  var exists = data.filter(function (d) { return ss.getSheetByName(d[0]); }).map(function (d) { return d[0]; });
  if (exists.length) return { ok: false, error: '已有同名分頁，為避免覆寫而停止：' + exists.join('、') };
  var formulas = [];
  data.forEach(function (d) {
    var name = d[0], rows = d[1];
    var width = rows.reduce(function (m, r) { return Math.max(m, r.length); }, 1);
    var sh = ss.insertSheet(name);
    if (sh.getMaxColumns() < width) sh.insertColumnsAfter(sh.getMaxColumns(), width - sh.getMaxColumns());
    var vals = rows.map(function (r, i) {
      var o = [];
      for (var j = 0; j < width; j++) {
        var v = j < r.length ? r[j] : '';
        if (typeof v === 'string' && v.charAt(0) === '=') { formulas.push({ sheet: name, row: i + 1, col: j + 1, f: v }); o.push(''); }
        else o.push(v);
      }
      return o;
    });
    // 日期樣式的文字（如 2023-11-02）先設為純文字格式，避免被試算表自動轉成日期（2026-12-01 H1 實測發現）
    vals.forEach(function (row, i) { row.forEach(function (v, j) { if (typeof v === 'string' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(v)) sh.getRange(i + 1, j + 1).setNumberFormat('@'); }); });
    if (vals.length) sh.getRange(1, 1, vals.length, width).setValues(vals);
    sh.getRange(1, 1, 1, width).setFontWeight('bold');
    sh.setFrozenRows(1);
  });
  // 公式在所有分頁建立後才寫入，避免跨分頁參照變成 #REF!
  formulas.forEach(function (f) { ss.getSheetByName(f.sheet).getRange(f.row, f.col).setFormula(f.f); });
  ss.deleteSheet(src);
  SpreadsheetApp.flush();
  return { ok: true, sheets: data.length, formulas: formulas.length };
}

// ===== PreviewAssets.gs =====
// 由 tools/build.mjs 產生；請勿手改。
// engine/core.js sha256: 31a7c8a40c8100fb444fc1e137507eb2a939f27141b7f16d3dd0aa4dfecc5f49
var PQ_ENGINE_SRC = "/*\n * 藥師里程島 PharmaQuest — 共用引擎核心（狀態機、守衛條件、規準判定）\n *\n * 同一份檔案同時供：\n *   1. 瀏覽器（docs/engine/core.js，以一般 <script> 載入，掛在 globalThis.PQEngine）\n *   2. Apps Script（gas/EngineCore.gs，由 tools/build.mjs 原樣複製）\n *   3. Node 測試（module.exports）\n * 不得使用 DOM、fetch、SpreadsheetApp、Utilities 等環境專屬 API；不得使用 ES module 語法。\n * tools/build.mjs 會比對三份的 sha256，不一致則建置失敗。\n */\n(function (root) {\n  'use strict';\n\n  var ENGINE_VERSION = '0.1.0';\n  var DEFAULT_MAX_STEPS = 200;\n  var DEFAULT_MAX_VISITS = 5;\n  var DEFAULT_MAX_STATES = 20000;\n\n  var ERR = {\n    UNKNOWN_ACTION: 'UNKNOWN_ACTION',\n    ACTION_NOT_ENABLED: 'ACTION_NOT_ENABLED',\n    REQUIRES_NOT_MET: 'REQUIRES_NOT_MET',\n    TERMINAL_STATE: 'TERMINAL_STATE',\n    STEP_LIMIT: 'STEP_LIMIT',\n    VISIT_LIMIT: 'VISIT_LIMIT',\n    BRANCH_CONFLICT: 'BRANCH_CONFLICT',\n    NO_BRANCH: 'NO_BRANCH',\n    UNKNOWN_NODE: 'UNKNOWN_NODE',\n    VERSION_MISMATCH: 'VERSION_MISMATCH',\n    STATE_MISMATCH: 'STATE_MISMATCH',\n    SCHEMA: 'SCHEMA',\n    DUPLICATE_ID: 'DUPLICATE_ID',\n    DEAD_END: 'DEAD_END',\n    TRAP_STATE: 'TRAP_STATE',\n    UNREACHABLE_NODE: 'UNREACHABLE_NODE',\n    NO_TERMINAL_REACHABLE: 'NO_TERMINAL_REACHABLE',\n    STATE_SPACE_EXCEEDED: 'STATE_SPACE_EXCEEDED',\n    UNKNOWN_GUARD: 'UNKNOWN_GUARD',\n    RULE_SCHEMA: 'RULE_SCHEMA'\n  };\n\n  /* ---------- 小工具：純函式、無環境相依 ---------- */\n\n  function isObj(x) { return x !== null && typeof x === 'object' && !Array.isArray(x); }\n\n  function clone(x) { return JSON.parse(JSON.stringify(x)); }\n\n  // 以鍵名排序的 canonical JSON，供雜湊與比較。\n  function canonical(x) {\n    if (Array.isArray(x)) return '[' + x.map(canonical).join(',') + ']';\n    if (isObj(x)) {\n      var keys = Object.keys(x).sort();\n      return '{' + keys.map(function (k) { return JSON.stringify(k) + ':' + canonical(x[k]); }).join(',') + '}';\n    }\n    return JSON.stringify(x === undefined ? null : x);\n  }\n\n  // FNV-1a 32-bit；僅作完整性比對，不作安全用途。\n  function digest(str) {\n    var h = 0x811c9dc5;\n    for (var i = 0; i < str.length; i++) {\n      h ^= str.charCodeAt(i);\n      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;\n    }\n    return ('00000000' + h.toString(16)).slice(-8);\n  }\n\n  function fail(code, detail) { return { ok: false, error: { code: code, detail: detail || null } }; }\n\n  /* ---------- 守衛條件 ---------- */\n\n  // 語法：true | {all:[g]} | {any:[g]} | {not:g} | {flag:k, eq:v} | {done:actionId} | {visited:node, min:n}\n  function evalGuard(g, state) {\n    if (g === undefined || g === null || g === true) return true;\n    if (g === false) return false;\n    if (!isObj(g)) throw new Error(ERR.UNKNOWN_GUARD);\n    if (g.all) return g.all.every(function (s) { return evalGuard(s, state); });\n    if (g.any) return g.any.some(function (s) { return evalGuard(s, state); });\n    if (Object.prototype.hasOwnProperty.call(g, 'not')) return !evalGuard(g.not, state);\n    if (typeof g.flag === 'string') {\n      var v = Object.prototype.hasOwnProperty.call(state.flags, g.flag) ? state.flags[g.flag] : null;\n      return Object.prototype.hasOwnProperty.call(g, 'eq') ? v === g.eq : v === true;\n    }\n    if (typeof g.done === 'string') return state.done.indexOf(g.done) >= 0;\n    if (typeof g.visited === 'string') return (state.visits[g.visited] || 0) >= (g.min || 1);\n    throw new Error(ERR.UNKNOWN_GUARD);\n  }\n\n  function checkGuardSyntax(g, path, errors) {\n    try { evalGuard(g, { flags: {}, done: [], visits: {} }); }\n    catch (e) { errors.push({ code: ERR.UNKNOWN_GUARD, at: path }); }\n  }\n\n  /* ---------- 病例結構 ---------- */\n\n  function initialNodeId(caseDef) {\n    if (caseDef.initial_node) return caseDef.initial_node;\n    if (caseDef.initial_state && caseDef.initial_state.stage) return caseDef.initial_state.stage;\n    return null;\n  }\n\n  function indexNodes(caseDef) {\n    var map = {};\n    (caseDef.nodes || []).forEach(function (n) { map[n.id] = n; });\n    return map;\n  }\n\n  function initState(caseDef) {\n    var start = initialNodeId(caseDef);\n    var visits = {};\n    visits[start] = 1;\n    return {\n      case_id: caseDef.case_id,\n      case_version: caseDef.version,\n      node: start,\n      flags: clone(caseDef.flags_init || {}),\n      done: [],\n      visits: visits,\n      steps: 0,\n      actions: [],\n      terminal: !!(indexNodes(caseDef)[start] || {}).terminal\n    };\n  }\n\n  function findAction(node, actionId) {\n    var list = (node && node.actions) || [];\n    for (var i = 0; i < list.length; i++) if (list[i].id === actionId) return list[i];\n    return null;\n  }\n\n  function actionEnabled(action, state) {\n    if (action.requires && !action.requires.every(function (a) { return state.done.indexOf(a) >= 0; })) return false;\n    return evalGuard(action.guard, state);\n  }\n\n  function enabledActions(caseDef, state) {\n    if (state.terminal) return [];\n    var node = indexNodes(caseDef)[state.node];\n    return ((node && node.actions) || []).filter(function (a) { return actionEnabled(a, state); }).map(function (a) { return a.id; });\n  }\n\n  // 解析下一節點：單一 next，或 branches（守衛互斥，或以 priority 明確排序）。\n  function resolveNext(action, state) {\n    if (typeof action.next === 'string') return { ok: true, next: action.next };\n    var br = action.branches || [];\n    var matched = br.filter(function (b) { return evalGuard(b.guard, state); });\n    if (matched.length === 0) return fail(ERR.NO_BRANCH, { action: action.id });\n    if (matched.length === 1) return { ok: true, next: matched[0].next };\n    var withPri = matched.filter(function (b) { return typeof b.priority === 'number'; });\n    if (withPri.length !== matched.length) return fail(ERR.BRANCH_CONFLICT, { action: action.id, count: matched.length });\n    withPri.sort(function (a, b) { return a.priority - b.priority; });\n    if (withPri[0].priority === withPri[1].priority) return fail(ERR.BRANCH_CONFLICT, { action: action.id, priority: withPri[0].priority });\n    return { ok: true, next: withPri[0].next };\n  }\n\n  function step(caseDef, state, actionId) {\n    var nodes = indexNodes(caseDef);\n    if (state.terminal) return fail(ERR.TERMINAL_STATE, { node: state.node });\n    var node = nodes[state.node];\n    if (!node) return fail(ERR.UNKNOWN_NODE, { node: state.node });\n    var action = findAction(node, actionId);\n    if (!action) return fail(ERR.UNKNOWN_ACTION, { node: state.node, action: actionId });\n    if (action.requires && !action.requires.every(function (a) { return state.done.indexOf(a) >= 0; })) {\n      return fail(ERR.REQUIRES_NOT_MET, { action: actionId, requires: action.requires });\n    }\n    if (!evalGuard(action.guard, state)) return fail(ERR.ACTION_NOT_ENABLED, { action: actionId });\n    var maxSteps = caseDef.max_steps || DEFAULT_MAX_STEPS;\n    if (state.steps + 1 > maxSteps) return fail(ERR.STEP_LIMIT, { max_steps: maxSteps });\n\n    var s = clone(state);\n    if (action.set) Object.keys(action.set).forEach(function (k) { s.flags[k] = action.set[k]; });\n    if (s.done.indexOf(actionId) < 0) s.done.push(actionId);\n    var r = resolveNext(action, s);\n    if (!r.ok) return r;\n    var nextNode = nodes[r.next];\n    if (!nextNode) return fail(ERR.UNKNOWN_NODE, { node: r.next });\n    var maxVisits = nextNode.max_visits || caseDef.max_visits || DEFAULT_MAX_VISITS;\n    var v = (s.visits[r.next] || 0) + 1;\n    if (v > maxVisits) return fail(ERR.VISIT_LIMIT, { node: r.next, max_visits: maxVisits });\n    s.visits[r.next] = v;\n    s.node = r.next;\n    s.steps += 1;\n    s.actions.push(actionId);\n    s.terminal = !!nextNode.terminal;\n    return { ok: true, state: s };\n  }\n\n  // 重播：版本必須相符；任一步失敗即整體失敗（不默默回上一節點）。\n  function replay(caseDef, trace) {\n    if (!trace || trace.case_id !== caseDef.case_id) return fail(ERR.VERSION_MISMATCH, { reason: 'case_id' });\n    if (trace.case_version !== caseDef.version) {\n      return fail(ERR.VERSION_MISMATCH, { expected: caseDef.version, got: trace.case_version });\n    }\n    var s = initState(caseDef);\n    var acts = trace.actions || [];\n    for (var i = 0; i < acts.length; i++) {\n      var r = step(caseDef, s, acts[i]);\n      if (!r.ok) { r.error.at_index = i; return r; }\n      s = r.state;\n    }\n    return { ok: true, state: s };\n  }\n\n  function stateDigest(state) { return digest(canonical(state)); }\n\n  // 斷線恢復：以動作序列重播，比對保存的狀態雜湊，不信任保存的狀態本體。\n  function resume(caseDef, saved) {\n    var r = replay(caseDef, { case_id: saved.case_id, case_version: saved.case_version, actions: saved.actions });\n    if (!r.ok) return r;\n    if (saved.state_digest && saved.state_digest !== stateDigest(r.state)) return fail(ERR.STATE_MISMATCH, {});\n    return r;\n  }\n\n  function stateKey(s) {\n    return canonical({ n: s.node, f: s.flags, d: s.done.slice().sort(), v: s.visits });\n  }\n\n  /* ---------- 靜態驗證：可達狀態圖 ---------- */\n\n  function validateCase(caseDef, opts) {\n    opts = opts || {};\n    var errors = [];\n    if (!isObj(caseDef)) return { ok: false, errors: [{ code: ERR.SCHEMA, at: 'root' }], stats: {} };\n    ['case_id', 'version', 'nodes'].forEach(function (k) {\n      if (caseDef[k] === undefined) errors.push({ code: ERR.SCHEMA, at: k });\n    });\n    var nodes = caseDef.nodes || [];\n    var ids = {};\n    nodes.forEach(function (n, i) {\n      if (!n || typeof n.id !== 'string') { errors.push({ code: ERR.SCHEMA, at: 'nodes[' + i + ']' }); return; }\n      if (ids[n.id]) errors.push({ code: ERR.DUPLICATE_ID, at: 'node:' + n.id });\n      ids[n.id] = true;\n      var aids = {};\n      (n.actions || []).forEach(function (a) {\n        if (aids[a.id]) errors.push({ code: ERR.DUPLICATE_ID, at: 'action:' + n.id + '/' + a.id });\n        aids[a.id] = true;\n        checkGuardSyntax(a.guard, n.id + '/' + a.id, errors);\n        if (typeof a.next !== 'string' && !Array.isArray(a.branches)) errors.push({ code: ERR.SCHEMA, at: 'action:' + n.id + '/' + a.id + ':next' });\n        (a.branches || []).forEach(function (b, j) { checkGuardSyntax(b.guard, n.id + '/' + a.id + '#' + j, errors); });\n        var targets = typeof a.next === 'string' ? [a.next] : (a.branches || []).map(function (b) { return b.next; });\n        targets.forEach(function (t) { if (!ids[t] && !nodes.some(function (m) { return m && m.id === t; })) errors.push({ code: ERR.UNKNOWN_NODE, at: n.id + '/' + a.id + '->' + t }); });\n      });\n    });\n    var start = initialNodeId(caseDef);\n    if (!start || !ids[start]) errors.push({ code: ERR.UNKNOWN_NODE, at: 'initial:' + start });\n    if (errors.length) return { ok: false, errors: errors, stats: {} };\n\n    // 廣度優先遍歷所有可達狀態。\n    var maxStates = opts.max_states || DEFAULT_MAX_STATES;\n    var seen = {}; var order = []; var edges = {};\n    var s0 = initState(caseDef);\n    var queue = [s0]; seen[stateKey(s0)] = s0; order.push(stateKey(s0));\n    var nodeSeen = {}; nodeSeen[s0.node] = true;\n    var terminals = 0; var exceeded = false;\n    while (queue.length) {\n      var s = queue.shift(); var k = stateKey(s);\n      edges[k] = [];\n      if (s.terminal) { terminals++; continue; }\n      var node = indexNodes(caseDef)[s.node];\n      var any = false;\n      (node.actions || []).forEach(function (a) {\n        if (!actionEnabled(a, s)) return;\n        var r = step(caseDef, s, a.id);\n        if (!r.ok) {\n          // 達步數或造訪上限屬「有界迴圈」的正常截止，不視為錯誤；其他失敗為結構錯誤。\n          if (r.error.code === ERR.STEP_LIMIT || r.error.code === ERR.VISIT_LIMIT) return;\n          errors.push({ code: r.error.code, at: s.node + '/' + a.id, detail: r.error.detail });\n          return;\n        }\n        any = true;\n        var nk = stateKey(r.state);\n        edges[k].push(nk);\n        nodeSeen[r.state.node] = true;\n        if (!seen[nk]) {\n          if (order.length >= maxStates) { exceeded = true; return; }\n          seen[nk] = r.state; order.push(nk); queue.push(r.state);\n        }\n      });\n      if (!any) errors.push({ code: ERR.DEAD_END, at: s.node, detail: { done: s.done, flags: s.flags } });\n    }\n    if (exceeded) errors.push({ code: ERR.STATE_SPACE_EXCEEDED, at: 'max_states=' + maxStates });\n    nodes.forEach(function (n) { if (!nodeSeen[n.id]) errors.push({ code: ERR.UNREACHABLE_NODE, at: n.id }); });\n    if (terminals === 0) errors.push({ code: ERR.NO_TERMINAL_REACHABLE, at: start });\n\n    // 陷阱狀態：可達但無法再抵達任何終點（無出口迴圈）。\n    var canFinish = {};\n    order.forEach(function (key) { if (seen[key].terminal) canFinish[key] = true; });\n    var changed = true;\n    while (changed) {\n      changed = false;\n      order.forEach(function (key) {\n        if (canFinish[key]) return;\n        if ((edges[key] || []).some(function (t) { return canFinish[t]; })) { canFinish[key] = true; changed = true; }\n      });\n    }\n    var traps = order.filter(function (key) { return !canFinish[key] && (edges[key] || []).length > 0; });\n    if (traps.length) errors.push({ code: ERR.TRAP_STATE, at: traps.slice(0, 5).map(function (k) { return seen[k].node; }).join(','), detail: { count: traps.length } });\n\n    // 去重\n    var uniq = {}; errors = errors.filter(function (e) { var key = e.code + '|' + e.at; if (uniq[key]) return false; uniq[key] = true; return true; });\n    return { ok: errors.length === 0, errors: errors, stats: { reachable_states: order.length, terminal_states: terminals } };\n  }\n\n  /* ---------- 規準判定 ---------- */\n\n  // rule: {rule_id, version, kind: required|safety|acceptable, when: guard, critical?: bool}\n  // 重大錯誤（safety 且 critical）觸發即未通過，不可被任何其他項目抵銷（簽核 3-3）。\n  function validateRules(rules) {\n    var errors = [];\n    var keys = {};\n    (rules || []).forEach(function (r, i) {\n      if (!r || !r.rule_id || r.version === undefined || ['required', 'safety', 'acceptable'].indexOf(r.kind) < 0) {\n        errors.push({ code: ERR.RULE_SCHEMA, at: 'rules[' + i + ']' }); return;\n      }\n      var key = r.rule_id + '@' + r.version;\n      if (keys[key]) errors.push({ code: ERR.DUPLICATE_ID, at: 'rule:' + key });\n      keys[key] = true;\n      checkGuardSyntax(r.when, 'rule:' + key, errors);\n    });\n    return { ok: errors.length === 0, errors: errors };\n  }\n\n  function scoreAttempt(caseDef, rules, finalState) {\n    var v = validateRules(rules);\n    if (!v.ok) return { ok: false, error: { code: ERR.RULE_SCHEMA, detail: v.errors } };\n    if (finalState.case_id !== caseDef.case_id || finalState.case_version !== caseDef.version) {\n      return fail(ERR.VERSION_MISMATCH, {});\n    }\n    var out = { required_passed: [], required_failed: [], critical_triggered: [], safety_triggered: [], acceptable_seen: [] };\n    rules.forEach(function (r) {\n      var hit = evalGuard(r.when, finalState);\n      var key = r.rule_id + '@' + r.version;\n      if (r.kind === 'required') (hit ? out.required_passed : out.required_failed).push(key);\n      else if (r.kind === 'safety' && hit) { out.safety_triggered.push(key); if (r.critical) out.critical_triggered.push(key); }\n      else if (r.kind === 'acceptable' && hit) out.acceptable_seen.push(key);\n    });\n    var completed = !!finalState.terminal;\n    var result;\n    if (out.critical_triggered.length) result = 'FAIL_CRITICAL';\n    else if (!completed) result = 'INCOMPLETE';\n    else if (out.required_failed.length) result = 'FAIL_REQUIRED';\n    else result = 'PASS';\n    out.result = result;\n    out.completed = completed;\n    out.engine_version = ENGINE_VERSION;\n    return { ok: true, score: out };\n  }\n\n  var api = {\n    ENGINE_VERSION: ENGINE_VERSION,\n    ERR: ERR,\n    canonical: canonical,\n    digest: digest,\n    evalGuard: evalGuard,\n    initState: initState,\n    enabledActions: enabledActions,\n    step: step,\n    replay: replay,\n    resume: resume,\n    stateDigest: stateDigest,\n    validateCase: validateCase,\n    validateRules: validateRules,\n    scoreAttempt: scoreAttempt\n  };\n\n  root.PQEngine = api;\n  if (typeof module !== 'undefined' && module.exports) module.exports = api;\n})(typeof globalThis !== 'undefined' ? globalThis : this);\n";
var PQ_PREVIEW_HTML = "<!DOCTYPE html>\n<html lang=\"zh-Hant-TW\">\n<head>\n<meta charset=\"utf-8\">\n<base target=\"_top\">\n<style>\n:root{--p:#1A365D;--a:#167D8D;--bg:#F5F7FA;--ink:#172B3A;--mu:#4A5D6E;--line:#D5DDE5}\n*{box-sizing:border-box}body{margin:0;font:15px/1.6 system-ui,\"Noto Sans TC\",\"Microsoft JhengHei\",sans-serif;color:var(--ink);background:var(--bg)}\nheader{display:flex;gap:12px;align-items:center;padding:8px 14px;background:#fff;border-bottom:1px solid var(--line)}\nheader h1{font-size:17px;margin:0;color:var(--p)}.tag{font-size:12px;background:#FFF3D6;color:#7A4E00;padding:2px 8px;border-radius:999px}\nselect,button,textarea{font:inherit}select{min-height:36px;padding:0 8px;border:1px solid #A9B7C4;border-radius:6px;max-width:420px}\n.wrap{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:12px;padding:12px}\n.card{background:#fff;border:1px solid var(--line);border-radius:10px;padding:12px 14px}\n.card h2{font-size:16px;margin:0 0 6px;color:var(--p)}.mu{color:var(--mu);font-size:13px}\n.stem p{margin:4px 0}.stem table{border-collapse:collapse;font-size:13px;margin:6px 0}.stem td{border:1px solid var(--line);padding:3px 6px}\n.prompt{font-weight:600;margin:10px 0 6px}\n.acts{display:flex;flex-direction:column;gap:6px}\n.acts button{text-align:left;min-height:40px;padding:6px 10px;border:1px solid #A9B7C4;border-radius:6px;background:#fff;cursor:pointer}\n.acts button:hover{border-color:var(--a);background:#F0F8F9}.acts button.ck{border-style:dashed}\n.log{display:flex;flex-direction:column;gap:6px;max-height:300px;overflow:auto}\n.ev{border-left:4px solid var(--line);padding:4px 8px;background:var(--bg);border-radius:0 6px 6px 0;font-size:14px}\n.k-correct{border-color:#2E7F4E}.k-acceptable{border-color:#167D8D}.k-partial{border-color:#B07A1E}.k-error{border-color:#A3262A}.k-critical{border-color:#7A0E12;background:#FDECEC}.k-bonus{border-color:#3C64A8}.k-check{border-color:#5B6B7D}.k-info{border-color:#9AA8B5}\n.badge{font-size:12px;font-weight:700;margin-right:6px}\n.res{font-size:16px;font-weight:700;margin:8px 0}.PASS{color:#1E5B34}.FAIL_CRITICAL{color:#7A0E12}.FAIL_REQUIRED,.INCOMPLETE{color:#8A1F23}\ndetails{margin-top:8px}summary{cursor:pointer;color:var(--p);font-weight:600}\nul{margin:4px 0;padding-left:20px}textarea{width:100%;min-height:70px;border:1px solid #A9B7C4;border-radius:6px;padding:6px}\n.row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.btn{min-height:36px;padding:0 14px;border:0;border-radius:6px;background:var(--a);color:#fff;cursor:pointer}.btn2{background:var(--p)}\n.err{color:#8A1F23}\n</style>\n</head>\n<body>\n<header>\n  <h1>病例預覽</h1><span class=\"tag\">審查用・DRAFT・不記錄作答</span>\n  <label class=\"mu\">病例 <select id=\"sel\"><option value=\"\">載入中…</option></select></label>\n  <button class=\"btn btn2\" id=\"restart\" type=\"button\">重新開始</button>\n</header>\n<div class=\"wrap\">\n  <section class=\"card\">\n    <h2 id=\"title\"></h2><p class=\"mu\" id=\"meta\"></p>\n    <div class=\"stem\" id=\"stem\"></div>\n    <div class=\"prompt\" id=\"prompt\"></div>\n    <div class=\"acts\" id=\"acts\"></div>\n    <div id=\"result\"></div>\n  </section>\n  <section class=\"card\">\n    <h2>作答軌跡與回饋</h2>\n    <div class=\"log\" id=\"log\"><p class=\"mu\">選擇動作後，回饋會依序出現在這裡。</p></div>\n    <details id=\"keybox\"><summary>顯示標準答案與來源（審查用）</summary><div id=\"key\"></div></details>\n    <details><summary>寫審查意見</summary>\n      <p class=\"mu\">寫入控制台「回報」分頁（類別：審查意見）。請勿填寫任何病人資料。</p>\n      <textarea id=\"cm\" maxlength=\"2000\"></textarea>\n      <div class=\"row\"><button class=\"btn\" id=\"send\" type=\"button\">送出意見</button><span id=\"cmmsg\" class=\"mu\"></span></div>\n    </details>\n  </section>\n</div>\n<script>\n/*__ENGINE__*/\n</script>\n<script>\n(function(){\n  var E = window.PQEngine, C = null, S = null, steps = [];\n  var KIND = {correct:'✓ 正確',acceptable:'✓ 可接受',partial:'△ 部分正確',error:'✗ 錯誤',critical:'✗✗ 重大錯誤',bonus:'＋ 加分',check:'🔎 查證',info:'・'};\n  function $(id){return document.getElementById(id);}\n  function el(t,c,txt){var n=document.createElement(t);if(c)n.className=c;if(txt!==undefined)n.textContent=txt;return n;}\n  function rules(c){var r=[];(c.rules.required||[]).forEach(function(g,i){r.push({rule_id:'REQ'+(i+1),version:1,kind:'required',when:{any:g.map(function(a){return{done:a};})}});});\n    (c.rules.critical||[]).forEach(function(a,i){r.push({rule_id:'CRIT'+(i+1),version:1,kind:'safety',critical:true,when:{done:a}});});return r;}\n  function node(id){for(var i=0;i<C.nodes.length;i++)if(C.nodes[i].id===id)return C.nodes[i];return null;}\n  function action(nid,aid){var n=node(nid);for(var i=0;i<n.actions.length;i++)if(n.actions[i].id===aid)return n.actions[i];return null;}\n  function renderStem(){var s=$('stem');s.innerHTML='';(C.stem||[]).forEach(function(p){s.appendChild(el('p','',p));});\n    if(C.stem_table){var t=el('table');C.stem_table.forEach(function(r){var tr=el('tr');r.split('｜').forEach(function(x){tr.appendChild(el('td','',x));});t.appendChild(tr);});s.appendChild(t);}\n    (C.stem_after||[]).forEach(function(p){s.appendChild(el('p','',p));});}\n  function renderKey(){var k=$('key');k.innerHTML='';\n    [['必要行動',C.key.required],['可接受的其他做法',C.key.acceptable],['重大錯誤',C.key.critical],['備註',C.key.note],['來源',C.sources]].forEach(function(x){if(!x[1]||!x[1].length)return;k.appendChild(el('p','mu',x[0]));var u=el('ul');x[1].forEach(function(t){u.appendChild(el('li','',t));});k.appendChild(u);});\n    k.appendChild(el('p','mu','審查狀態：'+(C.review_status||'')+'；轉換來源：'+(C.source_doc||'')));}\n  function render(){\n    var n=node(S.node);$('prompt').textContent=S.terminal?'':(n.prompt||'');var box=$('acts');box.innerHTML='';\n    if(S.terminal){finish(n);return;}\n    E.enabledActions(C,S).forEach(function(aid){var a=action(S.node,aid);var b=el('button',a.kind==='check'?'ck':'',a.label);b.type='button';b.onclick=function(){go(aid);};box.appendChild(b);});\n  }\n  function go(aid){var a=action(S.node,aid);var r=E.step(C,S,aid);\n    if(!r.ok){$('result').appendChild(el('p','err','引擎拒絕：'+r.error.code));return;}\n    S=r.state;steps.push(aid);var d=el('div','ev k-'+a.kind);d.appendChild(el('span','badge',KIND[a.kind]||''));var fb=a.feedback.replace(/^加分：/,'').replace(/。$/,'');d.appendChild(document.createTextNode(a.label.replace(/。$/,'')===fb?a.label:a.label+'｜'+a.feedback));\n    var log=$('log');if(steps.length===1)log.innerHTML='';log.appendChild(d);log.scrollTop=log.scrollHeight;render();}\n  function finish(n){var sc=E.scoreAttempt(C,rules(C),S);var r=$('result');r.innerHTML='';\n    if(!sc.ok){r.appendChild(el('p','err','判分失敗：'+sc.error.code));return;}\n    var s=sc.score;var lab={PASS:'通過',FAIL_CRITICAL:'未通過：觸發重大錯誤（不可抵銷）',FAIL_REQUIRED:'未通過：必要行動未完成',INCOMPLETE:'未完成'}[s.result];\n    r.appendChild(el('p','mu',n.text||''));r.appendChild(el('p','res '+s.result,'結果：'+lab));\n    r.appendChild(el('p','mu','必要行動完成 '+s.required_passed.length+'／'+(s.required_passed.length+s.required_failed.length)+'；重大錯誤 '+s.critical_triggered.length+'；引擎 '+s.engine_version+'；步數 '+steps.length));\n    $('keybox').open=true;}\n  function start(){S=E.initState(C);steps=[];$('log').innerHTML='<p class=\"mu\">選擇動作後，回饋會依序出現在這裡。</p>';$('result').innerHTML='';$('keybox').open=false;\n    $('title').textContent=C.case_id+'｜'+C.title;$('meta').textContent='關卡：'+(C.station_ids||[]).join('、')+'｜版本 v'+C.version+'｜'+C.status+'｜目的：'+(C.goal||'');\n    var v=E.validateCase(C);if(!v.ok){$('result').appendChild(el('p','err','結構驗證未通過：'+JSON.stringify(v.errors).slice(0,300)));}\n    renderStem();renderKey();render();}\n  function load(id){if(!id)return;google.script.run.withSuccessHandler(function(js){C=JSON.parse(js);start();}).withFailureHandler(function(e){$('result').textContent='讀取失敗：'+e.message;}).pqPreviewCase(id);}\n  $('sel').onchange=function(){load(this.value);};$('restart').onclick=function(){if(C)start();};\n  $('send').onclick=function(){var t=$('cm').value.trim();if(!C||!t){$('cmmsg').textContent='請先選病例並填寫意見';return;}\n    $('send').disabled=true;google.script.run.withSuccessHandler(function(){$('cmmsg').textContent='已寫入回報分頁';$('cm').value='';$('send').disabled=false;})\n      .withFailureHandler(function(e){$('cmmsg').textContent='失敗：'+e.message;$('send').disabled=false;}).pqPreviewComment(C.case_id,C.version,t,steps.join('>'));};\n  google.script.run.withSuccessHandler(function(list){var s=$('sel');s.innerHTML='<option value=\"\">請選擇病例</option>';\n    if(!list.length){s.innerHTML='<option value=\"\">尚無病例草稿（請先執行「載入病例草稿」）</option>';return;}\n    list.forEach(function(x){var o=el('option','',x.case_id+'｜'+x.title+'（'+x.status+'）');o.value=x.key;s.appendChild(o);});})\n    .withFailureHandler(function(e){$('sel').innerHTML='<option>讀取失敗：'+e.message+'</option>';}).pqPreviewList();\n})();\n</script>\n</body>\n</html>\n";

// ===== Preview.gs =====
/*
 * 審查者病例預覽（主規格 §5「分支預覽」、M02 作者流程：草稿→預覽→雙審→發布）
 * - 只能從綁定試算表的選單開啟；能用的人＝能編輯控制台的人。網頁應用程式（doGet／doPost）不提供任何病例內容。
 * - 預覽不寫入嘗試、進度或人員分頁；審查意見寫入「回報」分頁。
 * - 病例草稿以「病例種子」貼入第一個分頁 A 欄載入：前 64 字元為其餘內容的 SHA-256，截斷或貼錯即拒絕。
 */
function pqMenuLoadCases() {
  var r = pqLoadCasesFromCells_();
  SpreadsheetApp.getUi().alert('載入病例草稿', r.ok ? '完成：新增 ' + r.added + ' 份、更新 ' + r.updated + ' 份、略過（已發布）' + r.skipped + ' 份。狀態一律為「草稿」。' : '未執行：' + r.error, SpreadsheetApp.getUi().ButtonSet.OK);
}

function pqMenuPreview() {
  var html = PQ_PREVIEW_HTML.replace('/*__ENGINE__*/', PQ_ENGINE_SRC);
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(html).setWidth(1180).setHeight(780), '病例預覽（審查用）');
}

function pqLoadCasesFromCells_() {
  var ss = SpreadsheetApp.getActive();
  var src = null;
  PQ_SEED_SHEETS.forEach(function (n) { if (!src && ss.getSheetByName(n)) src = ss.getSheetByName(n); });
  if (!src) return { ok: false, error: '找不到「工作表1」分頁' };
  var n = src.getLastRow();
  if (n < 1) return { ok: false, error: '工作表1 的 A 欄是空的' };
  var text = src.getRange(1, 1, n, 1).getValues().map(function (r) { return String(r[0]).replace(/\s+/g, ''); }).join('');
  var want = text.slice(0, 64), body = text.slice(64);
  if (!/^[0-9a-f]{64}$/.test(want) || pqSha256Hex_(body) !== want) return { ok: false, error: '病例種子雜湊不符（可能貼錯或被截斷），長度 ' + text.length };
  var data = JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(body), 'application/x-gzip')).getDataAsString('UTF-8'));
  if (data.kind !== 'pharmaquest-case-drafts' || !Array.isArray(data.cases)) return { ok: false, error: '不是病例草稿種子' };
  var limit = Number(pqSettings_().cell_char_limit || 30000);
  for (var i = 0; i < data.cases.length; i++) {
    var c = data.cases[i];
    var v = PQEngine.validateCase(c);
    if (!v.ok) return { ok: false, error: c.case_id + ' 結構驗證未通過：' + JSON.stringify(v.errors).slice(0, 200) };
    if (JSON.stringify(c).length > limit) return { ok: false, error: c.case_id + ' 超過單格上限 ' + limit };
  }
  var sh = ss.getSheetByName('病例');
  var all = sh.getDataRange().getValues();
  var hdr = all[0].map(String);
  var col = function (h) { var i = hdr.indexOf(h); if (i < 0) throw new Error('病例分頁缺欄位 ' + h); return i; };
  var statusCol = hdr.filter(function (h) { return h.indexOf('狀態') === 0; })[0];
  var added = 0, updated = 0, skipped = 0;
  data.cases.forEach(function (c) {
    var key = c.case_id + '@' + c.version;
    var rowIdx = -1;
    for (var r = 1; r < all.length; r++) if (String(all[r][col('case_version_key')]) === key) { rowIdx = r; break; }
    if (rowIdx > 0 && /已發布|已核准/.test(String(all[rowIdx][hdr.indexOf(statusCol)]))) { skipped++; return; }
    var row = rowIdx > 0 ? all[rowIdx].slice() : hdr.map(function () { return ''; });
    var set = function (h, v) { row[col(h)] = v; };
    set('family_id', c.family_id); set('case_id', c.case_id); set('version', c.version); set('標題', c.title);
    set(hdr.filter(function (h) { return h.indexOf('方案') === 0; })[0], '免費');
    set(hdr.filter(function (h) { return h.indexOf('分區') === 0; })[0], '練習');
    set('模式', '引導'); set('主要站號', (c.station_ids || [])[0] || ''); set(statusCol, '草稿');
    set('內容JSON', JSON.stringify(c)); set('備註', 'AI 依審查單轉換之預覽草稿；未發布；臨床與教學審查人須為審查者分頁中兩位不同且非作者之 reviewer_id');
    set('case_version_key', key); set('purpose', 'PRACTICE'); set('scope', 'STATION');
    set('epa_ids', (c.station_ids || []).map(function (s) { return s.split('-')[0].slice(1); }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(','));
    set('station_ids', (c.station_ids || []).join(',')); set('author_id', 'AI'); set('derived_family_group', c.family_id);
    if (rowIdx > 0) { sh.getRange(rowIdx + 1, 1, 1, row.length).setValues([row]); updated++; }
    else { sh.appendRow(row); added++; }
  });
  ss.deleteSheet(src);
  return { ok: true, added: added, updated: updated, skipped: skipped };
}

function pqPreviewRows_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('病例');
  var all = sh.getDataRange().getValues();
  var hdr = all[0].map(String);
  var ci = hdr.indexOf('內容JSON'), ki = hdr.indexOf('case_version_key');
  var si = hdr.indexOf(hdr.filter(function (h) { return h.indexOf('狀態') === 0; })[0]);
  var out = [];
  for (var r = 1; r < all.length; r++) {
    if (!all[r][ci]) continue;
    try { var c = JSON.parse(all[r][ci]); out.push({ key: String(all[r][ki] || (c.case_id + '@' + c.version)), case_id: c.case_id, title: c.title, status: String(all[r][si]), json: all[r][ci] }); }
    catch (e) { out.push({ key: 'row' + (r + 1), case_id: '第 ' + (r + 1) + ' 列', title: '內容JSON 無法解析', status: '錯誤', json: null }); }
  }
  return out;
}

function pqPreviewList() {
  return pqPreviewRows_().map(function (x) { return { key: x.key, case_id: x.case_id, title: x.title, status: x.status }; });
}

function pqPreviewCase(key) {
  var hit = pqPreviewRows_().filter(function (x) { return x.key === key; })[0];
  if (!hit || !hit.json) throw new Error('找不到病例或內容無法解析');
  return hit.json;
}

function pqPreviewComment(caseId, version, text, trace) {
  var t = String(text || '').slice(0, 2000);
  if (!t) throw new Error('意見是空的');
  var sh = SpreadsheetApp.getActive().getSheetByName('回報');
  var hdr = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
  var row = hdr.map(function () { return ''; });
  var set = function (h, v) { var i = hdr.indexOf(h); if (i >= 0) row[i] = v; };
  set('report_id', 'RV-' + Utilities.getUuid().slice(0, 8));
  set('case_id', String(caseId)); set('case_version', String(version)); set('類別', '審查意見');
  set('說明', t + (trace ? '｜作答軌跡：' + String(trace).slice(0, 500) : ''));
  set('建立時間', new Date().toISOString()); set('處理狀態', '待處理'); set('reviewer_role', '預覽審查');
  sh.appendRow(row);
  return true;
}
