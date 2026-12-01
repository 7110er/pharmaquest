#!/usr/bin/env python3
"""把私人控制台 xlsx 的指定分頁匯出為 JSON（以表頭為鍵的列物件），供 tools/build_catalog.mjs 使用。

輸出含公版原文欄，屬私人資料：--out 必須位於儲存庫之外，本工具會拒絕寫入儲存庫內。
用法：python3 -I tools/export_tables.py --xlsx <含公式快取值的控制台.xlsx> [--settings-xlsx <遷移後.xlsx>] --out <儲存庫外路徑.json>
"""
import argparse
import json
import sys
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
SHEETS = ["公版_次核心能力", "公版_里程碑", "公版_EPA", "公版_任務步驟", "公版_對應", "站點", "來源登錄"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--xlsx", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--settings-xlsx", help="設定分頁改由此檔讀取（例如離線遷移後的檔案）；公版分頁仍讀 --xlsx 的公式快取值")
    a = ap.parse_args()
    out = Path(a.out).resolve()
    if ROOT in out.parents or out == ROOT:
        print("拒絕：輸出含原文，不得寫入公開儲存庫目錄內", file=sys.stderr)
        return 2
    wb = openpyxl.load_workbook(a.xlsx, data_only=True)
    tables = {}
    for name in SHEETS:
        ws = wb[name]
        rows = list(ws.iter_rows(values_only=True))
        hdr = [h for h in rows[0]]
        tables[name] = [{hdr[i]: r[i] for i in range(len(hdr)) if hdr[i] is not None} for r in rows[1:] if any(v is not None for v in r)]
    swb = openpyxl.load_workbook(a.settings_xlsx, data_only=True) if a.settings_xlsx else wb
    settings = {r[0]: ("" if r[1] is None else str(r[1])) for r in swb["設定"].iter_rows(min_row=2, values_only=True) if r and r[0]}
    formula_none = [f"{n}!{k}" for n, rows in tables.items() for row in rows for k, v in row.items() if v is None and k in ("任務步驟數", "對應能力數")]
    if formula_none:
        print("拒絕：公式欄沒有快取值（請用 Excel／Google 試算表重算過的檔案）：" + ",".join(formula_none[:5]), file=sys.stderr)
        return 3
    out.write_text(json.dumps({"tables": tables, "settings": settings}, ensure_ascii=False, default=str), encoding="utf-8")
    print(json.dumps({"ok": True, "sheets": {k: len(v) for k, v in tables.items()}, "settings": len(settings)}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
