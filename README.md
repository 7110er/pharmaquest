# 藥師里程島（PharmaQuest）

熟悉臺灣藥師學習里程碑與可信賴專業活動（EPAs）的教育模擬平台。主辦：衛生福利部桃園醫院藥劑科。非營利。

目前批次：**R0 公開示範（PROTOTYPE）**——地圖兩種視角、清單、圖鑑、搜尋；不需登入、不留紀錄、尚無可玩關卡。

- 公開網址（H1 後）：https://7110er.github.io/pharmaquest/
- 公版內容以臺灣臨床藥學會公告為準；本站只列編號、名稱與官方連結。
- 平台表現不作為信賴授權、里程碑等級評定、完訓或任何考核依據。

## 目錄

| 路徑 | 內容 |
| --- | --- |
| `docs/` | GitHub Pages 前端（Pages 來源：main 分支 `/docs`） |
| `engine/` | 前後端共用純 JS 核心與測試夾具（只有抽象代號，無臨床內容） |
| `gas/` | Apps Script 原始檔；`gas_bundle/PharmaQuest_backend.gs` 為合併後的單檔 |
| `schema/` | 控制台 v0.6 遷移契約（唯一來源） |
| `tools/` | 建置、遷移試跑、目錄建置、洩漏掃描、附件 B 比對、一鍵測試 |
| `tests/` | S1／S2／S8／登入純函式／GAS 可載入性／本機模擬 H1 |
| `ops/` | H1 部署手冊 |
| `qa/` | 本批實跑輸出（不含截圖與任何私人資料） |
| `CHANGELOG.md`、`CHECKPOINT.json`、`QA_LEDGER.csv`、`COVERAGE.csv`、`KPI_FIXTURE_RESULTS.csv` | 固定交付檔 |

## 本儲存庫不含

控制台試算表、公版 PDF 與原文、自撰摘要、病例、規準、答案、任何個資或密鑰。私人資料只存在管理者的 Google 雲端硬碟與本機，測試時以環境變數指向儲存庫外的路徑（見 `tools/run_all_tests.sh`）。

## 重跑驗收

```bash
PQ_PRIVATE=~/pq_private PQ_AXE=/path/to/axe.min.js bash tools/run_all_tests.sh
python3 -I tools/make_ledger.py --commit "$(git rev-parse --short HEAD)"
```
