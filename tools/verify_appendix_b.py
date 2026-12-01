#!/usr/bin/env python3
"""附件 B 逐字比對：docs/data/appendix_b.json ↔ 簽核單 PDF（pdftotext 抽字）。

用法：python3 -I tools/verify_appendix_b.py --pdf <簽核單原文.pdf> [--out <報告.json>]
比對規則：PDF 的換行屬排版斷行，比對前移除換行與行首尾空白；其餘每個字元（含全形標點、半形空白）必須相同。
"""
import argparse
import hashlib
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pdf", required=True)
    ap.add_argument("--out")
    a = ap.parse_args()
    raw = subprocess.run(["pdftotext", a.pdf, "-"], check=True, capture_output=True, text=True).stdout
    start = raw.index("附件 B：用途與免責聲明")
    end = raw.index("顯示位置：", start)
    lines = raw[start:end].split("\n")[1:]
    pdf_title = lines[0].strip()
    pdf_body = "".join(l.strip() for l in lines[1:] if l.strip())
    data = json.loads((ROOT / "docs/data/appendix_b.json").read_text(encoding="utf-8"))
    site_body = "".join(data["items"])
    checks = [
        {"check": "標題逐字相同", "pdf": pdf_title, "site": data["title"], "result": "PASS" if pdf_title == data["title"] else "FAIL"},
        {"check": "6 點內文逐字相同（去除排版換行）", "pdf_sha256": hashlib.sha256(pdf_body.encode()).hexdigest(), "site_sha256": hashlib.sha256(site_body.encode()).hexdigest(), "chars": len(pdf_body), "result": "PASS" if pdf_body == site_body else "FAIL"},
        {"check": "共 6 點且依序以「1. 」至「6. 」開頭", "result": "PASS" if [i[:3] for i in data["items"]] == [f"{n}. " for n in range(1, 7)] else "FAIL"},
    ]
    if pdf_body != site_body:
        i = next((k for k in range(min(len(pdf_body), len(site_body))) if pdf_body[k] != site_body[k]), None)
        checks[1]["first_diff_at"] = i
        checks[1]["pdf_context"] = pdf_body[max(0, (i or 0) - 10):(i or 0) + 10]
        checks[1]["site_context"] = site_body[max(0, (i or 0) - 10):(i or 0) + 10]
    rep = {"pdf_sha256": hashlib.sha256(Path(a.pdf).read_bytes()).hexdigest(), "checks": checks, "verdict": "PASS" if all(c["result"] == "PASS" for c in checks) else "FAIL"}
    s = json.dumps(rep, ensure_ascii=False, indent=1)
    if a.out:
        Path(a.out).write_text(s, encoding="utf-8")
    print(s)
    return 0 if rep["verdict"] == "PASS" else 1


if __name__ == "__main__":
    sys.exit(main())
