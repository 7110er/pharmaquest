#!/usr/bin/env python3
"""控制台 v0.5 → v0.6 離線遷移試跑（與 gas/Migrate.gs 共用 schema/console_schema_v0.6.json）。

用法：
  python3 -I tools/migrate_console.py --template <範本.xlsx> --out <輸出.xlsx> [--dry-run] [--report <報告.json>]
  python3 -I tools/migrate_console.py --verify <已遷移.xlsx> --template <範本.xlsx>

設計：
- 欄名對照（不依欄位索引）；只在最右側附加缺少的欄；不刪除、不改寫既有欄與公式。
- 可重跑：第二次執行不再新增任何欄、表或設定。
- 範本與輸出檔都屬私人控制台資料，不得放入公開儲存庫。
"""
import argparse
import copy
import hashlib
import json
import sys
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
SCHEMA_PATH = ROOT / "schema" / "console_schema_v0.6.json"


def sha256(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def headers(ws):
    return [c.value for c in ws[1]]


def snapshot_formulas(wb):
    out = {}
    for ws in wb.worksheets:
        for row in ws.iter_rows():
            for c in row:
                if isinstance(c.value, str) and c.value.startswith("="):
                    out[f"{ws.title}!{c.coordinate}"] = c.value
    return out


def migrate(wb, schema, apply=True):
    changes = []
    # 1. 既有分頁：附加欄位
    for name, spec in schema["existing_sheets"].items():
        if name not in wb.sheetnames:
            changes.append({"type": "ERROR", "sheet": name, "detail": "缺少既有分頁"})
            continue
        ws = wb[name]
        hdr = headers(ws)
        last = len(hdr)
        while last > 0 and hdr[last - 1] is None:
            last -= 1
        for col in spec.get("add_columns", []):
            if col in hdr:
                continue
            last += 1
            changes.append({"type": "add_column", "sheet": name, "column": col, "index": last})
            if apply:
                cell = ws.cell(row=1, column=last, value=col)
                src = ws.cell(row=1, column=1)
                if src.has_style:
                    cell.font = copy.copy(src.font)
                    cell.fill = copy.copy(src.fill)
                    cell.alignment = copy.copy(src.alignment)
                    cell.border = copy.copy(src.border)
            hdr.append(col)
        # 說明分頁：附加列（以「項目」比對，避免重複）
        rows = spec.get("append_rows", [])
        if rows:
            existing = {r[0] for r in ws.iter_rows(min_row=2, values_only=True) if r and r[0]}
            for r in rows:
                if r[0] in existing:
                    continue
                changes.append({"type": "append_row", "sheet": name, "key": r[0]})
                if apply:
                    ws.append(r)
    # 2. 新增分頁
    for name, spec in schema["new_sheets"].items():
        if name in wb.sheetnames:
            ws = wb[name]
            hdr = headers(ws)
            missing = [c for c in spec["columns"] if c not in hdr]
            for col in missing:
                changes.append({"type": "add_column", "sheet": name, "column": col})
                if apply:
                    ws.cell(row=1, column=len([h for h in hdr if h is not None]) + 1, value=col)
                    hdr.append(col)
            continue
        changes.append({"type": "add_sheet", "sheet": name, "columns": spec["columns"]})
        if apply:
            ws = wb.create_sheet(name)
            ws.append(spec["columns"])
            ref = wb["稽核"].cell(row=1, column=1)
            for i in range(1, len(spec["columns"]) + 1):
                c = ws.cell(row=1, column=i)
                if ref.has_style:
                    c.font = copy.copy(ref.font)
                    c.fill = copy.copy(ref.fill)
            ws.freeze_panes = "A2"
    # 3. 設定
    ws = wb["設定"]
    hdr = headers(ws)
    kcol, vcol, ncol = hdr.index("key") + 1, hdr.index("value") + 1, hdr.index("說明") + 1
    rows = {ws.cell(row=r, column=kcol).value: r for r in range(2, ws.max_row + 1) if ws.cell(row=r, column=kcol).value}
    first_run = "schema_version" not in rows   # DEF-R2-01：初始值覆寫只在首次遷移
    for u in (schema["settings"]["update"] if first_run else []):
        r = rows.get(u["key"])
        if r is None:
            changes.append({"type": "ERROR", "sheet": "設定", "detail": f"缺少設定 {u['key']}"})
            continue
        old = ws.cell(row=r, column=vcol).value
        if str(old) != u["value"]:
            changes.append({"type": "update_setting", "key": u["key"], "old": old, "new": u["value"], "reason": u["reason"]})
            if apply:
                ws.cell(row=r, column=vcol, value=u["value"])
    for a in schema["settings"]["add"]:
        if a["key"] in rows:
            continue
        changes.append({"type": "add_setting", "key": a["key"], "value": a["value"]})
        if apply:
            ws.append([a["key"], a["value"], a["note"]])
            rows[a["key"]] = ws.max_row
    # 4. 範例列移除（由下往上）
    for rr in schema["remove_example_rows"]:
        ws = wb[rr["sheet"]]
        hdr = headers(ws)
        ci = hdr.index(rr["match_header"]) + 1
        for r in range(ws.max_row, 1, -1):
            v = ws.cell(row=r, column=ci).value
            if isinstance(v, str) and rr["contains"] in v:
                first = ws.cell(row=r, column=1).value
                changes.append({"type": "remove_example_row", "sheet": rr["sheet"], "row": r, "first_cell": first})
                if apply:
                    ws.delete_rows(r, 1)
    return changes


def verify(wb, template_wb, schema):
    """結構驗證：回傳 (results, ok)。每項為 dict(check, expected, actual, result)。"""
    res = []

    def add(check, expected, actual):
        res.append({"check": check, "expected": expected, "actual": actual, "result": "PASS" if expected == actual else "FAIL"})

    total = schema["source_template"]["sheet_count"] + len(schema["new_sheets"])
    add("分頁總數", total, len(wb.sheetnames))
    for name in template_wb.sheetnames:
        old = [h for h in headers(template_wb[name]) if h is not None]
        new = [h for h in headers(wb[name]) if h is not None] if name in wb.sheetnames else []
        add(f"{name}：原欄位順序保留", old, new[: len(old)])
        exp_add = schema["existing_sheets"].get(name, {}).get("add_columns", [])
        add(f"{name}：新增欄位", exp_add, new[len(old):])
    for name, spec in schema["new_sheets"].items():
        add(f"{name}：新表欄位", spec["columns"], [h for h in headers(wb[name]) if h is not None] if name in wb.sheetnames else None)
    f_old = snapshot_formulas(template_wb)
    f_new = snapshot_formulas(wb)
    # 範例列移除只發生在無公式的分頁；公式必須逐格相同
    add("公式逐格保留（筆數）", len(f_old), len({k: v for k, v in f_new.items() if k in f_old and f_old[k] == v}))
    ws = wb["設定"]
    kv = {r[0]: r[1] for r in ws.iter_rows(min_row=2, values_only=True) if r and r[0]}
    for u in schema["settings"]["update"]:
        add(f"設定 {u['key']} 存在", True, u["key"] in kv)
    for a in schema["settings"]["add"]:
        add(f"設定 {a['key']} 存在", True, a["key"] in kv)
    for rr in schema["remove_example_rows"]:
        ws = wb[rr["sheet"]]
        ci = headers(ws).index(rr["match_header"]) + 1
        left = sum(1 for r in range(2, ws.max_row + 1) if isinstance(ws.cell(row=r, column=ci).value, str) and rr["contains"] in ws.cell(row=r, column=ci).value)
        add(f"{rr['sheet']}：範例列已移除", 0, left)
    # 每格長度（Google 試算表匯入單格 50000 字元會被移除；本專案上限 30000）
    limit = int(kv.get("cell_char_limit") or 30000)
    longest = max((len(str(c.value)) for w in wb.worksheets for row in w.iter_rows() for c in row if c.value is not None), default=0)
    add(f"最長儲存格字元數 ≤ {limit}", True, longest <= limit)
    return res, all(r["result"] == "PASS" for r in res)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--template", required=True)
    ap.add_argument("--out")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--report")
    ap.add_argument("--verify")
    a = ap.parse_args()
    schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    actual = sha256(a.template)
    if actual != schema["source_template"]["sha256"]:
        print(json.dumps({"verdict": "RED", "reason": "範本雜湊不符", "expected": schema["source_template"]["sha256"], "actual": actual}, ensure_ascii=False))
        return 2
    tpl = openpyxl.load_workbook(a.template)
    if a.verify:
        wb = openpyxl.load_workbook(a.verify)
        res, ok = verify(wb, tpl, schema)
        print(json.dumps({"verdict": "PASS" if ok else "FAIL", "results": res}, ensure_ascii=False, indent=1))
        return 0 if ok else 1
    wb = openpyxl.load_workbook(a.template)
    changes = migrate(wb, schema, apply=not a.dry_run)
    errors = [c for c in changes if c["type"] == "ERROR"]
    summary = {}
    for c in changes:
        summary[c["type"]] = summary.get(c["type"], 0) + 1
    report = {"mode": "dry-run" if a.dry_run else "apply", "template_sha256": actual, "schema_version": schema["schema_version"], "summary": summary, "errors": errors, "changes": changes}
    if not a.dry_run and not errors:
        wb.save(a.out)
        # 重跑冪等性：對輸出再跑一次，必須零變更
        again = migrate(openpyxl.load_workbook(a.out), schema, apply=False)
        report["rerun_changes"] = len(again)
        report["output_sha256"] = sha256(a.out)
    if a.report:
        Path(a.report).write_text(json.dumps(report, ensure_ascii=False, indent=1, default=str), encoding="utf-8")
    print(json.dumps({k: report[k] for k in report if k != "changes"}, ensure_ascii=False, indent=1, default=str))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
