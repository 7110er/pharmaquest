#!/usr/bin/env python3
"""公開儲存庫洩漏掃描（R0 驗收：無答案、病例 JSON、規準、個資、金鑰、公版原文）。

用法：python3 -I tools/scan_public_repo.py --repo <儲存庫根> --tables <儲存庫外 tables.json> [--cases <儲存庫外病例審查單.md>] [--out <報告.json>]
- 掃描 git 追蹤中的檔案與工作目錄所有檔案（排除 .git）。
- --tables：比對公版原文、自撰摘要、站點設計稿（≥ 6 字）是否出現在任何檔案。
- --cases：自病例審查單抽出藥名與病例代號，確認未出現在儲存庫。
"""
import argparse
import json
import re
import sys
from pathlib import Path

SECRET_PATTERNS = {
    "google_client_secret": re.compile(r"GOCSPX-[A-Za-z0-9_-]{10,}"),
    "private_key": re.compile(r"-----BEGIN (RSA |EC )?PRIVATE KEY-----"),
    "google_api_key": re.compile(r"AIza[0-9A-Za-z_-]{35}"),
    "oauth_access_token": re.compile(r"ya29\.[0-9A-Za-z_-]{20,}"),
    "bearer_literal": re.compile(r"Bearer\s+[A-Za-z0-9._-]{30,}"),
    "hex64_assignment": re.compile(r"(?i)(hmac|secret|key)[^\n]{0,20}[:=]\s*['\"][0-9a-f]{64}['\"]"),
    "apps_script_exec_url": re.compile(r"https://script\.google\.com/macros/s/(?!MOCK_)[A-Za-z0-9_-]{30,}/exec"),
}
PII_PATTERNS = {
    "tw_national_id": re.compile(r"\b[A-Z][12]\d{8}\b"),
    "email": re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}"),
    "tw_mobile": re.compile(r"\b09\d{2}-?\d{3}-?\d{3}\b"),
}
EMAIL_ALLOW = {"noreply@anthropic.com", "build@local", "tester@example.com", "7110er@gmail.com"}
BINARY_FORBIDDEN_EXT = {".xlsx", ".xls", ".pdf", ".docx", ".pptx", ".zip"}
DRUG_TERMS = ["apixaban", "eliquis", "heparin", "enoxaparin", "clexane", "metformin", "vancomycin", "ceftriaxone", "warfarin", "rivaroxaban", "dabigatran", "edoxaban"]
# 紙島：私人檔不推上公開儲存庫（.gitignore 已排除，由 tools/scan_isles.mjs 檢查有沒有外洩）；網站檔含一個示範站與搜尋詞，藥名屬預期內容
ISLES_PRIVATE = {"gas/SimCore.gs", "gas/PackAssets.gs"} | {f"gas/PackAssets{i}.gs" for i in range(1, 9)}
ISLES_CLINICAL_OK = {"docs/assets/isles.js"}
H1_TOOL_FILES = {"connect.html", "connect.js"}
CASE_IDS = re.compile(r"\bF0[1-9](?:-V\d|-EV)?\b")


def files(root):
    for p in sorted(root.rglob("*")):
        if ".git" in p.parts or not p.is_file():
            continue
        rel = p.relative_to(root).as_posix()
        if rel in ISLES_PRIVATE or rel.startswith("private/"):
            continue
        yield p


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", required=True)
    ap.add_argument("--tables", required=True)
    ap.add_argument("--cases")
    ap.add_argument("--out")
    a = ap.parse_args()
    root = Path(a.repo).resolve()
    tables = json.loads(Path(a.tables).read_text(encoding="utf-8"))["tables"]
    schema = json.loads((root / "schema/console_schema_v0.6.json").read_text(encoding="utf-8"))
    forbidden_headers = schema["public_dto_whitelist"]["forbidden_source_headers"]
    forbidden = set()
    for rows in tables.values():
        for r in rows:
            for h in forbidden_headers:
                v = r.get(h)
                v = "" if v is None else str(v).strip()
                if len(v) >= 6 and v != "公版未列" and not re.fullmatch(r"(E\d-[A-Z]+\d?[,、\s]*)+", v):
                    forbidden.add((h, v))
    drug_terms = list(DRUG_TERMS)
    if a.cases:
        txt = Path(a.cases).read_text(encoding="utf-8")
        for m in re.findall(r"\b([a-z]{6,}(?:mab|pine|pril|sartan|olol|statin|parin|xaban|mycin|floxacin|azole|cillin|cef[a-z]+))\b", txt.lower()):
            if m not in drug_terms:
                drug_terms.append(m)
    findings = []
    scanned = 0
    for p in files(root):
        rel = p.relative_to(root).as_posix()
        if rel == "qa/public_repo_scan.json":
            continue  # 掃描自身的輸出（含上一輪發現的片段）不列入
        scanned += 1
        if p.suffix.lower() in BINARY_FORBIDDEN_EXT:
            findings.append({"file": rel, "type": "forbidden_binary", "detail": p.suffix})
            continue
        try:
            text = p.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            if p.suffix.lower() in {".png", ".svg", ".ico"} or (p.suffix.lower() == ".woff2" and rel.startswith("docs/assets/fonts/")):
                continue
            findings.append({"file": rel, "type": "unreadable_binary", "detail": p.suffix})
            continue
        for name, rx in SECRET_PATTERNS.items():
            if name == "apps_script_exec_url" and rel == "docs/data/site_config.json":  # 正式與試玩（副本控制台）兩個後端網址
                continue  # 學員練習頁必須知道後端網址；網址本身不是秘密（未開放前一律回 ERR_NOT_AVAILABLE）。只允許出現在這一個檔案
            for m in rx.finditer(text):
                findings.append({"file": rel, "type": "secret:" + name, "detail": m.group(0)[:24] + "…"})
        for name, rx in PII_PATTERNS.items():
            for m in rx.finditer(text):
                if name == "email" and m.group(0) in EMAIL_ALLOW:
                    continue
                findings.append({"file": rel, "type": "pii:" + name, "detail": m.group(0)})
        low = text.lower()
        for d in drug_terms:
            if d in low and rel not in ISLES_CLINICAL_OK:
                findings.append({"file": rel, "type": "clinical_term", "detail": d})
        # 本掃描工具本身列出病例代號樣式，不算
        if rel != "tools/scan_public_repo.py":
            for m in CASE_IDS.finditer(text):
                findings.append({"file": rel, "type": "case_id", "detail": m.group(0)})
        for h, v in forbidden:
            if v in text:
                findings.append({"file": rel, "type": "source_text:" + h, "detail": v[:24]})
    # 簽核 A2：H1 測試工具不得回到公開儲存庫（任何路徑）；docs/ 不得呼叫探針動作
    for p in files(root):
        rel = p.relative_to(root).as_posix()
        if p.name in H1_TOOL_FILES:
            findings.append({"file": rel, "type": "h1_tool_in_public_repo", "detail": p.name})
        elif rel.startswith("docs/") and p.suffix.lower() in {".html", ".js"}:
            if "authProbe" in p.read_text(encoding="utf-8", errors="ignore"):
                findings.append({"file": rel, "type": "h1_probe_call_in_docs", "detail": "authProbe"})
    # 掃描工具自身包含藥名清單，屬偵測規則，不算外洩
    findings = [f for f in findings if not (f["file"] == "tools/scan_public_repo.py" and f["type"] in ("clinical_term", "pii:email"))]
    report = {"repo": str(root), "files_scanned": scanned, "forbidden_text_segments": len(forbidden), "drug_terms_checked": len(drug_terms), "findings": findings, "verdict": "PASS" if not findings else "FAIL"}
    out = json.dumps(report, ensure_ascii=False, indent=1)
    if a.out:
        Path(a.out).write_text(out, encoding="utf-8")
    print(json.dumps({k: report[k] for k in ("files_scanned", "forbidden_text_segments", "drug_terms_checked", "verdict")}, ensure_ascii=False), file=sys.stderr)
    for f in findings[:40]:
        print(f, file=sys.stderr)
    return 0 if not findings else 1


if __name__ == "__main__":
    sys.exit(main())
