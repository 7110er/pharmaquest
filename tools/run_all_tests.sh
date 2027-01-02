#!/usr/bin/env bash
# 一鍵重跑 R0 全部可自動化驗收，輸出寫入 qa/。私人資料一律放在儲存庫外，以環境變數傳入：
#   PQ_PRIVATE   私人工作資料夾（例：~/pq_private），內含：
#                控制台範本_v0.5.xlsx、上線前簽核單_v2_原文含附件A-E.pdf、首批病例審查單_v3.md、epa.txt、ms.txt（兩份公版 pdftotext 輸出）
#   PQ_AXE       axe-core 的 axe.min.js 路徑
#   PQ_ISLES_SRC 紙島私人原始碼資料夾（src/、app/、st/、ttf/、body.html）；含答案，不得放進儲存庫
#   PQ_NODE_MODULES 裝有 jsdom 的 node_modules（紙島網頁測試用）
#   PQ_ROLLBACK  上線包的 09_退回包（整版退回演練用；沒有就略過）
# 需要：node 22、python3＋openpyxl、pdftotext、Playwright＋Chrome
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
P="${PQ_PRIVATE:?請設定 PQ_PRIVATE}"
OUT="$ROOT/qa"; mkdir -p "$OUT"
TPL="$P/控制台範本_v0.5.xlsx"
cd "$ROOT"

echo "== 1. 建置（共用核心複製、Schema.gs、單檔後端）"
node tools/build.mjs > "$OUT/build_log.json"

echo "== 2. 控制台離線遷移：試跑、執行、重跑、驗證"
python3 -I tools/migrate_console.py --template "$TPL" --dry-run --report "$P/migration_dryrun.json" > "$OUT/migration_dryrun_summary.json"
python3 -I tools/migrate_console.py --template "$TPL" --out "$P/控制台_v0.6_離線試跑.xlsx" --report "$P/migration_apply.json" > "$OUT/migration_apply_summary.json"
python3 -I tools/migrate_console.py --template "$TPL" --verify "$P/控制台_v0.6_離線試跑.xlsx" > "$OUT/migration_verify.json"

echo "== 3. 匯出私人表格並重建公開目錄（白名單＋完整性＋洩漏檢查）"
python3 -I tools/export_tables.py --xlsx "$TPL" --settings-xlsx "$P/控制台_v0.6_離線試跑.xlsx" --out "$P/tables.json" > /dev/null
node tools/build.mjs --tables "$P/tables.json" > "$OUT/build_log.json"

echo "== 3b. 匯出範本快取值（種子與模擬測試用）"
python3 -I - "$TPL" "$P/template_values.json" <<'PY'
import openpyxl, json, sys, datetime
wb = openpyxl.load_workbook(sys.argv[1], data_only=True)
out = {ws.title: [[(c.isoformat() if isinstance(c, (datetime.date, datetime.datetime)) else c) for c in r] for r in ws.iter_rows(values_only=True)] for ws in wb.worksheets}
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False)
PY

echo "== 4. 單元與 Gate 測試（S1、S2、S5、登入純函式、GAS 可載入與一致性）"
PQ_CASE_SEED="$P/cases_seed.txt" PQ_TABLES="$P/tables.json" PQ_SOURCES_DIR="$P" PQ_SEED="$P/seed.b64" PQ_TEMPLATE_VALUES="$P/template_values.json" node --test --test-reporter=tap engine/test/*.test.js tests/*.test.js > "$OUT/node_tests.tap" || true
grep -E "^# (tests|pass|fail|skipped)" "$OUT/node_tests.tap"

echo "== 4b. 紙島網頁測試（jsdom）"
node --test --test-reporter=tap tests/isles_ui.test.cjs > "$OUT/isles_ui_tests.tap" || true
grep -E "^# (tests|pass|fail|skipped)" "$OUT/isles_ui_tests.tap"
# 整版退回演練：舊網站＋新後端（要有上線包的 09_退回包，用 PQ_ROLLBACK 指過去）
node --test --test-reporter=tap tests/rollback_ui.test.cjs > "$OUT/rollback_ui_tests.tap" || true
grep -E "^# (tests|pass|fail|skipped)" "$OUT/rollback_ui_tests.tap"

echo "== 5. 附件 B 對 PDF 逐字比對"
python3 -I tools/verify_appendix_b.py --pdf "$P/上線前簽核單_v2_原文含附件A-E.pdf" --out "$OUT/appendix_b_check.json" > /dev/null && echo "appendix B: PASS" || echo "appendix B: FAIL"

echo "== 6. 本機靜態伺服器＋S8 介面測試＋LOCAL_MOCK H1 預演"
# H1 連線測試頁（connect.html、assets/connect.js）已移出公開儲存庫（簽核 A2），只存於私人資料夾 $P/h1_tool/。
# 本機測試時把 docs 複製到暫存站台，再疊上私人測試頁；公開網站不含測試頁。
if python3 -c "import socket,sys; s=socket.socket(); sys.exit(0 if s.connect_ex(('127.0.0.1',8765))==0 else 1)"; then echo "連接埠 8765 已被其他程式占用（可能是舊的測試伺服器），請先關閉再重跑"; exit 1; fi
SITE="$(mktemp -d)"; cp -R docs/. "$SITE/"
if [ -d "$P/h1_tool" ]; then cp -R "$P/h1_tool/." "$SITE/"; else echo "缺少 $P/h1_tool：LOCAL_MOCK 將失敗"; fi
( cd "$SITE" && python3 -m http.server 8765 --bind 127.0.0.1 > /dev/null 2>&1 & echo $! > /tmp/pq_http.pid )
sleep 1
set +e
PQ_TABLES="$P/tables.json" PQ_AXE="${PQ_AXE:?請設定 PQ_AXE}" PQ_OUT="$OUT/s8_ui_results.json" PQ_SHOTS="$P/screenshots" node tests/s8_ui.e2e.cjs > "$OUT/s8_ui_results.txt"; S8=$?
PQ_TEMPLATE_VALUES="$P/template_values.json" PQ_PY_MIGRATED="$P/控制台_v0.6_離線試跑.xlsx" PQ_OUT="$OUT/h1_local_mock_results.json" PQ_SHOT="$P/h1_mock.png" node tests/h1_local_mock.e2e.cjs > "$OUT/h1_local_mock_results.txt"; MOCK=$?
PQ_TEMPLATE_VALUES="$P/template_values.json" PQ_AXE="$PQ_AXE" PQ_OUT="$OUT/learn_ui_results.json" PQ_SHOT="$P/learn.png" node tests/learn_ui.e2e.cjs > "$OUT/learn_ui_results.txt"; LEARN=$?
kill "$(cat /tmp/pq_http.pid)" 2>/dev/null
set -e
echo "S8 exit=$S8  LOCAL_MOCK exit=$MOCK  LEARN_UI exit=$LEARN"

echo "== 7. 突變測試（確認測試不是假綠）"
PQ_TABLES="$P/tables.json" PQ_TEMPLATE_VALUES="$P/template_values.json" bash tools/mutation_check.sh > "$OUT/mutation_check.txt" 2>&1 && echo "mutation: PASS" || echo "mutation: FAIL"

echo "== 8. 公開儲存庫洩漏掃描"
python3 -I tools/scan_public_repo.py --repo "$ROOT" --tables "$P/tables.json" --cases "$P/首批病例審查單_v3.md" --out "$OUT/public_repo_scan.json" && echo "scan: PASS" || echo "scan: FAIL"
