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
