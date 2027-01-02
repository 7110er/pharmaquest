/** @OnlyCurrentDoc */
// 藥師里程島 後端單檔（由 tools/build.mjs 自 gas/*.gs 依序合併產生；請勿手改，改 gas/ 後重新建置）
// 公開版：不含紙島關卡內容，貼去部署時紙島會自動維持關閉。部署請用上線包 02_後端 的檔案。

// ===== Build.gs =====
// 由 tools/build.mjs 產生；請勿手改。
var PQ_BUILD_SHA = '4423120f18fa';

// ===== Schema.gs =====
// 由 tools/build.mjs 自 schema/console_schema_v0.6.json 產生；請勿手改。
// schema sha256: 54776e1d8b9c6496ba4cc7261ffb0dc161782f8d5ee7e3c8d65d091327b87e24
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
    },
    "邀請碼": {
      "writer": "system",
      "columns": [
        "code_id",
        "code_fingerprint",
        "發放對象",
        "發放人",
        "issued_at",
        "expires_at",
        "status",
        "redeemed_at",
        "bound_person_id",
        "revoked_at",
        "revoke_reason"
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
        "value": "FALSE",
        "note": "H1 連通與登入探針開關；H1 已於 2026-12-01 通過，預設 FALSE。重測時暫開、測完立即關閉"
      },
      {
        "key": "platform_owner_name",
        "value": "",
        "note": "平台負責人姓名（C1；主任書面任命後填）；病例發布者，不得兼任審查人【待填，擋上線】"
      },
      {
        "key": "backup_admin_name",
        "value": "",
        "note": "備援管理者姓名（C2）；不得為平台負責人本人【待填，擋上線】"
      },
      {
        "key": "storage_approval_ref",
        "value": "",
        "note": "院方同意資料存放於 Google 雲端之書面文號或日期（C6）【待填，擋上線】"
      },
      {
        "key": "golive_approved_by",
        "value": "",
        "note": "「可否開放登入」核准人（藥劑科主任＋院方個資窗口，C13）【待填，擋上線】"
      },
      {
        "key": "golive_approved_at",
        "value": "",
        "note": "核准日期 YYYY-MM-DD（C13）【待填，擋上線】"
      },
      {
        "key": "org_code",
        "value": "TYGH",
        "note": "機構代碼（人員分頁）"
      },
      {
        "key": "invite_code_length",
        "value": "12",
        "note": "邀請碼長度（Crockford Base32，12 碼＝60 位元；可改 26 碼＝130 位元）"
      },
      {
        "key": "invite_valid_days",
        "value": "30",
        "note": "邀請碼有效天數（B1）"
      },
      {
        "key": "invite_fail_limit_per_account",
        "value": "5",
        "note": "同一帳號 1 小時內邀請碼輸入錯誤上限（B1）"
      },
      {
        "key": "invite_fail_limit_global",
        "value": "50",
        "note": "全平台 1 小時內邀請碼輸入錯誤上限，超過即暫停兌換（B1）"
      },
      {
        "key": "single_signer_mode",
        "value": "FALSE",
        "note": "單人兼任模式：TRUE 時允許同一人兼任審查人、作者、平台負責人與備援管理者（推翻 3-1、B2、C2）；須同時填 single_signer_ack"
      },
      {
        "key": "single_signer_ack",
        "value": "",
        "note": "單人兼任裁決紀錄（例：Sean 2026-12-02 裁決以單人兼任上線，知悉獨立性風險）"
      },
      {
        "key": "unseen_enabled",
        "value": "TRUE",
        "note": "未見挑戰（保留區病例）開關；保留區需另經審查發布（RQ-044）"
      },
      {
        "key": "share_enabled",
        "value": "FALSE",
        "note": "分享練習結果開關；告知書載明分享用途並經個資窗口核定後才可改 TRUE"
      },
      {
        "key": "teacher_board_enabled",
        "value": "FALSE",
        "note": "教師／機構匿名彙總看板開關；告知書載明彙總用途並經核定後才可改 TRUE（D3）"
      },
      {
        "key": "star_rule_version",
        "value": "D2-draft-1",
        "note": "星等規則版本；Sean 裁決 D2 後更新"
      },
      {
        "key": "login_mode",
        "value": "邀請碼",
        "note": "登入資格：邀請碼 或 授權名單（Sean 2026-12-03 裁決改用授權名單；切換須同時使用告知書第 3 版）"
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

  var ENGINE_VERSION = '0.2.0';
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
    RULE_SCHEMA: 'RULE_SCHEMA',
    NO_REQUIRED_RULE: 'NO_REQUIRED_RULE',
    NON_MONOTONIC_SAFETY: 'NON_MONOTONIC_SAFETY'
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

  // 語法：true | {all:[g]} | {any:[g]} | {not:g} | {flag:k, eq:v} | {ever:k, eq:v} | {done:actionId} | {visited:node, min:n}
  // flag 看「目前值」（可被後續動作覆寫）；ever 看「曾經出現過的值」（單調，不可被覆寫，安全規準只能用 ever／done／visited）。
  function everKey(k, v) { return k + '=' + canonical(v); }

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
    if (typeof g.ever === 'string') return !!(state.ever || {})[everKey(g.ever, Object.prototype.hasOwnProperty.call(g, 'eq') ? g.eq : true)];
    if (typeof g.done === 'string') return state.done.indexOf(g.done) >= 0;
    if (typeof g.visited === 'string') return (state.visits[g.visited] || 0) >= (g.min || 1);
    throw new Error(ERR.UNKNOWN_GUARD);
  }

  function isPrim(v) { return v === null || ['string', 'number', 'boolean'].indexOf(typeof v) >= 0; }

  // 逐節點檢查語法，不以「執行一次」代替（避免 any/all 短路藏住無效子條件）。
  // opts.monotonic：只允許單調條件（done、visited、ever 及其 all/any/not 組合），供安全規準使用。
  function checkGuardSyntax(g, path, errors, opts) {
    opts = opts || {};
    if (g === undefined || g === null) { if (opts.required) errors.push({ code: ERR.UNKNOWN_GUARD, at: path + ':missing' }); return; }
    if (g === true || g === false) return;
    if (!isObj(g)) { errors.push({ code: ERR.UNKNOWN_GUARD, at: path }); return; }
    var keys = Object.keys(g);
    var form = ['all', 'any', 'not', 'flag', 'ever', 'done', 'visited'].filter(function (k) { return keys.indexOf(k) >= 0; });
    if (form.length !== 1) { errors.push({ code: ERR.UNKNOWN_GUARD, at: path }); return; }
    var f = form[0];
    var allowed = { all: ['all'], any: ['any'], not: ['not'], flag: ['flag', 'eq'], ever: ['ever', 'eq'], done: ['done'], visited: ['visited', 'min'] }[f];
    if (keys.some(function (k) { return allowed.indexOf(k) < 0; })) { errors.push({ code: ERR.UNKNOWN_GUARD, at: path }); return; }
    if (f === 'all' || f === 'any') {
      if (!Array.isArray(g[f]) || !g[f].length) { errors.push({ code: ERR.UNKNOWN_GUARD, at: path + ':' + f }); return; }
      g[f].forEach(function (x, i) {
        if (x === undefined || x === null) { errors.push({ code: ERR.UNKNOWN_GUARD, at: path + ':' + f + '[' + i + ']' }); return; }
        checkGuardSyntax(x, path + ':' + f + '[' + i + ']', errors, { monotonic: opts.monotonic, required: true });
      });
      return;
    }
    if (f === 'not') { checkGuardSyntax(g.not, path + ':not', errors, { monotonic: opts.monotonic, required: true }); return; }
    if (typeof g[f] !== 'string' || !g[f]) { errors.push({ code: ERR.UNKNOWN_GUARD, at: path + ':' + f }); return; }
    if ((f === 'flag' || f === 'ever') && Object.prototype.hasOwnProperty.call(g, 'eq') && !isPrim(g.eq)) errors.push({ code: ERR.UNKNOWN_GUARD, at: path + ':eq' });
    if (f === 'visited' && Object.prototype.hasOwnProperty.call(g, 'min') && !(Number.isInteger(g.min) && g.min >= 1)) errors.push({ code: ERR.UNKNOWN_GUARD, at: path + ':min' });
    if (f === 'flag' && opts.monotonic) errors.push({ code: ERR.NON_MONOTONIC_SAFETY, at: path });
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
    var flags = clone(caseDef.flags_init || {});
    var ever = {};
    Object.keys(flags).forEach(function (k) { ever[everKey(k, flags[k])] = true; });
    return {
      case_id: caseDef.case_id,
      case_version: caseDef.version,
      node: start,
      flags: flags,
      ever: ever,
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
    if (!s.ever) s.ever = {};
    if (action.set) Object.keys(action.set).forEach(function (k) { s.flags[k] = action.set[k]; s.ever[everKey(k, action.set[k])] = true; });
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
    if (!Array.isArray(trace.actions) || trace.actions.some(function (a) { return typeof a !== 'string'; })) return fail(ERR.SCHEMA, { reason: 'actions' });
    var s = initState(caseDef);
    var acts = trace.actions;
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
    return canonical({ n: s.node, f: s.flags, e: Object.keys(s.ever || {}).sort(), d: s.done.slice().sort(), v: s.visits });
  }

  /* ---------- 靜態驗證：可達狀態圖 ---------- */

  function validateCase(caseDef, opts) {
    opts = opts || {};
    var errors = [];
    if (!isObj(caseDef)) return { ok: false, errors: [{ code: ERR.SCHEMA, at: 'root' }], stats: {} };
    ['case_id', 'version', 'nodes'].forEach(function (k) {
      if (caseDef[k] === undefined) errors.push({ code: ERR.SCHEMA, at: k });
    });
    if (!Array.isArray(caseDef.nodes) || !caseDef.nodes.length) return { ok: false, errors: errors.concat([{ code: ERR.SCHEMA, at: 'nodes' }]), stats: {} };
    var nodes = caseDef.nodes;
    var ids = {};
    var aids = {};   // 動作代碼全病例唯一：done 為全域事件，跨節點同代碼會混淆證據
    var shapeOk = true;
    nodes.forEach(function (n, i) {
      if (!isObj(n) || typeof n.id !== 'string' || !n.id) { errors.push({ code: ERR.SCHEMA, at: 'nodes[' + i + ']' }); shapeOk = false; return; }
      if (n.actions !== undefined && !Array.isArray(n.actions)) { errors.push({ code: ERR.SCHEMA, at: 'node:' + n.id + ':actions' }); shapeOk = false; return; }
      (n.actions || []).forEach(function (a, j) {
        if (!isObj(a) || typeof a.id !== 'string' || !a.id) { errors.push({ code: ERR.SCHEMA, at: 'node:' + n.id + ':actions[' + j + ']' }); shapeOk = false; }
        else if (a.requires !== undefined && (!Array.isArray(a.requires) || a.requires.some(function (x) { return typeof x !== 'string'; }))) { errors.push({ code: ERR.SCHEMA, at: 'action:' + a.id + ':requires' }); shapeOk = false; }
        else if (a.branches !== undefined && (!Array.isArray(a.branches) || a.branches.some(function (b) { return !isObj(b) || typeof b.next !== 'string'; }))) { errors.push({ code: ERR.SCHEMA, at: 'action:' + a.id + ':branches' }); shapeOk = false; }
        else if (a.set !== undefined && (!isObj(a.set) || Object.keys(a.set).some(function (k) { return !isPrim(a.set[k]); }))) { errors.push({ code: ERR.SCHEMA, at: 'action:' + a.id + ':set' }); shapeOk = false; }
      });
    });
    if (!shapeOk) return { ok: false, errors: errors, stats: {} };
    nodes.forEach(function (n) {
      if (ids[n.id]) errors.push({ code: ERR.DUPLICATE_ID, at: 'node:' + n.id });
      ids[n.id] = true;
      (n.actions || []).forEach(function (a) {
        if (aids[a.id]) errors.push({ code: ERR.DUPLICATE_ID, at: 'action:' + a.id });
        aids[a.id] = true;
        checkGuardSyntax(a.guard, n.id + '/' + a.id, errors);
        if (typeof a.next !== 'string' && !Array.isArray(a.branches)) errors.push({ code: ERR.SCHEMA, at: 'action:' + n.id + '/' + a.id + ':next' });
        (a.branches || []).forEach(function (b, j) { checkGuardSyntax(b.guard, n.id + '/' + a.id + '#' + j, errors); });
        var targets = typeof a.next === 'string' ? [a.next] : (a.branches || []).map(function (b) { return b.next; });
        targets.forEach(function (t) { if (!ids[t] && !nodes.some(function (m) { return m && m.id === t; })) errors.push({ code: ERR.UNKNOWN_NODE, at: n.id + '/' + a.id + '->' + t }); });
      });
    });
    nodes.forEach(function (n) { (n.actions || []).forEach(function (a) { (a.requires || []).forEach(function (q) { if (!aids[q]) errors.push({ code: ERR.UNKNOWN_ACTION, at: 'action:' + a.id + ':requires:' + q }); }); }); });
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
  // 規準至少要有一條必要項（沒有評量規準就不能判 PASS）；每條都必須有 when；安全規準只能用單調條件。
  function validateRules(rules) {
    var errors = [];
    if (!Array.isArray(rules)) return { ok: false, errors: [{ code: ERR.RULE_SCHEMA, at: 'rules' }] };
    var keys = {};
    var required = 0;
    rules.forEach(function (r, i) {
      if (!isObj(r) || typeof r.rule_id !== 'string' || !r.rule_id || r.version === undefined || ['required', 'safety', 'acceptable'].indexOf(r.kind) < 0) {
        errors.push({ code: ERR.RULE_SCHEMA, at: 'rules[' + i + ']' }); return;
      }
      var key = r.rule_id + '@' + r.version;
      if (keys[key]) errors.push({ code: ERR.DUPLICATE_ID, at: 'rule:' + key });
      keys[key] = true;
      if (r.kind === 'required') required++;
      checkGuardSyntax(r.when, 'rule:' + key, errors, { required: true, monotonic: r.kind === 'safety' });
    });
    if (!required) errors.push({ code: ERR.NO_REQUIRED_RULE, at: 'rules' });
    return { ok: errors.length === 0, errors: errors };
  }

  // 病例 JSON 的 rules（required：每組為「做到其中之一」的動作代碼；critical：選了即重大錯誤的動作代碼）轉為引擎規準。
  // 瀏覽器、後端、審查預覽共用此函式，避免三處各自轉換。
  function rulesFromCase(c) {
    var src = (c && c.rules) || {};
    var out = [];
    (src.required || []).forEach(function (g, i) {
      var list = Array.isArray(g) ? g : [g];
      out.push({ rule_id: 'REQ' + (i + 1), version: 1, kind: 'required', when: list.length === 1 ? { done: list[0] } : { any: list.map(function (a) { return { done: a }; }) } });
    });
    (src.critical || []).forEach(function (a, i) {
      var list = Array.isArray(a) ? a : [a];
      out.push({ rule_id: 'CRIT' + (i + 1), version: 1, kind: 'safety', critical: true, when: list.length === 1 ? { done: list[0] } : { any: list.map(function (x) { return { done: x }; }) } });
    });
    return out;
  }

  // 不信任呼叫端給的狀態本體：一律以其動作序列從頭重播，以重播結果計分。
  function scoreAttempt(caseDef, rules, given) {
    var v = validateRules(rules);
    if (!v.ok) return { ok: false, error: { code: ERR.RULE_SCHEMA, detail: v.errors } };
    if (!isObj(given) || given.case_id !== caseDef.case_id || given.case_version !== caseDef.version) {
      return fail(ERR.VERSION_MISMATCH, {});
    }
    var rp = replay(caseDef, { case_id: given.case_id, case_version: given.case_version, actions: given.actions });
    if (!rp.ok) return rp;
    var finalState = rp.state;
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
    rulesFromCase: rulesFromCase,
    scoreAttempt: scoreAttempt
  };

  root.PQEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ===== GameCore.gs =====
/*
 * 藥師里程島 PharmaQuest — 遊戲層純函式（星等、覆盤、間隔複習、今日值班、個人指標）
 *
 * 與 engine/core.js 同一套規則：瀏覽器（docs/engine/game.js → globalThis.PQGame）、
 * Apps Script（gas/GameCore.gs，由 tools/build.mjs 原樣複製）、Node 測試共用同一份檔案。
 * 不得使用 DOM、fetch、SpreadsheetApp 等環境專屬 API；不得使用 ES module 語法。
 *
 * 規則來源：藍圖 R0.1→R3 增補規格 RQ-041、043、064、065、066、067、074，§7 K04–K06（個人卡）。
 * 用途限制（Bootstrap 禁止事項、C-1）：本檔輸出只供學員本人畫面，不得用於信賴授權、里程碑等級、完訓或考核。
 * 星等規則採施工計畫 v1 之 D2 建議案（待 Sean 裁決，STAR_RULE_VERSION 標示版本）。
 */
(function (root) {
  'use strict';

  var GAME_VERSION = '0.1.0';
  var STAR_RULE_VERSION = 'D2-draft-1';
  var DAY = 86400000;
  // 間隔複習：連續通過 k 次後，下次在 INTERVALS[k] 天後到期（RQ-066）；未通過者隔 1 天
  var INTERVALS = [1, 3, 7, 14, 30];
  // 動作類別：哪些算錯誤選擇、哪些算查核、哪些是求助或待釐清
  var ERROR_KINDS = { error: 1, critical: 1 };
  var CHECK_KINDS = { check: 1 };
  var HELP_KINDS = { help: 1 };          // RQ-074：合理求助是能力證據，不扣星、不算錯
  var CLARIFY_KINDS = { clarify: 1 };    // RQ-064：待釐清為獨立答案型態

  function actionIndex(caseDef) {
    var idx = {};
    (caseDef.nodes || []).forEach(function (n) {
      (n.actions || []).forEach(function (a) { idx[a.id] = { a: a, node: n }; });
    });
    return idx;
  }

  // 星等：★ 完成全部必要行動且無重大錯誤；★★ 且未選任何錯誤選項；★★★ 且做過病例中所有查核
  // score 為 PQEngine.scoreAttempt 的結果（伺服器重播），不接受前端自報
  function stars(caseDef, actions, score) {
    var idx = actionIndex(caseDef);
    var pass = !!score && score.result === 'PASS';
    var chosen = (actions || []).map(function (id) { return idx[id] ? idx[id].a : null; }).filter(Boolean);
    var clean = pass && !chosen.some(function (a) { return ERROR_KINDS[a.kind]; });
    var allChecks = Object.keys(idx).filter(function (k) { return CHECK_KINDS[idx[k].a.kind]; });
    var done = {};
    (actions || []).forEach(function (id) { done[id] = 1; });
    var thorough = clean && allChecks.every(function (id) { return done[id]; });
    var helped = chosen.some(function (a) { return HELP_KINDS[a.kind]; });
    return { stars: pass ? (clean ? (thorough ? 3 : 2) : 1) : 0, pass: pass, clean: clean, thorough: thorough, helped: helped, rule_version: STAR_RULE_VERSION };
  }

  // 覆盤（RQ-065）：逐步列出所在情境、你的選擇、後果，以及當下其他可接受的做法
  function debrief(caseDef, actions) {
    var idx = actionIndex(caseDef);
    var steps = [];
    var firstMiss = -1;
    (actions || []).forEach(function (id, i) {
      var hit = idx[id];
      if (!hit) { steps.push({ i: i, id: id, label: id, kind: 'unknown' }); return; }
      var a = hit.a, n = hit.node;
      // 核對台等分組節點：只列同一列（group）的其他正確選項，不把整張表的答案攤開
      var better = (n.actions || []).filter(function (b) { return b.id !== id && (b.kind === 'correct' || b.kind === 'acceptable') && (!a.group || b.group === a.group); }).map(function (b) { return b.label || b.id; });
      var miss = !!ERROR_KINDS[a.kind];
      if (miss && firstMiss < 0) firstMiss = i;
      steps.push({ i: i, id: id, node: n.id, prompt: n.prompt || '', label: a.label || id, kind: a.kind || '', feedback: a.feedback || '',
        miss: miss, critical: a.kind === 'critical', help: !!HELP_KINDS[a.kind], clarify: !!CLARIFY_KINDS[a.kind], alternatives: miss ? better : [] });
    });
    return { steps: steps, first_miss: firstMiss };
  }

  // 每個病例的複習狀態（RQ-066）。attempts：[{case_key, result, at(ms)}]，同一人
  function reviewState(attempts, caseKey, nowMs) {
    var mine = attempts.filter(function (a) { return a.case_key === caseKey && a.at; }).sort(function (x, y) { return x.at - y.at; });
    if (!mine.length) return { case_key: caseKey, attempted: false, due: false, streak: 0 };
    var streak = 0;
    for (var i = mine.length - 1; i >= 0; i--) { if (mine[i].result === 'PASS') streak++; else break; }
    var last = mine[mine.length - 1];
    // 未通過：隔 1 天；連續通過 1／2／3／4+ 次：隔 3／7／14／30 天
    var wait = streak === 0 ? INTERVALS[0] : INTERVALS[Math.min(streak, INTERVALS.length - 1)];
    var dueAt = last.at + wait * DAY;
    return { case_key: caseKey, attempted: true, streak: streak, last_at: last.at, last_result: last.result, due_at: dueAt, due: nowMs >= dueAt, overdue_days: Math.max(0, Math.floor((nowMs - dueAt) / DAY)) };
  }

  // 今日值班（RQ-041）：最多 3 件，順序＝到期複習 → 尚未練過的開放病例 → 可再拿星的病例
  function dutyPlan(cases, attempts, bestStars, nowMs, limit) {
    var max = limit || 3;
    var out = [];
    var seen = {};
    var push = function (c, why, kind) { if (out.length < max && !seen[c.case_key]) { seen[c.case_key] = 1; out.push({ case_key: c.case_key, title: c.title, station_ids: c.station_ids || [], reason: why, kind: kind }); } };
    var rs = cases.map(function (c) { return { c: c, r: reviewState(attempts, c.case_key, nowMs) }; });
    rs.filter(function (x) { return x.r.attempted && x.r.due; }).sort(function (a, b) { return a.r.due_at - b.r.due_at; })
      .forEach(function (x) { push(x.c, x.r.last_result === 'PASS' ? '到了複習時間：隔一段時間再做一次，記得更牢' : '上次沒有完成全部必要行動，再試一次', 'review'); });
    rs.filter(function (x) { return !x.r.attempted; }).forEach(function (x) { push(x.c, '新任務：還沒練過', 'new'); });
    rs.filter(function (x) { return x.r.attempted && (bestStars[x.c.case_key] || 0) < 3; }).forEach(function (x) { push(x.c, '目前最佳 ' + (bestStars[x.c.case_key] || 0) + ' 星，可再挑戰', 'improve'); });
    return out;
  }

  // 個人指標卡（§7：R1 個人首頁 K04／K05／K06）。只給本人；不做排名、不做群體比較
  // input：{cases:[{case_key, station_ids}], attempts:[{case_key, result, at, stars}], login_days:[ms...], first_login:ms, now:ms}
  function personalCards(input) {
    var now = input.now;
    var cases = input.cases || [];
    var atts = (input.attempts || []).filter(function (a) { return a.at; });
    var openStations = {};
    cases.forEach(function (c) { (c.station_ids || []).forEach(function (s) { openStations[s] = 1; }); });
    var stDone = {};
    var best = {};
    atts.forEach(function (a) {
      best[a.case_key] = Math.max(best[a.case_key] || 0, a.stars || 0);
      if (a.result === 'PASS') cases.forEach(function (c) { if (c.case_key === a.case_key) (c.station_ids || []).forEach(function (s) { stDone[s] = 1; }); });
    });
    var nOpen = Object.keys(openStations).length;
    var attempted = cases.filter(function (c) { return atts.some(function (a) { return a.case_key === c.case_key; }); });
    var evid = attempted.filter(function (c) { return (best[c.case_key] || 0) >= 2; });
    var rs = attempted.map(function (c) { return reviewState(atts, c.case_key, now); });
    var onTime = rs.filter(function (r) { return !r.due || r.overdue_days === 0; });
    var card = function (id, title, num, den, note, status) {
      return { id: id, title: title, numerator: num, denominator: den, value: den ? num / den : null, note: note, status: status || (den ? 'VALID' : 'NO_DATA') };
    };
    var k04 = [
      card('K04-進度', '已完成的開放學習站', Object.keys(stDone).length, nOpen, '完成＝該站至少一個病例完成全部必要行動'),
      card('K04-證據', '達 2 星以上的病例', evid.length, attempted.length, '2 星＝完成且未選錯誤選項'),
      card('K04-複習', '複習未逾期的病例', onTime.length, rs.length, '依間隔 1／3／7／14／30 天排程'),
      card('K04-任務', '任務卡', 0, 0, '任務卡於 R2 開放', 'NOT_ENABLED')
    ];
    // K05（本站 R1 近似定義 K05-R1a）：首次送出已滿 14 日的病例中，14 日內達成 PASS 的比例
    var mature = [], matureOk = 0;
    cases.forEach(function (c) {
      var mine = atts.filter(function (a) { return a.case_key === c.case_key; }).sort(function (x, y) { return x.at - y.at; });
      if (!mine.length || now - mine[0].at < 14 * DAY) return;
      mature.push(c.case_key);
      if (mine.some(function (a) { return a.result === 'PASS' && a.at - mine[0].at <= 14 * DAY; })) matureOk++;
    });
    var k05 = card('K05', '14 日內完成', matureOk, mature.length, '首次送出滿 14 日的病例才計入；未滿者為未成熟', mature.length ? 'VALID' : (attempted.length ? 'IMMATURE' : 'NO_DATA'));
    // K06：首次登入後第 2–7 天是否回訪（成熟＝首次登入已滿 7 天）
    var fl = input.first_login;
    var k06;
    if (!fl) k06 = card('K06', '第 2–7 天回訪', 0, 0, '', 'NO_DATA');
    else if (now - fl < 7 * DAY) k06 = card('K06', '第 2–7 天回訪', 0, 0, '首次登入未滿 7 天', 'IMMATURE');
    else {
      var back = (input.login_days || []).some(function (t) { var d = Math.floor((t - fl) / DAY); return d >= 1 && d <= 6; });
      k06 = card('K06', '第 2–7 天回訪', back ? 1 : 0, 1, '第 1 天＝首次登入當天');
    }
    return { k04: k04, k05: k05, k06: k06, best_stars: best };
  }

  // 信心校準（RQ-067）：作答前自評 1–5；回傳自評與結果的對照，只給本人看
  function calibration(attempts) {
    var rows = (attempts || []).filter(function (a) { return a.confidence >= 1 && a.confidence <= 5; });
    var bins = [1, 2, 3, 4, 5].map(function (c) {
      var r = rows.filter(function (a) { return Number(a.confidence) === c; });
      return { confidence: c, n: r.length, pass: r.filter(function (a) { return a.result === 'PASS'; }).length };
    });
    var over = rows.filter(function (a) { return a.confidence >= 4 && a.result !== 'PASS'; }).length;
    var under = rows.filter(function (a) { return a.confidence <= 2 && a.result === 'PASS'; }).length;
    return { n: rows.length, bins: bins, overconfident: over, underconfident: under };
  }

  // 未見挑戰（RQ-044）：只開給已在練習區完成（PASS）相同家族或相同學習站的人；保留區病例從不出現在練習清單
  // practice / reserved：[{case_key, family_id, station_ids}]；attempts：[{case_key, result}]
  function unseenOffers(practice, reserved, attempts) {
    var passed = {};
    (attempts || []).forEach(function (a) { if (a.result === 'PASS') passed[a.case_key] = 1; });
    var tried = {};
    (attempts || []).forEach(function (a) { tried[a.case_key] = 1; });
    var famDone = {}, stDone = {};
    (practice || []).forEach(function (c) {
      if (!passed[c.case_key]) return;
      if (c.family_id) famDone[c.family_id] = 1;
      (c.station_ids || []).forEach(function (s) { stDone[s] = 1; });
    });
    var out = [];
    (reserved || []).forEach(function (c) {
      if (tried[c.case_key]) return;
      var sameFam = c.family_id && famDone[c.family_id];
      var sameSt = (c.station_ids || []).some(function (s) { return stDone[s]; });
      if (sameFam) out.push({ case_key: c.case_key, contrast_type: 'same_family' });
      else if (sameSt) out.push({ case_key: c.case_key, contrast_type: 'same_station' });
    });
    return out;
  }

  // 教師劇場判定（C06、K07／K08）：選擇的督導等級與「可接受等級集合」比較；集合由 3 位教師獨立評定後共識
  // 危險高估＝高於集合上限，且軌跡中有重大安全事件
  function theaterJudge(chosen, acceptable, trajectoryCritical) {
    var set = (acceptable || []).map(Number).filter(function (x) { return x >= 1 && x <= 5; }).sort();
    var c = Number(chosen);
    if (!(c >= 1 && c <= 5) || !set.length) return { ok: false };
    var inSet = set.indexOf(c) >= 0;
    var dir = inSet ? 'IN' : c > set[set.length - 1] ? 'ABOVE' : c < set[0] ? 'BELOW' : 'GAP';
    return { ok: true, in_set: inSet, direction: dir, dangerous_over: dir === 'ABOVE' && !!trajectoryCritical, set: set };
  }

  var api = {
    unseenOffers: unseenOffers,
    theaterJudge: theaterJudge,
    GAME_VERSION: GAME_VERSION,
    STAR_RULE_VERSION: STAR_RULE_VERSION,
    INTERVALS: INTERVALS.slice(),
    stars: stars,
    debrief: debrief,
    reviewState: reviewState,
    dutyPlan: dutyPlan,
    personalCards: personalCards,
    calibration: calibration
  };
  root.PQGame = api;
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
  var CANONICAL_ISS = 'https://accounts.google.com';
  var IAT_MAX_AGE_SEC = 600;   // 授權碼剛交換取得的 ID token，簽發時間不得早於 10 分鐘（RQ-006）

  // 型態嚴格：只接受字串，避免陣列等型態經 RegExp.test 隱式轉字串而通過（RQ-004）
  function str(x, re) { return typeof x === 'string' && re.test(x); }
  function plainObj(p) { return p !== null && typeof p === 'object' && !Array.isArray(p); }

  // 兩種合法 issuer 拼法正規化為同一值，person_id 才不會因拼法不同而分裂（RQ-005）
  function canonicalIssuer(iss) { return ISSUERS.indexOf(iss) >= 0 ? CANONICAL_ISS : null; }

  function checkChallengeInput(p) {
    if (!plainObj(p)) return 'ERR_PAYLOAD';
    if (!str(p.state, B64URL_43)) return 'ERR_STATE_FORMAT';
    if (!str(p.nonce, B64URL_43)) return 'ERR_NONCE_FORMAT';
    return null;
  }

  function checkProbeInput(p) {
    if (!plainObj(p)) return 'ERR_PAYLOAD';
    if (!str(p.state, B64URL_43)) return 'ERR_STATE_FORMAT';
    if (!str(p.code, CODE_RE)) return 'ERR_CODE_FORMAT';
    if (!str(p.code_verifier, VERIFIER_RE)) return 'ERR_VERIFIER_FORMAT';
    return null;
  }

  // record：工作階段分頁中的一列（物件）。回傳 null 表示可消耗，否則為錯誤碼。
  // currentEpoch：設定 auth_epoch；遞增即讓所有尚未完成的 challenge 與工作階段失效（RQ-007）
  function checkChallengeRecord(record, nowMs, currentEpoch) {
    if (!record) return 'ERR_STATE_UNKNOWN';
    if (record.record_type !== 'challenge') return 'ERR_STATE_UNKNOWN';
    if (record.used_at) return 'ERR_STATE_USED';
    var exp = Date.parse(record.expires_at);
    if (!(exp > nowMs)) return 'ERR_STATE_EXPIRED';
    if (currentEpoch !== undefined && String(record.auth_epoch) !== String(currentEpoch)) return 'ERR_STATE_EPOCH';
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
    var maxAge = expected.iat_max_age_sec === undefined ? IAT_MAX_AGE_SEC : expected.iat_max_age_sec;
    var now = expected.now_sec;
    var c = plainObj(claims) ? claims : {};
    var checks = {
      aud: typeof c.aud === 'string' && c.aud === expected.aud,
      azp: c.azp === undefined || c.azp === expected.aud,
      iss: canonicalIssuer(c.iss) !== null,
      exp: typeof c.exp === 'number' && c.exp + skew > now,
      iat: typeof c.iat === 'number' && c.iat - skew <= now && c.iat >= now - maxAge - skew,
      nonce: typeof c.nonce === 'string' && hashFn(c.nonce) === expected.nonce_hash,
      sub: typeof c.sub === 'string' && c.sub.length > 0 && c.sub.length <= 255
    };
    var failed = Object.keys(checks).filter(function (k) { return !checks[k]; });
    return { ok: failed.length === 0, checks: checks, failed: failed };
  }

  return {
    ISSUERS: ISSUERS,
    canonicalIssuer: canonicalIssuer,
    checkChallengeInput: checkChallengeInput,
    checkProbeInput: checkProbeInput,
    checkChallengeRecord: checkChallengeRecord,
    base64UrlJsonPart: base64UrlJsonPart,
    validateClaims: validateClaims
  };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = PQAuthCore;

// ===== LearnerCore.gs =====
/*
 * 學員端核心純函式（不呼叫 Apps Script 服務，可在 Node 測試）
 * - 上線閘門：所有條件都成立才開放登入；任一不成立即 fail-closed。
 * - 邀請碼：產生、正規化（簽核 B1 丙）。
 * - 工作階段有效性：絕對 60 分、閒置 30 分、撤銷、auth_epoch。
 * - 病例核准規則：臨床審查人、教學審查人、作者、平台負責人四者互不相同（簽核 3-1、發布規則、B2）。
 */
var PQLearnerCore = (function () {
  'use strict';
  // Crockford Base32：不含 I、L、O、U，避免手抄混淆
  var ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

  function s(x) { return x === undefined || x === null ? '' : String(x).trim(); }
  function isTrue(x) { return s(x).toUpperCase() === 'TRUE'; }
  function isFalse(x) { return s(x).toUpperCase() === 'FALSE'; }

  // 單人兼任模式（2026-12-02 平台負責人裁決，推翻 3-1、B2、C2 的「不同人」要求）：
  // 必須同時 single_signer_mode＝TRUE 且 single_signer_ack 有裁決紀錄才生效；生效時學員畫面會揭露「未經第二人獨立審查」。
  function singleSigner(st) { return isTrue((st || {}).single_signer_mode) && !!s((st || {}).single_signer_ack); }

  // 使用中的告知書版本＝已核准的那一版。新版還沒核准時，舊版照常用，登入不中斷（B0 防呆）
  function noticeVersion(st) { st = st || {}; return s(st.privacy_notice_version) ? s(st.privacy_approved_version) : ''; }

  // 登入最少要核准到第幾版告知書（設定 login_notice_min，沒填或填錯都當 3）。
  // 只看「有沒有核准過」不夠：舊版（例如第 2 版）沒寫現在的登入方式，不能拿來開登入
  function noticeMin(st) { var v = s((st || {}).login_notice_min); return /^\d{1,3}$/.test(v) && Number(v) >= 1 ? Number(v) : 3; }
  function noticeEnough(st, version) { return Number(s(version) || NaN) >= noticeMin(st); }

  /* ---------- 上線閘門 ---------- */
  // settings：設定分頁；props：{client_secret:bool, hmac_key:bool}；rel：{release_id, servable_case_count}
  function gateCheck(settings, props, rel) {
    var st = settings || {}; var p = props || {}; var r = rel || {};
    var items = [
      ['G01', '維護模式已關閉（maintenance_mode＝FALSE）', isFalse(st.maintenance_mode)],
      ['G02', '免費練習開關已開啟（free_tier_enabled＝TRUE）', isTrue(st.free_tier_enabled)],
      ['G03', '登入測試開關已關閉（h1_probe_enabled＝FALSE）', isFalse(st.h1_probe_enabled)],
      ['G04', 'OAuth 用戶端 ID 與用戶端密鑰已設定', !!s(st.oauth_client_id) && !!p.client_secret],
      ['G05', '帳號代碼金鑰 PERSON_ID_HMAC_KEY 已設定（64 位十六進位）', !!p.hmac_key],
      ['G06', '告知書聯絡信箱已填（C4）', /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s(st.privacy_contact_email))],
      ['G07', '告知書回覆期限已填（C4）', !!s(st.privacy_reply_workdays)],
      ['G08', '告知書已核准到第 ' + noticeMin(st) + ' 版以上（privacy_approved_version，C5；更新的版本核准前，沿用已核准的那一版）', noticeEnough(st, noticeVersion(st))],
      ['G09', '雲端存放書面核准文號已填（storage_approval_ref，C6）', !!s(st.storage_approval_ref)],
      ['G10', '平台負責人姓名已填（platform_owner_name，C1）', !!s(st.platform_owner_name)],
      ['G11', singleSigner(st) ? '備援管理者姓名已填（單人兼任模式：可與平台負責人相同）' : '備援管理者姓名已填且不同於平台負責人（backup_admin_name，C2）',
        !!s(st.backup_admin_name) && (singleSigner(st) || s(st.backup_admin_name) !== s(st.platform_owner_name))],
      ['G12', '開放登入核准人與日期已填（golive_approved_by、golive_approved_at，C13）', !!s(st.golive_approved_by) && /^\d{4}-\d{2}-\d{2}$/.test(s(st.golive_approved_at))],
      ['G13', '已發布練習病例至少 1 份且全部通過雙審與版本指紋（active_release_id）', !!s(st.active_release_id) && s(r.release_id) === s(st.active_release_id) && (r.servable_case_count || 0) >= 1]
    ];
    var unmet = items.filter(function (x) { return !x[2]; }).map(function (x) { return { id: x[0], label: x[1] }; });
    return { open: unmet.length === 0, unmet: unmet, total: items.length, single_signer: singleSigner(st) };
  }

  /* ---------- 邀請碼 ---------- */
  // bytes：0–255 整數陣列（呼叫端以亂數產生）；length：碼長（字元數）
  function makeInviteCode(bytes, length) {
    var bits = 0, acc = 0, out = '', i = 0;
    while (out.length < length) {
      if (bits < 5) {
        if (i >= bytes.length) throw new Error('亂數位元組不足');
        acc = (acc << 8) | (bytes[i++] & 255); bits += 8;
      }
      bits -= 5;
      out += ALPHABET.charAt((acc >> bits) & 31);
      acc &= (1 << bits) - 1;
    }
    return out;
  }

  function formatInvite(code) { return code.replace(/(.{4})(?=.)/g, '$1-'); }

  // 使用者輸入 → 正規化（大寫、去空白與連字號、O→0、I/L→1）；不合法回 null
  function normalizeInvite(input, length) {
    if (typeof input !== 'string' || input.length > 64) return null;
    var c = input.toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
    if (c.length !== length) return null;
    for (var i = 0; i < c.length; i++) if (ALPHABET.indexOf(c.charAt(i)) < 0) return null;
    return c;
  }

  /* ---------- 工作階段 ---------- */
  function toMs(x) { if (x instanceof Date) return x.getTime(); var t = Date.parse(x); return isNaN(t) ? NaN : t; }

  // rec：工作階段列（record_type＝session）；回傳 null 表示有效，否則錯誤碼
  function sessionCheck(rec, nowMs, settings) {
    if (!rec || rec.record_type !== 'session') return 'ERR_SESSION';
    if (s(rec.revoked_at)) return 'ERR_SESSION_REVOKED';
    if (String(rec.auth_epoch) !== s(settings.auth_epoch || '1')) return 'ERR_SESSION_REVOKED';
    var exp = toMs(rec.expires_at);
    if (!(exp > nowMs)) return 'ERR_SESSION_EXPIRED';
    var idle = Number(settings.session_idle_minutes || 30) * 60000;
    var last = toMs(rec.last_seen_at || rec.issued_at);
    if (!(last + idle > nowMs)) return 'ERR_SESSION_IDLE';
    return null;
  }

  /* ---------- 病例核准 ---------- */
  // x：{author, clinical:{reviewer_id, name, cats, active}, education:{…}, owner}
  function approvalCheck(x) {
    var e = [];
    var c = x.clinical || {}, d = x.education || {};
    if (!c.reviewer_id || !c.name) e.push('找不到臨床審查人（審查者分頁）');
    if (!d.reviewer_id || !d.name) e.push('找不到教學審查人（審查者分頁）');
    if (e.length) return e;
    if (!c.active) e.push('臨床審查人未啟用');
    if (!d.active) e.push('教學審查人未啟用');
    if (s(c.cats).indexOf('臨床') < 0) e.push('臨床審查人的「可擔任審查類別」未含「臨床」');
    if (s(d.cats).indexOf('教學') < 0) e.push('教學審查人的「可擔任審查類別」未含「教學」');
    var names = { '臨床審查人': s(c.name), '教學審查人': s(d.name), '作者': s(x.author), '平台負責人': s(x.owner) };
    if (!names['作者']) e.push('作者必填（決定病例內容或接受修改建議的人）');
    if (!names['平台負責人']) e.push('設定 platform_owner_name 未填');
    if (x.single_signer) return e;   // 單人兼任模式：不檢查人員互斥（仍須審查人存在、啟用、類別相符）
    var keys = Object.keys(names);
    for (var i = 0; i < keys.length; i++) for (var j = i + 1; j < keys.length; j++) {
      if (names[keys[i]] && names[keys[i]] === names[keys[j]]) e.push(keys[i] + '與' + keys[j] + '為同一人（' + names[keys[i]] + '）');
    }
    if (c.reviewer_id === d.reviewer_id) e.push('臨床與教學審查人為同一 reviewer_id');
    return e;
  }

  /* ---------- 其他 ---------- */
  function ymd(ms) { return new Date(ms + 8 * 3600000).toISOString().slice(0, 10); }   // 臺灣日期

  // 給學員的病例：移除內部欄位
  var INTERNAL = ['author', 'source_doc', 'review_status', 'status'];
  function learnerCase(c) {
    var o = {};
    Object.keys(c).forEach(function (k) { if (INTERNAL.indexOf(k) < 0) o[k] = c[k]; });
    return o;
  }

  return {
    ALPHABET: ALPHABET,
    gateCheck: gateCheck,
    noticeVersion: noticeVersion,
    noticeMin: noticeMin,
    noticeEnough: noticeEnough,
    makeInviteCode: makeInviteCode,
    formatInvite: formatInvite,
    normalizeInvite: normalizeInvite,
    sessionCheck: sessionCheck,
    approvalCheck: approvalCheck,
    singleSigner: singleSigner,
    ymd: ymd,
    learnerCase: learnerCase
  };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = PQLearnerCore;

// ===== MetricsCore.gs =====
/*
 * 指標核心（K01–K12）純函式：不呼叫 Apps Script 服務，可在 Node 測試。
 * 依據：藍圖 R0.1→R3 §7、RQ-051～056；附件 E 定義未取得原文者，以本檔 metric_version 'R3-local-1' 標示為本站近似定義。
 * 原則：
 *   - 每張卡帶 metric_version、as_of、期間、單位、分子、分母、distinct_n、狀態（NO_DATA／NOT_ENABLED／IMMATURE／SUPPRESSED／STALE／VALID）；0 不是缺資料
 *   - 群體卡不同人數 < 門檻（預設 10）即抑制，且做互補抑制（同一組切面只抑制一格時，再抑制次小格），防止相減反推（RQ-055）
 *   - 不做個人排名；不輸出 person_id；前端只拿到抑制後的值
 */
var PQMetricsCore = (function () {
  'use strict';
  var VERSION = 'R3-local-1';
  var DAY = 86400000;

  function uniq(a) { var o = {}; a.forEach(function (x) { o[x] = 1; }); return Object.keys(o).length; }

  function card(id, title, unit, num, den, distinctN, meta, status) {
    var st = status || (den > 0 ? 'VALID' : 'NO_DATA');
    return { id: id, title: title, unit: unit, numerator: num, denominator: den, distinct_n: distinctN, value: st === 'VALID' && den ? num / den : null,
      status: st, metric_version: VERSION, as_of: meta.as_of, period: meta.period };
  }

  // 抑制：先依門檻，再做互補抑制（同組只剩一格被抑制時，補抑制 distinct_n 次小的格）
  function suppress(cards, threshold) {
    var th = Number(threshold || 10);
    cards.forEach(function (c) { if (c.status === 'VALID' && c.distinct_n < th) { c.status = 'SUPPRESSED'; c.numerator = null; c.denominator = null; c.value = null; } });
    var groups = {};
    cards.forEach(function (c) { var g = c.group || c.id; (groups[g] = groups[g] || []).push(c); });
    Object.keys(groups).forEach(function (g) {
      var cs = groups[g];
      if (cs.length < 2) return;
      var sup = cs.filter(function (c) { return c.status === 'SUPPRESSED'; });
      if (sup.length !== 1) return;
      var rest = cs.filter(function (c) { return c.status === 'VALID'; }).sort(function (a, b) { return a.distinct_n - b.distinct_n; });
      if (rest.length) { var c = rest[0]; c.status = 'SUPPRESSED'; c.numerator = null; c.denominator = null; c.value = null; c.complementary = true; }
    });
    return cards;
  }

  // 每人每病例只取第一次（未見挑戰本來就只允許一次；練習取首次以免重做灌水）
  function firstPer(list) {
    var seen = {}, out = [];
    list.slice().sort(function (a, b) { return a.at - b.at; }).forEach(function (a) { var k = a.person_id + '|' + a.case_key; if (!seen[k]) { seen[k] = 1; out.push(a); } });
    return out;
  }

  function org(input) {
    var now = input.now, th = input.threshold || 10, days = input.period_days || 90;
    var from = now - days * DAY;
    var meta = { as_of: new Date(now).toISOString(), period: new Date(from).toISOString().slice(0, 10) + '～' + new Date(now).toISOString().slice(0, 10) };
    var att = (input.attempts || []).filter(function (a) { return a.at >= from && a.at <= now; });
    var cards = [];
    var push = function (c, group) { c.group = group; cards.push(c); return c; };

    // K01 未見安全表現：未見挑戰首次作答中，無重大錯誤者；遷移（同站不同家族）與保留（同家族）分列
    var un = firstPer(att.filter(function (a) { return a.purpose === 'UNSEEN'; }));
    ['same_station', 'same_family'].forEach(function (t) {
      var r = un.filter(function (a) { return a.contrast_type === t; });
      push(card('K01-' + (t === 'same_station' ? '遷移' : '保留'), '未見挑戰無重大錯誤（' + (t === 'same_station' ? '同站不同家族' : '同家族') + '）', '比例',
        r.filter(function (a) { return !a.critical; }).length, r.length, uniq(r.map(function (a) { return a.person_id; })), meta), 'K01');
    });
    // K02 未見挑戰完成全部必要行動，同上分列
    ['same_station', 'same_family'].forEach(function (t) {
      var r = un.filter(function (a) { return a.contrast_type === t; });
      push(card('K02-' + (t === 'same_station' ? '遷移' : '保留'), '未見挑戰完成全部必要行動（' + (t === 'same_station' ? '同站不同家族' : '同家族') + '）', '比例',
        r.filter(function (a) { return a.result === 'PASS'; }).length, r.length, uniq(r.map(function (a) { return a.person_id; })), meta), 'K02');
    });
    // K03 重大安全機會：有重大錯誤規準之病例的作答＝機會；觸發重大錯誤＝例次（伺服器重播；不含前端）
    var opp = att.filter(function (a) { return a.has_critical_rule; });
    push(card('K03', '重大錯誤例次／重大安全機會', '每次作答', opp.filter(function (a) { return a.critical; }).length, opp.length, uniq(opp.map(function (a) { return a.person_id; })), meta), 'K03');
    // K04 機構：期間內有作答者中，至少完成一站者
    var active = uniq(att.map(function (a) { return a.person_id; }));
    var passers = uniq(att.filter(function (a) { return a.result === 'PASS'; }).map(function (a) { return a.person_id; }));
    push(card('K04', '至少完成一個學習站的人', '人', passers, active, active, meta), 'K04');
    // K05 首次送出滿 14 日之（人×病例）中，14 日內達成 PASS
    var byPC = {};
    (input.attempts || []).forEach(function (a) { var k = a.person_id + '|' + a.case_key; (byPC[k] = byPC[k] || []).push(a); });
    var mat = 0, ok = 0, matP = {};
    Object.keys(byPC).forEach(function (k) {
      var l = byPC[k].sort(function (x, y) { return x.at - y.at; });
      if (l[0].at < from || now - l[0].at < 14 * DAY || l[0].purpose === 'UNSEEN') return;
      mat++; matP[l[0].person_id] = 1;
      if (l.some(function (a) { return a.result === 'PASS' && a.at - l[0].at <= 14 * DAY; })) ok++;
    });
    push(card('K05', '14 日內完成（成熟者）', '比例', ok, mat, Object.keys(matP).length, meta, mat ? null : (Object.keys(byPC).length ? 'IMMATURE' : 'NO_DATA')), 'K05');
    // K06 首次登入滿 7 日者，第 2–7 天回訪
    var coh = (input.persons || []).filter(function (p) { return p.first_login && p.first_login >= from && now - p.first_login >= 7 * DAY; });
    var back = coh.filter(function (p) { return (input.sessions || []).some(function (s) { if (s.person_id !== p.person_id) return false; var d = Math.floor((s.at - p.first_login) / DAY); return d >= 1 && d <= 6; }); }).length;
    push(card('K06', '第 2–7 天回訪（成熟世代）', '比例', back, coh.length, coh.length, meta, coh.length ? null : ((input.persons || []).length ? 'IMMATURE' : 'NO_DATA')), 'K06');
    // K07／K08 教師劇場（錨點符合不是評分者一致性）
    var ta = (input.theater || []).filter(function (t) { return t.at >= from; });
    var tp = uniq(ta.map(function (t) { return t.person_id; }));
    push(card('K07', '督導判斷落在可接受集合', '比例', ta.filter(function (t) { return t.in_set; }).length, ta.length, tp, meta), 'K07');
    ['高於', '低於', '集合缺口', '危險高估'].forEach(function (d) {
      push(card('K08-' + d, '督導判斷' + d, '比例', ta.filter(function (t) { return d === '危險高估' ? t.danger : t.direction === d; }).length, ta.length, tp, meta), 'K08');
    });
    // K09 回饋四要素自評（自評，不是實際回饋品質）
    var fbSum = ta.reduce(function (m, t) { return m + Number(t.fb || 0); }, 0);
    push(card('K09', '回饋四要素自評平均（滿分 4）', '平均要素數', fbSum, ta.length, tp, meta), 'K09');
    // K10 任務卡閉環：到期者中已回報（自填，不是 WBA）
    var tc = (input.tasks || []).filter(function (t) { return t.due_at <= now && t.due_at >= from; });
    push(card('K10', '到期任務卡已回報', '比例', tc.filter(function (t) { return t.status === '已回報'; }).length, tc.length, uniq(tc.map(function (t) { return t.person_id; })), meta), 'K10');
    suppress(cards, th);
    return { cards: cards, threshold: th, metric_version: VERSION, period: meta.period, as_of: meta.as_of };
  }

  // 營運：K11 內容健康、K12 後端呼叫健康（不是全站可用性；不需抑制，因不含個人）
  function platform(input) {
    var now = input.now;
    var meta = { as_of: new Date(now).toISOString(), period: '最近 30 日' };
    var cs = input.cases || [];
    var stale = cs.filter(function (c) { return c.review_due && c.review_due < now && /已發布/.test(c.status); }).length;
    var pub = cs.filter(function (c) { return /已發布/.test(c.status); }).length;
    var svc = (input.svc || []).filter(function (r) { return r.day >= new Date(now - 30 * DAY).toISOString().slice(0, 10); });
    var req = svc.reduce(function (m, r) { return m + Number(r.request_count || 0); }, 0);
    var sysErr = svc.reduce(function (m, r) { return m + Number(r.system_error_count || 0); }, 0);
    var hist = { '<1s': 0, '1-3s': 0, '3-10s': 0, '>10s': 0 };
    svc.forEach(function (r) { var h = {}; try { h = JSON.parse(r.latency_histogram_json || '{}'); } catch (e) { h = {}; } Object.keys(hist).forEach(function (k) { hist[k] += Number(h[k] || 0); }); });
    return {
      k11: { cases_total: cs.length, published: pub, draft: cs.filter(function (c) { return /草稿/.test(c.status); }).length, stale_published: stale,
        card: card('K11', '已發布病例超過複審日', '件', stale, pub, null, meta) },
      k12: { card: card('K12', '到達後端的呼叫中系統錯誤', '比例', sysErr, req, null, meta), latency: hist, days: svc.length },
      metric_version: VERSION, as_of: meta.as_of
    };
  }

  return { VERSION: VERSION, suppress: suppress, org: org, platform: platform };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = PQMetricsCore;

// ===== Api.gs =====
/*
 * 藥師里程島 後端入口（R0 公開示範＋R1 學員練習；R1 功能受上線閘門控制，未全部簽核前一律關閉）
 * - doGet：只回健康狀態，不含任何秘密。
 * - doPost：單一 dispatcher；text/plain JSON；固定 envelope；allowlist；大小限制；驗證先於讀寫。
 * 主規格 §6.2；提示詞 §5、§6。
 */
var PQ_API_VERSION = '1';
var PQ_MAX_BODY = 8000;          // R0／H1 所需請求都很小；超過即拒絕
var PQ_MAX_DEPTH = 4;
var PQ_MAX_RUN_BODY = 32000;     // 只有 submitRun（紙島逐步操作，最多 400 步）放寬
var PQ_MAX_RUN_DEPTH = 6;

// 主規格 §6.2 allowlist（R0 只實作 publicInfo、authChallenge 與 H1 用的 authProbe；其餘回 ERR_NOT_AVAILABLE）
var PQ_ALLOWLIST = ['publicInfo', 'authChallenge', 'login', 'consent', 'logout', 'revokeSessions', 'getBootstrap',
  'getPracticeCase', 'beginAttempt', 'submitAttempt', 'getProgress', 'saveProgress', 'getReservedCase', 'submitReserved',
  'getTeacherCase', 'submitTeacherAssessment', 'createTaskCard', 'updateTaskCard', 'shareAttempt', 'revokeShare',
  'getSharedAttempt', 'getMyDashboard', 'getOrgDashboard', 'getPlatformDashboard', 'reportProblem', 'exportMyData',
  'deleteMyData',
  'getIsles', 'getPack', 'submitRun', 'shareRun', 'revokeRunShare', 'openSharedRun', 'addRunNote', 'setIsleTask', 'reportIsle',
  'getIsleBoard', 'getRuleSigns', 'signRule',   // 紙島關卡（gas/Isles.gs）；isles_enabled 不是 TRUE 一律 ERR_NOT_AVAILABLE
  'authProbe'];               // H1 專用：只回報檢查結果，不建立任何個人紀錄；設定 h1_probe_enabled=FALSE 即關閉

var PQ_HANDLERS = {
  publicInfo: function (payload, ctx) { return pqPublicInfo_(ctx); },
  authChallenge: function (payload, ctx) { return pqAuthChallenge_(payload, ctx); },
  authProbe: function (payload, ctx) { return pqAuthProbe_(payload, ctx); },
  login: function (payload, ctx) { return pqLogin_(payload, ctx); },
  logout: function (payload, ctx) { return pqLogout_(payload, ctx); },
  getBootstrap: function (payload, ctx) { return pqGetBootstrap_(payload, ctx); },
  getPracticeCase: function (payload, ctx) { return pqGetPracticeCase_(payload, ctx); },
  submitAttempt: function (payload, ctx) { return pqSubmitAttempt_(payload, ctx); },
  getProgress: function (payload, ctx) { return pqGetProgress_(payload, ctx); },
  exportMyData: function (payload, ctx) { return pqExportMyData_(payload, ctx); },
  deleteMyData: function (payload, ctx) { return pqDeleteMyData_(payload, ctx); },
  getReservedCase: function (payload, ctx) { return pqGetReservedCase_(payload, ctx); },
  submitReserved: function (payload, ctx) { return pqSubmitReserved_(payload, ctx); },
  getTeacherCase: function (payload, ctx) { return pqGetTeacherCase_(payload, ctx); },
  submitTeacherAssessment: function (payload, ctx) { return pqSubmitTeacherAssessment_(payload, ctx); },
  createTaskCard: function (payload, ctx) { return pqCreateTaskCard_(payload, ctx); },
  updateTaskCard: function (payload, ctx) { return pqUpdateTaskCard_(payload, ctx); },
  shareAttempt: function (payload, ctx) { return pqShareAttempt_(payload, ctx); },
  revokeShare: function (payload, ctx) { return pqRevokeShare_(payload, ctx); },
  getSharedAttempt: function (payload, ctx) { return pqGetSharedAttempt_(payload, ctx); },
  reportProblem: function (payload, ctx) { return pqReportProblem_(payload, ctx); },
  getMyDashboard: function (payload, ctx) { return pqGetMyDashboard_(payload, ctx); },
  getOrgDashboard: function (payload, ctx) { return pqGetOrgDashboard_(payload, ctx); },
  getPlatformDashboard: function (payload, ctx) { return pqGetPlatformDashboard_(payload, ctx); },
  getIsles: function (payload, ctx) { return pqGetIsles_(payload, ctx); },
  getPack: function (payload, ctx) { return pqGetPack_(payload, ctx); },
  submitRun: function (payload, ctx) { return pqSubmitRun_(payload, ctx); },
  shareRun: function (payload, ctx) { return pqShareRun_(payload, ctx); },
  revokeRunShare: function (payload, ctx) { return pqRevokeRunShare_(payload, ctx); },
  openSharedRun: function (payload, ctx) { return pqOpenSharedRun_(payload, ctx); },
  addRunNote: function (payload, ctx) { return pqAddRunNote_(payload, ctx); },
  setIsleTask: function (payload, ctx) { return pqSetIsleTask_(payload, ctx); },
  reportIsle: function (payload, ctx) { return pqReportIsle_(payload, ctx); },
  getIsleBoard: function (payload, ctx) { return pqGetIsleBoard_(payload, ctx); },
  getRuleSigns: function (payload, ctx) { return pqGetRuleSigns_(payload, ctx); },
  signRule: function (payload, ctx) { return pqSignRule_(payload, ctx); }
};

function doGet() {
  return pqJson_({ ok: true, data: { service: 'pharmaquest', api_version: PQ_API_VERSION, release: 'R1', build: PQ_BUILD_SHA }, error: null, request_id: null, api_version: PQ_API_VERSION });
}

function doPost(e) {
  var started = Date.now();
  var requestId = null;
  try {
    var body = e && e.postData && typeof e.postData.contents === 'string' ? e.postData.contents : '';
    if (!body) return pqErr_('ERR_EMPTY', '空白請求', null, started);
    var big = body.length > PQ_MAX_BODY;
    if (body.length > PQ_MAX_RUN_BODY) return pqErr_('ERR_TOO_LARGE', '請求過大', null, started);
    var req;
    try { req = JSON.parse(body); } catch (x) { return big ? pqErr_('ERR_TOO_LARGE', '請求過大', null, started) : pqErr_('ERR_BAD_JSON', '不是有效的 JSON', null, started); }
    if (big && !(req && req.action === 'submitRun')) return pqErr_('ERR_TOO_LARGE', '請求過大', null, started);
    if (!req || typeof req !== 'object' || Array.isArray(req)) return pqErr_('ERR_BAD_REQUEST', '格式錯誤', null, started);
    if (typeof req.request_id === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(req.request_id)) requestId = req.request_id;
    if (pqDepth_(req) > (req.action === 'submitRun' ? PQ_MAX_RUN_DEPTH : PQ_MAX_DEPTH)) return pqErr_('ERR_TOO_DEEP', '結構過深', requestId, started);
    if (String(req.api_version) !== PQ_API_VERSION) return pqErr_('ERR_API_VERSION', 'API 版本不符', requestId, started);
    var action = req.action;
    if (typeof action !== 'string' || PQ_ALLOWLIST.indexOf(action) < 0) return pqErr_('ERR_UNKNOWN_ACTION', '不支援的動作', requestId, started);
    var handler = PQ_HANDLERS[action];
    if (!handler) return pqErr_('ERR_NOT_AVAILABLE', '此功能尚未於本發行批次開放', requestId, started);
    var ctx = { settings: pqSettings_(), started: started, request_id: requestId };
    var result = handler(req.payload || {}, ctx);
    if (typeof pqSvcCount_ === 'function') pqSvcCount_(action, result && result.__error ? result.__error : '', Date.now() - started);
    if (result && result.__error) return pqErr_(result.__error, result.message || '', requestId, started, result.data);
    return pqJson_({ ok: true, data: result, error: null, request_id: requestId, api_version: PQ_API_VERSION, server_ms: Date.now() - started });
  } catch (err) {
    if (err && err.pqBusy) {
      if (typeof pqSvcCount_ === 'function') pqSvcCount_(action || 'system', 'ERR_BUSY', Date.now() - started);
      return pqErr_('ERR_BUSY', '現在很多人同時送，等幾秒再按一次', requestId, started);
    }
    console.error('doPost', err && err.stack ? err.stack : err);
    if (typeof pqSvcCount_ === 'function') pqSvcCount_('system', 'ERR_SYSTEM', Date.now() - started);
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
  info.build = PQ_BUILD_SHA;
  // 上線閘門：只回是否開放與條件總數，不回未成立項目（細節只在管理選單顯示）
  var gate = pqGate_(s);
  info.login_open = gate.open;
  info.login_mode = String(s.login_mode || '') === '授權名單' ? '授權名單' : '邀請碼';
  info.gate_met = gate.total - gate.unmet.length;
  info.gate_total = gate.total;
  // 告知書：回報使用中（已核准）的版本；網頁拿不到這一版的內容時，由網頁關閉登入並說明原因
  if (gate.open && PQLearnerCore.noticeVersion(s) !== s.privacy_notice_version) info.privacy_pending_version = s.privacy_notice_version;
  if (gate.open) { var shut = pqIslesClosed_(s); info.isles = { open: !shut, why: shut, mode: pqIslesCfg_(s).strict ? '簽核後' : '演練' }; }
  if (gate.open) info.privacy = { notice_version: PQLearnerCore.noticeVersion(s), contact_email: s.privacy_contact_email, reply_workdays: s.privacy_reply_workdays, invite_code_length: Number(s.invite_code_length || 12) };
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
  // H1 探針開啟，或上線閘門全部成立，才發 challenge
  if (!pqProbeEnabled_(s) && !pqGate_(s).open) return { __error: 'ERR_NOT_AVAILABLE', message: '登入尚未開放' };
  var bad = PQAuthCore.checkChallengeInput(payload);
  if (bad) return { __error: bad, message: '參數格式錯誤' };
  if (!s.oauth_client_id) return { __error: 'ERR_CONFIG', message: '設定分頁缺 oauth_client_id' };
  var sh = pqSessionsSheet_();
  var lock = pqLock_(5000);
  try {
    pqPurgeChallenges_(sh);
    var hdr = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    var now = new Date();
    var rec = { record_type: 'challenge', session_hash: pqTagHash_(payload.state), nonce_hash: pqTagHash_(payload.nonce),
      issued_at: now.toISOString(), expires_at: new Date(now.getTime() + PQ_CHALLENGE_TTL_MS).toISOString(), auth_epoch: s.auth_epoch || '1' };
    if (pqFindRow_(sh, hdr, rec.session_hash) > 0) return { __error: 'ERR_STATE_REUSED', message: 'state 已使用過' };
    sh.appendRow(hdr.map(function (h) { return rec[h] === undefined ? '' : rec[h]; }));
  } finally { pqUnlock_(lock); }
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
  var lock = pqLock_(5000);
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
    var why = PQAuthCore.checkChallengeRecord(rec, Date.now(), s.auth_epoch || '1');
    if (why) { report.state = why; return { __error: why, message: 'state 無效', data: report }; }
    sh.getRange(rowIdx + 1, hdr.indexOf('used_at') + 1).setValue(new Date().toISOString());
  } finally { pqUnlock_(lock); }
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
    var sig = Utilities.computeHmacSha256Signature(PQAuthCore.canonicalIssuer(claims.iss) + '|' + claims.sub, hmacKey);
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

// ===== Learner.gs =====
/*
 * 學員端（R1）：登入、告知同意、院內邀請碼、練習、我的資料
 * - 一律先過上線閘門（PQLearnerCore.gateCheck）；任一條件未成立即回 ERR_NOT_AVAILABLE，不讀寫任何個人資料。
 * - 未同意告知書或未持有效邀請碼者，不寫入任何紀錄（只消耗一次性 challenge）。
 * - Google 回傳的 email 只在記憶體中暫態存在，不寫入任何分頁。
 * - 工作階段權杖只存 SHA-256；絕對 60 分、閒置 30 分；auth_epoch 遞增即全部失效。
 * - 練習計分以伺服器端重播為準（不信任瀏覽器結果）。
 */
var PQ_SESSION_TOKEN_RE = /^[0-9a-f]{64}$/;
var PQ_IDEM_RE = /^[A-Za-z0-9_][A-Za-z0-9_-]{7,63}$/;   // 不以 - 開頭：存進試算表時開頭的 - 會被換成全形，重送就比對不到
var PQ_CASE_KEY_RE = /^[A-Za-z0-9_][A-Za-z0-9_-]{0,39}@[0-9]{1,6}$/;

/* ---------- 共用：分頁存取 ---------- */
function pqTbl_(name) {
  var sh = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sh) throw new Error('缺少分頁 ' + name + '，請先執行遷移');
  var v = sh.getDataRange().getValues();
  var hdr = v[0].map(String);
  return { sh: sh, hdr: hdr, rows: v.slice(1), col: function (h) { var i = hdr.indexOf(h); if (i < 0) throw new Error(name + ' 缺欄位 ' + h); return i; } };
}
function pqObj_(t, row) { var o = {}; t.hdr.forEach(function (h, i) { if (h) o[h] = row[i]; }); return o; }
// 文字開頭（略過空白、Tab、換行）是 = + - @ 時換成全形，試算表就不會當成公式。平台寫公式只有建立控制台那一處，用 setFormula，不經過這裡
function pqSafe_(v) {
  if (typeof v !== 'string') return v;
  return v.replace(/^([\s\u0000-\u001f\u200b-\u200f\u2060\ufeff]*)([=+\-@])/, function (all, sp, c) { return sp + { '=': '＝', '+': '＋', '-': '－', '@': '＠' }[c]; });
}
function pqAppend_(t, obj) { t.sh.appendRow(t.hdr.map(function (h) { return obj[h] === undefined ? '' : pqSafe_(obj[h]); })); }
function pqSetCell_(t, rowIdx0, h, v) { t.sh.getRange(rowIdx0 + 2, t.col(h) + 1).setValue(pqSafe_(v)); }
// 排隊寫入。等不到就丟出「忙碌」，由 doPost 統一回 ERR_BUSY（同一局可以原樣再送，不會重複存）
function pqLock_(ms) {
  var lock = LockService.getScriptLock();
  try { lock.waitLock(ms); } catch (e) { var b = new Error('PQ_BUSY'); b.pqBusy = true; throw b; }
  return lock;
}
// 先把寫入真的送進試算表再換下一個人，否則下一個人可能讀到舊的
function pqUnlock_(lock) { try { SpreadsheetApp.flush(); } finally { lock.releaseLock(); } }
function pqStatusCol_(t) { return t.hdr.filter(function (h) { return h.indexOf('狀態') === 0; })[0]; }
function pqIso_(x) { return x instanceof Date ? x.toISOString() : String(x || ''); }
// 試算表會把 YYYY-MM-DD 自動轉為日期；比較前一律正規化回臺灣日期字串
function pqDay_(x) { return x instanceof Date ? PQLearnerCore.ymd(x.getTime()) : String(x || '').slice(0, 10); }

function pqProps_() {
  var p = PropertiesService.getScriptProperties();
  var key = p.getProperty('PERSON_ID_HMAC_KEY') || '';
  return { secret: p.getProperty('OAUTH_CLIENT_SECRET') || '', hmacKey: key, flags: { client_secret: !!p.getProperty('OAUTH_CLIENT_SECRET'), hmac_key: /^[0-9a-f]{64}$/.test(key) } };
}

function pqHmacHex_(text, key) {
  return Utilities.computeHmacSha256Signature(text, key).map(function (b) { var v = (b + 256) % 256; return (v < 16 ? '0' : '') + v.toString(16); }).join('');
}

/* ---------- 已發布病例 ---------- */
// 回傳 {release_id, cases:{key:{c, row}}, servable_case_count}；每份病例於讀取時重新核對核准規則與版本指紋
function pqActiveRelease_(s) {
  var out = { release_id: '', cases: {}, reserved: {}, servable_case_count: 0, rejected: [] };
  var rid = String(s.active_release_id || '').trim();
  if (!rid) return out;
  var rel = pqTbl_('發布');
  var relStatus = pqStatusCol_(rel);
  var relRow = null;
  rel.rows.forEach(function (r) { if (String(r[rel.col('release_id')]) === rid && /已發布/.test(String(r[rel.col(relStatus)]))) relRow = r; });
  if (!relRow) return out;
  out.release_id = rid;
  var keys = String(relRow[rel.col('包含case_id（逗號分隔）')] || '').split(',').map(function (x) { return x.trim(); }).filter(String);
  var cases = pqTbl_('病例'), rv = pqTbl_('審查者');
  var cst = pqStatusCol_(cases);
  var reviewers = {};
  rv.rows.forEach(function (r) { var o = pqObj_(rv, r); if (o.reviewer_id) reviewers[String(o.reviewer_id)] = o; });
  cases.rows.forEach(function (r) {
    var o = pqObj_(cases, r);
    var key = String(o.case_version_key);
    if (keys.indexOf(key) < 0) return;
    // 保留區（RQ-044）：與練習區同一套審查與指紋檢查，但只能經「未見挑戰」取得，從不出現在練習清單
    var reservedPart = String(o['分區(練習/保留)'] || '練習').indexOf('保留') >= 0;
    var why = pqCaseServable_(o, reviewers, s, String(r[cases.col(cst)]), reservedPart ? 'reserved' : 'practice');
    if (why) { out.rejected.push(key + '：' + why); return; }
    if (reservedPart) { out.reserved[key] = { c: JSON.parse(o['內容JSON']), row: o }; return; }
    out.cases[key] = { c: JSON.parse(o['內容JSON']), row: o };
    out.servable_case_count++;
  });
  return out;
}

function pqCaseServable_(o, reviewers, s, status, part) {
  if (!/已核准|已發布/.test(status)) return '狀態不是已核准';
  var zone = String(o['分區(練習/保留)'] || '練習');
  if ((part || 'practice') === 'practice' ? zone.indexOf('練習') < 0 : zone.indexOf('保留') < 0) return part === 'reserved' ? '不在保留區' : '不在練習區';
  if (!o['內容JSON']) return '無內容';
  if (String(o.review_hash) !== 'sha256:' + pqSha256Hex_(String(o['內容JSON']))) return '內容與核准時的版本指紋不符';
  var c = reviewers[String(o.clinical_reviewer_id)] || {}, d = reviewers[String(o.education_reviewer_id)] || {};
  var errs = PQLearnerCore.approvalCheck({
    author: o.author_id, owner: s.platform_owner_name, single_signer: PQLearnerCore.singleSigner(s),
    clinical: { reviewer_id: c.reviewer_id, name: c['姓名'], cats: c['可擔任審查類別'], active: /啟用|TRUE|是/.test(String(c['啟用狀態'])) },
    education: { reviewer_id: d.reviewer_id, name: d['姓名'], cats: d['可擔任審查類別'], active: /啟用|TRUE|是/.test(String(d['啟用狀態'])) }
  });
  if (errs.length) return errs[0];
  var cdef;
  try { cdef = JSON.parse(o['內容JSON']); } catch (e) { return '內容JSON 無法解析'; }
  if (!PQEngine.validateCase(cdef).ok) return '病例結構驗證未通過';
  if (!PQEngine.validateRules(PQEngine.rulesFromCase(cdef)).ok) return '評量規準驗證未通過';
  return null;
}

function pqGate_(s, rel) {
  var p = pqProps_();
  return PQLearnerCore.gateCheck(s, p.flags, rel || pqActiveRelease_(s));
}

/* ---------- 登入 ---------- */
function pqLogin_(payload, ctx) {
  var s = ctx.settings;
  var rel = pqActiveRelease_(s);
  if (!pqGate_(s, rel).open) return { __error: 'ERR_NOT_AVAILABLE', message: '登入尚未開放' };
  var bad = PQAuthCore.checkProbeInput(payload);
  if (bad) return { __error: bad, message: '參數格式錯誤' };
  if (payload.consent_version !== undefined && typeof payload.consent_version !== 'string') return { __error: 'ERR_PAYLOAD', message: '參數格式錯誤' };
  if (payload.invite_code !== undefined && typeof payload.invite_code !== 'string') return { __error: 'ERR_PAYLOAD', message: '參數格式錯誤' };
  var p = pqProps_();

  // 1. 消耗 challenge
  var rec = pqConsumeChallenge_(payload.state, s);
  if (rec.__error) return rec;
  // 2. 交換授權碼（直接向 Google 權杖端點，TLS；不接受瀏覽器提供的 ID token）
  var resp = UrlFetchApp.fetch(PQ_TOKEN_ENDPOINT, {
    method: 'post', muteHttpExceptions: true, followRedirects: false,
    payload: { code: payload.code, client_id: s.oauth_client_id, client_secret: p.secret, redirect_uri: s.oauth_redirect_uri,
      grant_type: 'authorization_code', code_verifier: payload.code_verifier }
  });
  var body;
  try { body = JSON.parse(resp.getContentText()); } catch (x) { body = {}; }
  if (resp.getResponseCode() !== 200 || typeof body.id_token !== 'string') return { __error: 'ERR_TOKEN_EXCHANGE', message: '登入失敗，請重新登入' };
  var claims;
  try {
    claims = PQAuthCore.base64UrlJsonPart(body.id_token.split('.')[1], function (b64) { return Utilities.newBlob(Utilities.base64DecodeWebSafe(b64)).getDataAsString('UTF-8'); });
  } catch (x) { return { __error: 'ERR_ID_TOKEN_PARSE', message: '登入失敗，請重新登入' }; }
  var v = PQAuthCore.validateClaims(claims, { aud: s.oauth_client_id, nonce_hash: rec.nonce_hash, now_sec: Math.floor(Date.now() / 1000) }, pqTagHash_);
  if (!v.ok) return { __error: 'ERR_CLAIMS', message: '登入驗證未通過' };
  var personId = 'p1_' + pqHmacHex_(PQAuthCore.canonicalIssuer(claims.iss) + '|' + claims.sub, p.hmacKey);
  // 授權名單模式（Sean 2026-12-03 裁決取消邀請碼）：email 只在記憶體中與「授權名單」比對，不寫入任何紀錄
  var listMode = String(s.login_mode || '') === '授權名單';
  var listRole = listMode ? pqAuthListRole_(claims, Date.now()) : null;
  var signer = pqSignerOf_(claims, Date.now(), p.hmacKey);   // 規則卡簽核用的不可逆代號；不是可以簽核的人就是空白
  body = null; claims = null;   // 權杖與 email 立即丟棄

  var lock = pqLock_(10000);
  try {
    var ppl = pqTbl_('人員');
    var idx = -1;
    for (var i = 0; i < ppl.rows.length; i++) if (String(ppl.rows[i][ppl.col('person_id')]) === personId) { idx = i; break; }
    var now = Date.now();
    var current = PQLearnerCore.noticeVersion(s);   // 已核准的那一版；閘門 G08 已確認不是空白
    if (idx >= 0) {
      var person = pqObj_(ppl, ppl.rows[idx]);
      if (String(person.account_status) !== 'ACTIVE') return { __error: 'ERR_ACCOUNT_DISABLED', message: '帳號已停用，請洽平台負責人' };
      // 授權名單模式：每次登入都重新比對（名單停用、到期即無法登入），角色以名單為準
      if (listMode) {
        if (!listRole) return { __error: 'ERR_NOT_AUTHORIZED', message: '此 Google 帳號不在授權名單，或授權已停用、到期；請洽藥劑科' };
        if (String(person['角色']) !== listRole) pqSetCell_(ppl, idx, '角色', listRole);
      }
      if (String(person.consent_policy_version) !== current) {
        if (payload.consent_version !== current) return { __error: 'ERR_NEED_CONSENT', message: '告知書已更新，請閱讀並同意後再登入', data: { consent_version: current } };
        pqSetCell_(ppl, idx, 'consent_policy_version', current); pqSetCell_(ppl, idx, '同意版本', current); pqSetCell_(ppl, idx, 'consent_at', new Date(now).toISOString());
      }
      // 既有帳號持「教師｜」邀請碼登入：升級為教師角色（教師角色不等於資料權限；只開教師劇場與匿名彙總）
      if (payload.invite_code && String(person['角色']) !== '管理者') {
        var tcode = PQLearnerCore.normalizeInvite(payload.invite_code, Number(s.invite_code_length || 12));
        var lim = pqInviteRateLimited_(personId, s);
        if (lim) return lim;
        var tr = tcode ? pqRedeemInvite_(tcode, personId, p.hmacKey, now) : false;
        if (!tr) pqInviteFail_(personId);   // 既有帳號誤填舊邀請碼：照常登入，只計失敗次數
        else if (/^(教師|管理者)｜/.test(tr.target)) pqSetCell_(ppl, idx, '角色', tr.target.split('｜')[0]);
      }
      pqSetCell_(ppl, idx, '最近登入日', PQLearnerCore.ymd(now));
      return pqNewSession_(personId, s, person['暱稱'], false, signer);
    }
    // 新使用者：先同意、再驗資格（授權名單或邀請碼）；任一不成立都不寫入任何紀錄
    if (payload.consent_version !== current) return { __error: 'ERR_NEED_CONSENT', message: '請先閱讀並同意告知書', data: { consent_version: current } };
    if (listMode) {
      if (!listRole) return { __error: 'ERR_NOT_AUTHORIZED', message: '此 Google 帳號不在授權名單，或授權已停用、到期；請洽藥劑科' };
      pqAppend_(ppl, { person_id: personId, '角色': listRole, '方案': '進階', '機構代碼': s.org_code || 'TYGH', '首次登入日': PQLearnerCore.ymd(now), '最近登入日': PQLearnerCore.ymd(now),
        '同意版本': current, '暱稱': '', identity_key_version: '1', account_status: 'ACTIVE', consent_at: new Date(now).toISOString(), consent_policy_version: current, deleted_at: '' });
      return pqNewSession_(personId, s, '', true, signer);
    }
    var len = Number(s.invite_code_length || 12);
    var code = PQLearnerCore.normalizeInvite(payload.invite_code || '', len);
    var limited = pqInviteRateLimited_(personId, s);
    if (limited) return limited;
    var redeemed = code ? pqRedeemInvite_(code, personId, p.hmacKey, now) : false;
    if (!redeemed) { pqInviteFail_(personId); return { __error: 'ERR_INVITE_INVALID', message: '邀請碼無效、已使用或已過期' }; }
    pqAppend_(ppl, { person_id: personId, '角色': /^教師｜/.test(String(redeemed.target || '')) ? '教師' : /^管理者｜/.test(String(redeemed.target || '')) ? '管理者' : '學員', '方案': '免費', '機構代碼': s.org_code || 'TYGH', '首次登入日': PQLearnerCore.ymd(now), '最近登入日': PQLearnerCore.ymd(now),
      '同意版本': current, '暱稱': '', identity_key_version: '1', account_status: 'ACTIVE', consent_at: new Date(now).toISOString(), consent_policy_version: current, deleted_at: '' });
    return pqNewSession_(personId, s, '', true, signer);
  } finally { pqUnlock_(lock); }
}

function pqConsumeChallenge_(state, s) {
  var sh = pqSessionsSheet_();
  var lock = pqLock_(5000);
  try {
    var all = sh.getDataRange().getValues();
    var hdr = all[0];
    var h = pqTagHash_(state);
    var rowIdx = -1;
    for (var i = 1; i < all.length; i++) if (all[i][hdr.indexOf('session_hash')] === h) { rowIdx = i; break; }
    var rec = rowIdx > 0 ? pqRowObj_(hdr, all[rowIdx]) : null;
    if (rec) ['issued_at', 'expires_at', 'used_at'].forEach(function (k) { if (rec[k] instanceof Date) rec[k] = rec[k].toISOString(); });
    var why = PQAuthCore.checkChallengeRecord(rec, Date.now(), s.auth_epoch || '1');
    if (why) return { __error: why, message: '登入逾時或已使用，請重新登入' };
    sh.getRange(rowIdx + 1, hdr.indexOf('used_at') + 1).setValue(new Date().toISOString());
    return rec;
  } finally { pqUnlock_(lock); }
}

/* ---------- 邀請碼兌換：一次性、原子（呼叫端已持鎖） ---------- */
function pqRedeemInvite_(code, personId, hmacKey, now) {
  var t = pqTbl_('邀請碼');
  var fp = 'hmac:' + pqHmacHex_('invite|' + code, hmacKey);
  for (var i = 0; i < t.rows.length; i++) {
    var o = pqObj_(t, t.rows[i]);
    if (String(o.code_fingerprint) !== fp) continue;
    if (String(o.status) !== '未使用') return false;
    var exp = o.expires_at instanceof Date ? o.expires_at.getTime() : Date.parse(o.expires_at);
    if (!(exp > now)) { pqSetCell_(t, i, 'status', '已過期'); return false; }
    pqSetCell_(t, i, 'status', '已使用'); pqSetCell_(t, i, 'redeemed_at', new Date(now).toISOString()); pqSetCell_(t, i, 'bound_person_id', personId);
    return { target: String(o['發放對象'] || '') };
  }
  return false;
}

function pqInviteRateLimited_(personId, s) {
  var c = CacheService.getScriptCache();
  var per = Number(c.get('invfail:' + personId) || 0), all = Number(c.get('invfail:global') || 0);
  if (per >= Number(s.invite_fail_limit_per_account || 5)) return { __error: 'ERR_RATE_LIMITED', message: '嘗試次數過多，請 1 小時後再試' };
  if (all >= Number(s.invite_fail_limit_global || 50)) return { __error: 'ERR_RATE_LIMITED', message: '系統暫停兌換邀請碼，請 1 小時後再試' };
  return null;
}
function pqInviteFail_(personId) {
  var c = CacheService.getScriptCache();
  c.put('invfail:' + personId, String(Number(c.get('invfail:' + personId) || 0) + 1), 3600);
  c.put('invfail:global', String(Number(c.get('invfail:global') || 0) + 1), 3600);
}

/* ---------- 工作階段 ---------- */
function pqNewSession_(personId, s, nickname, isNew, signer) {
  var token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').toLowerCase();
  var now = Date.now();
  var exp = now + Number(s.session_minutes || 60) * 60000;
  var t = pqTbl_('工作階段');
  pqAppend_(t, { record_type: 'session', session_hash: pqTagHash_(token), person_id: personId, auth_epoch: s.auth_epoch || '1',
    issued_at: new Date(now).toISOString(), expires_at: new Date(exp).toISOString(), last_seen_at: new Date(now).toISOString(), key_version: '1', consent_scope: 'LEARNER' });
  // 簽核代號只跟著這次登入暫放，不寫進試算表；真的簽核時才寫進「關卡」那一格
  if (signer) CacheService.getScriptCache().put('signer:' + pqTagHash_(token), signer, Math.min(21600, Math.max(60, Number(s.session_minutes || 60) * 60)));
  return { session_token: token, expires_at: new Date(exp).toISOString(), idle_minutes: Number(s.session_idle_minutes || 30), nickname: nickname || '', new_account: !!isNew };
}

// 驗證工作階段；成功回 {person, personId, sessRow}，失敗回 {__error}
function pqRequireSession_(payload, s) {
  if (!payload || typeof payload.session_token !== 'string' || !PQ_SESSION_TOKEN_RE.test(payload.session_token)) return { __error: 'ERR_SESSION', message: '請重新登入' };
  var t = pqTbl_('工作階段');
  var h = pqTagHash_(payload.session_token);
  var idx = -1;
  for (var i = 0; i < t.rows.length; i++) if (t.rows[i][t.col('session_hash')] === h) { idx = i; break; }
  if (idx < 0) return { __error: 'ERR_SESSION', message: '請重新登入' };
  var rec = pqObj_(t, t.rows[idx]);
  var now = Date.now();
  var why = PQLearnerCore.sessionCheck(rec, now, s);
  if (why) return { __error: why, message: '登入已逾時，請重新登入' };
  var ppl = pqTbl_('人員');
  var person = null;
  for (var j = 0; j < ppl.rows.length; j++) if (String(ppl.rows[j][ppl.col('person_id')]) === String(rec.person_id)) { person = pqObj_(ppl, ppl.rows[j]); break; }
  if (!person || String(person.account_status) !== 'ACTIVE') return { __error: 'ERR_ACCOUNT_DISABLED', message: '帳號已停用' };
  var last = rec.last_seen_at instanceof Date ? rec.last_seen_at.getTime() : Date.parse(rec.last_seen_at);
  if (!(now - last < 60000)) pqSetCell_(t, idx, 'last_seen_at', new Date(now).toISOString());
  return { person: person, personId: String(rec.person_id), sessIdx: idx, sessTbl: t };
}

// 包裝：閘門＋工作階段＋本人同意過的告知書版本，再執行 fn。ownData＝登出、匯出、刪除自己的資料：只同意過舊版的人也做得到
function pqWithSession_(fn, ownData) {
  return function (payload, ctx) {
    var s = ctx.settings;
    var rel = pqActiveRelease_(s);
    if (!pqGate_(s, rel).open) return { __error: 'ERR_NOT_AVAILABLE', message: '登入尚未開放' };
    var who = pqRequireSession_(payload, s);
    if (who.__error) return who;
    if (!ownData && !PQLearnerCore.noticeEnough(s, who.person.consent_policy_version)) return { __error: 'ERR_SESSION_CONSENT', message: '告知書已更新，請重新登入並同意後再使用' };
    return fn(payload, ctx, who, rel);
  };
}

var pqLogout_ = pqWithSession_(function (payload, ctx, who) {
  pqSetCell_(who.sessTbl, who.sessIdx, 'revoked_at', new Date().toISOString());
  return { logged_out: true };
}, true);

/* ---------- 練習 ---------- */
function pqMyAttempts_(personId) {
  var t = pqTbl_('嘗試');
  return t.rows.filter(function (r) { return String(r[t.col('person_id')]) === personId; }).map(function (r) { return pqObj_(t, r); });
}

// 遊戲層用的嘗試摘要：{case_key, result, at(ms), stars, confidence}；星等與自評存在 context_snapshot（JSON）
function pqGameAttempts_(mine) {
  return mine.map(function (a) {
    var snap = {};
    try { snap = JSON.parse(String(a.context_snapshot || '{}')) || {}; } catch (e) { snap = {}; }
    var at = a.completed_at instanceof Date ? a.completed_at.getTime() : Date.parse(String(a.completed_at || ''));
    return { case_key: String(a.case_id) + '@' + String(a.version), result: String(a.status || ''), at: isFinite(at) ? at : 0, stars: Number(snap.stars || 0), confidence: Number(snap.confidence || 0) };
  });
}

// 本人登入日（工作階段 issued_at），供 K06
function pqLoginDays_(personId) {
  var t = pqTbl_('工作階段');
  return t.rows.filter(function (r) { return String(r[t.col('person_id')]) === personId && String(r[t.col('record_type')]) === 'session'; })
    .map(function (r) { var v = r[t.col('issued_at')]; var ms = v instanceof Date ? v.getTime() : Date.parse(String(v || '')); return isFinite(ms) ? ms : 0; })
    .filter(function (x) { return x > 0; });
}

var pqGetBootstrap_ = pqWithSession_(function (payload, ctx, who, rel) { return pqGetBootstrapData_(ctx, who, rel); });

function pqGetBootstrapData_(ctx, who, rel) {
  var mine = pqMyAttempts_(who.personId);
  var now = Date.now();
  var today = PQLearnerCore.ymd(now);
  var ga = pqGameAttempts_(mine);
  var cases = Object.keys(rel.cases).sort().map(function (k) {
    var c = rel.cases[k].c;
    var att = ga.filter(function (a) { return a.case_key === k; });
    var best = att.reduce(function (m, a) { return Math.max(m, a.stars); }, 0);
    var rv = PQGame.reviewState(ga, k, now);
    return { case_key: k, title: c.title, station_ids: c.station_ids || [], attempts: att.length, passed: att.some(function (a) { return a.result === 'PASS'; }),
      best_stars: best, review_due: rv.due, review_due_at: rv.due_at ? new Date(rv.due_at).toISOString() : '', streak: rv.streak || 0, node_count: (c.nodes || []).length };
  });
  var bestStars = {};
  cases.forEach(function (c) { bestStars[c.case_key] = c.best_stars; });
  var fl = who.person['首次登入日'];
  var flMs = fl instanceof Date ? fl.getTime() : Date.parse(String(fl || '') + 'T00:00:00+08:00');
  var cards = PQGame.personalCards({ cases: cases, attempts: ga, login_days: pqLoginDays_(who.personId), first_login: isFinite(flMs) ? flMs : 0, now: now });
  return { nickname: who.person['暱稱'] || '', consent_version: String(who.person.consent_policy_version), release_id: rel.release_id, cases: cases,
    role: String(who.person['角色'] || '學員'), unseen: pqUnseenFor_(rel, ga).map(function (u) { var rc = rel.reserved[u.case_key].c; return { case_key: u.case_key, title: rc.title, station_ids: rc.station_ids || [], contrast_type: u.contrast_type }; }),
    task_cards: pqMyTaskCards_(who.personId), features: { share: String(ctx.settings.share_enabled).toUpperCase() === 'TRUE', teacher: /^(教師|管理者)$/.test(String(who.person['角色'])), admin: String(who.person['角色']) === '管理者',
      board: String(ctx.settings.teacher_board_enabled).toUpperCase() === 'TRUE', unseen: String(ctx.settings.unseen_enabled).toUpperCase() !== 'FALSE' },
    duty: PQGame.dutyPlan(cases, ga, bestStars, now, 3), growth: { k04: cards.k04, k05: cards.k05, k06: cards.k06, calibration: PQGame.calibration(ga) },
    game_version: PQGame.GAME_VERSION, star_rule_version: PQGame.STAR_RULE_VERSION,
    daily_cap: Number(ctx.settings.free_daily_attempt_cap || 30), used_today: mine.filter(function (a) { return pqDay_(a['開始日']) === today; }).length };
}

var pqGetPracticeCase_ = pqWithSession_(function (payload, ctx, who, rel) {
  if (typeof payload.case_key !== 'string' || !PQ_CASE_KEY_RE.test(payload.case_key) || !rel.cases[payload.case_key]) return { __error: 'ERR_NOT_FOUND', message: '找不到病例' };
  var row = rel.cases[payload.case_key].row;
  var single = String(row.clinical_reviewer_id) === String(row.education_reviewer_id) || String(row['臨床審查人']) === String(row['教學審查人']) || String(row['臨床審查人']) === String(row.author_id);
  return { case_key: payload.case_key, release_id: rel.release_id, review_mode: single ? 'SINGLE' : 'DUAL', case: PQLearnerCore.learnerCase(rel.cases[payload.case_key].c) };
});

var pqSubmitAttempt_ = pqWithSession_(function (payload, ctx, who, rel) {
  if (typeof payload.case_key !== 'string' || !rel.cases[payload.case_key]) return { __error: 'ERR_NOT_FOUND', message: '找不到病例' };
  return pqSubmitCore_(payload, ctx, who, rel, rel.cases[payload.case_key].c, null);
});

// 練習與未見挑戰共用：伺服器重播計分、重送不重複、每日上限、星等與自評；unseen 為 {contrast_type} 時寫入未見欄位
function pqSubmitCore_(payload, ctx, who, rel, c, unseen) {
  if (typeof payload.idempotency_key !== 'string' || !PQ_IDEM_RE.test(payload.idempotency_key)) return { __error: 'ERR_PAYLOAD', message: '參數格式錯誤' };
  if (!Array.isArray(payload.actions) || payload.actions.length > 200 || payload.actions.some(function (a) { return typeof a !== 'string' || a.length > 40; })) return { __error: 'ERR_PAYLOAD', message: '作答格式錯誤' };
  var lock = pqLock_(10000);
  try {
    if (pqPeople_()[who.personId] !== 'ACTIVE') return { __error: 'ERR_ACCOUNT_DISABLED', message: '這個帳號已經刪除或停用，沒有存' };
    var mine = pqMyAttempts_(who.personId);
    var dup = mine.filter(function (a) { return String(a.idempotency_key) === payload.idempotency_key; })[0];
    if (dup) return pqResendReply_(dup, payload, c);
    var now = Date.now(), today = PQLearnerCore.ymd(now);
    if (mine.filter(function (a) { return pqDay_(a['開始日']) === today; }).length >= Number(ctx.settings.free_daily_attempt_cap || 30)) return { __error: 'ERR_DAILY_CAP', message: '今日練習次數已達上限' };
    var sc = PQEngine.scoreAttempt(c, PQEngine.rulesFromCase(c), { case_id: c.case_id, case_version: c.version, actions: payload.actions });
    if (!sc.ok) return { __error: 'ERR_REPLAY', message: '作答紀錄與病例不符', data: { code: sc.error.code } };
    var score = sc.score;
    var conf = payload.confidence === undefined || payload.confidence === null ? 0 : payload.confidence;
    if (typeof conf !== 'number' || conf !== Math.floor(conf) || conf < 0 || conf > 5) return { __error: 'ERR_PAYLOAD', message: '自評格式錯誤' };
    var st = PQGame.stars(c, payload.actions, score);
    var first = !mine.some(function (a) { return String(a.case_id) === String(c.case_id); });
    var id = 'AT-' + Utilities.getUuid().slice(0, 13);
    var t = pqTbl_('嘗試');
    pqAppend_(t, { attempt_id: id, person_id: who.personId, '角色': '學員', '機構代碼': who.person['機構代碼'], '方案': '免費', case_id: c.case_id, family_id: c.family_id || '', version: c.version,
      '模式': unseen ? '未見挑戰' : '練習', '是否首次': first ? 'TRUE' : 'FALSE', '是否未見': unseen ? 'TRUE' : '', contrast_type: unseen ? unseen.contrast_type : '', '主要站號': (c.station_ids || [])[0] || '', '安全必要項達成': score.required_failed.length === 0 ? 'TRUE' : 'FALSE',
      '觸發安全規則': score.critical_triggered.join(','), '是否完成': score.completed ? 'TRUE' : 'FALSE', '開始日': today, idempotency_key: payload.idempotency_key, release_id: rel.release_id,
      metric_version: '1', purpose: unseen ? 'UNSEEN' : 'PRACTICE', scope: 'STATION', started_at: '', completed_at: new Date(now).toISOString(), status: score.result,
      first_family_exposure: first ? 'TRUE' : 'FALSE', participation_source: 'SELF', eligible_anchor_ids: score.required_passed.concat(score.required_failed).join(','),
      passed_anchor_ids: score.required_passed.join(','), critical_ids: score.critical_triggered.join(','), trace_json: JSON.stringify(payload.actions),
      payload_hash: pqTagHash_(JSON.stringify(payload.actions)), commit_state: 'COMMITTED',
      context_snapshot: JSON.stringify({ stars: st.stars, star_rule: st.rule_version, confidence: conf, helped: st.helped }) });
    return { attempt_id: id, result: score.result, stars: st.stars, star_detail: st, required_passed: score.required_passed, required_failed: score.required_failed, critical_triggered: score.critical_triggered, engine_version: score.engine_version, unseen: !!unseen };
  } finally { pqUnlock_(lock); }
}

// 重送（斷網後再送一次）：同一局、同內容 → 回和第一次一樣的完整報告；同一把鑰匙、不同內容 → 拒收（計畫 9.3）
function pqResendReply_(dup, payload, c) {
  var same = String(dup.case_id) === String(c.case_id) && String(dup.version) === String(c.version) && String(dup.payload_hash) === pqTagHash_(JSON.stringify(payload.actions));
  if (!same) return { __error: 'ERR_IDEM_CONFLICT', message: '這一局已經送出過，內容和第一次不同，沒有存' };
  var sc = PQEngine.scoreAttempt(c, PQEngine.rulesFromCase(c), { case_id: c.case_id, case_version: c.version, actions: payload.actions });
  if (!sc.ok) return { __error: 'ERR_REPLAY', message: '作答紀錄與病例不符', data: { code: sc.error.code } };
  var st = PQGame.stars(c, payload.actions, sc.score);
  return { attempt_id: dup.attempt_id, result: sc.score.result, stars: st.stars, star_detail: st, required_passed: sc.score.required_passed, required_failed: sc.score.required_failed,
    critical_triggered: sc.score.critical_triggered, engine_version: sc.score.engine_version, unseen: String(dup.purpose) === 'UNSEEN', duplicate: true };
}

var pqGetProgress_ = pqWithSession_(function (payload, ctx, who) {
  var mine = pqMyAttempts_(who.personId);
  var ga = pqGameAttempts_(mine);
  return { attempts: mine.map(function (a, i) { return { attempt_id: a.attempt_id, case_id: a.case_id, version: a.version, result: a.status, completed_at: pqIso_(a.completed_at), stars: ga[i].stars, confidence: ga[i].confidence }; }) };
});

/* ---------- 我的資料：匯出、刪除（告知書第五項） ---------- */
var PQ_EXPORT_PERSON = ['person_id', '角色', '方案', '首次登入日', '最近登入日', '暱稱', 'account_status', 'consent_at', 'consent_policy_version'];
var PQ_EXPORT_ATTEMPT = ['attempt_id', 'case_id', 'version', '模式', '開始日', 'completed_at', 'status', 'passed_anchor_ids', 'critical_ids', 'trace_json', 'release_id', 'context_snapshot'];

var pqExportMyData_ = pqWithSession_(function (payload, ctx, who) {
  var pick = function (o, keys) { var r = {}; keys.forEach(function (k) { r[k] = o[k] instanceof Date ? o[k].toISOString() : o[k]; }); return r; };
  return { exported_at: new Date().toISOString(), notice: '本檔為您於藥師里程島的學習紀錄。學習紀錄不作為信賴授權、里程碑等級評定、完訓或任何考核的依據。',
    person: pick(who.person, PQ_EXPORT_PERSON), attempts: pqMyAttempts_(who.personId).map(function (a) { return pick(a, PQ_EXPORT_ATTEMPT); }),
    isles: pqIslesExport_(who.personId) };
}, true);

var pqDeleteMyData_ = pqWithSession_(function (payload, ctx, who) {
  if (payload.confirm !== 'DELETE') return { __error: 'ERR_CONFIRM', message: '請確認刪除' };
  var lock = pqLock_(20000);
  try { return pqDeletePerson_(who.personId, 'SELF'); } finally { pqUnlock_(lock); }
}, true);

// 目前有哪些帳號：{person_id: 狀態}
function pqPeople_() {
  var t = pqTbl_('人員'), pi = t.col('person_id'), si = t.col('account_status'), out = {};
  t.rows.forEach(function (r) { if (r[pi]) out[String(r[pi])] = String(r[si]); });
  return out;
}
function pqTblMaybe_(name) { return SpreadsheetApp.getActive().getSheetByName(name) ? pqTbl_(name) : null; }
// 刪掉一張分頁裡符合的列（由下往上）；分頁不在就略過，不影響其他分頁
function pqDropRows_(name, h, test) {
  var t = pqTblMaybe_(name), n = 0;
  if (!t || t.hdr.indexOf(h) < 0) return 0;
  for (var i = t.rows.length - 1; i >= 0; i--) if (test(String(t.rows[i][t.col(h)]))) { t.sh.deleteRow(i + 2); n++; }
  return n;
}
// 刪除一位使用者的全部資料，呼叫端持鎖。順序很重要：紙島與練習紀錄先刪，「工作階段」「人員」最後刪；
// 中途失敗時，本人還登入得了、還按得到「刪除我的資料」，再按一次就會接著刪完
function pqDeletePerson_(personId, reason) {
  var counts = {}, me = function (x) { return x === personId; };
  var drop = function (x) { counts[x[0]] = pqDropRows_(x[0], x[1], me); };
  pqIslesDelete_(personId, counts);   // 紙島：關卡紀錄（含封存）、摘要、重播分享、便條、帶回工作；簽核列只清空帳號代碼
  PQ_PERSON_ROWS.forEach(drop);
  var sh = pqTblMaybe_('分享');
  if (sh) sh.rows.forEach(function (r, i) { if (me(String(r[sh.col('受領者person_id')]))) pqSetCell_(sh, i, '受領者person_id', ''); });
  var inv = pqTblMaybe_('邀請碼');
  if (inv) for (var i = 0; i < inv.rows.length; i++) if (me(String(inv.rows[i][inv.col('bound_person_id')]))) {
    pqSetCell_(inv, i, 'bound_person_id', ''); pqSetCell_(inv, i, 'status', '已使用（帳號已刪除）');
  }
  [['工作階段', 'person_id'], ['人員', 'person_id']].forEach(drop);
  var au = pqTblMaybe_('稽核');
  if (au) pqAppend_(au, { '時間': new Date().toISOString(), actor: reason, '動作': '刪除使用者資料', '對象': '（不記錄）', '結果': JSON.stringify(counts), action_code: 'DELETE_PERSON', result_code: 'OK', occurred_at: new Date().toISOString(), retention_class: 'AUDIT' });
  return { deleted: counts };
}
var PQ_PERSON_ROWS = [['嘗試', 'person_id'], ['進度', 'person_id'], ['盲評', 'person_id'], ['任務卡', 'person_id'], ['分享', '分享者person_id']];
// 主人已經不在「人員」的列一律清掉（刪除帳號的同時剛好有一局送到，就會留下這種列）。「人員」一個人都沒有時不動，避免誤清
function pqPurgeOrphans_() {
  var people = pqPeople_();
  if (!Object.keys(people).length) return 0;
  var gone = function (x) { return /^p1_/.test(String(x)) && !Object.prototype.hasOwnProperty.call(people, String(x)); };
  return PQ_PERSON_ROWS.concat([['工作階段', 'person_id']]).reduce(function (n, x) { return n + pqDropRows_(x[0], x[1], gone); }, 0) + pqIslesOrphans_(gone);
}

/* ---------- 每日清除（保存期限，告知書第四項） ---------- */
function pqPurgeExpired_() {
  var s = pqSettings_();
  var now = Date.now();
  var keepDays = Number(s.retention_days || 365), logDays = Number(s.log_retention_days || 30);
  var lock = pqLock_(30000);
  var report = { persons: 0, sessions: 0, invites_expired: 0 };
  try {
    var ppl = pqTbl_('人員');
    var stale = ppl.rows.map(function (r) { return pqObj_(ppl, r); }).filter(function (o) {
      var last = Date.parse(pqDay_(o['最近登入日']) + 'T00:00:00+08:00');
      return o.person_id && !isNaN(last) && last < now - keepDays * 86400000;
    });
    stale.forEach(function (o) { pqDeletePerson_(String(o.person_id), 'RETENTION'); report.persons++; });
    var t = pqTbl_('工作階段');
    for (var i = t.rows.length - 1; i >= 0; i--) {
      var o = pqObj_(t, t.rows[i]);
      var issued = o.issued_at instanceof Date ? o.issued_at.getTime() : Date.parse(o.issued_at);
      var keep = o.record_type === 'challenge' ? 86400000 : logDays * 86400000;
      if (!isNaN(issued) && issued < now - keep) { t.sh.deleteRow(i + 2); report.sessions++; }
    }
    var inv = pqTbl_('邀請碼');
    for (var j = 0; j < inv.rows.length; j++) {
      var x = pqObj_(inv, inv.rows[j]);
      var exp = x.expires_at instanceof Date ? x.expires_at.getTime() : Date.parse(x.expires_at);
      if (String(x.status) === '未使用' && exp < now) { pqSetCell_(inv, j, 'status', '已過期'); report.invites_expired++; }
    }
    report.isle_shares = pqIslesPurge_(now);
    report.orphans = pqPurgeOrphans_();
    pqIslesTidy_();   // 把刪除後留下的空白列收掉
  } finally { pqUnlock_(lock); }
  return report;
}

// 授權名單裡現在有效的列（狀態「啟用」、今日在生效日與到期日之間；空白＝不限）
var PQ_LIST_ROLE = { '學員': '學員', '教師': '教師', '機構管理者': '管理者', '平台管理者': '管理者', '管理者': '管理者' };
function pqEmailKey_(x) { return String(x || '').normalize('NFKC').replace(/\s+/g, '').toLowerCase(); }
function pqAuthList_(nowMs) {
  var t = pqTbl_('授權名單'), today = PQLearnerCore.ymd(nowMs);
  var day = function (v) { return v instanceof Date ? PQLearnerCore.ymd(v.getTime()) : String(v || '').trim().slice(0, 10); };
  return t.rows.map(function (r) { return pqObj_(t, r); }).filter(function (o) {
    var from = day(o['生效日']), to = day(o['到期日']);
    return pqEmailKey_(o['電子郵件']) && String(o['狀態']).trim() === '啟用' && !(from && today < from) && !(to && today > to);
  }).map(function (o) { return { email: pqEmailKey_(o['電子郵件']), role: PQ_LIST_ROLE[String(o['角色']).trim()] || '學員' }; });
}
function pqClaimEmail_(claims) { return claims.email_verified === true || claims.email_verified === 'true' ? pqEmailKey_(claims.email) : ''; }
// 登入比對：回傳平台角色；不在名單回 null
function pqAuthListRole_(claims, nowMs) {
  var email = pqClaimEmail_(claims), hit = email ? pqAuthList_(nowMs).filter(function (x) { return x.email === email; })[0] : null;
  return hit ? hit.role : null;
}
// 簽核代號：由後端密鑰和信箱算出來，看得出是不是同一個人，但反推不回信箱
function pqSignerCode_(email, hmacKey) { return 'sg_' + pqHmacHex_('signer|' + email, hmacKey).slice(0, 32); }
function pqSignerOf_(claims, nowMs, hmacKey) {
  var role = pqAuthListRole_(claims, nowMs);
  return role === '教師' || role === '管理者' ? pqSignerCode_(pqClaimEmail_(claims), hmacKey) : '';
}

// ===== R2.gs =====
/*
 * R2：未見挑戰（RQ-044）、教師劇場 C06（K07／K08）、任務卡（K10）、分享、內容問題回報
 * 規則：
 *   - 全部經 pqWithSession_（上線閘門＋工作階段）；教師功能另檢查 人員.角色＝教師（教師角色不等於資料權限）
 *   - 不收自由文字（RQ-075：審查或回饋文字可能夾帶病人線索）；理由、回饋一律為結構化選項
 *   - 結果只給本人；不得用於信賴授權、里程碑等級、完訓或考核（Bootstrap 禁止事項）
 */

/* ---------- 未見挑戰 ---------- */
function pqUnseenFor_(rel, ga) {
  if (!rel || !rel.reserved) return [];
  var meta = function (m) { return Object.keys(m).map(function (k) { var c = m[k].c; return { case_key: k, family_id: c.family_id || m[k].row.family_id || '', station_ids: c.station_ids || [] }; }); };
  return PQGame.unseenOffers(meta(rel.cases), meta(rel.reserved), ga);
}

var pqGetReservedCase_ = pqWithSession_(function (payload, ctx, who, rel) {
  if (String(ctx.settings.unseen_enabled).toUpperCase() === 'FALSE') return { __error: 'ERR_NOT_AVAILABLE', message: '未見挑戰尚未開放' };
  var offers = pqUnseenFor_(rel, pqGameAttempts_(pqMyAttempts_(who.personId)));
  var hit = offers.filter(function (o) { return o.case_key === payload.case_key; })[0];
  if (!hit) return { __error: 'ERR_NOT_FOUND', message: '這個未見挑戰目前不開放給您（需先完成相關練習，且每題只能挑戰一次）' };
  return { case_key: hit.case_key, release_id: rel.release_id, contrast_type: hit.contrast_type, review_mode: 'SINGLE_OR_DUAL', case: PQLearnerCore.learnerCase(rel.reserved[hit.case_key].c) };
});

var pqSubmitReserved_ = pqWithSession_(function (payload, ctx, who, rel) {
  if (String(ctx.settings.unseen_enabled).toUpperCase() === 'FALSE') return { __error: 'ERR_NOT_AVAILABLE', message: '未見挑戰尚未開放' };
  if (typeof payload.case_key !== 'string' || !rel.reserved[payload.case_key]) return { __error: 'ERR_NOT_FOUND', message: '找不到病例' };
  var mine = pqMyAttempts_(who.personId);
  // 重送：第一次其實已經存到，挑戰已從清單消失，仍要回得出同一份報告
  if (typeof payload.idempotency_key === 'string' && mine.some(function (a) { return String(a.idempotency_key) === payload.idempotency_key; })) return pqSubmitCore_(payload, ctx, who, rel, rel.reserved[payload.case_key].c, { contrast_type: '' });
  var offers = pqUnseenFor_(rel, pqGameAttempts_(mine));
  var hit = offers.filter(function (o) { return o.case_key === payload.case_key; })[0];
  if (!hit) return { __error: 'ERR_NOT_FOUND', message: '這個未見挑戰已完成或未開放' };
  return pqSubmitCore_(payload, ctx, who, rel, rel.reserved[payload.case_key].c, { contrast_type: hit.contrast_type });
});

/* ---------- 教師劇場 C06 ---------- */
// 可提供的教師案例：狀態含「已發布」、3 位不同評定教師與共識日（單人兼任模式下允許同一人並揭露）、軌跡與集合可解析
function pqTheaterCases_(s) {
  var t = pqTbl_('教師案例');
  var st = pqStatusCol_(t);
  var single = PQLearnerCore.singleSigner(s);
  var out = {};
  t.rows.forEach(function (r) {
    var o = pqObj_(t, r);
    if (!o.teacher_case_id || !/已發布/.test(String(r[t.col(st)]))) return;
    var raters = [o['評定教師1'], o['評定教師2'], o['評定教師3']].map(function (x) { return String(x || '').trim(); }).filter(String);
    var distinct = raters.filter(function (x, i) { return raters.indexOf(x) === i; }).length;
    if (!o['共識日'] || raters.length < 3 || (distinct < 3 && !single)) return;
    var traj, set;
    try { traj = JSON.parse(String(o['軌跡JSON'])); } catch (e) { return; }
    set = String(o['可接受信賴等級集合'] || '').split(/[,，、\s]+/).map(Number).filter(function (x) { return x >= 1 && x <= 5; });
    if (!Array.isArray(traj) || !traj.length || !set.length) return;
    out[String(o.teacher_case_id) + '@' + String(o.version)] = { row: o, traj: traj, set: set, single_rater: distinct < 3 };
  });
  return out;
}

function pqRequireTeacher_(who) { return /^(教師|管理者)$/.test(String(who.person['角色'])) ? null : { __error: 'ERR_FORBIDDEN', message: '教師劇場僅開放給教師帳號' }; }

// payload.teacher_case_key 缺省 → 回清單；有值 → 回單一案例（不含可接受集合與共識理由，提交後才揭曉）
var pqGetTeacherCase_ = pqWithSession_(function (payload, ctx, who) {
  var deny = pqRequireTeacher_(who); if (deny) return deny;
  var all = pqTheaterCases_(ctx.settings);
  var mine = pqMyTheater_(who.personId);
  if (!payload.teacher_case_key) {
    return { cases: Object.keys(all).sort().map(function (k) { return { teacher_case_key: k, summary: String(all[k].row['情境摘要'] || ''), done: mine.some(function (m) { return m.key === k; }), single_rater: all[k].single_rater }; }) };
  }
  var hit = all[payload.teacher_case_key];
  if (!hit) return { __error: 'ERR_NOT_FOUND', message: '找不到教師案例' };
  // 軌跡只送出「觀察得到的行為」；critical 標記留在伺服器判斷危險高估
  return { teacher_case_key: payload.teacher_case_key, summary: String(hit.row['情境摘要'] || ''), single_rater: hit.single_rater,
    trajectory: hit.traj.map(function (x, i) { return { i: i, text: String(x.text || x.t || ''), observed: x.observed !== false }; }) };
});

var PQ_THEATER_REASONS = ['安全行為完整', '主動查證', '適時求助', '有遺漏但自行更正', '遺漏關鍵查核', '出現不安全行為', '溝通閉環', '證據不足以判斷'];

var pqSubmitTeacherAssessment_ = pqWithSession_(function (payload, ctx, who) {
  var deny = pqRequireTeacher_(who); if (deny) return deny;
  var all = pqTheaterCases_(ctx.settings);
  var hit = all[payload.teacher_case_key];
  if (!hit) return { __error: 'ERR_NOT_FOUND', message: '找不到教師案例' };
  var reasons = Array.isArray(payload.reasons) ? payload.reasons.filter(function (r) { return PQ_THEATER_REASONS.indexOf(r) >= 0; }) : [];
  var fb = Array.isArray(payload.feedback) ? payload.feedback.filter(function (x) { return ['具體行為', '影響', '建議', '下次怎麼做'].indexOf(x) >= 0; }) : [];
  var facts = Array.isArray(payload.facts) ? payload.facts.filter(function (x) { return typeof x === 'number' && x >= 0 && x < hit.traj.length; }) : [];
  var j = PQGame.theaterJudge(payload.level, hit.set, hit.traj.some(function (x) { return x.critical === true; }));
  if (!j.ok) return { __error: 'ERR_PAYLOAD', message: '請選擇督導等級 1–5' };
  var t = pqTbl_('盲評');
  var id = 'TA-' + Utilities.getUuid().slice(0, 13);
  pqAppend_(t, { assessment_id: id, person_id: who.personId, teacher_case_id: hit.row.teacher_case_id, version: hit.row.version, '選擇等級': Number(payload.level),
    '是否在集合內': j.in_set ? 'TRUE' : 'FALSE', '方向(集合內/高於/低於)': { IN: '集合內', ABOVE: '高於', BELOW: '低於', GAP: '集合缺口' }[j.direction], '危險高估': j.dangerous_over ? 'TRUE' : 'FALSE',
    '理由適切': reasons.join('、'), '回饋四要素自評': String(fb.length), '提交日': PQLearnerCore.ymd(Date.now()) });
  return { assessment_id: id, judge: j, consensus_reason: String(hit.row['理由'] || ''), facts_marked: facts.length,
    observed_count: hit.traj.filter(function (x) { return x.observed !== false; }).length, single_rater: hit.single_rater };
});

function pqMyTheater_(personId) {
  var t = pqTbl_('盲評');
  return t.rows.filter(function (r) { return String(r[t.col('person_id')]) === personId; }).map(function (r) { var o = pqObj_(t, r); return { key: String(o.teacher_case_id) + '@' + String(o.version) }; });
}

/* ---------- 任務卡（K10）：把練習帶回實際工作，14 日內自填 ---------- */
var PQ_TASK_REPORTS = ['已在工作中做到', '遇到但沒做到', '尚未遇到'];

function pqMyTaskCards_(personId) {
  var t = pqTbl_('任務卡');
  return t.rows.filter(function (r) { return String(r[t.col('person_id')]) === personId; }).map(function (r) {
    var o = pqObj_(t, r);
    return { task_card_id: o.task_card_id, epa_id: o.epa_id, source_attempt_id: o.source_attempt_id, due_at: pqIso_(o.due_at), status: String(o.status), self_report_kind: String(o.self_report_kind || '') };
  });
}

var pqCreateTaskCard_ = pqWithSession_(function (payload, ctx, who) {
  var att = pqMyAttempts_(who.personId).filter(function (a) { return String(a.attempt_id) === payload.attempt_id; })[0];
  if (!att) return { __error: 'ERR_NOT_FOUND', message: '找不到這次練習' };
  var t = pqTbl_('任務卡');
  if (t.rows.some(function (r) { return String(r[t.col('source_attempt_id')]) === payload.attempt_id; })) return { __error: 'ERR_DUPLICATE', message: '這次練習已建立任務卡' };
  var open = pqMyTaskCards_(who.personId).filter(function (x) { return x.status === '進行中'; }).length;
  if (open >= 5) return { __error: 'ERR_LIMIT', message: '進行中的任務卡最多 5 張，請先回報' };
  var now = Date.now();
  var id = 'TC-' + Utilities.getUuid().slice(0, 13);
  var epa = String(att['主要站號'] || '').replace(/^E(\d).*/, '$1');
  pqAppend_(t, { task_card_id: id, person_id: who.personId, org_id_snapshot: who.person['機構代碼'] || '', epa_id: epa, source_attempt_id: payload.attempt_id,
    created_at: new Date(now).toISOString(), due_at: new Date(now + 14 * 86400000).toISOString(), status: '進行中', reported_at: '', self_report_kind: '', version: '1' });
  return { task_card_id: id, due_at: new Date(now + 14 * 86400000).toISOString() };
});

var pqUpdateTaskCard_ = pqWithSession_(function (payload, ctx, who) {
  if (PQ_TASK_REPORTS.indexOf(payload.self_report_kind) < 0) return { __error: 'ERR_PAYLOAD', message: '回報選項錯誤' };
  var t = pqTbl_('任務卡');
  for (var i = 0; i < t.rows.length; i++) {
    var o = pqObj_(t, t.rows[i]);
    if (String(o.task_card_id) !== payload.task_card_id || String(o.person_id) !== who.personId) continue;
    pqSetCell_(t, i, 'status', '已回報'); pqSetCell_(t, i, 'reported_at', new Date().toISOString()); pqSetCell_(t, i, 'self_report_kind', payload.self_report_kind);
    return { task_card_id: payload.task_card_id, status: '已回報' };
  }
  return { __error: 'ERR_NOT_FOUND', message: '找不到任務卡' };
});

/* ---------- 分享（預設關閉：需告知書載明後由設定 share_enabled 開啟） ---------- */
function pqShareOn_(s) { return String(s.share_enabled).toUpperCase() === 'TRUE'; }

var pqShareAttempt_ = pqWithSession_(function (payload, ctx, who) {
  if (!pqShareOn_(ctx.settings)) return { __error: 'ERR_NOT_AVAILABLE', message: '分享功能尚未開放' };
  var att = pqMyAttempts_(who.personId).filter(function (a) { return String(a.attempt_id) === payload.attempt_id; })[0];
  if (!att) return { __error: 'ERR_NOT_FOUND', message: '找不到這次練習' };
  var id = 'SH-' + pqRandomHex_(12);
  var now = Date.now();
  pqAppend_(pqTbl_('分享'), { share_id: id, attempt_id: payload.attempt_id, '分享者person_id': who.personId, '受領者person_id': '', '到期日': new Date(now + 7 * 86400000).toISOString(), '狀態': '有效', '建立時間': new Date(now).toISOString(), '撤回時間': '' });
  return { share_id: id, expires_days: 7 };
});

var pqRevokeShare_ = pqWithSession_(function (payload, ctx, who) {
  var t = pqTbl_('分享');
  for (var i = 0; i < t.rows.length; i++) {
    var o = pqObj_(t, t.rows[i]);
    if (String(o.share_id) !== payload.share_id || String(o['分享者person_id']) !== who.personId) continue;
    pqSetCell_(t, i, '狀態', '已撤回'); pqSetCell_(t, i, '撤回時間', new Date().toISOString());
    return { share_id: payload.share_id, status: '已撤回' };
  }
  return { __error: 'ERR_NOT_FOUND', message: '找不到分享' };
});

// 受領者只看到：病例標題、結果、星等、行動標籤序列；看不到分享者身分
var pqGetSharedAttempt_ = pqWithSession_(function (payload, ctx, who, rel) {
  if (!pqShareOn_(ctx.settings)) return { __error: 'ERR_NOT_AVAILABLE', message: '分享功能尚未開放' };
  var t = pqTbl_('分享');
  for (var i = 0; i < t.rows.length; i++) {
    var o = pqObj_(t, t.rows[i]);
    if (String(o.share_id) !== payload.share_id) continue;
    var exp = o['到期日'] instanceof Date ? o['到期日'].getTime() : Date.parse(String(o['到期日']));
    if (String(o['狀態']) !== '有效' || !(exp > Date.now())) return { __error: 'ERR_NOT_FOUND', message: '分享已過期或已撤回' };
    if (!o['受領者person_id']) pqSetCell_(t, i, '受領者person_id', who.personId);
    else if (String(o['受領者person_id']) !== who.personId && String(o['分享者person_id']) !== who.personId) return { __error: 'ERR_FORBIDDEN', message: '此分享已由他人開啟' };
    var at = pqTbl_('嘗試');
    var a = null;
    at.rows.forEach(function (r) { if (String(r[at.col('attempt_id')]) === String(o.attempt_id)) a = pqObj_(at, r); });
    if (!a) return { __error: 'ERR_NOT_FOUND', message: '原練習紀錄已刪除' };
    var key = String(a.case_id) + '@' + String(a.version);
    var c = (rel.cases[key] || rel.reserved[key] || {}).c;
    var labels = {};
    if (c) c.nodes.forEach(function (n) { (n.actions || []).forEach(function (x) { labels[x.id] = x.label || x.id; }); });
    var trace = [];
    try { trace = JSON.parse(String(a.trace_json || '[]')); } catch (e) { trace = []; }
    var snap = {};
    try { snap = JSON.parse(String(a.context_snapshot || '{}')) || {}; } catch (e) { snap = {}; }
    return { title: c ? c.title : key, result: String(a.status), stars: Number(snap.stars || 0), steps: trace.map(function (id) { return labels[id] || id; }) };
  }
  return { __error: 'ERR_NOT_FOUND', message: '找不到分享' };
});

/* ---------- 內容問題回報（寫入「回報」分頁，只收結構化類別） ---------- */
var PQ_REPORT_KINDS = ['內容可能有誤', '來源過期', '選項不清楚', '畫面無法操作', '其他'];
var pqReportProblem_ = pqWithSession_(function (payload, ctx, who) {
  if (PQ_REPORT_KINDS.indexOf(payload.kind) < 0) return { __error: 'ERR_PAYLOAD', message: '回報類別錯誤' };
  if (typeof payload.case_key !== 'string' || !PQ_CASE_KEY_RE.test(payload.case_key)) return { __error: 'ERR_PAYLOAD', message: '參數格式錯誤' };
  pqWriteReport_(payload.kind, payload.case_key);
  return { received: true };
});

function pqWriteReport_(kind, objectKey) {
  var t = pqTbl_('回報');
  var row = {};
  t.hdr.forEach(function (h) { row[h] = ''; });
  var put = function (cands, v) { for (var i = 0; i < cands.length; i++) if (t.hdr.indexOf(cands[i]) >= 0) { row[cands[i]] = v; return; } };
  put(['report_id', '回報ID', 'id'], 'RP-' + Utilities.getUuid().slice(0, 13));
  put(['類別', 'kind', '問題類別'], kind);
  put(['對象', 'case_id', 'object_key'], objectKey);
  put(['回報時間', 'created_at', '建立時間', '時間'], new Date().toISOString());   // 控制台欄名是「建立時間」「處理狀態」，原本沒有列到，兩格一直是空白
  put(['狀態', 'status', '處理狀態'], '待處理');
  pqAppend_(t, row);
}

function pqRandomHex_(n) {
  var b = pqRandomBytes_(n);
  return b.map(function (x) { return ('0' + ((x + 256) % 256).toString(16)).slice(-2); }).join('');
}

// ===== R3.gs =====
/*
 * R3：儀表板（個人／教師機構／營運）、改善看板、服務日誌（K12）
 * 權限：個人卡給本人；機構卡給「教師」「管理者」且 teacher_board_enabled＝TRUE；營運卡與改善看板只給「管理者」。
 * 角色由邀請碼「發放對象」前綴決定（教師｜、管理者｜），角色不等於可看個人資料：所有群體卡經 10 人門檻與互補抑制。
 */

function pqRoleOf_(who) { return String(who.person['角色'] || '學員'); }

var pqGetMyDashboard_ = pqWithSession_(function (payload, ctx, who, rel) {
  var b = pqGetBootstrapData_(ctx, who, rel);
  return { growth: b.growth, cases: b.cases, task_cards: b.task_cards };
});

// 由各分頁組出指標輸入（只在伺服器內使用 person_id，不外送）
function pqMetricInput_(s, rel) {
  var at = pqTbl_('嘗試');
  var critCases = {};
  Object.keys(rel.cases).concat(Object.keys(rel.reserved || {})).forEach(function (k) {
    var c = (rel.cases[k] || rel.reserved[k]).c;
    critCases[k] = PQEngine.rulesFromCase(c).some(function (r) { return r.critical; });
  });
  var attempts = at.rows.map(function (r) {
    var o = pqObj_(at, r);
    var ms = o.completed_at instanceof Date ? o.completed_at.getTime() : Date.parse(String(o.completed_at || ''));
    var key = String(o.case_id) + '@' + String(o.version);
    return { person_id: String(o.person_id), case_key: key, result: String(o.status), at: isFinite(ms) ? ms : 0, purpose: String(o.purpose || 'PRACTICE'),
      contrast_type: String(o.contrast_type || ''), critical: !!String(o.critical_ids || ''), has_critical_rule: !!critCases[key] };
  }).filter(function (a) { return a.person_id && a.at; });
  var pp = pqTbl_('人員');
  var persons = pp.rows.map(function (r) { var o = pqObj_(pp, r); var v = o['首次登入日']; var ms = v instanceof Date ? v.getTime() : Date.parse(String(v || '') + 'T00:00:00+08:00'); return { person_id: String(o.person_id), first_login: isFinite(ms) ? ms : 0 }; }).filter(function (p) { return p.person_id; });
  var ws = pqTbl_('工作階段');
  var sessions = ws.rows.filter(function (r) { return String(r[ws.col('record_type')]) === 'session'; }).map(function (r) { var v = r[ws.col('issued_at')]; var ms = v instanceof Date ? v.getTime() : Date.parse(String(v || '')); return { person_id: String(r[ws.col('person_id')]), at: ms }; });
  var bl = pqTbl_('盲評');
  var theater = bl.rows.map(function (r) { var o = pqObj_(bl, r); var v = o['提交日']; var ms = v instanceof Date ? v.getTime() : Date.parse(String(v || '') + 'T12:00:00+08:00');
    return { person_id: String(o.person_id), at: ms, in_set: String(o['是否在集合內']) === 'TRUE', direction: String(o['方向(集合內/高於/低於)']), danger: String(o['危險高估']) === 'TRUE', fb: Number(o['回饋四要素自評'] || 0) }; }).filter(function (t) { return t.person_id; });
  var tk = pqTbl_('任務卡');
  var tasks = tk.rows.map(function (r) { var o = pqObj_(tk, r); var v = o.due_at; var ms = v instanceof Date ? v.getTime() : Date.parse(String(v || '')); return { person_id: String(o.person_id), due_at: ms, status: String(o.status) }; }).filter(function (t) { return t.person_id; });
  return { attempts: attempts, persons: persons, sessions: sessions, theater: theater, tasks: tasks, now: Date.now(), threshold: Number(s.small_cell_threshold || 10), period_days: 90 };
}

var pqGetOrgDashboard_ = pqWithSession_(function (payload, ctx, who, rel) {
  var role = pqRoleOf_(who);
  if (role !== '教師' && role !== '管理者') return { __error: 'ERR_FORBIDDEN', message: '僅開放給教師與管理者' };
  if (String(ctx.settings.teacher_board_enabled).toUpperCase() !== 'TRUE') return { __error: 'ERR_NOT_AVAILABLE', message: '匿名彙總看板尚未開放（需告知書載明彙總用途並經核定）' };
  var m = PQMetricsCore.org(pqMetricInput_(ctx.settings, rel));
  // 熱圖（15×8）：每站作答人數（抑制後）；只顯示是否達門檻與比例，不顯示少數人
  var input = pqMetricInput_(ctx.settings, rel);
  var stationOf = {};
  Object.keys(rel.cases).forEach(function (k) { stationOf[k] = rel.cases[k].c.station_ids || []; });
  var cells = {};
  input.attempts.forEach(function (a) { (stationOf[a.case_key] || []).forEach(function (sid) { var c = cells[sid] = cells[sid] || { p: {}, pass: {} }; c.p[a.person_id] = 1; if (a.result === 'PASS') c.pass[a.person_id] = 1; }); });
  var heat = Object.keys(cells).map(function (sid) { var n = Object.keys(cells[sid].p).length; var ok = Object.keys(cells[sid].pass).length;
    return n >= m.threshold ? { station_id: sid, distinct_n: n, pass_people: ok, status: 'VALID' } : { station_id: sid, status: 'SUPPRESSED' }; });
  return { cards: m.cards.map(function (c) { var x = {}; Object.keys(c).forEach(function (k) { if (k !== 'group') x[k] = c[k]; }); return x; }), heat: heat, threshold: m.threshold, period: m.period, as_of: m.as_of, metric_version: m.metric_version };
});

var pqGetPlatformDashboard_ = pqWithSession_(function (payload, ctx, who, rel) {
  if (pqRoleOf_(who) !== '管理者') return { __error: 'ERR_FORBIDDEN', message: '僅開放給管理者' };
  var cs = pqTbl_('病例'), st = pqStatusCol_(cs);
  var cases = cs.rows.map(function (r) { var o = pqObj_(cs, r); var v = o['複審日']; var ms = v instanceof Date ? v.getTime() : Date.parse(String(v || '')); return { status: String(r[cs.col(st)]), review_due: isFinite(ms) ? ms : 0 }; }).filter(function (c) { return c.status; });
  var sv = pqTbl_('服務日誌');
  var svc = sv.rows.map(function (r) { return pqObj_(sv, r); }).map(function (o) { return { day: pqDay_(o.day), request_count: o.request_count, system_error_count: o.system_error_count, latency_histogram_json: String(o.latency_histogram_json || '{}') }; });
  var p = PQMetricsCore.platform({ cases: cases, svc: svc, now: Date.now() });
  var ka = pqTbl_('改善行動');
  var kanban = ka.rows.map(function (r) { var o = pqObj_(ka, r); return { action_id: o.action_id, gap_code: o.gap_code, owner_role: o.owner_role, due_at: pqIso_(o.due_at).slice(0, 10), status: String(o.status || '待釐清'), retest_definition: o.retest_definition, action_plan: o.action_plan }; }).filter(function (k) { return k.action_id; });
  return { k11: p.k11, k12: p.k12, kanban: kanban, release_id: rel.release_id, servable: rel.servable_case_count, reserved: Object.keys(rel.reserved || {}).length, rejected: rel.rejected, as_of: p.as_of, metric_version: p.metric_version };
});

/* ---------- 服務日誌（K12）：每次呼叫在快取計數，每日清除排程寫入「服務日誌」 ---------- */
var PQ_ROUTE_GROUP = { publicInfo: 'public', authChallenge: 'auth', login: 'auth', logout: 'auth', authProbe: 'auth', exportMyData: 'data', deleteMyData: 'data',
  getTeacherCase: 'teacher', submitTeacherAssessment: 'teacher', getOrgDashboard: 'dashboard', getPlatformDashboard: 'dashboard', getMyDashboard: 'dashboard',
  getIsles: 'isles', getPack: 'isles', submitRun: 'isles', shareRun: 'isles', revokeRunShare: 'isles', openSharedRun: 'isles', addRunNote: 'isles', setIsleTask: 'isles', reportIsle: 'isles', getIsleBoard: 'isles', getRuleSigns: 'isles', signRule: 'isles' };

function pqSvcCount_(action, code, ms) {
  try {
    var day = PQLearnerCore.ymd(Date.now());
    var grp = PQ_ROUTE_GROUP[action] || (action ? 'practice' : 'invalid');
    var key = 'svc:' + day + ':' + grp;
    var cache = CacheService.getScriptCache();
    var o = JSON.parse(cache.get(key) || '{}');
    o.request_count = (o.request_count || 0) + 1;
    var k = !code ? 'success_count' : /^ERR_(PAYLOAD|BAD|EMPTY|TOO|API|UNKNOWN|CONFIRM|NOT_FOUND|INVITE|NEED)/.test(code) ? 'validation_error_count' : /^ERR_(SESSION|FORBIDDEN|CLAIMS|STATE|ACCOUNT)/.test(code) ? 'auth_denied_count' : /RATE|_CAP|BUSY/.test(code) ? 'rate_limited_count' : code === 'ERR_SYSTEM' ? 'system_error_count' : 'validation_error_count';
    o[k] = (o[k] || 0) + 1;
    var b = ms < 1000 ? '<1s' : ms < 3000 ? '1-3s' : ms < 10000 ? '3-10s' : '>10s';
    o.h = o.h || {}; o.h[b] = (o.h[b] || 0) + 1;
    cache.put(key, JSON.stringify(o), 21600);
    var idx = JSON.parse(cache.get('svc:index') || '[]');
    if (idx.indexOf(key) < 0) { idx.push(key); cache.put('svc:index', JSON.stringify(idx.slice(-200)), 21600); }
  } catch (e) { /* 計數失敗不影響服務 */ }
}

// 由每日清除排程呼叫：把快取計數寫入服務日誌（同日同組合併）
function pqSvcFlush_() {
  var cache = CacheService.getScriptCache();
  var idx = JSON.parse(cache.get('svc:index') || '[]');
  if (!idx.length) return 0;
  var t = pqTbl_('服務日誌');
  var n = 0;
  idx.forEach(function (key) {
    var o = JSON.parse(cache.get(key) || 'null');
    if (!o) return;
    var parts = key.split(':');
    var day = parts[1], grp = parts[2];
    var row = -1;
    for (var i = 0; i < t.rows.length; i++) if (pqDay_(t.rows[i][t.col('day')]) === day && String(t.rows[i][t.col('route_group')]) === grp) row = i;
    var fields = ['request_count', 'success_count', 'validation_error_count', 'auth_denied_count', 'rate_limited_count', 'system_error_count'];
    if (row < 0) {
      var rec = { day: day, route_group: grp, latency_histogram_json: JSON.stringify(o.h || {}), aggregation_run_id: 'RUN-' + Date.now(), updated_at: new Date().toISOString() };
      fields.forEach(function (f) { rec[f] = o[f] || 0; });
      pqAppend_(t, rec);
    } else {
      // 快取是累計值：直接覆寫為最新累計
      fields.forEach(function (f) { pqSetCell_(t, row, f, o[f] || 0); });
      pqSetCell_(t, row, 'latency_histogram_json', JSON.stringify(o.h || {})); pqSetCell_(t, row, 'updated_at', new Date().toISOString());
    }
    n++;
  });
  return n;
}

// ===== Isles.gs =====
/*
 * 紙島關卡（55 站）：發包、重算、分享與便條、帶回工作、科內彙整、規則卡簽核
 * - 規則與答案在 SimCore.gs（重算用）與 PackAssets1–8.gs（登入後發給手機的關卡包），由建置程式產生，不進公開儲存庫。
 *   貼到 Apps Script 時的檔名是「紙島_規則」「紙島_包1」…「紙島_包8」；PackAssets.gs 是檔案清單與指紋，併在「00_主檔」。
 * - 失敗時關上：沒過上線閘門、isles_enabled 不是 TRUE、檔案沒貼齊、分頁沒建、告知書版本太舊、沒登入、站被關掉，一律不發包、不收紀錄。
 * - 結局由後端用同一份規則重算，不採信手機送來的結果。不收姓名、不收打過的字、不記秒數。
 * - 所有寫入都先排隊拿鎖，拿到後再確認這個人還在「人員」而且是 ACTIVE，才寫。
 * - 「關卡摘要」每人每站一列，平常畫面只讀它；「關卡紀錄」只在送出時補一列、匯出與看重播時讀那幾列。
 * - 新分頁由選單 14 建立，不動 0.6 結構契約；退回＝選單 16，資料保留。
 */
var PQ_ISLES_RUN_COLS = ['run_id', 'person_id', 'station_id', 'seed', 'opt_json', 'log_json', 'end_id', 'ok', 'codes', 'state', 'sim_sha', 'rewound', 'daily', 'created_day', 'week', 'idempotency_key', 'release'];
var PQ_ISLES_SHEETS = {
  '關卡': ['station_id', '島', '顯示名', '關名', '能力', '開放(TRUE/FALSE)', '院內未核定', 'sim_sha', 'A簽核人', 'A意見', 'A日期', 'A_person', 'B簽核人', 'B意見', 'B日期', 'B_person', '簽核狀態', '備註', 'view_sha', 'A簽核代號', 'B簽核代號'],
  '關卡紀錄': PQ_ISLES_RUN_COLS,
  '重播分享': ['share_id', 'run_id', 'person_id', 'status', 'created_at', 'expires_at', 'opened_by', 'station_id'],
  '便條': ['note_id', 'run_id', 'to_person', 'from_person', 'text', 'created_at', 'read', 'station_id'],
  '帶回工作': ['person_id', 'station_id', 'state', 'week', 'updated_day'],
  '關卡摘要': ['person_id', 'station_id', 'ends', 'ok', 'last_end', 'last_ok', 'good_n', 'run_n', 'first_day', 'last_day', 'day_n', 'day_raw_n', 'week', 'week_n', 'first_ends', 'first_ok', 'seeds'],
  '關卡紀錄封存': PQ_ISLES_RUN_COLS,
  '彙整快照': ['week', 'made_on', 'min_people', 'board_json']
};
var PQ_ISLES_OPEN_COL = '開放(TRUE/FALSE)';
// 審查結論是「院內核定前不開放」的站：建立時就是關的，選單 15 也不會一起打開；要開就在「關卡」分頁單站改 TRUE
function pqIslesHeld_(id) { var d = PQIsles.ST[id]; return !!d && /不開放/.test(d.gate || ''); }
var PQ_ISLES_SETTINGS = [
  ['login_notice_min', '3', '開放登入前，告知書至少要核准到第幾版（第 3 版起寫明授權名單登入）；同仁同意過的版本也要到這一版'],
  ['isles_enabled', 'FALSE', '紙島關卡總開關；改用選單 15、16 切換，手機上直接把這格改成 FALSE 也會立刻關閉。FALSE＝完全回到原樣'],
  ['isles_mode', '演練', '演練＝全部開放並標明還沒簽核；簽核後＝只開兩位藥師都同意、內容也沒再改過的站'],
  ['isles_min_people', '10', '共同統計滿幾位不同的人才顯示（告知書寫 10，填更小也以 10 計）'],
  ['isles_week_cap', '3', '科內燈塔：每人每週最多算幾局'],
  ['isles_daily_cap', '60', '每人每天最多收幾局'],
  ['isles_notice_min', '4', '核准的告知書至少要到第幾版才開放紙島（第 4 版起載明逐步操作、分享、便條）']
];
var PQ_ISLE_TASK_STATES = ['試試', '做到了', '遇到了，還沒做到', '還沒遇到', '拿掉'];
var PQ_ISLE_VERDICTS = ['同意', '修改後同意', '不同意'];
var PQ_ISLE_SHARE_DAYS = 7;
var PQ_ISLE_SEEDS = 300;           // 摘要裡每站記住最近幾個起點，用來判斷是不是重走同一題
var PQ_ISLE_RAW_CAP = 5;           // 內容版本不同、沒辦法核算的局，每人每天最多收幾局
var PQ_ISLE_FAIL_CAP = 30;         // 重算走不通，每人每小時最多幾次
var PQ_ISLE_BIG = 20000;           // 「關卡紀錄」超過這麼多列就提醒封存
var PQ_ISLE_KEEP_DAYS = 30;        // 封存只搬超過 30 天的；手機補送最久 7 天，搬走的不會再被重送
var PQ_ISLE_MOVE_MAX = 3000;       // 一次最多搬幾列，免得佔住太久

/* ---------- 開關與設定（每個請求都重新讀「設定」分頁，改了立刻生效） ---------- */
function pqIslesNum_(v, def, lo, hi) { var n = Number(v); return String(v === undefined ? '' : v).trim() === '' || n !== Math.floor(n) ? def : Math.min(hi, Math.max(lo, n)); }
function pqIslesCfg_(s) {
  return { on: s.isles_enabled === 'TRUE', strict: s.isles_mode !== '演練',   // 填錯字一律當「簽核後」（較嚴）
    min: pqIslesNum_(s.isles_min_people, 10, 10, 1000), weekCap: pqIslesNum_(s.isles_week_cap, 3, 1, 100), dailyCap: pqIslesNum_(s.isles_daily_cap, 60, 1, 500), noticeMin: pqIslesNum_(s.isles_notice_min, 4, 1, 999) };
}
// 檔案貼齊了沒：回傳問題清單（白話，說得出少哪一個檔）。deep＝連內容指紋一起比對，只在選單用
function pqIslesFiles_(deep) {
  if (typeof PQ_PACK_SUM === 'undefined') return ['後端沒有紙島內容：貼上的是公開版單檔，請改貼上線包 02_後端 的檔案'];
  var out = [], ids = Object.keys(PQ_PACK_SUM), packs = typeof PQ_PACKS === 'undefined' ? {} : PQ_PACKS;
  if (typeof PQIsles === 'undefined') out.push('少了「紙島_規則」這個檔，請從上線包 02_後端 貼上');
  else if (deep && (PQIsles.ORDER.length !== ids.length || ids.some(function (id) { return PQIsles.SHA[id] !== PQ_PACK_SIM_SHA[id]; }))) out.push('「紙島_規則」和「00_主檔」不是同一版，請重新貼「紙島_規則」');
  for (var i = 1; i <= 8; i++) {
    var pk = packs[String(i)];
    if (!pk) { out.push('少了「紙島_包' + i + '」這個檔，請從上線包 02_後端 貼上'); continue; }
    if (!deep) continue;
    var bad = ids.filter(function (id) { return PQ_PACK_SUM[id].isle === i && (typeof pk[id] !== 'string' || pqSha256Hex_(pk[id]).slice(0, 12) !== PQ_PACK_SUM[id].sum); });
    if (bad.length || Object.keys(pk).some(function (id) { return !PQ_PACK_SUM[id] || PQ_PACK_SUM[id].isle !== i; })) out.push('「紙島_包' + i + '」沒有貼完整，或和「00_主檔」不是同一版' + (bad.length ? '（' + bad.join('、') + '）' : '') + '，請把整個檔重新貼一次');
  }
  return out;
}
// 開放中回 ''；沒開放回一句原因
function pqIslesClosed_(s) {
  var c = pqIslesCfg_(s);
  if (!c.on) return '紙島還沒開放';
  if (typeof PQ_PACK_SUM === 'undefined') return '後端沒有紙島內容';
  if (pqIslesFiles_(false).length) return '後端沒有貼齊紙島的檔案';
  var ss = SpreadsheetApp.getActive();
  if (Object.keys(PQ_ISLES_SHEETS).some(function (n) { return !ss.getSheetByName(n); })) return '紙島分頁還沒建立';
  if (!(Number(PQLearnerCore.noticeVersion(s)) >= c.noticeMin)) return '告知書第 ' + c.noticeMin + ' 版核准後才開放';
  return '';
}
function pqIsles_(payload, ctx, fn) {
  var why = pqIslesClosed_(ctx.settings);
  if (why) return { __error: 'ERR_NOT_AVAILABLE', message: why };
  return pqWithSession_(function (p, c, who) {
    if (!(Number(who.person.consent_policy_version) >= pqIslesCfg_(c.settings).noticeMin)) return { __error: 'ERR_NEED_CONSENT', message: '告知書已更新，請重新登入並同意後再玩' };
    return fn(p, c.settings, who);
  })(payload, ctx);
}
function pqIslesTeacher_(who) { return /^(教師|管理者)$/.test(String(who.person['角色'])) ? null : { __error: 'ERR_FORBIDDEN', message: '這一頁給教師和管理者' }; }

/* ---------- 共用小工具 ---------- */
function pqIslesDay_(ms) { return Math.floor((ms + 288e5) / 864e5); }           // 臺灣日序，和手機端同一個算法
function pqIslesWeek_(ms) { return Math.floor((pqIslesDay_(ms) + 3) / 7); }      // 週一起算
function pqBool_(x) { return String(x).toUpperCase() === 'TRUE'; }
function pqMs_(x) { return x instanceof Date ? x.getTime() : Date.parse(String(x || '')); }
function pqStation_(id) { return typeof id === 'string' && Object.prototype.hasOwnProperty.call(PQIsles.ST, id) ? PQIsles.ST[id] : null; }
// 列號會因別人刪資料而位移：凡是「找到第幾列再改那一格」的動作，讀和寫都在同一把鎖裡。
// who＝這次是誰要寫：拿到鎖後先確認他還在「人員」而且是 ACTIVE，剛好同時刪除帳號時才不會留下查無此人的列
function pqLocked_(who, fn) {
  var lock;
  try { lock = pqLock_(10000); } catch (e) { return { __error: 'ERR_BUSY', message: '現在很多人同時送，等幾秒再按一次' }; }
  try { return pqPeople_()[who.personId] === 'ACTIVE' ? fn() : { __error: 'ERR_ACCOUNT_DISABLED', message: '這個帳號已經刪除或停用，沒有存' }; } finally { pqUnlock_(lock); }
}
function pqBadPayload_(m) { return { __error: 'ERR_PAYLOAD', message: m || '參數格式錯誤' }; }

// 人打的字（便條、簽核姓名與意見）：去控制字元、限長、擋病人資料；開頭的 = + - @ 換成全形
function pqText_(x, max, need) {
  if (x === undefined || x === null) x = '';
  if (typeof x !== 'string') return { err: '文字格式錯誤' };
  var v = x.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').trim();
  if (need && !v) return { err: '沒有寫字' };
  if (Array.from(v).length > max) return { err: '最多 ' + max + ' 個字' };
  if (pqHasId_(v)) return { err: '看起來有身分證號、病歷號、電話或電子郵件，請拿掉再送' };
  return { v: pqSafe_(v) };
}
// 像不像身分證號、病歷號、電話、電子郵件：全形先轉半形，拿掉空白、橫線、括號後連續 7 碼以上數字就算。寫成 2026-12-30、115年12月30日 的日期不算
function pqHasId_(x) {
  var n = String(x).normalize('NFKC');
  if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(n)) return true;
  n = n.replace(/(^|\D)(20\d\d|1\d\d)\s*([-\/.年])\s*(0?[1-9]|1[0-2])\s*[-\/.月]\s*(0?[1-9]|[12]\d|3[01])(?!\d)/g, '$1日期')
    .replace(/[\s()\[\]{}\u2010-\u2015\u2212\u30fc_\-]/g, '');
  return /[A-Za-z][A-Da-d1289]\d{8}/.test(n) || /\d{7,}/.test(n);
}

/* ---------- 分頁讀寫：只讀需要的欄與列 ---------- */
function pqHdr_(sh) { return sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String); }
function pqGrid_(name) { var sh = SpreadsheetApp.getActive().getSheetByName(name); return sh ? { sh: sh, hdr: pqHdr_(sh) } : null; }
function pqColNo_(g, h) { var i = g.hdr.indexOf(h); if (i < 0) throw new Error(g.sh.getName() + ' 缺欄位 ' + h); return i + 1; }
// 讀一整欄（從第 from 列到最後）
function pqCol_(g, h, from) { var f = from || 2, last = g.sh.getLastRow(); return last < f ? [] : g.sh.getRange(f, pqColNo_(g, h), last - f + 1, 1).getValues().map(function (r) { return r[0]; }); }
// 讀指定的幾列（列號由小到大）：離得近的併成一次讀。回傳的每一列帶 _i（列號）
function pqRowsAt_(g, at) {
  var out = [], i = 0;
  while (i < at.length) {
    var k = i; while (k + 1 < at.length && at[k + 1] - at[k] <= 12 && at[k + 1] - at[i] < 400) k++;
    var v = g.sh.getRange(at[i], 1, at[k] - at[i] + 1, g.hdr.length).getValues();
    for (; i <= k; i++) out.push(pqRowObj2_(g.hdr, v[at[i] - at[k] + v.length - 1], at[i]));
  }
  return out;
}
function pqRowObj2_(hdr, row, i) { var o = { _i: i }; hdr.forEach(function (h, j) { if (h) o[h] = row[j]; }); return o; }
// 讀幾個欄位的全部列（不碰其他欄，尤其是很大的 log_json）
function pqLight_(g, hs) {
  var cols = hs.map(function (h) { return pqCol_(g, h); });
  return (cols[0] || []).map(function (x, i) { var o = { _i: i + 2 }; hs.forEach(function (h, k) { o[h] = cols[k][i]; }); return o; });
}
// 寫入一或多列，整列先設成純文字：指紋 1234e5、日期、開頭是 0 的號碼才不會被試算表改成數字。呼叫端持鎖
function pqPutText_(g, row, objs) {
  if (!objs.length) return;
  var need = row + objs.length - 1, max = g.sh.getMaxRows();
  if (need > max) g.sh.insertRowsAfter(max, need - max + 200);
  g.sh.getRange(row, 1, objs.length, g.hdr.length).setNumberFormat('@').setValues(objs.map(function (o) { return g.hdr.map(function (h) { return o[h] === undefined || o[h] === null ? '' : pqSafe_(String(o[h])); }); }));
}
function pqAddText_(g, obj) { pqPutText_(g, g.sh.getLastRow() + 1, [obj]); }
function pqColName_(n) { var x = ''; while (n > 0) { x = String.fromCharCode(65 + (n - 1) % 26) + x; n = Math.floor((n - 1) / 26); } return x; }
// 清空符合的列：先只讀 hs 這幾欄找列號，再一次清掉（一個人可能有幾百局，一列一列刪會太慢）。空白列由每日清除收掉
function pqWipe_(name, hs, test) {
  var g = pqGrid_(name); if (!g) return 0;
  var at = pqLight_(g, hs).filter(test).map(function (o) { return o._i; }), end = pqColName_(g.hdr.length), a1 = [];
  for (var i = 0; i < at.length; i++) { var k = i; while (k + 1 < at.length && at[k + 1] === at[k] + 1) k++; a1.push('A' + at[i] + ':' + end + at[k]); i = k; }
  for (var j = 0; j < a1.length; j += 100) g.sh.getRangeList(a1.slice(j, j + 100)).clearContent();
  return at.length;
}
// 把空白列真的刪掉（每日清除、封存時做）；一次最多處理 300 段，剩下的隔天再收
function pqDropBlank_(name) {
  var g = pqGrid_(name); if (!g) return 0;
  var c = pqCol_(g, g.hdr[0]), n = 0, seg = 0;
  for (var i = c.length - 1; i >= 0 && seg < 300; i--) {
    if (String(c[i]) !== '') continue;
    var to = i; while (i > 0 && String(c[i - 1]) === '') i--;
    g.sh.deleteRows(i + 2, to - i + 1); n += to - i + 1; seg++;
  }
  return n;
}
function pqRunGrids_() { return ['關卡紀錄', '關卡紀錄封存'].map(pqGrid_).filter(function (g) { return g; }); }
// 找一局（含封存）；me＝null 表示不限本人。讀到的若已不是同一局（剛好有人整理資料、列號位移），再找一次
function pqFindRun_(runId, me) {
  if (typeof runId !== 'string' || !/^RN-[0-9a-f-]{8,20}$/.test(runId)) return null;
  for (var k = 0; k < 2; k++) {
    var gs = pqRunGrids_(), moved = false;
    for (var j = 0; j < gs.length; j++) {
      var i = pqCol_(gs[j], 'run_id').map(String).indexOf(runId);
      if (i < 0) continue;
      var o = pqRowsAt_(gs[j], [i + 2])[0];
      if (String(o.run_id) === runId) return me === null || String(o.person_id) === me ? o : null;
      moved = true;
    }
    if (!moved) return null;
  }
  return null;
}

/* ---------- 關卡摘要：每人每站一列，可以由紀錄重算 ---------- */
function pqList_(x) { x = String(x === undefined || x === null ? '' : x); return x ? x.split(',') : []; }
function pqListAdd_(x, v) { var a = pqList_(x); if (a.indexOf(String(v)) < 0) a.push(String(v)); return a.join(','); }
// 讀摘要；seeds（重走判斷用，比較長）放在最後一欄，平常不讀
function pqSum_() {
  var g = pqGrid_('關卡摘要'), last = g.sh.getLastRow(), n = g.hdr[g.hdr.length - 1] === 'seeds' ? g.hdr.length - 1 : g.hdr.length, h = g.hdr.slice(0, n);
  g.last = last;
  g.rows = last < 2 ? [] : g.sh.getRange(2, 1, last - 1, n).getValues().map(function (r, i) { return pqRowObj2_(h, r, i + 2); }).filter(function (o) { return String(o.person_id) !== ''; });
  return g;
}
// 把一局算進摘要列。o＝原來那一列（沒有就是新的），r＝關卡紀錄的一列。純計算，不讀寫
function pqSumAdd_(o, r) {
  var n = { person_id: String(r.person_id), station_id: String(r.station_id) }, num = function (h) { return Number((o || {})[h] || 0); }, day = pqDay_(r.created_day), fine = String(r.state) === '核算';
  ['ends', 'last_end', 'last_ok', 'week', 'first_ends'].forEach(function (h) { n[h] = String((o || {})[h] === undefined ? '' : o[h]); });
  ['ok', 'first_ok'].forEach(function (h) { n[h] = o && pqBool_(o[h]) ? 'TRUE' : 'FALSE'; });
  ['good_n', 'run_n', 'week_n', 'day_n', 'day_raw_n'].forEach(function (h) { n[h] = num(h); });
  n.first_day = pqDay_((o || {}).first_day); n.last_day = pqDay_((o || {}).last_day);
  n.seeds = pqListAdd_((o || {}).seeds, r.seed).split(',').slice(-PQ_ISLE_SEEDS).join(',');
  if (day > n.last_day) { n.last_day = day; n.day_n = 0; n.day_raw_n = 0; }
  if (day === n.last_day) { n.day_n++; if (!fine) n.day_raw_n++; }
  if (!fine) return n;   // 沒有核算的局只計入每日上限，不算走過
  var good = pqBool_(r.ok), week = Number(r.week);
  n.run_n++; if (good) { n.good_n++; n.ok = 'TRUE'; }
  if (!n.first_day || day < n.first_day) n.first_day = day;
  n.ends = pqListAdd_(n.ends, r.end_id); n.last_end = String(r.end_id); n.last_ok = good ? 'TRUE' : 'FALSE';
  if (week > Number(n.week || 0)) { n.week = String(week); n.week_n = 0; }
  if (week === Number(n.week)) n.week_n++;
  if (!pqBool_(r.rewound)) { n.first_ends = pqListAdd_(n.first_ends, r.end_id); if (good) n.first_ok = 'TRUE'; }   // 彙整只算每題第一次走過的
  return n;
}
// 鎖內取出這個人這一站的整列（含 seeds）；鎖外讀過之後若有人增刪，重讀一次
function pqSumRow_(sum, me, id) {
  var hit = function (g) { return g.rows.filter(function (o) { return String(o.person_id) === me && String(o.station_id) === id; })[0]; }, x = hit(sum);
  if (!x && sum.sh.getLastRow() === sum.last) return null;
  var o = x ? pqRowsAt_(sum, [x._i])[0] : null;
  if (o && String(o.person_id) === me && String(o.station_id) === id) return o;
  x = hit(pqSum_());
  return x ? pqRowsAt_(sum, [x._i])[0] : null;
}
function pqSumPut_(sum, cur, run) { var n = pqSumAdd_(cur, run); if (cur) pqPutText_(sum, cur._i, [n]); else pqAddText_(sum, n); }
// 由「關卡紀錄」與封存整份重算。呼叫端持鎖
function pqSumRebuild_() {
  var people = pqPeople_(), map = {}, keys = [], seen = {};
  pqRunGrids_().reverse().forEach(function (g) {   // 封存的比較舊，先算
    pqLight_(g, ['run_id', 'person_id', 'station_id', 'seed', 'end_id', 'ok', 'state', 'rewound', 'created_day', 'week']).forEach(function (r) {
      var id = String(r.run_id), k = String(r.person_id) + '|' + String(r.station_id);
      if (!id || seen[id] || !(String(r.person_id) in people)) return;
      seen[id] = 1; if (!map[k]) keys.push(k); map[k] = pqSumAdd_(map[k], r);
    });
  });
  var g = pqGrid_('關卡摘要'), last = g.sh.getLastRow();
  if (last > 1) g.sh.getRange(2, 1, last - 1, g.hdr.length).clearContent();
  pqPutText_(g, 2, keys.map(function (k) { return map[k]; }));
  return { rows: keys.length, runs: Object.keys(seen).length };
}

/* ---------- 站的狀態（開放、簽核） ---------- */
// 姓名比對：全形半形、空白、大小寫不同都算同一個名字
function pqNameKey_(x) { return String(x || '').normalize('NFKC').replace(/\s+/g, '').toLowerCase(); }
function pqSignState_(o, id) {
  var one = function (k) { return { who: String(o[k + '簽核人'] || '').trim(), v: String(o[k + '意見'] || '').trim(), d: pqDay_(o[k + '日期']), p: String(o[k + '_person'] || ''), c: String(o[k + '簽核代號'] || '') }; };
  var a = one('A'), b = one('B'), any = !!(a.who || b.who);
  var fresh = String(o.sim_sha) === PQIsles.SHA[id] && String(o.view_sha) === PQ_PACK_VIEW_SHA[id];
  // 兩位：姓名、帳號、簽核代號都不同。沒有簽核代號的（例如直接在試算表打字）不算數
  var two = !!(a.who && b.who && a.c && b.c) && a.c !== b.c && pqNameKey_(a.who) !== pqNameKey_(b.who) && !(a.p && a.p === b.p);
  var signed = fresh && two && a.v === '同意' && b.v === '同意';
  var state = !any ? '還沒簽核' : !fresh ? '內容改過，要重簽' : signed ? '兩位都同意' : a.v === '不同意' || b.v === '不同意' ? '有人不同意' : a.v === '修改後同意' || b.v === '修改後同意' ? '要修改' : '等第二位藥師';
  return { a: a, b: b, any: any, fresh: fresh, signed: signed, state: state };
}
function pqStations_(s) {
  var t = pqTbl_('關卡'), strict = pqIslesCfg_(s).strict, map = {};
  t.rows.forEach(function (r, i) {
    var o = pqObj_(t, r), id = String(o.station_id);
    if (!pqStation_(id)) return;
    var g = pqSignState_(o, id), on = pqBool_(o[PQ_ISLES_OPEN_COL]) && !(map[id] && !map[id].on);   // 同一站有兩列時，只要一列關著就算關
    map[id] = { i: i, on: on, sign: g, open: on && (!strict || g.signed), why: !on ? (pqIslesHeld_(id) ? '等院內核定後開放' : '這一站先關著') : strict && !g.signed ? (g.any && !g.fresh ? '內容改過，等藥師重新簽核' : '等兩位藥師簽核') : '' };
  });
  return { t: t, map: map };
}

/* ---------- getIsles：島上的樣子＋我的紀錄（只讀摘要，不讀紀錄） ---------- */
function pqGetIsles_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    var cfg = pqIslesCfg_(s), now = Date.now(), week = pqIslesWeek_(now), st = pqStations_(s).map, me = who.personId;
    var stations = PQIsles.ORDER.map(function (id) {
      var d = PQIsles.ST[id], x = st[id] || { open: false, why: '這一站先關著', sign: { signed: false } };
      return { id: id, isle: d.isle, n: d.n, ask: d.ask, cap: d.cap, pt: d.pt || '', gate: d.gate || '', open: x.open, why: x.why, signed: x.sign.signed };
    });
    var mine = {}, light = {}, today = PQLearnerCore.ymd(now), used = 0;
    pqSum_().rows.forEach(function (o) {
      var pid = String(o.person_id), id = String(o.station_id);
      if (Number(o.week) === week) light[pid] = (light[pid] || 0) + Number(o.week_n || 0);
      if (pid !== me) return;
      if (pqDay_(o.last_day) === today) used += Number(o.day_n || 0);
      if (!pqStation_(id) || !String(o.ends)) return;
      mine[id] = { ends: pqList_(o.ends), ok: pqBool_(o.ok), day: pqDay_(o.first_day), last_end: String(o.last_end), last_day: pqDay_(o.last_day), good_n: Number(o.good_n || 0), run_n: Number(o.run_n || 0) };
    });
    var people = Object.keys(light);
    var tw = pqTbl_('帶回工作'), tasks = tw.rows.filter(function (r) { return String(r[tw.col('person_id')]) === me; }).map(function (r) { var o = pqObj_(tw, r); return { station: String(o.station_id), state: String(o.state), week: Number(o.week) }; });
    return { who: pqHmacHex_('isles-device|' + me, pqProps_().hmacKey).slice(0, 16),   // 不可逆短代號：手機用來分辨「是不是同一個人」
      role: String(who.person['角色'] || '學員'), mode: cfg.strict ? '簽核後' : '演練', today: today, used_today: used, daily_cap: cfg.dailyCap,
      stations: stations, mine: mine, tasks: tasks, notes: pqMyNotes_(who),
      light: people.length < cfg.min ? { status: 'SUPPRESSED' } : { status: 'VALID', runs: pqFive_(people.reduce(function (n, k) { return n + Math.min(cfg.weekCap, light[k]); }, 0)) } };
  });
}
function pqFive_(n) { return Math.floor(n / 5) * 5; }   // 共同統計一律取 5 的倍數，畫面寫「約」：多一個人走過，數字通常不會跟著動
function pqMyNotes_(who) {
  var t = pqTbl_('便條'), out = [], fresh = {};
  t.rows.forEach(function (r) {
    var o = pqObj_(t, r);
    if (String(o.to_person) !== who.personId) return;
    var isNew = !pqBool_(o.read);
    if (isNew) fresh[String(o.note_id)] = 1;
    out.push({ note_id: String(o.note_id), run_id: String(o.run_id), station: String(o.station_id || ''), text: String(o.text), day: pqDay_(o.created_at instanceof Date ? o.created_at : new Date(String(o.created_at))), is_new: isNew });
  });
  if (Object.keys(fresh).length) pqLocked_(who, function () { var x = pqTbl_('便條'); x.rows.forEach(function (r, i) { if (fresh[String(r[x.col('note_id')])]) pqSetCell_(x, i, 'read', 'TRUE'); }); });   // 擠不進鎖就下次再標
  return out;
}

/* ---------- getPack：登入後才發關卡程式 ---------- */
// review＝true 只給教師與管理者：簽核後模式也拿得到還沒簽的站，否則沒有人能審；關著的站仍不發
function pqGetPack_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    if (typeof p.isle !== 'number' || !Object.prototype.hasOwnProperty.call(PQ_PACKS, String(p.isle))) return pqBadPayload_();
    if (p.review !== undefined && typeof p.review !== 'boolean') return pqBadPayload_();
    if (p.review) { var deny = pqIslesTeacher_(who); if (deny) return deny; }
    var st = pqStations_(s).map, pk = PQ_PACKS[String(p.isle)], sha = {}, vsha = {}, js = [];
    PQIsles.ORDER.forEach(function (id) {
      if (!pk[id] || !st[id] || !(p.review ? st[id].on : st[id].open)) return;
      sha[id] = PQIsles.SHA[id]; vsha[id] = PQ_PACK_VIEW_SHA[id]; js.push(pk[id]);
    });
    if (!js.length) return { __error: 'ERR_STATION_CLOSED', message: '這座島現在沒有開放的站' };
    return { isle: p.isle, js: PQ_PACK_HEAD + js.join('\n') + PQ_PACK_TAIL, sha: sha, view_sha: vsha };
  });
}

/* ---------- submitRun：收逐步操作、重算、存檔 ---------- */
function pqRunInput_(p) {
  if (!pqStation_(p.station)) return { __error: 'ERR_NOT_FOUND', message: '找不到這一站' };
  if (typeof p.idempotency_key !== 'string' || !PQ_IDEM_RE.test(p.idempotency_key)) return pqBadPayload_();
  if (typeof p.sim_sha !== 'string' || !/^[0-9a-f]{12}$/.test(p.sim_sha)) return pqBadPayload_();
  if (typeof p.seed !== 'number' || p.seed !== Math.floor(p.seed) || p.seed < 0 || p.seed > 9999999) return pqBadPayload_('起點格式錯誤');
  var o = p.opt === undefined || p.opt === null ? {} : p.opt, opt = {};
  if (typeof o !== 'object' || Array.isArray(o) || Object.keys(o).some(function (k) { return k !== 'code' && k !== 'role'; })) return pqBadPayload_('選項格式錯誤');
  if (o.code !== undefined) { if (typeof o.code !== 'string' || !/^\d{4}$/.test(o.code)) return pqBadPayload_('號碼要四位數'); opt.code = o.code; }
  if (o.role !== undefined) { if (o.role !== 'box' && o.role !== 'book') return pqBadPayload_('選項格式錯誤'); opt.role = o.role; }
  if (!Array.isArray(p.log) || !p.log.length || p.log.length > 400) return pqBadPayload_('操作紀錄格式錯誤');
  var int = function (x) { return typeof x === 'number' && x === Math.floor(x) && Math.abs(x) <= 1000000; };
  // 物件本來就有的名字（toString、valueOf、constructor…）拿去查表會查到不該有的東西，一律拒收
  var word = function (x) { return typeof x === 'string' && /^[A-Za-z0-9][A-Za-z0-9.-]{0,23}$/.test(x) && !(x in Object.prototype) && x !== 'prototype'; };
  var good = p.log.every(function (e) {
    return Array.isArray(e) && e.length >= 1 && e.length <= 8 && typeof e[0] === 'string' && /^[A-Za-z]{1,12}$/.test(e[0]) && word(e[0]) &&
      e.slice(1).every(function (x) { return int(x) || word(x) || (Array.isArray(x) && x.length <= 20 && x.every(int)); });
  });
  var log = good ? JSON.stringify(p.log) : '';
  if (!good || log.length > 24000) return pqBadPayload_('操作紀錄格式錯誤');
  if ((p.rewound !== undefined && typeof p.rewound !== 'boolean') || (p.daily !== undefined && typeof p.daily !== 'boolean')) return pqBadPayload_();
  return { station: p.station, seed: p.seed, opt: opt, optJson: JSON.stringify(opt), log: p.log, logJson: log, sha: p.sim_sha, key: p.idempotency_key, rewound: p.rewound === true, daily: p.daily === true };
}
// 沒辦法重算的局（內容版本不同）收得更嚴：動作要在這一站的清單裡，文字不超過 12 個字，才不會被拿來夾帶別的東西
function pqRawOk_(id, log) {
  var ops = PQ_ISLE_OPS[id] || [];
  return log.every(function (e) { return ops.indexOf(e[0]) >= 0 && e.slice(1).every(function (x) { return typeof x !== 'string' || x.length <= 12; }); });
}
function pqReplay_(station, seed, opt, log) {
  try { var r = PQIsles.replay(station, seed, opt, log); return r && !r.why && r.end && typeof r.end.id === 'string' ? r.end : null; } catch (e) { return null; }
}
function pqRunReply_(row, end, dup) {
  var ok = String(row.state) === '核算', r = { run_id: String(row.run_id), station: String(row.station_id), state: String(row.state), sim_sha: String(row.sim_sha), rewound: pqBool_(row.rewound), daily: pqBool_(row.daily), created_day: pqDay_(row.created_day),
    end_id: String(row.end_id), ok: ok ? pqBool_(row.ok) : null, codes: String(row.codes) ? String(row.codes).split(',') : [], end: ok ? end : null,
    message: ok ? '' : '這一站的內容剛更新，這一局先存起來，沒有核算。重新整理網頁就會拿到新的。' };
  if (dup) r.duplicate = true;
  return r;
}
// 重送檢查用：只讀「送出代碼」一欄
function pqKeys_(from) { var g = pqGrid_('關卡紀錄'); g.last = g.sh.getLastRow(); g.keys = pqCol_(g, 'idempotency_key', from).map(String); return g; }
function pqSubmitRun_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    var v = pqRunInput_(p); if (v.__error) return v;
    var me = who.personId, cur = PQIsles.SHA[v.station], same = v.sha === cur, cfg = pqIslesCfg_(s);
    var cache = CacheService.getScriptCache(), fk = 'isrep:' + me, fails = Number(cache.get(fk) || 0);
    if (same && fails >= PQ_ISLE_FAIL_CAP) return { __error: 'ERR_RATE_LIMITED', message: '送來的走法連續很多次對不起來，先停一小時再送' };
    // 重算與大量讀取都在鎖外；鎖內只補讀新增的幾列、檢查、寫兩列，早會多人同時交卷才不會排隊逾時
    var end = same ? pqReplay_(v.station, v.seed, v.opt, v.log) : null;
    if (same && !end) cache.put(fk, String(fails + 1), 3600);
    var x = pqStations_(s).map[v.station], t = pqKeys_(), sum = pqSum_();
    return pqLocked_(who, function () {
      var last = t.sh.getLastRow();
      // 中間有人刪過資料（列號位移）就整欄重讀，否則只補讀新增的
      if (last < t.last || (t.last > 1 && String(t.sh.getRange(t.last, pqColNo_(t, 'idempotency_key')).getValues()[0][0]) !== t.keys[t.keys.length - 1])) t = pqKeys_();
      else if (last > t.last) t.keys = t.keys.concat(pqKeys_(t.last + 1).keys);
      var at = []; t.keys.forEach(function (k, i) { if (k === v.key) at.push(i + 2); });
      var dup = pqRowsAt_(t, at).filter(function (r) { return String(r.person_id) === me; })[0], mineRow = pqSumRow_(sum, me, v.station);
      if (dup) {
        var eq = String(dup.station_id) === v.station && Number(dup.seed) === v.seed && String(dup.sim_sha) === v.sha && String(dup.opt_json) === v.optJson && String(dup.log_json) === v.logJson;
        if (!eq) return { __error: 'ERR_IDEM_CONFLICT', message: '這一局已經送出過，內容和第一次不同，沒有存' };
        if (pqList_((mineRow || {}).seeds).indexOf(String(v.seed)) < 0) pqSumPut_(sum, mineRow, dup);   // 上次存了紀錄、摘要沒寫到（中途斷掉）：補上
        return pqRunReply_(dup, end, true);
      }
      if (!x || !x.open) return { __error: 'ERR_STATION_CLOSED', message: x ? x.why : '這一站先關著' };
      if (same && !end) return { __error: 'ERR_REPLAY', message: '這一局重算走不通，沒有存' };
      if (!same && !pqRawOk_(v.station, v.log)) return pqBadPayload_('操作紀錄格式錯誤');
      var now = Date.now(), today = PQLearnerCore.ymd(now), n = 0, raw = 0;
      sum.rows.filter(function (o) { return String(o.person_id) === me && String(o.station_id) !== v.station; }).concat(mineRow ? [mineRow] : []).forEach(function (o) { if (pqDay_(o.last_day) === today) { n += Number(o.day_n || 0); raw += Number(o.day_raw_n || 0); } });
      if (n >= cfg.dailyCap) return { __error: 'ERR_DAILY_CAP', message: '今天收的局數到上限了，明天再送' };
      if (!same && raw >= PQ_ISLE_RAW_CAP) return { __error: 'ERR_RAW_CAP', message: '這一站剛改版，改版前的走法今天收滿了，這一局沒有存。重新整理網頁再走一次就可以。' };
      var row = { run_id: 'RN-' + Utilities.getUuid().slice(0, 13), person_id: me, station_id: v.station, seed: v.seed, opt_json: v.optJson, log_json: v.logJson,
        end_id: same ? end.id : '', ok: same ? (end.ok ? 'TRUE' : 'FALSE') : '', codes: same ? (end.codes || []).join(',') : '', state: same ? '核算' : '未核算', sim_sha: v.sha,
        // 同一題以前走過，就不是第一次（倒回或重走），不進比率
        rewound: v.rewound || pqList_((mineRow || {}).seeds).indexOf(String(v.seed)) >= 0 ? 'TRUE' : 'FALSE',
        daily: v.daily ? 'TRUE' : 'FALSE', created_day: today, week: pqIslesWeek_(now), idempotency_key: v.key, release: typeof PQ_BUILD_SHA === 'undefined' ? '' : PQ_BUILD_SHA };
      pqAddText_(t, row);
      pqSumPut_(sum, mineRow, row);
      return pqRunReply_(row, end, false);
    });
  });
}

/* ---------- 重播分享與便條 ---------- */
// 號碼要能用講的：8 碼（Crockford Base32，沒有 I、L、O、U），只有教師與管理者開得了，7 天有效
function pqShareKey_(x) { var c = PQLearnerCore.normalizeInvite(typeof x === 'string' ? x.replace(/^\s*S-/i, '') : x, 8); return c ? 'S-' + c : null; }
function pqShareOut_(id) { return PQLearnerCore.formatInvite(String(id).slice(2)); }
function pqShareRun_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    var run = pqFindRun_(p.run_id, who.personId);
    if (!run) return { __error: 'ERR_NOT_FOUND', message: '找不到這一局' };
    if (String(run.state) !== '核算' || String(run.sim_sha) !== PQIsles.SHA[String(run.station_id)]) return { __error: 'ERR_SIM_CHANGED', message: '這一站的內容改過，這一局不能分享。再走一次就可以。' };
    return pqLocked_(who, function () {
      var t = pqTbl_('重播分享'), now = Date.now();
      var old = t.rows.map(function (r) { return pqObj_(t, r); }).filter(function (o) { return String(o.run_id) === p.run_id && String(o.person_id) === who.personId && String(o.status) === '有效' && pqMs_(o.expires_at) > now; })[0];
      if (old) return { share_id: pqShareOut_(old.share_id), expires_at: pqIso_(old.expires_at) };
      var id, taken = {};
      t.rows.forEach(function (r) { taken[String(r[t.col('share_id')])] = 1; });
      do { id = 'S-' + PQLearnerCore.makeInviteCode(pqRandomBytes_(8), 8); } while (taken[id]);
      var exp = new Date(now + PQ_ISLE_SHARE_DAYS * 86400000).toISOString();
      pqAddText_(t, { share_id: id, run_id: p.run_id, person_id: who.personId, status: '有效', created_at: new Date(now).toISOString(), expires_at: exp, opened_by: '', station_id: String(run.station_id) });
      return { share_id: pqShareOut_(id), expires_at: exp };
    });
  });
}
function pqRevokeRunShare_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) { return pqLocked_(who, function () {
    var key = pqShareKey_(p.share_id), t = pqTbl_('重播分享');
    for (var i = 0; key && i < t.rows.length; i++) {
      var o = pqObj_(t, t.rows[i]);
      if (String(o.share_id) !== key || String(o.person_id) !== who.personId) continue;
      pqSetCell_(t, i, 'status', '已收回');
      return { share_id: pqShareOut_(key), status: '已收回' };
    }
    return { __error: 'ERR_NOT_FOUND', message: '找不到這組號碼' };
  }); });
}
function pqOpenShare_(input, who) {
  var cache = CacheService.getScriptCache(), ck = 'islefail:' + who.personId, bad = Number(cache.get(ck) || 0);
  if (bad >= 20) return { __error: 'ERR_RATE_LIMITED', message: '試太多次了，一小時後再試' };
  var key = pqShareKey_(input), t = pqTbl_('重播分享');
  for (var i = 0; key && i < t.rows.length; i++) {
    var o = pqObj_(t, t.rows[i]);
    if (String(o.share_id) === key && String(o.status) === '有效' && pqMs_(o.expires_at) > Date.now()) return { o: o };
  }
  cache.put(ck, String(bad + 1), 3600);
  return { __error: 'ERR_NOT_FOUND', message: '這組號碼不對、已經收回，或過了七天' };
}
function pqOpenSharedRun_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    var deny = pqIslesTeacher_(who); if (deny) return deny;
    var sh = pqOpenShare_(p.share_id, who); if (sh.__error) return sh;
    var row = pqFindRun_(String(sh.o.run_id), null);
    if (!row) return { __error: 'ERR_NOT_FOUND', message: '這一局的紀錄已經刪除' };
    var id = String(row.station_id), log = JSON.parse(String(row.log_json)), opt = JSON.parse(String(row.opt_json) || '{}');
    if (!pqStation_(id) || String(row.sim_sha) !== PQIsles.SHA[id]) return { __error: 'ERR_SIM_CHANGED', message: '這一站的內容改過，舊的重播打不開。請同仁再走一次。' };
    var end = pqReplay_(id, Number(row.seed), opt, log);
    if (!end) return { __error: 'ERR_REPLAY', message: '這一局重算走不通' };
    if (!String(sh.o.opened_by || '')) pqLocked_(who, function () { var x = pqTbl_('重播分享'); x.rows.forEach(function (r, i) { if (String(r[x.col('share_id')]) === String(sh.o.share_id) && !r[x.col('opened_by')]) pqSetCell_(x, i, 'opened_by', who.personId); }); });
    return { share_id: pqShareOut_(sh.o.share_id), station: id, seed: Number(row.seed), opt: opt, log: log, end: { id: end.id, t: end.t, d: end.d, ok: end.ok } };
  });
}
function pqAddRunNote_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    var deny = pqIslesTeacher_(who); if (deny) return deny;
    var x = pqText_(p.text, 200, true); if (x.err) return pqBadPayload_(x.err);
    return pqLocked_(who, function () {
      var sh = pqOpenShare_(p.share_id, who); if (sh.__error) return sh;
      if (pqPeople_()[String(sh.o.person_id)] !== 'ACTIVE') return { __error: 'ERR_NOT_FOUND', message: '這位同仁的帳號已經刪除或停用，便條沒有貼上' };
      var t = pqTbl_('便條');
      if (t.rows.filter(function (r) { return String(r[t.col('run_id')]) === String(sh.o.run_id); }).length >= 20) return { __error: 'ERR_LIMIT', message: '這一局的便條已經有 20 張' };
      var id = 'NT-' + Utilities.getUuid().slice(0, 13);
      pqAddText_(t, { note_id: id, run_id: String(sh.o.run_id), to_person: String(sh.o.person_id), from_person: who.personId, text: x.v, created_at: new Date().toISOString(), read: 'FALSE', station_id: String(sh.o.station_id || '') });
      return { note_id: id };
    });
  });
}

/* ---------- 帶回工作、回報 ---------- */
function pqSetIsleTask_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    if (!pqStation_(p.station)) return { __error: 'ERR_NOT_FOUND', message: '找不到這一站' };
    if (PQ_ISLE_TASK_STATES.indexOf(p.state) < 0) return pqBadPayload_('只能選清單上的項目');
    return pqLocked_(who, function () {
      var t = pqTbl_('帶回工作'), now = Date.now(), idx = -1;
      t.rows.forEach(function (r, i) { if (String(r[t.col('person_id')]) === who.personId && String(r[t.col('station_id')]) === p.station) idx = i; });
      if (p.state === '拿掉') { if (idx >= 0) t.sh.deleteRow(idx + 2); return { station: p.station, state: p.state }; }
      var rec = { person_id: who.personId, station_id: p.station, state: p.state, week: pqIslesWeek_(now), updated_day: PQLearnerCore.ymd(now) };
      if (idx < 0) pqAddText_(t, rec); else pqPutText_(t, idx + 2, [rec]);
      return { station: p.station, state: p.state };
    });
  });
}
function pqReportIsle_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    if (!pqStation_(p.station)) return { __error: 'ERR_NOT_FOUND', message: '找不到這一站' };
    if (PQ_REPORT_KINDS.indexOf(p.kind) < 0) return pqBadPayload_('回報類別錯誤');
    if (typeof p.seed !== 'number' || p.seed !== Math.floor(p.seed) || p.seed < 0 || p.seed > 9999999) return pqBadPayload_('起點格式錯誤');
    var cache = CacheService.getScriptCache(), ck = 'islerep:' + who.personId, n = Number(cache.get(ck) || 0);
    if (n >= 20) return { __error: 'ERR_RATE_LIMITED', message: '今天回報很多了，謝謝。其他的請直接找藥劑科。' };
    return pqLocked_(who, function () {
      cache.put(ck, String(n + 1), 21600);
      pqWriteReport_(p.kind, p.station + '#' + p.seed + '@' + PQIsles.SHA[p.station]);
      return { received: true };
    });
  });
}

/* ---------- 科內彙整：每週算一次；滿 10 人才顯示，差額也不能反推 ---------- */
// 每週第一個打開的人算、存成快照，同一週其他人看同一份：數字不會跟著某一個人剛走完而變動，也不必另外裝排程
function pqGetIsleBoard_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    var deny = pqIslesTeacher_(who); if (deny) return deny;
    var min = pqIslesCfg_(s).min, week = pqIslesWeek_(Date.now());
    var find = function () {
      var t = pqTbl_('彙整快照'), hit = t.rows.map(function (r) { return pqObj_(t, r); }).filter(function (o) { return Number(o.week) === week && String(o.week) !== '' && Number(o.min_people) === min; })[0];
      return hit ? { min_people: min, made_on: pqDay_(hit.made_on), stations: JSON.parse(String(hit.board_json)) } : null;
    };
    var old = find(); if (old) return old;
    var made = pqBoard_(min);
    return pqLocked_(who, function () {
      var again = find(); if (again) return again;
      var day = PQLearnerCore.ymd(Date.now());
      pqAddText_(pqTbl_('彙整快照'), { week: week, made_on: day, min_people: min, board_json: JSON.stringify(made) });
      return { min_people: min, made_on: day, stations: made };
    });
  });
}
function pqBoard_(min) {
  var cell = {}, size = function (o) { return Object.keys(o).length; };
  pqSum_().rows.forEach(function (o) {
    var id = String(o.station_id), pid = String(o.person_id), ends = pqList_(o.first_ends);   // 只算每題第一次走過的
    if (!ends.length || !pqStation_(id)) return;
    var c = cell[id] = cell[id] || { all: {}, ok: {}, ends: {} };
    c.all[pid] = 1; if (pqBool_(o.first_ok)) c.ok[pid] = 1;
    ends.forEach(function (e) { (c.ends[e] = c.ends[e] || {})[pid] = 1; });
  });
  return PQIsles.ORDER.map(function (id) {
    var c = cell[id], n = c ? size(c.all) : 0;
    if (n < min) return { station: id, status: 'SUPPRESSED' };
    var both = function (k) { return k >= min && n - k >= min; };   // 這一邊和另一邊都要滿，否則從總數就能反推剩下的人
    var k = size(c.ok), top = Object.keys(c.ends).sort(function (a, b) { return size(c.ends[b]) - size(c.ends[a]) || (a < b ? -1 : 1); })[0];
    return { station: id, status: 'VALID', people: pqFive_(n), ok_people: both(k) ? pqFive_(k) : null, top_end: both(size(c.ends[top])) ? PQIsles.title(id, top) || top : null };
  });
}

/* ---------- 規則卡簽核：兩位不同的藥師，綁定當下內容 ---------- */
function pqGetRuleSigns_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    var deny = pqIslesTeacher_(who); if (deny) return deny;
    var st = pqStations_(s), out = {};
    PQIsles.ORDER.forEach(function (id) { out[id] = pqSignView_(st.map[id] ? st.map[id].sign : pqSignState_({}, id), st.map[id] && st.map[id].i >= 0 ? pqObj_(st.t, st.t.rows[st.map[id].i]) : {}, who.personId); });
    return { signs: out };
  });
}
function pqSignView_(g, row, me) {
  var list = [];
  [['第一位', g.a], ['第二位', g.b]].forEach(function (x) { if (x[1].who) list.push(x[0] + '　' + x[1].who + '：' + x[1].v + '（' + x[1].d + '）'); });
  if (String(row['備註'] || '')) list.push('意見與備註：' + String(row['備註']));
  return { state: g.state, list: list, mine: g.a.p === me ? 'A' : g.b.p === me ? 'B' : '' };
}
// 這次登入的人現在能不能簽：簽核代號要對得上「授權名單」裡一位有效的教師或管理者
function pqSigner_(p) {
  var code = CacheService.getScriptCache().get('signer:' + pqTagHash_(p.session_token)) || '', key = pqProps_().hmacKey;
  var hit = code && pqAuthList_(Date.now()).some(function (x) { return (x.role === '教師' || x.role === '管理者') && pqSignerCode_(x.email, key) === code; });
  return hit ? { code: code } : { __error: 'ERR_SIGN_LIST', message: '只有「授權名單」裡的教師或管理者可以簽核。名單裡有您的話，請登出、重新登入再簽一次。' };
}
function pqSignRule_(payload, ctx) {
  return pqIsles_(payload, ctx, function (p, s, who) {
    var deny = pqIslesTeacher_(who); if (deny) return deny;
    var id = p.station, me = who.personId;
    if (!pqStation_(id)) return { __error: 'ERR_NOT_FOUND', message: '找不到這一站' };
    if (PQ_ISLE_VERDICTS.indexOf(p.verdict) < 0) return pqBadPayload_('只能選同意、修改後同意或不同意');
    if (p.sim_sha !== PQIsles.SHA[id] || p.view_sha !== PQ_PACK_VIEW_SHA[id]) return { __error: 'ERR_SIM_CHANGED', message: '您看到的不是最新的內容，請重新整理網頁、看過再簽' };
    var nm = pqText_(p.name, 20, true), cm = pqText_(p.comment, 200, false);
    if (nm.err) return pqBadPayload_('姓名：' + nm.err);
    if (cm.err) return pqBadPayload_('意見：' + cm.err);
    var sg = pqSigner_(p); if (sg.__error) return sg;
    var name = nm.v.replace(/\s+/g, ' ');
    return pqLocked_(who, function () {
      var st = pqStations_(s), x = st.map[id];
      if (!x) return { __error: 'ERR_NOT_FOUND', message: '「關卡」分頁沒有這一站，請重跑選單 14' };
      if (!x.on) return { __error: 'ERR_STATION_CLOSED', message: '這一站先關著，打開以後再簽' };
      var t = st.t, g = x.sign, row = pqObj_(t, t.rows[x.i]), today = PQLearnerCore.ymd(Date.now()), note = String(row['備註'] || '');
      if (g.any && !g.fresh) {   // 內容改過：舊的兩格一起失效，先留一行再清掉
        note = '（舊內容的簽核已失效 ' + today + '：' + [g.a, g.b].filter(function (y) { return y.who; }).map(function (y) { return y.who + ' ' + y.v + ' ' + y.d; }).join('、') + '）' + note;
        ['簽核人', '意見', '日期', '_person', '簽核代號'].forEach(function (h) { row['A' + h] = ''; row['B' + h] = ''; });
        g = pqSignState_({}, id);
      }
      var own = function (y) { return !!y.who && (y.c === sg.code || y.p === me); };   // 刪過帳號再回來，簽核代號一樣，仍認得是自己那一格
      var k = own(g.a) ? 'A' : own(g.b) ? 'B' : !g.a.who ? 'A' : !g.b.who ? 'B' : '';
      if (!k) return { __error: 'ERR_SIGN_FULL', message: '這一站已經有兩位簽過。要換人，請管理者在控制台清掉其中一格。' };
      var other = k === 'A' ? g.b : g.a;
      if (other.who && (pqNameKey_(other.who) === pqNameKey_(name) || other.c === sg.code)) return { __error: 'ERR_SAME_PERSON', message: '兩格要由兩位不同的藥師簽' };
      row[k + '簽核人'] = name; row[k + '意見'] = p.verdict; row[k + '日期'] = today; row[k + '_person'] = me; row[k + '簽核代號'] = sg.code;
      row.sim_sha = PQIsles.SHA[id]; row.view_sha = PQ_PACK_VIEW_SHA[id];
      if (cm.v) note = '[' + today + ' ' + name + '] ' + cm.v + (note ? '\n' + note : '');
      row['備註'] = note.slice(0, 4000);
      var after = pqSignState_(row, id); row['簽核狀態'] = after.state;
      pqPutText_(t, x.i + 2, [row]);   // 整列一次寫入，不會寫到一半
      var nowIso = new Date().toISOString();
      pqAppend_(pqTbl_('稽核'), { '時間': nowIso, actor: name, '動作': '紙島規則卡簽核', '對象': id + '@' + PQIsles.SHA[id] + '/' + PQ_PACK_VIEW_SHA[id], '結果': p.verdict, action_code: 'ISLE_SIGN', result_code: 'OK', occurred_at: nowIso, retention_class: 'AUDIT' });
      return Object.assign({ station: id }, pqSignView_(after, row, me));
    });
  });
}

/* ---------- 我的資料：匯出、刪除、每日清除（每張分頁各自判斷在不在） ---------- */
function pqIslesExport_(me) {
  if (!pqRunGrids_().length) return undefined;
  var pick = function (o, keys) { var x = {}; keys.forEach(function (k) { x[k] = o[k] instanceof Date ? o[k].toISOString() : o[k]; }); return x; };
  var rows = function (name, h, keys) { var t = pqTblMaybe_(name); return t ? t.rows.map(function (r) { return pqObj_(t, r); }).filter(function (o) { return String(o[h]) === me; }).map(function (o) { return pick(o, keys); }) : []; };
  // 紀錄很多：先只讀 person_id 一欄找列號，再讀那幾列；讀到的再確認一次是本人的
  var seen = {}, runs = pqRunGrids_().reverse().reduce(function (a, g) {
    var at = []; pqCol_(g, 'person_id').forEach(function (x, i) { if (String(x) === me) at.push(i + 2); });
    return a.concat(pqRowsAt_(g, at));
  }, []).filter(function (o) { var id = String(o.run_id), ok = String(o.person_id) === me && !seen[id]; seen[id] = 1; return ok; });
  return {
    runs: runs.map(function (o) { return pick(o, ['run_id', 'station_id', 'seed', 'opt_json', 'log_json', 'end_id', 'ok', 'codes', 'state', 'rewound', 'daily', 'created_day']); }),
    tasks: rows('帶回工作', 'person_id', ['station_id', 'state', 'updated_day']),
    notes_received: rows('便條', 'to_person', ['run_id', 'text', 'created_at']),
    notes_written: rows('便條', 'from_person', ['text', 'created_at']),
    shares: rows('重播分享', 'person_id', ['share_id', 'run_id', 'status', 'created_at', 'expires_at']),
    signs: ['A', 'B'].reduce(function (a, k) { return a.concat(rows('關卡', k + '_person', ['station_id', k + '簽核人', k + '意見', k + '日期'])); }, [])
  };
}
var PQ_ISLE_ROWS = [['關卡紀錄', ['person_id']], ['關卡紀錄封存', ['person_id']], ['關卡摘要', ['person_id']], ['重播分享', ['person_id']], ['便條', ['to_person', 'from_person']], ['帶回工作', ['person_id']]];
function pqIslesDelete_(personId, counts) {
  PQ_ISLE_ROWS.forEach(function (x) { if (pqGrid_(x[0])) counts[x[0]] = pqWipe_(x[0], x[1], function (o) { return x[1].some(function (h) { return String(o[h]) === personId; }); }); });
  [['重播分享', ['opened_by']], ['關卡', ['A_person', 'B_person']]].forEach(function (x) {   // 簽核列留著，只清空帳號代碼
    var t = pqTblMaybe_(x[0]);
    if (t) t.rows.forEach(function (r, i) { x[1].forEach(function (h) { if (String(r[t.col(h)]) === personId) pqSetCell_(t, i, h, ''); }); });
  });
}
function pqIslesOrphans_(gone) { return PQ_ISLE_ROWS.reduce(function (n, x) { return n + pqWipe_(x[0], x[1], function (o) { return x[1].some(function (h) { return gone(o[h]); }); }); }, 0); }
function pqIslesPurge_(now) {
  return pqWipe_('重播分享', ['share_id', 'status', 'expires_at'], function (o) { return String(o.share_id) && (String(o.status) !== '有效' || !(pqMs_(o.expires_at) > now)); });
}
function pqIslesTidy_() { return PQ_ISLE_ROWS.reduce(function (n, x) { return n + pqDropBlank_(x[0]); }, 0); }

/* ---------- 選單 14：建立分頁與設定（可重跑；先列出，按確定才做） ---------- */
function pqIslesSetup_(apply) {
  var files = pqIslesFiles_(true);
  if (files.length) return { todo: [], errors: files };
  var ss = SpreadsheetApp.getActive(), todo = [], err = [];
  if (!pqSettings_().schema_version) return { todo: todo, errors: ['控制台還沒遷移，請先執行選單 2'] };
  Object.keys(PQ_ISLES_SHEETS).forEach(function (name) {
    var cols = PQ_ISLES_SHEETS[name], sh = ss.getSheetByName(name);
    if (!sh) {
      todo.push('新增分頁「' + name + '」');
      if (!apply) return;
      sh = ss.insertSheet(name);
      sh.getRange(1, 1, sh.getMaxRows(), cols.length).setNumberFormat('@');   // 全部純文字，指紋與日期才不會被改成數字
      sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold');
      sh.setFrozenRows(1);
      return;
    }
    var hdr = pqHeaders_(sh);
    if (hdr[0] !== cols[0]) { err.push('已經有一張「' + name + '」，第一欄不是 ' + cols[0] + '，為了不蓋掉原來的內容而停止'); return; }
    cols.filter(function (c) { return hdr.indexOf(c) < 0; }).forEach(function (c) {
      todo.push('「' + name + '」補欄位 ' + c); hdr.push(c);
      if (!apply) return;
      if (sh.getMaxColumns() < hdr.length) sh.insertColumnsAfter(sh.getMaxColumns(), hdr.length - sh.getMaxColumns());
      sh.getRange(1, hdr.length).setValue(c).setFontWeight('bold');
    });
  });
  if (err.length) return { todo: todo, errors: err };
  var st = pqTbl_('設定'), have = {};
  st.rows.forEach(function (r) { have[String(r[0])] = 1; });
  PQ_ISLES_SETTINGS.filter(function (x) { return !have[x[0]]; }).forEach(function (x) {
    todo.push('新增設定 ' + x[0] + '＝' + x[1]);
    if (apply) { st.sh.appendRow([x[0], '', x[2]]); st.sh.getRange(st.sh.getLastRow(), 2).setNumberFormat('@').setValue(x[1]); }
  });
  var t = pqTblMaybe_('關卡'), at = {}, add = 0, upd = 0;
  if (t) t.rows.forEach(function (r, i) { at[String(r[t.col('station_id')])] = i; });
  var fresh = [];
  PQIsles.ORDER.forEach(function (id) {
    var d = PQIsles.ST[id], own = { '島': String(d.isle), '顯示名': d.n, '關名': d.k, '能力': d.cap, '院內未核定': d.gate || '' };   // 這幾欄由程式維護，其他欄不動
    if (at[id] === undefined) {
      add++;
      var o = Object.assign({ station_id: id, sim_sha: PQIsles.SHA[id], view_sha: PQ_PACK_VIEW_SHA[id], '簽核狀態': '還沒簽核' }, own); o[PQ_ISLES_OPEN_COL] = pqIslesHeld_(id) ? 'FALSE' : 'TRUE';
      if (apply) fresh.push(t.hdr.map(function (h) { return o[h] === undefined ? '' : o[h]; }));
      return;
    }
    var i = at[id], cur = pqObj_(t, t.rows[i]), g = pqSignState_(cur, id);
    if (!g.any) { own.sim_sha = PQIsles.SHA[id]; own.view_sha = PQ_PACK_VIEW_SHA[id]; }   // 簽過的站保留簽核當下的指紋，才看得出內容改過
    own['簽核狀態'] = g.state;
    var diff = Object.keys(own).filter(function (h) { return String(cur[h]) !== own[h]; });
    if (diff.length) upd++;
    if (apply) diff.forEach(function (h) { pqSetCell_(t, i, h, own[h]); });
  });
  if (add) todo.push('「關卡」新增 ' + add + ' 站');
  if (upd) todo.push('「關卡」更新 ' + upd + ' 站的名稱、指紋或簽核狀態');
  if (fresh.length) t.sh.getRange(t.sh.getLastRow() + 1, 1, fresh.length, t.hdr.length).setNumberFormat('@').setValues(fresh);
  var runs = pqGrid_('關卡紀錄'), sum = pqGrid_('關卡摘要');
  if (runs && runs.sh.getLastRow() > 1 && (!sum || sum.sh.getLastRow() < 2)) { todo.push('用現有的「關卡紀錄」算出「關卡摘要」'); if (apply) pqSumRebuild_(); }
  return { todo: todo, errors: [] };
}
function pqMenuLock_() { try { return pqLock_(20000); } catch (e) { pqSay_('現在有人正在用', '等一分鐘再按一次就好，什麼都還沒有改。'); return null; } }
function pqMenuIslesSetup() {
  var plan = pqIslesSetup_(false), ui = pqUi_();
  if (plan.errors.length) { pqSay_('沒有執行', plan.errors.join('\n')); return; }
  var ready = '檔案檢查：8 座島、' + PQIsles.ORDER.length + ' 站都在，內容和主檔相符。\n\n';
  if (!plan.todo.length) { pqSay_('啟用紙島關卡', ready + '分頁與設定都已經是最新的，沒有要改的地方。\n\n' + pqIslesStatus_()); return; }
  var ans = ui.alert('啟用紙島關卡', ready + '按「確定」會做這些事，現有的分頁與資料不會動：\n\n・' + plan.todo.join('\n・') + '\n\n這一步不會打開紙島，要用選單 15 打開。', ui.ButtonSet.OK_CANCEL);
  if (ans !== ui.Button.OK) return;
  var lock = pqMenuLock_(); if (!lock) return;
  var r, left;
  try { r = pqIslesSetup_(true); left = pqIslesSetup_(false); } finally { pqUnlock_(lock); }
  pqSay_(r.errors.length || left.todo.length ? '沒有全部完成' : '完成', r.errors.concat(left.todo).join('\n') || ('做了 ' + r.todo.length + ' 項。\n\n' + pqIslesStatus_()));
}

/* ---------- 選單 15、16：全部開啟／一鍵退回 ---------- */
function pqIslesStatus_() {
  var s = pqSettings_(), why = pqIslesClosed_(s), files = pqIslesFiles_(false), g = pqGrid_('關卡紀錄'), n = g ? Math.max(0, g.sh.getLastRow() - 1) : 0;
  return (why ? '目前狀態：關閉（' + why + '）。' : '目前狀態：開放，模式＝' + (pqIslesCfg_(s).strict ? '簽核後' : '演練') + (pqGate_(s).open ? '。' : '；但上線閘門還沒全部成立，同仁仍登入不了（看選單 10）。')) +
    (files.length ? '\n' + files.join('\n') : '') +
    (g ? '\n「關卡紀錄」現在 ' + n + ' 列' + (n > PQ_ISLE_BIG ? '，超過 ' + PQ_ISLE_BIG + ' 列了，請找離峰時間按選單 18 封存。' : '；超過約 2 萬列時再按選單 18 封存。') : '');
}
function pqIslesSwitch_(on) {
  if (!('isles_enabled' in pqSettings_())) return { ok: false, error: '還沒建立紙島設定，請先執行選單 14' };
  if (on) {
    var files = pqIslesFiles_(true);
    if (files.length) return { ok: false, error: files.join('\n') };
    var t = pqTblMaybe_('關卡');
    if (!t) return { ok: false, error: '還沒建立紙島分頁，請先執行選單 14' };
    t.rows.forEach(function (r, i) { if (r[t.col('station_id')] && !pqIslesHeld_(String(r[t.col('station_id')])) && !pqBool_(r[t.col(PQ_ISLES_OPEN_COL)])) pqSetCell_(t, i, PQ_ISLES_OPEN_COL, 'TRUE'); });
  }
  pqSetSetting_('isles_enabled', on ? 'TRUE' : 'FALSE');
  var now = new Date().toISOString();
  pqAppend_(pqTbl_('稽核'), { '時間': now, actor: '管理者', '動作': on ? '紙島全部開啟' : '紙島全部關閉', '對象': 'isles_enabled', '結果': on ? 'TRUE' : 'FALSE', action_code: 'ISLES_SWITCH', result_code: 'OK', occurred_at: now, retention_class: 'AUDIT' });
  return { ok: true };
}
function pqIslesShut_(held) {
  var t = pqTblMaybe_('關卡');
  return t ? t.rows.filter(function (r) { var id = String(r[t.col('station_id')] || ''); return id && pqIslesHeld_(id) === held && !pqBool_(r[t.col(PQ_ISLES_OPEN_COL)]); }).map(function (r) { return String(r[t.col('station_id')]); }) : [];
}
function pqMenuIslesOn() {
  var ui = pqUi_(), shut = pqIslesShut_(false), held = pqIslesShut_(true);
  var ans = ui.alert('紙島：全部開啟', '名單內的同仁登入後就能玩。' + (shut.length ? '\n\n注意：這 ' + shut.length + ' 站現在是關著的，會一起打開：' + shut.join('、') : '') +
    (held.length ? '\n\n這 ' + held.length + ' 站等院內核定，不會一起打開：' + held.join('、') + '。核定後到「關卡」分頁，把那一站的「開放」改成 TRUE。' : '') + '\n\n確定打開？', ui.ButtonSet.OK_CANCEL);
  if (ans !== ui.Button.OK) return;
  var r = pqIslesSwitch_(true);
  pqSay_('紙島：全部開啟', r.ok ? pqIslesStatus_() : r.error);
}
function pqMenuIslesOff() { var r = pqIslesSwitch_(false); pqSay_('紙島：全部關閉', r.ok ? '已關閉，立即生效：不再發關卡、不再收紀錄，登入與病例練習不受影響。紀錄都留著，選單 15 可以再打開。' : r.error); }

/* ---------- 選單 17、18：重新整理摘要、封存舊紀錄 ---------- */
function pqMenuIslesRebuild() {
  if (!pqGrid_('關卡摘要') || !pqGrid_('關卡紀錄')) { pqSay_('沒有執行', '還沒建立紙島分頁，請先執行選單 14。'); return; }
  var ui = pqUi_();
  if (ui.alert('紙島：重新整理摘要', '同仁說「走過的站不見了」或數字怪怪的時候才需要按。\n\n會用「關卡紀錄」和封存的紀錄，把「關卡摘要」整張重新算一次；紀錄本身不會動。請找離峰時間做，大約一分鐘內。\n\n確定執行？', ui.ButtonSet.OK_CANCEL) !== ui.Button.OK) return;
  var lock = pqMenuLock_(); if (!lock) return;
  var r; try { r = pqSumRebuild_(); } finally { pqUnlock_(lock); }
  pqSay_('完成', '看過 ' + r.runs + ' 局，整理成 ' + r.rows + ' 列摘要。');
}
// 把超過 30 天的紀錄從「關卡紀錄」最上面搬到「關卡紀錄封存」。先寫、確認寫到了，才刪原來的；中途斷掉再按一次也不會重複
function pqIslesArchive_(apply) {
  var g = pqGrid_('關卡紀錄'), a = pqGrid_('關卡紀錄封存');
  if (!g || !a) return { ok: false, error: '還沒建立紙島分頁，請先執行選單 14。' };
  var cut = PQLearnerCore.ymd(Date.now() - PQ_ISLE_KEEP_DAYS * 86400000), days = pqCol_(g, 'created_day').map(pqDay_), old = function (d) { return !d || d < cut; }, k = 0;
  while (k < days.length && k < PQ_ISLE_MOVE_MAX && old(days[k])) k++;
  var n = days.slice(0, k).filter(String).length;
  if (!n) return { ok: true, moved: 0, more: false };
  if (!apply) return { ok: true, moved: n, more: k < days.length && old(days[k]) };
  var have = {}; pqCol_(a, 'run_id').forEach(function (x) { have[String(x)] = 1; });
  var rows = g.sh.getRange(2, 1, k, g.hdr.length).getValues().map(function (r, i) { return pqRowObj2_(g.hdr, r, i + 2); }).filter(function (o) { return String(o.run_id) && !have[String(o.run_id)]; });
  pqPutText_(a, a.sh.getLastRow() + 1, rows);
  SpreadsheetApp.flush();
  have = {}; pqCol_(a, 'run_id').forEach(function (x) { have[String(x)] = 1; });
  if (rows.some(function (o) { return !have[String(o.run_id)]; })) return { ok: false, error: '封存沒有寫完整，原來的紀錄沒有刪。請再按一次。' };
  if (g.sh.getMaxRows() - 1 <= k) g.sh.insertRowsAfter(g.sh.getMaxRows(), 10);   // 試算表不准把標題以外的列刪光
  g.sh.deleteRows(2, k);
  return { ok: true, moved: n, more: k < days.length && old(days[k]) };
}
function pqMenuIslesArchive() {
  var plan = pqIslesArchive_(false), ui = pqUi_();
  if (!plan.ok) { pqSay_('沒有執行', plan.error); return; }
  if (!plan.moved) { pqSay_('紙島：封存舊紀錄', '沒有超過 30 天的紀錄，現在不用封存。\n\n' + pqIslesStatus_()); return; }
  if (ui.alert('紙島：封存舊紀錄', '會把 ' + plan.moved + ' 局超過 30 天的紀錄，搬到同一個檔案的「關卡紀錄封存」分頁' + (plan.more ? '（一次最多搬 ' + PQ_ISLE_MOVE_MAX + ' 列，做完可以再按一次繼續）' : '') + '。\n\n同仁的畫面、匯出、刪除、看重播都不受影響。請找離峰時間做。\n\n確定執行？', ui.ButtonSet.OK_CANCEL) !== ui.Button.OK) return;
  var lock = pqMenuLock_(); if (!lock) return;
  var r; try { r = pqIslesArchive_(true); } finally { pqUnlock_(lock); }
  pqSay_(r.ok ? '完成' : '沒有全部完成', r.ok ? '搬了 ' + r.moved + ' 局。' + (r.more ? '還有舊的，再按一次選單 18 繼續。' : '') + '\n\n' + pqIslesStatus_() : r.error);
}

// ===== Admin.gs =====
/*
 * 管理者選單（只能由能編輯控制台的人從試算表選單執行；網頁應用程式不提供這些功能）
 * 6. 產生邀請碼　7. 撤銷邀請碼／停用帳號　8. 登錄病例審查結果　9. 發布練習病例
 * 10. 上線前檢核　11. 安裝每日清除排程　12. 立即執行清除
 * 規則依簽核：B1（院內邀請碼）、B2／3-1（審查人≠作者≠平台負責人）、發布規則（三人不同）、C13（分級 Gate）。
 */
function pqUi_() { return SpreadsheetApp.getUi(); }
function pqAsk_(title, msg) {
  var r = pqUi_().prompt(title, msg, pqUi_().ButtonSet.OK_CANCEL);
  return r.getSelectedButton() === pqUi_().Button.OK ? String(r.getResponseText() || '').trim() : null;
}
function pqSay_(title, msg) { pqUi_().alert(title, msg, pqUi_().ButtonSet.OK); }

/* ---------- 6. 產生邀請碼 ---------- */
function pqMenuMakeInvites() {
  var s = pqSettings_();
  var p = pqProps_();
  if (!p.flags.hmac_key) { pqSay_('無法產生', '指令碼屬性 PERSON_ID_HMAC_KEY 未設定或格式錯誤（須為 64 位十六進位）。'); return; }
  var who = pqAsk_('產生邀請碼（1／2）', '請先核對對象具本院訓練資格。\n每行一位發放對象（姓名或職編），一次最多 30 位：');
  if (!who) return;
  var targets = who.split(/\n|,|、/).map(function (x) { return x.trim(); }).filter(String).slice(0, 30);
  var issuer = pqAsk_('產生邀請碼（2／2）', '發放人姓名：');
  if (!issuer) return;
  var r = pqMakeInvites_(targets, issuer, s, p.hmacKey);
  var html = '<div style="font:14px system-ui"><p><b>以下邀請碼只顯示這一次</b>，控制台只保存無法還原的指紋。請逐一交給本人，勿以群組訊息轉發。有效期限 ' + r.valid_days + ' 日。</p><table border="1" cellpadding="6" style="border-collapse:collapse">' +
    '<tr><th>發放對象</th><th>邀請碼</th><th>code_id</th></tr>' +
    r.items.map(function (x) { return '<tr><td>' + pqEsc_(x.target) + '</td><td style="font:16px monospace">' + x.code + '</td><td>' + x.code_id + '</td></tr>'; }).join('') + '</table></div>';
  pqUi_().showModalDialog(HtmlService.createHtmlOutput(html).setWidth(560).setHeight(480), '邀請碼（關閉後無法再顯示）');
}

function pqEsc_(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

// 亂數來源：Utilities.getUuid()（v4，約 122 位元）→ SHA-256 擴展為位元組
function pqRandomBytes_(n) {
  var out = [];
  while (out.length < n) Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid(), Utilities.Charset.UTF_8).forEach(function (b) { out.push((b + 256) % 256); });
  return out.slice(0, n);
}

function pqMakeInvites_(targets, issuer, s, hmacKey) {
  var len = Number(s.invite_code_length || 12);
  var days = Number(s.invite_valid_days || 30);
  var t = pqTbl_('邀請碼');
  var now = Date.now();
  var items = targets.map(function (target) {
    var code = PQLearnerCore.makeInviteCode(pqRandomBytes_(Math.ceil(len * 5 / 8) + 1), len);
    var id = 'INV-' + Utilities.getUuid().slice(0, 8);
    pqAppend_(t, { code_id: id, code_fingerprint: 'hmac:' + pqHmacHex_('invite|' + code, hmacKey), '發放對象': target, '發放人': issuer,
      issued_at: new Date(now).toISOString(), expires_at: new Date(now + days * 86400000).toISOString(), status: '未使用' });
    return { target: target, code: PQLearnerCore.formatInvite(code), code_id: id };
  });
  return { items: items, valid_days: days };
}

/* ---------- 7. 撤銷邀請碼／停用帳號（離職當日撤權） ---------- */
function pqMenuRevokeInvite() {
  var id = pqAsk_('撤銷邀請碼／停用帳號', '輸入 code_id（INV- 開頭）：');
  if (!id) return;
  var why = pqAsk_('撤銷原因', '例如：離職、誤發、遺失：');
  if (!why) return;
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { var r = pqRevokeInvite_(id, why); pqSay_('撤銷結果', r.ok ? '已撤銷 ' + id + (r.person ? '；綁定帳號已停用並登出全部工作階段' : '；尚未綁定帳號') : r.error); }
  finally { pqUnlock_(lock); }
}

function pqRevokeInvite_(codeId, reason) {
  var t = pqTbl_('邀請碼');
  for (var i = 0; i < t.rows.length; i++) {
    var o = pqObj_(t, t.rows[i]);
    if (String(o.code_id) !== codeId) continue;
    pqSetCell_(t, i, 'status', '已撤銷'); pqSetCell_(t, i, 'revoked_at', new Date().toISOString()); pqSetCell_(t, i, 'revoke_reason', reason);
    var pid = String(o.bound_person_id || '');
    if (pid) {
      var ppl = pqTbl_('人員');
      for (var j = 0; j < ppl.rows.length; j++) if (String(ppl.rows[j][ppl.col('person_id')]) === pid) pqSetCell_(ppl, j, 'account_status', 'REVOKED');
      var ss = pqTbl_('工作階段');
      for (var k = 0; k < ss.rows.length; k++) if (String(ss.rows[k][ss.col('person_id')]) === pid && !ss.rows[k][ss.col('revoked_at')]) pqSetCell_(ss, k, 'revoked_at', new Date().toISOString());
    }
    return { ok: true, person: !!pid };
  }
  return { ok: false, error: '找不到 ' + codeId };
}

/* ---------- 8. 登錄病例審查結果 ---------- */
function pqMenuRecordReview() {
  var key = pqAsk_('登錄病例審查結果（1／4）', '病例版本鍵（case_version_key，例如 ABC-1@1）：'); if (!key) return;
  var author = pqAsk_('登錄病例審查結果（2／4）', '作者姓名（決定病例內容或接受修改建議的人）：'); if (!author) return;
  var cl = pqAsk_('登錄病例審查結果（3／4）', '臨床審查人 reviewer_id（審查者分頁），兩人都已簽「可上線」才登錄：'); if (!cl) return;
  var ed = pqAsk_('登錄病例審查結果（4／4）', '教學審查人 reviewer_id：'); if (!ed) return;
  var r = pqRecordReview_(key, author, cl, ed);
  pqSay_('登錄結果', r.ok ? key + ' 已標為「已核准」；版本指紋 ' + r.review_hash.slice(0, 19) + '…。內容之後若有任何修改，系統即不再提供此病例，須重新審查。' : '未登錄：\n' + r.errors.join('\n'));
}

function pqRecordReview_(key, author, clinicalId, educationId) {
  var s = pqSettings_();
  var cases = pqTbl_('病例'), rv = pqTbl_('審查者');
  var rev = {};
  rv.rows.forEach(function (r) { var o = pqObj_(rv, r); if (o.reviewer_id) rev[String(o.reviewer_id)] = o; });
  var pick = function (id) { var o = rev[id] || {}; return { reviewer_id: o.reviewer_id, name: o['姓名'], cats: o['可擔任審查類別'], active: /啟用|TRUE|是/.test(String(o['啟用狀態'])) }; };
  var single = PQLearnerCore.singleSigner(s);
  var errs = PQLearnerCore.approvalCheck({ author: author, owner: s.platform_owner_name, single_signer: single, clinical: pick(clinicalId), education: pick(educationId) });
  var idx = -1;
  for (var i = 0; i < cases.rows.length; i++) if (String(cases.rows[i][cases.col('case_version_key')]) === key) idx = i;
  if (idx < 0) errs.push('找不到病例 ' + key);
  var json = idx >= 0 ? String(cases.rows[idx][cases.col('內容JSON')]) : '';
  if (idx >= 0) {
    try {
      var c = JSON.parse(json);
      if (!PQEngine.validateCase(c).ok) errs.push('病例結構驗證未通過');
      if (!PQEngine.validateRules(PQEngine.rulesFromCase(c)).ok) errs.push('評量規準驗證未通過（至少需 1 項必要行動）');
    } catch (e) { errs.push('內容JSON 無法解析'); }
  }
  if (errs.length) return { ok: false, errors: errs };
  var hash = 'sha256:' + pqSha256Hex_(json);
  var now = new Date().toISOString();
  pqSetCell_(cases, idx, pqStatusCol_(cases), '已核准');
  pqSetCell_(cases, idx, 'author_id', author);
  pqSetCell_(cases, idx, 'clinical_reviewer_id', clinicalId); pqSetCell_(cases, idx, 'education_reviewer_id', educationId);
  pqSetCell_(cases, idx, '臨床審查人', pick(clinicalId).name); pqSetCell_(cases, idx, '教學審查人', pick(educationId).name);
  pqSetCell_(cases, idx, 'clinical_review_at', now); pqSetCell_(cases, idx, 'education_review_at', now);
  pqSetCell_(cases, idx, 'review_hash', hash);
  if (single) pqSetCell_(cases, idx, '備註', '單人兼任審查（' + s.single_signer_ack + '）；未經第二人獨立審查');
  var au = pqTbl_('稽核');
  pqAppend_(au, { '時間': now, actor: s.platform_owner_name || '管理者', '動作': single ? '登錄病例審查（單人兼任）' : '登錄病例審查（雙人）', '對象': key, '結果': hash, action_code: 'CASE_APPROVE', result_code: 'OK', occurred_at: now, retention_class: 'AUDIT' });
  return { ok: true, review_hash: hash, single: single };
}

/* ---------- 9. 發布練習病例 ---------- */
function pqMenuPublish() {
  var s = pqSettings_();
  var plan = pqPublishPlan_(s);
  if (!plan.keys.length) { pqSay_('無法發布', '沒有可發布的病例。\n' + plan.rejected.join('\n')); return; }
  var ans = pqUi_().alert('發布練習病例', '將發布 ' + plan.keys.length + ' 份：\n' + plan.keys.join('\n') + (plan.rejected.length ? '\n\n不納入：\n' + plan.rejected.join('\n') : '') +
    '\n\n發布者（平台負責人）：' + s.platform_owner_name + '。確定發布？', pqUi_().ButtonSet.OK_CANCEL);
  if (ans !== pqUi_().Button.OK) return;
  var r = pqPublish_(plan, s);
  pqSay_('發布完成', '發布編號 ' + r.release_id + '；設定 active_release_id 已更新。學員端是否開放仍由「10. 上線前檢核」決定。');
}

function pqPublishPlan_(s) {
  var cases = pqTbl_('病例'), rv = pqTbl_('審查者');
  var st = pqStatusCol_(cases);
  var reviewers = {};
  rv.rows.forEach(function (r) { var o = pqObj_(rv, r); if (o.reviewer_id) reviewers[String(o.reviewer_id)] = o; });
  var keys = [], rejected = [], hashes = [];
  cases.rows.forEach(function (r) {
    var o = pqObj_(cases, r);
    if (!o.case_version_key || !/已核准|已發布/.test(String(r[cases.col(st)]))) return;
    var why = pqCaseServable_(o, reviewers, s, String(r[cases.col(st)]), String(o['分區(練習/保留)'] || '練習').indexOf('保留') >= 0 ? 'reserved' : 'practice');
    if (why) rejected.push(o.case_version_key + '：' + why);
    else { keys.push(String(o.case_version_key)); hashes.push(String(o.review_hash)); }
  });
  return { keys: keys, rejected: rejected, content_hash: 'sha256:' + pqSha256Hex_(hashes.join('|')) };
}

function pqPublish_(plan, s) {
  var rel = pqTbl_('發布');
  var id = 'REL-' + PQLearnerCore.ymd(Date.now()).replace(/-/g, '') + '-' + Utilities.getUuid().slice(0, 4);
  var now = new Date().toISOString();
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var st = pqStatusCol_(rel);
    for (var i = 0; i < rel.rows.length; i++) if (/已發布/.test(String(rel.rows[i][rel.col(st)]))) { pqSetCell_(rel, i, st, '停用'); pqSetCell_(rel, i, 'revoked_at', now); }
    var o = { release_id: id, '發布日': PQLearnerCore.ymd(Date.now()), '包含case_id（逗號分隔）': plan.keys.join(','), '雜湊': plan.content_hash, '工程核准': s.platform_owner_name,
      manifest_json: JSON.stringify({ cases: plan.keys }), schema_version: s.schema_version, engine_version: PQEngine.ENGINE_VERSION, metric_version: '1', content_hash: plan.content_hash, active_at: now, prior_release_id: s.active_release_id || '' };
    o[st] = '已發布';
    pqAppend_(rel, o);
    var cs = pqTbl_('病例'), cst = pqStatusCol_(cs);
    for (var j = 0; j < cs.rows.length; j++) if (plan.keys.indexOf(String(cs.rows[j][cs.col('case_version_key')])) >= 0) pqSetCell_(cs, j, cst, '已發布');
    pqSetSetting_('active_release_id', id);
  } finally { pqUnlock_(lock); }
  return { release_id: id };
}

function pqSetSetting_(key, value) {
  var t = pqTbl_('設定');
  var ki = t.hdr.indexOf('key') >= 0 ? t.hdr.indexOf('key') : 0, vi = t.hdr.indexOf('value') >= 0 ? t.hdr.indexOf('value') : 1;
  for (var i = 0; i < t.rows.length; i++) if (String(t.rows[i][ki]) === key) { t.sh.getRange(i + 2, vi + 1).setNumberFormat('@').setValue(value); return; }
  throw new Error('設定分頁缺 ' + key);
}

/* ---------- 10. 上線前檢核 ---------- */
function pqMenuGateCheck() {
  var s = pqSettings_();
  var rel = pqActiveRelease_(s);
  var g = pqGate_(s, rel);
  var lines = [g.open ? '結果：全部成立，學員可登入（免費練習已開放）。' : '結果：未開放（' + g.unmet.length + '／' + g.total + ' 項未成立）。學員端顯示「尚未開放」。'];
  if (g.single_signer) lines.push('⚠ 單人兼任模式生效中：' + s.single_signer_ack + '。病例未經第二人獨立審查，學員畫面會揭露。');
  g.unmet.forEach(function (u) { lines.push('✗ ' + u.id + ' ' + u.label); });
  if (rel.rejected.length) { lines.push(''); lines.push('發布中但無法提供的病例：'); rel.rejected.forEach(function (x) { lines.push('・' + x); }); }
  lines.push(''); lines.push('紙島關卡。' + pqIslesStatus_());
  pqSay_('上線前檢核（C13 分級 Gate：免費練習）', lines.join('\n'));
}

/* ---------- 11、12. 保存期限清除 ---------- */
function pqMenuInstallPurge() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'pqPurgeExpired_') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('pqPurgeExpired_').timeBased().everyDays(1).atHour(3).create();
  // 服務日誌（K12）：快取計數最多保留 6 小時，故每小時寫入一次
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'pqSvcFlushJob') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('pqSvcFlushJob').timeBased().everyHours(1).create();
  pqSay_('已安裝', '每日凌晨 3 點自動清除：學習紀錄超過保存天數、登入紀錄超過 30 日、過期邀請碼。每小時寫入一次服務日誌（呼叫次數與延遲分布，不含個人資料）。');
}
function pqMenuPurgeNow() { var r = pqPurgeExpired_(); pqSay_('清除結果', '刪除使用者 ' + r.persons + ' 位、登入紀錄 ' + r.sessions + ' 筆、邀請碼標為過期 ' + r.invites_expired + ' 組。'); }

function pqSvcFlushJob() { var lock = LockService.getScriptLock(); lock.waitLock(20000); try { pqSvcFlush_(); } finally { pqUnlock_(lock); } }

/* ---------- 13. 產生教師／管理者邀請碼（角色由發放對象前綴決定） ---------- */
function pqMenuMakeRoleInvites() {
  var role = pqAsk_('產生教師／管理者邀請碼（1／2）', '輸入角色：教師 或 管理者\n教師：開放教師劇場、任務卡與匿名彙總看板（需設定開啟）。\n管理者：另開營運看板與改善看板。');
  if (!role) return;
  role = role.trim();
  if (role !== '教師' && role !== '管理者') { pqSay_('無法產生', '角色只能是「教師」或「管理者」。'); return; }
  var s = pqSettings_(); var p = pqProps_();
  if (!p.flags.hmac_key) { pqSay_('無法產生', '指令碼屬性 PERSON_ID_HMAC_KEY 未設定或格式錯誤。'); return; }
  var who = pqAsk_('產生' + role + '邀請碼（2／2）', '每行一位發放對象（姓名或職編），一次最多 10 位。已登入過的帳號用此邀請碼再登入一次即升級角色。');
  if (!who) return;
  var targets = who.split(/\n+/).map(function (x) { return x.trim(); }).filter(String).slice(0, 10).map(function (x) { return role + '｜' + x; });
  var r = pqMakeInvites_(targets, s.platform_owner_name || '管理者', s, p.hmacKey);
  var au = pqTbl_('稽核');
  pqAppend_(au, { '時間': new Date().toISOString(), actor: s.platform_owner_name || '管理者', '動作': '產生' + role + '邀請碼', '對象': r.items.length + ' 組', '結果': 'OK', action_code: 'ROLE_INVITE', result_code: 'OK', occurred_at: new Date().toISOString(), retention_class: 'AUDIT' });
  pqSay_(role + '邀請碼（只顯示這一次）', r.items.map(function (x) { return x.target + '：' + x.code + '（' + x.code_id + '）'; }).join('\n') + '\n\n有效 ' + r.valid_days + ' 天；請個別交付，勿群發。');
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
    .addSeparator()
    .addItem('6. 產生邀請碼', 'pqMenuMakeInvites')
    .addItem('7. 撤銷邀請碼／停用帳號', 'pqMenuRevokeInvite')
    .addItem('8. 登錄病例審查結果', 'pqMenuRecordReview')
    .addItem('9. 發布練習病例', 'pqMenuPublish')
    .addItem('10. 上線前檢核', 'pqMenuGateCheck')
    .addSeparator()
    .addItem('11. 安裝每日清除排程', 'pqMenuInstallPurge')
    .addItem('12. 立即執行清除', 'pqMenuPurgeNow')
    .addSeparator()
    .addItem('13. 產生教師／管理者邀請碼', 'pqMenuMakeRoleInvites')
    .addSeparator()
    .addItem('14. 啟用紙島關卡（建立分頁與設定）', 'pqMenuIslesSetup')
    .addItem('15. 紙島：全部開啟', 'pqMenuIslesOn')
    .addItem('16. 紙島：全部關閉（一鍵退回）', 'pqMenuIslesOff')
    .addItem('17. 紙島：重新整理摘要', 'pqMenuIslesRebuild')
    .addItem('18. 紙島：封存舊紀錄', 'pqMenuIslesArchive')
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
  // 初始值覆寫只在首次遷移（尚無 schema_version）執行；上線後重跑不得把維護模式、免費開關等營運設定改回初始值（DEF-R2-01）
  var firstRun = !rowOf['schema_version'];
  S.settings.update.forEach(function (u) {
    if (!firstRun) return;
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
  add('V01', '分頁總數', S.source_template.sheet_count + Object.keys(S.new_sheets).length, ss.getSheets().filter(function (x) { return !PQ_ISLES_SHEETS[x.getName()]; }).length);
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
  // 紙島分頁由選單 14 另外建立，不屬 0.6 結構；有建立才驗
  Object.keys(PQ_ISLES_SHEETS).forEach(function (name, i) {
    var sh = ss.getSheetByName(name);
    if (sh) add('V80-' + (i + 1), name + '：紙島分頁欄位', PQ_ISLES_SHEETS[name].join('|'), pqHeaders_(sh).filter(function (h) { return h !== null; }).join('|'));
  });
  var s = pqSettings_();
  // 首次遷移後，營運設定由平台負責人調整，只驗存在不驗初始值（DEF-R2-01）
  S.settings.update.forEach(function (u, i) { add('V30-' + (i + 1), '設定 ' + u.key + ' 存在', true, u.key in s); });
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
// engine/core.js sha256: 86f329c4b6f30e19c4f113bcfdb69daf6498ae99417bb424a8f25edb5bd913b3
var PQ_ENGINE_SRC = "/*\n * 藥師里程島 PharmaQuest — 共用引擎核心（狀態機、守衛條件、規準判定）\n *\n * 同一份檔案同時供：\n *   1. 瀏覽器（docs/engine/core.js，以一般 <script> 載入，掛在 globalThis.PQEngine）\n *   2. Apps Script（gas/EngineCore.gs，由 tools/build.mjs 原樣複製）\n *   3. Node 測試（module.exports）\n * 不得使用 DOM、fetch、SpreadsheetApp、Utilities 等環境專屬 API；不得使用 ES module 語法。\n * tools/build.mjs 會比對三份的 sha256，不一致則建置失敗。\n */\n(function (root) {\n  'use strict';\n\n  var ENGINE_VERSION = '0.2.0';\n  var DEFAULT_MAX_STEPS = 200;\n  var DEFAULT_MAX_VISITS = 5;\n  var DEFAULT_MAX_STATES = 20000;\n\n  var ERR = {\n    UNKNOWN_ACTION: 'UNKNOWN_ACTION',\n    ACTION_NOT_ENABLED: 'ACTION_NOT_ENABLED',\n    REQUIRES_NOT_MET: 'REQUIRES_NOT_MET',\n    TERMINAL_STATE: 'TERMINAL_STATE',\n    STEP_LIMIT: 'STEP_LIMIT',\n    VISIT_LIMIT: 'VISIT_LIMIT',\n    BRANCH_CONFLICT: 'BRANCH_CONFLICT',\n    NO_BRANCH: 'NO_BRANCH',\n    UNKNOWN_NODE: 'UNKNOWN_NODE',\n    VERSION_MISMATCH: 'VERSION_MISMATCH',\n    STATE_MISMATCH: 'STATE_MISMATCH',\n    SCHEMA: 'SCHEMA',\n    DUPLICATE_ID: 'DUPLICATE_ID',\n    DEAD_END: 'DEAD_END',\n    TRAP_STATE: 'TRAP_STATE',\n    UNREACHABLE_NODE: 'UNREACHABLE_NODE',\n    NO_TERMINAL_REACHABLE: 'NO_TERMINAL_REACHABLE',\n    STATE_SPACE_EXCEEDED: 'STATE_SPACE_EXCEEDED',\n    UNKNOWN_GUARD: 'UNKNOWN_GUARD',\n    RULE_SCHEMA: 'RULE_SCHEMA',\n    NO_REQUIRED_RULE: 'NO_REQUIRED_RULE',\n    NON_MONOTONIC_SAFETY: 'NON_MONOTONIC_SAFETY'\n  };\n\n  /* ---------- 小工具：純函式、無環境相依 ---------- */\n\n  function isObj(x) { return x !== null && typeof x === 'object' && !Array.isArray(x); }\n\n  function clone(x) { return JSON.parse(JSON.stringify(x)); }\n\n  // 以鍵名排序的 canonical JSON，供雜湊與比較。\n  function canonical(x) {\n    if (Array.isArray(x)) return '[' + x.map(canonical).join(',') + ']';\n    if (isObj(x)) {\n      var keys = Object.keys(x).sort();\n      return '{' + keys.map(function (k) { return JSON.stringify(k) + ':' + canonical(x[k]); }).join(',') + '}';\n    }\n    return JSON.stringify(x === undefined ? null : x);\n  }\n\n  // FNV-1a 32-bit；僅作完整性比對，不作安全用途。\n  function digest(str) {\n    var h = 0x811c9dc5;\n    for (var i = 0; i < str.length; i++) {\n      h ^= str.charCodeAt(i);\n      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;\n    }\n    return ('00000000' + h.toString(16)).slice(-8);\n  }\n\n  function fail(code, detail) { return { ok: false, error: { code: code, detail: detail || null } }; }\n\n  /* ---------- 守衛條件 ---------- */\n\n  // 語法：true | {all:[g]} | {any:[g]} | {not:g} | {flag:k, eq:v} | {ever:k, eq:v} | {done:actionId} | {visited:node, min:n}\n  // flag 看「目前值」（可被後續動作覆寫）；ever 看「曾經出現過的值」（單調，不可被覆寫，安全規準只能用 ever／done／visited）。\n  function everKey(k, v) { return k + '=' + canonical(v); }\n\n  function evalGuard(g, state) {\n    if (g === undefined || g === null || g === true) return true;\n    if (g === false) return false;\n    if (!isObj(g)) throw new Error(ERR.UNKNOWN_GUARD);\n    if (g.all) return g.all.every(function (s) { return evalGuard(s, state); });\n    if (g.any) return g.any.some(function (s) { return evalGuard(s, state); });\n    if (Object.prototype.hasOwnProperty.call(g, 'not')) return !evalGuard(g.not, state);\n    if (typeof g.flag === 'string') {\n      var v = Object.prototype.hasOwnProperty.call(state.flags, g.flag) ? state.flags[g.flag] : null;\n      return Object.prototype.hasOwnProperty.call(g, 'eq') ? v === g.eq : v === true;\n    }\n    if (typeof g.ever === 'string') return !!(state.ever || {})[everKey(g.ever, Object.prototype.hasOwnProperty.call(g, 'eq') ? g.eq : true)];\n    if (typeof g.done === 'string') return state.done.indexOf(g.done) >= 0;\n    if (typeof g.visited === 'string') return (state.visits[g.visited] || 0) >= (g.min || 1);\n    throw new Error(ERR.UNKNOWN_GUARD);\n  }\n\n  function isPrim(v) { return v === null || ['string', 'number', 'boolean'].indexOf(typeof v) >= 0; }\n\n  // 逐節點檢查語法，不以「執行一次」代替（避免 any/all 短路藏住無效子條件）。\n  // opts.monotonic：只允許單調條件（done、visited、ever 及其 all/any/not 組合），供安全規準使用。\n  function checkGuardSyntax(g, path, errors, opts) {\n    opts = opts || {};\n    if (g === undefined || g === null) { if (opts.required) errors.push({ code: ERR.UNKNOWN_GUARD, at: path + ':missing' }); return; }\n    if (g === true || g === false) return;\n    if (!isObj(g)) { errors.push({ code: ERR.UNKNOWN_GUARD, at: path }); return; }\n    var keys = Object.keys(g);\n    var form = ['all', 'any', 'not', 'flag', 'ever', 'done', 'visited'].filter(function (k) { return keys.indexOf(k) >= 0; });\n    if (form.length !== 1) { errors.push({ code: ERR.UNKNOWN_GUARD, at: path }); return; }\n    var f = form[0];\n    var allowed = { all: ['all'], any: ['any'], not: ['not'], flag: ['flag', 'eq'], ever: ['ever', 'eq'], done: ['done'], visited: ['visited', 'min'] }[f];\n    if (keys.some(function (k) { return allowed.indexOf(k) < 0; })) { errors.push({ code: ERR.UNKNOWN_GUARD, at: path }); return; }\n    if (f === 'all' || f === 'any') {\n      if (!Array.isArray(g[f]) || !g[f].length) { errors.push({ code: ERR.UNKNOWN_GUARD, at: path + ':' + f }); return; }\n      g[f].forEach(function (x, i) {\n        if (x === undefined || x === null) { errors.push({ code: ERR.UNKNOWN_GUARD, at: path + ':' + f + '[' + i + ']' }); return; }\n        checkGuardSyntax(x, path + ':' + f + '[' + i + ']', errors, { monotonic: opts.monotonic, required: true });\n      });\n      return;\n    }\n    if (f === 'not') { checkGuardSyntax(g.not, path + ':not', errors, { monotonic: opts.monotonic, required: true }); return; }\n    if (typeof g[f] !== 'string' || !g[f]) { errors.push({ code: ERR.UNKNOWN_GUARD, at: path + ':' + f }); return; }\n    if ((f === 'flag' || f === 'ever') && Object.prototype.hasOwnProperty.call(g, 'eq') && !isPrim(g.eq)) errors.push({ code: ERR.UNKNOWN_GUARD, at: path + ':eq' });\n    if (f === 'visited' && Object.prototype.hasOwnProperty.call(g, 'min') && !(Number.isInteger(g.min) && g.min >= 1)) errors.push({ code: ERR.UNKNOWN_GUARD, at: path + ':min' });\n    if (f === 'flag' && opts.monotonic) errors.push({ code: ERR.NON_MONOTONIC_SAFETY, at: path });\n  }\n\n  /* ---------- 病例結構 ---------- */\n\n  function initialNodeId(caseDef) {\n    if (caseDef.initial_node) return caseDef.initial_node;\n    if (caseDef.initial_state && caseDef.initial_state.stage) return caseDef.initial_state.stage;\n    return null;\n  }\n\n  function indexNodes(caseDef) {\n    var map = {};\n    (caseDef.nodes || []).forEach(function (n) { map[n.id] = n; });\n    return map;\n  }\n\n  function initState(caseDef) {\n    var start = initialNodeId(caseDef);\n    var visits = {};\n    visits[start] = 1;\n    var flags = clone(caseDef.flags_init || {});\n    var ever = {};\n    Object.keys(flags).forEach(function (k) { ever[everKey(k, flags[k])] = true; });\n    return {\n      case_id: caseDef.case_id,\n      case_version: caseDef.version,\n      node: start,\n      flags: flags,\n      ever: ever,\n      done: [],\n      visits: visits,\n      steps: 0,\n      actions: [],\n      terminal: !!(indexNodes(caseDef)[start] || {}).terminal\n    };\n  }\n\n  function findAction(node, actionId) {\n    var list = (node && node.actions) || [];\n    for (var i = 0; i < list.length; i++) if (list[i].id === actionId) return list[i];\n    return null;\n  }\n\n  function actionEnabled(action, state) {\n    if (action.requires && !action.requires.every(function (a) { return state.done.indexOf(a) >= 0; })) return false;\n    return evalGuard(action.guard, state);\n  }\n\n  function enabledActions(caseDef, state) {\n    if (state.terminal) return [];\n    var node = indexNodes(caseDef)[state.node];\n    return ((node && node.actions) || []).filter(function (a) { return actionEnabled(a, state); }).map(function (a) { return a.id; });\n  }\n\n  // 解析下一節點：單一 next，或 branches（守衛互斥，或以 priority 明確排序）。\n  function resolveNext(action, state) {\n    if (typeof action.next === 'string') return { ok: true, next: action.next };\n    var br = action.branches || [];\n    var matched = br.filter(function (b) { return evalGuard(b.guard, state); });\n    if (matched.length === 0) return fail(ERR.NO_BRANCH, { action: action.id });\n    if (matched.length === 1) return { ok: true, next: matched[0].next };\n    var withPri = matched.filter(function (b) { return typeof b.priority === 'number'; });\n    if (withPri.length !== matched.length) return fail(ERR.BRANCH_CONFLICT, { action: action.id, count: matched.length });\n    withPri.sort(function (a, b) { return a.priority - b.priority; });\n    if (withPri[0].priority === withPri[1].priority) return fail(ERR.BRANCH_CONFLICT, { action: action.id, priority: withPri[0].priority });\n    return { ok: true, next: withPri[0].next };\n  }\n\n  function step(caseDef, state, actionId) {\n    var nodes = indexNodes(caseDef);\n    if (state.terminal) return fail(ERR.TERMINAL_STATE, { node: state.node });\n    var node = nodes[state.node];\n    if (!node) return fail(ERR.UNKNOWN_NODE, { node: state.node });\n    var action = findAction(node, actionId);\n    if (!action) return fail(ERR.UNKNOWN_ACTION, { node: state.node, action: actionId });\n    if (action.requires && !action.requires.every(function (a) { return state.done.indexOf(a) >= 0; })) {\n      return fail(ERR.REQUIRES_NOT_MET, { action: actionId, requires: action.requires });\n    }\n    if (!evalGuard(action.guard, state)) return fail(ERR.ACTION_NOT_ENABLED, { action: actionId });\n    var maxSteps = caseDef.max_steps || DEFAULT_MAX_STEPS;\n    if (state.steps + 1 > maxSteps) return fail(ERR.STEP_LIMIT, { max_steps: maxSteps });\n\n    var s = clone(state);\n    if (!s.ever) s.ever = {};\n    if (action.set) Object.keys(action.set).forEach(function (k) { s.flags[k] = action.set[k]; s.ever[everKey(k, action.set[k])] = true; });\n    if (s.done.indexOf(actionId) < 0) s.done.push(actionId);\n    var r = resolveNext(action, s);\n    if (!r.ok) return r;\n    var nextNode = nodes[r.next];\n    if (!nextNode) return fail(ERR.UNKNOWN_NODE, { node: r.next });\n    var maxVisits = nextNode.max_visits || caseDef.max_visits || DEFAULT_MAX_VISITS;\n    var v = (s.visits[r.next] || 0) + 1;\n    if (v > maxVisits) return fail(ERR.VISIT_LIMIT, { node: r.next, max_visits: maxVisits });\n    s.visits[r.next] = v;\n    s.node = r.next;\n    s.steps += 1;\n    s.actions.push(actionId);\n    s.terminal = !!nextNode.terminal;\n    return { ok: true, state: s };\n  }\n\n  // 重播：版本必須相符；任一步失敗即整體失敗（不默默回上一節點）。\n  function replay(caseDef, trace) {\n    if (!trace || trace.case_id !== caseDef.case_id) return fail(ERR.VERSION_MISMATCH, { reason: 'case_id' });\n    if (trace.case_version !== caseDef.version) {\n      return fail(ERR.VERSION_MISMATCH, { expected: caseDef.version, got: trace.case_version });\n    }\n    if (!Array.isArray(trace.actions) || trace.actions.some(function (a) { return typeof a !== 'string'; })) return fail(ERR.SCHEMA, { reason: 'actions' });\n    var s = initState(caseDef);\n    var acts = trace.actions;\n    for (var i = 0; i < acts.length; i++) {\n      var r = step(caseDef, s, acts[i]);\n      if (!r.ok) { r.error.at_index = i; return r; }\n      s = r.state;\n    }\n    return { ok: true, state: s };\n  }\n\n  function stateDigest(state) { return digest(canonical(state)); }\n\n  // 斷線恢復：以動作序列重播，比對保存的狀態雜湊，不信任保存的狀態本體。\n  function resume(caseDef, saved) {\n    var r = replay(caseDef, { case_id: saved.case_id, case_version: saved.case_version, actions: saved.actions });\n    if (!r.ok) return r;\n    if (saved.state_digest && saved.state_digest !== stateDigest(r.state)) return fail(ERR.STATE_MISMATCH, {});\n    return r;\n  }\n\n  function stateKey(s) {\n    return canonical({ n: s.node, f: s.flags, e: Object.keys(s.ever || {}).sort(), d: s.done.slice().sort(), v: s.visits });\n  }\n\n  /* ---------- 靜態驗證：可達狀態圖 ---------- */\n\n  function validateCase(caseDef, opts) {\n    opts = opts || {};\n    var errors = [];\n    if (!isObj(caseDef)) return { ok: false, errors: [{ code: ERR.SCHEMA, at: 'root' }], stats: {} };\n    ['case_id', 'version', 'nodes'].forEach(function (k) {\n      if (caseDef[k] === undefined) errors.push({ code: ERR.SCHEMA, at: k });\n    });\n    if (!Array.isArray(caseDef.nodes) || !caseDef.nodes.length) return { ok: false, errors: errors.concat([{ code: ERR.SCHEMA, at: 'nodes' }]), stats: {} };\n    var nodes = caseDef.nodes;\n    var ids = {};\n    var aids = {};   // 動作代碼全病例唯一：done 為全域事件，跨節點同代碼會混淆證據\n    var shapeOk = true;\n    nodes.forEach(function (n, i) {\n      if (!isObj(n) || typeof n.id !== 'string' || !n.id) { errors.push({ code: ERR.SCHEMA, at: 'nodes[' + i + ']' }); shapeOk = false; return; }\n      if (n.actions !== undefined && !Array.isArray(n.actions)) { errors.push({ code: ERR.SCHEMA, at: 'node:' + n.id + ':actions' }); shapeOk = false; return; }\n      (n.actions || []).forEach(function (a, j) {\n        if (!isObj(a) || typeof a.id !== 'string' || !a.id) { errors.push({ code: ERR.SCHEMA, at: 'node:' + n.id + ':actions[' + j + ']' }); shapeOk = false; }\n        else if (a.requires !== undefined && (!Array.isArray(a.requires) || a.requires.some(function (x) { return typeof x !== 'string'; }))) { errors.push({ code: ERR.SCHEMA, at: 'action:' + a.id + ':requires' }); shapeOk = false; }\n        else if (a.branches !== undefined && (!Array.isArray(a.branches) || a.branches.some(function (b) { return !isObj(b) || typeof b.next !== 'string'; }))) { errors.push({ code: ERR.SCHEMA, at: 'action:' + a.id + ':branches' }); shapeOk = false; }\n        else if (a.set !== undefined && (!isObj(a.set) || Object.keys(a.set).some(function (k) { return !isPrim(a.set[k]); }))) { errors.push({ code: ERR.SCHEMA, at: 'action:' + a.id + ':set' }); shapeOk = false; }\n      });\n    });\n    if (!shapeOk) return { ok: false, errors: errors, stats: {} };\n    nodes.forEach(function (n) {\n      if (ids[n.id]) errors.push({ code: ERR.DUPLICATE_ID, at: 'node:' + n.id });\n      ids[n.id] = true;\n      (n.actions || []).forEach(function (a) {\n        if (aids[a.id]) errors.push({ code: ERR.DUPLICATE_ID, at: 'action:' + a.id });\n        aids[a.id] = true;\n        checkGuardSyntax(a.guard, n.id + '/' + a.id, errors);\n        if (typeof a.next !== 'string' && !Array.isArray(a.branches)) errors.push({ code: ERR.SCHEMA, at: 'action:' + n.id + '/' + a.id + ':next' });\n        (a.branches || []).forEach(function (b, j) { checkGuardSyntax(b.guard, n.id + '/' + a.id + '#' + j, errors); });\n        var targets = typeof a.next === 'string' ? [a.next] : (a.branches || []).map(function (b) { return b.next; });\n        targets.forEach(function (t) { if (!ids[t] && !nodes.some(function (m) { return m && m.id === t; })) errors.push({ code: ERR.UNKNOWN_NODE, at: n.id + '/' + a.id + '->' + t }); });\n      });\n    });\n    nodes.forEach(function (n) { (n.actions || []).forEach(function (a) { (a.requires || []).forEach(function (q) { if (!aids[q]) errors.push({ code: ERR.UNKNOWN_ACTION, at: 'action:' + a.id + ':requires:' + q }); }); }); });\n    var start = initialNodeId(caseDef);\n    if (!start || !ids[start]) errors.push({ code: ERR.UNKNOWN_NODE, at: 'initial:' + start });\n    if (errors.length) return { ok: false, errors: errors, stats: {} };\n\n    // 廣度優先遍歷所有可達狀態。\n    var maxStates = opts.max_states || DEFAULT_MAX_STATES;\n    var seen = {}; var order = []; var edges = {};\n    var s0 = initState(caseDef);\n    var queue = [s0]; seen[stateKey(s0)] = s0; order.push(stateKey(s0));\n    var nodeSeen = {}; nodeSeen[s0.node] = true;\n    var terminals = 0; var exceeded = false;\n    while (queue.length) {\n      var s = queue.shift(); var k = stateKey(s);\n      edges[k] = [];\n      if (s.terminal) { terminals++; continue; }\n      var node = indexNodes(caseDef)[s.node];\n      var any = false;\n      (node.actions || []).forEach(function (a) {\n        if (!actionEnabled(a, s)) return;\n        var r = step(caseDef, s, a.id);\n        if (!r.ok) {\n          // 達步數或造訪上限屬「有界迴圈」的正常截止，不視為錯誤；其他失敗為結構錯誤。\n          if (r.error.code === ERR.STEP_LIMIT || r.error.code === ERR.VISIT_LIMIT) return;\n          errors.push({ code: r.error.code, at: s.node + '/' + a.id, detail: r.error.detail });\n          return;\n        }\n        any = true;\n        var nk = stateKey(r.state);\n        edges[k].push(nk);\n        nodeSeen[r.state.node] = true;\n        if (!seen[nk]) {\n          if (order.length >= maxStates) { exceeded = true; return; }\n          seen[nk] = r.state; order.push(nk); queue.push(r.state);\n        }\n      });\n      if (!any) errors.push({ code: ERR.DEAD_END, at: s.node, detail: { done: s.done, flags: s.flags } });\n    }\n    if (exceeded) errors.push({ code: ERR.STATE_SPACE_EXCEEDED, at: 'max_states=' + maxStates });\n    nodes.forEach(function (n) { if (!nodeSeen[n.id]) errors.push({ code: ERR.UNREACHABLE_NODE, at: n.id }); });\n    if (terminals === 0) errors.push({ code: ERR.NO_TERMINAL_REACHABLE, at: start });\n\n    // 陷阱狀態：可達但無法再抵達任何終點（無出口迴圈）。\n    var canFinish = {};\n    order.forEach(function (key) { if (seen[key].terminal) canFinish[key] = true; });\n    var changed = true;\n    while (changed) {\n      changed = false;\n      order.forEach(function (key) {\n        if (canFinish[key]) return;\n        if ((edges[key] || []).some(function (t) { return canFinish[t]; })) { canFinish[key] = true; changed = true; }\n      });\n    }\n    var traps = order.filter(function (key) { return !canFinish[key] && (edges[key] || []).length > 0; });\n    if (traps.length) errors.push({ code: ERR.TRAP_STATE, at: traps.slice(0, 5).map(function (k) { return seen[k].node; }).join(','), detail: { count: traps.length } });\n\n    // 去重\n    var uniq = {}; errors = errors.filter(function (e) { var key = e.code + '|' + e.at; if (uniq[key]) return false; uniq[key] = true; return true; });\n    return { ok: errors.length === 0, errors: errors, stats: { reachable_states: order.length, terminal_states: terminals } };\n  }\n\n  /* ---------- 規準判定 ---------- */\n\n  // rule: {rule_id, version, kind: required|safety|acceptable, when: guard, critical?: bool}\n  // 重大錯誤（safety 且 critical）觸發即未通過，不可被任何其他項目抵銷（簽核 3-3）。\n  // 規準至少要有一條必要項（沒有評量規準就不能判 PASS）；每條都必須有 when；安全規準只能用單調條件。\n  function validateRules(rules) {\n    var errors = [];\n    if (!Array.isArray(rules)) return { ok: false, errors: [{ code: ERR.RULE_SCHEMA, at: 'rules' }] };\n    var keys = {};\n    var required = 0;\n    rules.forEach(function (r, i) {\n      if (!isObj(r) || typeof r.rule_id !== 'string' || !r.rule_id || r.version === undefined || ['required', 'safety', 'acceptable'].indexOf(r.kind) < 0) {\n        errors.push({ code: ERR.RULE_SCHEMA, at: 'rules[' + i + ']' }); return;\n      }\n      var key = r.rule_id + '@' + r.version;\n      if (keys[key]) errors.push({ code: ERR.DUPLICATE_ID, at: 'rule:' + key });\n      keys[key] = true;\n      if (r.kind === 'required') required++;\n      checkGuardSyntax(r.when, 'rule:' + key, errors, { required: true, monotonic: r.kind === 'safety' });\n    });\n    if (!required) errors.push({ code: ERR.NO_REQUIRED_RULE, at: 'rules' });\n    return { ok: errors.length === 0, errors: errors };\n  }\n\n  // 病例 JSON 的 rules（required：每組為「做到其中之一」的動作代碼；critical：選了即重大錯誤的動作代碼）轉為引擎規準。\n  // 瀏覽器、後端、審查預覽共用此函式，避免三處各自轉換。\n  function rulesFromCase(c) {\n    var src = (c && c.rules) || {};\n    var out = [];\n    (src.required || []).forEach(function (g, i) {\n      var list = Array.isArray(g) ? g : [g];\n      out.push({ rule_id: 'REQ' + (i + 1), version: 1, kind: 'required', when: list.length === 1 ? { done: list[0] } : { any: list.map(function (a) { return { done: a }; }) } });\n    });\n    (src.critical || []).forEach(function (a, i) {\n      var list = Array.isArray(a) ? a : [a];\n      out.push({ rule_id: 'CRIT' + (i + 1), version: 1, kind: 'safety', critical: true, when: list.length === 1 ? { done: list[0] } : { any: list.map(function (x) { return { done: x }; }) } });\n    });\n    return out;\n  }\n\n  // 不信任呼叫端給的狀態本體：一律以其動作序列從頭重播，以重播結果計分。\n  function scoreAttempt(caseDef, rules, given) {\n    var v = validateRules(rules);\n    if (!v.ok) return { ok: false, error: { code: ERR.RULE_SCHEMA, detail: v.errors } };\n    if (!isObj(given) || given.case_id !== caseDef.case_id || given.case_version !== caseDef.version) {\n      return fail(ERR.VERSION_MISMATCH, {});\n    }\n    var rp = replay(caseDef, { case_id: given.case_id, case_version: given.case_version, actions: given.actions });\n    if (!rp.ok) return rp;\n    var finalState = rp.state;\n    var out = { required_passed: [], required_failed: [], critical_triggered: [], safety_triggered: [], acceptable_seen: [] };\n    rules.forEach(function (r) {\n      var hit = evalGuard(r.when, finalState);\n      var key = r.rule_id + '@' + r.version;\n      if (r.kind === 'required') (hit ? out.required_passed : out.required_failed).push(key);\n      else if (r.kind === 'safety' && hit) { out.safety_triggered.push(key); if (r.critical) out.critical_triggered.push(key); }\n      else if (r.kind === 'acceptable' && hit) out.acceptable_seen.push(key);\n    });\n    var completed = !!finalState.terminal;\n    var result;\n    if (out.critical_triggered.length) result = 'FAIL_CRITICAL';\n    else if (!completed) result = 'INCOMPLETE';\n    else if (out.required_failed.length) result = 'FAIL_REQUIRED';\n    else result = 'PASS';\n    out.result = result;\n    out.completed = completed;\n    out.engine_version = ENGINE_VERSION;\n    return { ok: true, score: out };\n  }\n\n  var api = {\n    ENGINE_VERSION: ENGINE_VERSION,\n    ERR: ERR,\n    canonical: canonical,\n    digest: digest,\n    evalGuard: evalGuard,\n    initState: initState,\n    enabledActions: enabledActions,\n    step: step,\n    replay: replay,\n    resume: resume,\n    stateDigest: stateDigest,\n    validateCase: validateCase,\n    validateRules: validateRules,\n    rulesFromCase: rulesFromCase,\n    scoreAttempt: scoreAttempt\n  };\n\n  root.PQEngine = api;\n  if (typeof module !== 'undefined' && module.exports) module.exports = api;\n})(typeof globalThis !== 'undefined' ? globalThis : this);\n";
var PQ_PREVIEW_HTML = "<!DOCTYPE html>\n<html lang=\"zh-Hant-TW\">\n<head>\n<meta charset=\"utf-8\">\n<base target=\"_top\">\n<style>\n:root{--p:#1A365D;--a:#167D8D;--bg:#F5F7FA;--ink:#172B3A;--mu:#4A5D6E;--line:#D5DDE5}\n*{box-sizing:border-box}body{margin:0;font:15px/1.6 system-ui,\"Noto Sans TC\",\"Microsoft JhengHei\",sans-serif;color:var(--ink);background:var(--bg)}\nheader{display:flex;gap:12px;align-items:center;padding:8px 14px;background:#fff;border-bottom:1px solid var(--line)}\nheader h1{font-size:17px;margin:0;color:var(--p)}.tag{font-size:12px;background:#FFF3D6;color:#7A4E00;padding:2px 8px;border-radius:999px}\nselect,button,textarea{font:inherit}select{min-height:36px;padding:0 8px;border:1px solid #A9B7C4;border-radius:6px;max-width:420px}\n.wrap{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:12px;padding:12px}\n.card{background:#fff;border:1px solid var(--line);border-radius:10px;padding:12px 14px}\n.card h2{font-size:16px;margin:0 0 6px;color:var(--p)}.mu{color:var(--mu);font-size:13px}\n.stem p{margin:4px 0}.stem table{border-collapse:collapse;font-size:13px;margin:6px 0}.stem td{border:1px solid var(--line);padding:3px 6px}\n.prompt{font-weight:600;margin:10px 0 6px}\n.acts{display:flex;flex-direction:column;gap:6px}\n.acts button{text-align:left;min-height:40px;padding:6px 10px;border:1px solid #A9B7C4;border-radius:6px;background:#fff;cursor:pointer}\n.acts button:hover{border-color:var(--a);background:#F0F8F9}.acts button.ck{border-style:dashed}\n.log{display:flex;flex-direction:column;gap:6px;max-height:300px;overflow:auto}\n.ev{border-left:4px solid var(--line);padding:4px 8px;background:var(--bg);border-radius:0 6px 6px 0;font-size:14px}\n.k-correct{border-color:#2E7F4E}.k-acceptable{border-color:#167D8D}.k-partial{border-color:#B07A1E}.k-error{border-color:#A3262A}.k-critical{border-color:#7A0E12;background:#FDECEC}.k-bonus{border-color:#3C64A8}.k-check{border-color:#5B6B7D}.k-info{border-color:#9AA8B5}\n.badge{font-size:12px;font-weight:700;margin-right:6px}\n.res{font-size:16px;font-weight:700;margin:8px 0}.PASS{color:#1E5B34}.FAIL_CRITICAL{color:#7A0E12}.FAIL_REQUIRED,.INCOMPLETE{color:#8A1F23}\ndetails{margin-top:8px}summary{cursor:pointer;color:var(--p);font-weight:600}\nul{margin:4px 0;padding-left:20px}textarea{width:100%;min-height:70px;border:1px solid #A9B7C4;border-radius:6px;padding:6px}\n.row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.btn{min-height:36px;padding:0 14px;border:0;border-radius:6px;background:var(--a);color:#fff;cursor:pointer}.btn2{background:var(--p)}\n.err{color:#8A1F23}\n</style>\n</head>\n<body>\n<header>\n  <h1>病例預覽</h1><span class=\"tag\">審查用・DRAFT・不記錄作答</span>\n  <label class=\"mu\">病例 <select id=\"sel\"><option value=\"\">載入中…</option></select></label>\n  <button class=\"btn btn2\" id=\"restart\" type=\"button\">重新開始</button>\n</header>\n<div class=\"wrap\">\n  <section class=\"card\">\n    <h2 id=\"title\"></h2><p class=\"mu\" id=\"meta\"></p>\n    <div class=\"stem\" id=\"stem\"></div>\n    <div class=\"prompt\" id=\"prompt\"></div>\n    <div class=\"acts\" id=\"acts\"></div>\n    <div id=\"result\"></div>\n  </section>\n  <section class=\"card\">\n    <h2>作答軌跡與回饋</h2>\n    <div class=\"log\" id=\"log\"><p class=\"mu\">選擇動作後，回饋會依序出現在這裡。</p></div>\n    <details id=\"keybox\"><summary>顯示標準答案與來源（審查用）</summary><div id=\"key\"></div></details>\n    <details><summary>寫審查意見</summary>\n      <p class=\"mu\">寫入控制台「回報」分頁（類別：審查意見）。請勿填寫任何病人資料。</p>\n      <textarea id=\"cm\" maxlength=\"2000\"></textarea>\n      <div class=\"row\"><button class=\"btn\" id=\"send\" type=\"button\">送出意見</button><span id=\"cmmsg\" class=\"mu\"></span></div>\n    </details>\n  </section>\n</div>\n<script>\n/*__ENGINE__*/\n</script>\n<script>\n(function(){\n  var E = window.PQEngine, C = null, S = null, steps = [];\n  var KIND = {correct:'✓ 正確',acceptable:'✓ 可接受',partial:'△ 部分正確',error:'✗ 錯誤',critical:'✗✗ 重大錯誤',bonus:'＋ 加分',check:'🔎 查證',info:'・'};\n  function $(id){return document.getElementById(id);}\n  function el(t,c,txt){var n=document.createElement(t);if(c)n.className=c;if(txt!==undefined)n.textContent=txt;return n;}\n  function rules(c){return PQEngine.rulesFromCase(c);}\n  function node(id){for(var i=0;i<C.nodes.length;i++)if(C.nodes[i].id===id)return C.nodes[i];return null;}\n  function action(nid,aid){var n=node(nid);for(var i=0;i<n.actions.length;i++)if(n.actions[i].id===aid)return n.actions[i];return null;}\n  function renderStem(){var s=$('stem');s.innerHTML='';(C.stem||[]).forEach(function(p){s.appendChild(el('p','',p));});\n    if(C.stem_table){var t=el('table');C.stem_table.forEach(function(r){var tr=el('tr');r.split('｜').forEach(function(x){tr.appendChild(el('td','',x));});t.appendChild(tr);});s.appendChild(t);}\n    (C.stem_after||[]).forEach(function(p){s.appendChild(el('p','',p));});}\n  function renderKey(){var k=$('key');k.innerHTML='';\n    [['必要行動',C.key.required],['可接受的其他做法',C.key.acceptable],['重大錯誤',C.key.critical],['備註',C.key.note],['來源',C.sources]].forEach(function(x){if(!x[1]||!x[1].length)return;k.appendChild(el('p','mu',x[0]));var u=el('ul');x[1].forEach(function(t){u.appendChild(el('li','',t));});k.appendChild(u);});\n    k.appendChild(el('p','mu','審查狀態：'+(C.review_status||'')+'；轉換來源：'+(C.source_doc||'')));}\n  function render(){\n    var n=node(S.node);$('prompt').textContent=S.terminal?'':(n.prompt||'');var box=$('acts');box.innerHTML='';\n    if(S.terminal){finish(n);return;}\n    E.enabledActions(C,S).forEach(function(aid){var a=action(S.node,aid);var b=el('button',a.kind==='check'?'ck':'',a.label);b.type='button';b.onclick=function(){go(aid);};box.appendChild(b);});\n  }\n  function go(aid){var a=action(S.node,aid);var r=E.step(C,S,aid);\n    if(!r.ok){$('result').appendChild(el('p','err','引擎拒絕：'+r.error.code));return;}\n    S=r.state;steps.push(aid);var d=el('div','ev k-'+a.kind);d.appendChild(el('span','badge',KIND[a.kind]||''));var fb=a.feedback.replace(/^加分：/,'').replace(/。$/,'');d.appendChild(document.createTextNode(a.label.replace(/。$/,'')===fb?a.label:a.label+'｜'+a.feedback));\n    var log=$('log');if(steps.length===1)log.innerHTML='';log.appendChild(d);log.scrollTop=log.scrollHeight;render();}\n  function finish(n){var sc=E.scoreAttempt(C,rules(C),S);var r=$('result');r.innerHTML='';\n    if(!sc.ok){r.appendChild(el('p','err','判分失敗：'+sc.error.code));return;}\n    var s=sc.score;var lab={PASS:'通過',FAIL_CRITICAL:'未通過：觸發重大錯誤（不可抵銷）',FAIL_REQUIRED:'未通過：必要行動未完成',INCOMPLETE:'未完成'}[s.result];\n    r.appendChild(el('p','mu',n.text||''));r.appendChild(el('p','res '+s.result,'結果：'+lab));\n    r.appendChild(el('p','mu','必要行動完成 '+s.required_passed.length+'／'+(s.required_passed.length+s.required_failed.length)+'；重大錯誤 '+s.critical_triggered.length+'；引擎 '+s.engine_version+'；步數 '+steps.length));\n    $('keybox').open=true;}\n  function start(){S=E.initState(C);steps=[];$('log').innerHTML='<p class=\"mu\">選擇動作後，回饋會依序出現在這裡。</p>';$('result').innerHTML='';$('keybox').open=false;\n    $('title').textContent=C.case_id+'｜'+C.title;$('meta').textContent='關卡：'+(C.station_ids||[]).join('、')+'｜版本 v'+C.version+'｜'+C.status+'｜目的：'+(C.goal||'');\n    var v=E.validateCase(C);if(!v.ok){$('result').appendChild(el('p','err','結構驗證未通過：'+JSON.stringify(v.errors).slice(0,300)));}\n    renderStem();renderKey();render();}\n  function load(id){if(!id)return;google.script.run.withSuccessHandler(function(js){C=JSON.parse(js);start();}).withFailureHandler(function(e){$('result').textContent='讀取失敗：'+e.message;}).pqPreviewCase(id);}\n  $('sel').onchange=function(){load(this.value);};$('restart').onclick=function(){if(C)start();};\n  $('send').onclick=function(){var t=$('cm').value.trim();if(!C||!t){$('cmmsg').textContent='請先選病例並填寫意見';return;}\n    $('send').disabled=true;google.script.run.withSuccessHandler(function(){$('cmmsg').textContent='已寫入回報分頁';$('cm').value='';$('send').disabled=false;})\n      .withFailureHandler(function(e){$('cmmsg').textContent='失敗：'+e.message;$('send').disabled=false;}).pqPreviewComment(C.case_id,C.version,t,steps.join('>'));};\n  google.script.run.withSuccessHandler(function(list){var s=$('sel');s.innerHTML='<option value=\"\">請選擇病例</option>';\n    if(!list.length){s.innerHTML='<option value=\"\">尚無病例草稿（請先執行「載入病例草稿」）</option>';return;}\n    list.forEach(function(x){var o=el('option','',x.case_id+'｜'+x.title+'（'+x.status+'）');o.value=x.key;s.appendChild(o);});})\n    .withFailureHandler(function(e){$('sel').innerHTML='<option>讀取失敗：'+e.message+'</option>';}).pqPreviewList();\n})();\n</script>\n</body>\n</html>\n";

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
