# CHANGELOG

## R0.1｜依《上線前待簽核事項與簽核建議書 v1》審查判定施工（2026-12-02）

| 編號 | 變更 | 依據（審查判定） | 驗證 |
| --- | --- | --- | --- |
| CHG-R01-01 | 刪除公開網站之 H1 連線測試頁 `docs/connect.html`、`docs/assets/connect.js`；檔案移至儲存庫外私人資料夾，不放 `tools/`（公開儲存庫內仍屬公開）。本機 LOCAL_MOCK 測試改由暫存站台疊加私人測試頁 | A2 有條件通過（同意甲） | A2 測試；LOCAL_MOCK PASS |
| CHG-R01-02 | 洩漏掃描新增規則：任何路徑出現 `connect.html`／`connect.js`，或 `docs/` 之 html／js 含 `authProbe`，即判 FAIL | A2 條件「防止誤放回」 | 放回測試頁時掃描 FAIL（已實測），移除後 PASS |
| CHG-R01-03 | Git 歷史秘密掃描：用戶端密鑰樣式、後端 exec 網址、真實用戶端 ID、HMAC 金鑰賦值皆未出現；無須輪替 | A2 條件「掃描 Git 歷史；曾公開之秘密需輪替」 | 見 QA 紀錄 SCAN-HIST-01 |
| CHG-R01-04 | 目錄說明文字改為審查定稿文字（EPA 已正式公告、本站依草案建立且尚未比對；里程碑為草案）；頁尾改為直接顯示同一段文字，避免兩處說法不一 | B3 需修正（同意甲，建議文字須改） | S1-15 |
| CHG-R01-05 | 里程碑官方連結由學會公告列表改為該則公告頁（articleId=9ba387…） | B3；取代 CHG-R0-07 | S1-15 |
| CHG-R01-06 | 一鍵測試腳本：突變測試與病例預覽測試補傳必要環境變數（PQ_TABLES、PQ_CASE_SEED），使 M5、M6、PREVIEW-01 實際執行，而非因缺變數誤判 | 施工中發現；未放寬任何測試 | mutation 9/9 PASS；tests 60 PASS／0 FAIL／2 SKIP |

## R0｜公開示範（2026-12-01，狀態 PROTOTYPE，待 H1）

### 交付內容

- 前端（`docs/`，GitHub Pages 由 `main` 分支 `/docs` 發佈）：里程島地圖兩種視角（EPA 群島：原創 2D 等角 SVG；能力航線：15×8 表）、學習站清單、圖鑑（EPA 8／次核心能力 15／里程碑 143）、搜尋、使用前請先閱讀（附件 B 逐字）。不需登入、不呼叫後端、不寫入任何瀏覽器儲存空間、不載入外部資源。
- 公開目錄 `docs/data/public_catalog.json`：只含編號、名稱、數量、PDF 頁碼、官方連結；摘要開關固定關閉（簽核 1-5、4-1）。由 `engine/catalog.js` 建置，任何完整性檢查失敗即不產出。
- 共用引擎核心 `engine/core.js`：狀態機、守衛條件、可達狀態圖驗證、重播與斷線恢復、規準判定（重大錯誤不可抵銷）。建置時原樣複製為 `docs/engine/core.js` 與 `gas/EngineCore.gs`，測試比對三份雜湊與執行結果（提示詞 §6 第 1 項）。
- 後端（`gas/`，單檔 `gas_bundle/PharmaQuest_backend.gs`）：`doGet` 健康檢查；`doPost` 單一 dispatcher（allowlist、8000 字元上限、深度上限、固定 envelope）；R0 實作 `publicInfo`、`authChallenge`、H1 專用 `authProbe`；其餘 allowlist 動作回 `ERR_NOT_AVAILABLE`。
- 控制台遷移：`schema/console_schema_v0.6.json` 為唯一來源；`tools/migrate_console.py`（離線試跑）與 `gas/Migrate.gs`（試算表選單）規則相同。25 張原分頁欄位與公式不動，附加 192 欄、6 張新分頁（含提示詞 §6 第 2 項「審查者」）、更新 4 項設定、新增 22 項設定、移除 2 列範例；可重跑。
- H1 連通測試頁 `docs/connect.html`、OAuth 回呼 `docs/oauth-callback.html`、操作手冊 `ops/H1_部署手冊.md`。

### 規格更動（依提示詞 §0：僅因實際查證或測試結果）

| 編號 | 更動 | 觸發證據 | 影響 |
| --- | --- | --- | --- |
| CHG-R0-01 | 提示詞 §5 第 2 步「以 Google Identity Services 授權碼模式取得授權碼」改為「瀏覽器以彈出視窗直接導向 Google OIDC 授權端點（response_type=code），帶 state、nonce、PKCE S256」。其餘步驟（後端以用戶端密鑰交換、驗 aud／iss／exp／nonce、HMAC person_id、不寫 RSA、不引入 JWT 函式庫）不變。 | Google 官方 GIS 參考文件 `CodeClientConfig` 只有 client_id、scope、include_granted_scopes、redirect_uri、callback、state、enable_granular_consent、enable_serial_consent、login_hint、hd、ux_mode、select_account、error_callback，沒有 nonce 與 PKCE 欄位（https://developers.google.com/identity/oauth2/web/reference/js-reference，2026-12-01 查閱）。§5 第 5 步「nonce 相符」與 §9 第 1 項「nonce 不符拒絕」以 GIS 無法達成。 | R1 登入、H1 探針。H1 實測若 Google 拒絕 web 用戶端搭配 PKCE，依 §5 後備順序處理並另記 |
| CHG-R0-02 | state、nonce、PKCE verifier 由瀏覽器 Web Crypto 產生，後端只存 state 與 nonce 的 SHA-256（單次、5 分鐘），不以 `Utilities.getUuid` 當密碼學亂數。 | 主規格 §6.1 | 同上 |
| CHG-R0-03 | OAuth 回呼頁以 BroadcastChannel（主）＋ window.opener.postMessage（備）交回授權碼。 | Google 頁面的 COOP 可能切斷 popup 與 opener 的關係【未經查證：實際行為依瀏覽器】；同源其他頁面收到授權碼也無法交換，因 PKCE verifier 只在發起頁記憶體 | 提示詞 §5 同源注意事項 |
| CHG-R0-04 | 新增 allowlist 動作 `authProbe`（H1 專用，設定 `h1_probe_enabled` 控制）。 | 提示詞 §4 H1、§9 第 1 項需要在部署前實測授權碼流程；主規格 allowlist 無此動作 | 只回布林檢查與耗時，不寫人員、稽核分頁 |
| CHG-R0-05 | 圖鑑不顯示任務步驟文字，只顯示步驟數。 | 簽核 1-5 只開放「編號、名稱、官方連結」；任務步驟文字為公版原文（附件 C 列為申請授權範圍，尚未取得授權） | 學會授權後可開放 |
| CHG-R0-06 | 地圖與清單不顯示站點「操作／行為證據／教師焦點」等設計稿文字，只顯示站號、EPA、能力名稱、預定批次、「準備中」。 | 提示詞 §1 第 5 項：未經真人核准的內容不得出現在公開目錄；站點 55 站審核狀態皆為「待審」 | 站點逐站核准後開放 |
| CHG-R0-07 | 里程碑官方連結暫指向學會公告列表頁。 | 2026-12-01 於學會公告列表只找到「EPA 公版及問答集」公告（2024-07-01），未找到里程碑公告頁網址 | 設定 `ms_official_url` 可改；待查證 |

### 本批處理的主規格異議（YF 編號，依提示詞 §2 改寫）

| YF | 處理 | 證據 |
| --- | --- | --- |
| YF-01 | 畫面與目錄明示兩份公版為第一版草案公告版；來源雜湊鎖定 | S1-09、S1-10 |
| YF-21、YF-22、YF-23 | 有限狀態引擎：不合法轉移明示錯誤、死路／守衛衝突／無出口迴圈／不可達節點偵測、有界迴圈、重播 | S5-01–S5-22 |
| YF-33 | 跨網域：text/plain POST、無 Cookie、無 URL 權杖；真實瀏覽器實測列 H1 | H1-03（BLOCKED） |
| YF-34 | allowlist、早拒絕、大小與深度上限、驗證先於讀寫 | GAS-04、MOCK-UI-01 |
| YF-48（部分） | 前端一律 textContent、外部連結只允許 https；CSP 禁內嵌腳本 | S8-A11Y 情境需略過 CSP 才能注入 axe，即為佐證 |
| YF-50 | 後端以複合鍵、集合相等、分布與來源雜湊檢查，不只筆數 | S1-01–S1-06、S1-09、MOCK-VER-01 |
| YF-60 | 公開 DTO 逐欄白名單；原文、摘要、站點設計稿不外送 | S1-07、S1-08、S8-SUM-01、SCAN-REPO |
| YF-77 | 除 H1 外不停等人工 | 本批流程 |
| YF-79 | 測試一律用 DEV 結構夾具與本機模擬，不接正式控制台 | LOCAL_MOCK 標示 |
| YF-81 | append-only 遷移、schema_version、可重跑、遷移前備份步驟 | MIG-PY-VERIFY、MOCK-MIG-01–06 |
| YF-84 | 狀態標 PROTOTYPE；無核准關卡不算交付 | COVERAGE.csv |

身分與權限類 YF（YF-29–YF-32、YF-35–YF-46）於 R1 處理；本批只完成 H1 探針所需的 state／nonce 單次使用與 claims 檢查純函式。
