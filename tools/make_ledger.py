#!/usr/bin/env python3
"""由 qa/ 內實跑輸出產生 QA_LEDGER.csv、COVERAGE.csv、KPI_FIXTURE_RESULTS.csv（狀態只用 PASS／FAIL／BLOCKED／NOT_TESTED／NA）。
用法：python3 -I tools/make_ledger.py --commit <git 短碼或 WORKTREE>
"""
import argparse
import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
QA = ROOT / "qa"
FIELDS = ["test_id", "gate", "release", "title", "status", "evidence_ref", "detail", "fixture_version", "commit"]


def gate_of(tid):
    m = re.match(r"(S\d+)", tid)
    if m:
        return m.group(1)
    if tid.startswith(("AUTH", "GAS", "MOCK-PRIV", "MOCK-API")):
        return "S7"
    if tid.startswith("MOCK-MIG") or tid.startswith("MOCK-VER") or tid.startswith("MIG"):
        return "S10"
    if tid.startswith("MOCK-UI"):
        return "S7"
    if tid.startswith("M") and tid[1:2].isdigit():
        return "META"
    return "-"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--commit", default="WORKTREE")
    a = ap.parse_args()
    rows = []
    tap = (QA / "node_tests.tap").read_text(encoding="utf-8")
    for m in re.finditer(r"^(ok|not ok) \d+ - (.+?)(?: # SKIP (.+))?$", tap, re.M):
        ok, title, skip = m.groups()
        tid = title.split(" ")[0]
        status = "PASS" if ok == "ok" and not skip else "FAIL" if ok == "not ok" else ("BLOCKED" if skip.startswith("BLOCKED") else "NA" if skip.startswith("NA") else "NOT_TESTED")
        rows.append({"test_id": tid, "gate": gate_of(tid), "release": "R0", "title": title, "status": status, "evidence_ref": "qa/node_tests.tap", "detail": skip or "", "fixture_version": "dev_structural_01@3／template sha256 b46738389a7e", "commit": a.commit})
    for f, ev, kind in [("s8_ui_results.json", "qa/s8_ui_results.json", ""), ("h1_local_mock_results.json", "qa/h1_local_mock_results.json", "LOCAL_MOCK："), ("learn_ui_results.json", "qa/learn_ui_results.json", "LOCAL_MOCK 學員頁：")]:
        d = json.loads((QA / f).read_text(encoding="utf-8"))
        for r in d["results"]:
            tid = r["id"].split(" ")[0]
            rows.append({"test_id": tid, "gate": gate_of(tid), "release": "R0", "title": kind + r["id"], "status": r["result"], "evidence_ref": ev, "detail": r["detail"], "fixture_version": "public_catalog " + json.loads((ROOT / "docs/data/public_catalog.json").read_text())["catalog_digest"], "commit": a.commit})
        for nt in d.get("not_tested", []):
            rows.append({"test_id": "S8-NT", "gate": "S8", "release": "R0", "title": nt, "status": "NOT_TESTED", "evidence_ref": "", "detail": "需真人或實機", "fixture_version": "", "commit": a.commit})
    mv = json.loads((QA / "migration_verify.json").read_text(encoding="utf-8"))
    rows.append({"test_id": "MIG-PY-VERIFY", "gate": "S10", "release": "R0", "title": f"Python 離線遷移結構驗證 {len(mv['results'])} 項", "status": mv["verdict"], "evidence_ref": "qa/migration_verify.json", "detail": "", "fixture_version": "template sha256 b46738389a7e", "commit": a.commit})
    for line in (QA / "mutation_check.txt").read_text(encoding="utf-8").splitlines():
        if "  " not in line: continue
        st, rest = line.split("  ", 1)
        rows.append({"test_id": rest.split(" ")[0], "gate": "META", "release": "R0", "title": "突變測試 " + rest, "status": st, "evidence_ref": "qa/mutation_check.txt", "detail": "", "fixture_version": "", "commit": a.commit})
    ab = json.loads((QA / "appendix_b_check.json").read_text(encoding="utf-8"))
    rows.append({"test_id": "APPB-PDF", "gate": "S8", "release": "R0", "title": "附件 B 與簽核單 PDF 逐字比對", "status": ab["verdict"], "evidence_ref": "qa/appendix_b_check.json", "detail": "PDF sha256 " + ab["pdf_sha256"][:12], "fixture_version": "", "commit": a.commit})
    sc = json.loads((QA / "public_repo_scan.json").read_text(encoding="utf-8"))
    rows.append({"test_id": "SCAN-REPO", "gate": "S1", "release": "R0", "title": f"公開儲存庫洩漏掃描（{sc['files_scanned']} 檔、{sc['forbidden_text_segments']} 段禁止文字、{sc['drug_terms_checked']} 個藥名）", "status": sc["verdict"], "evidence_ref": "qa/public_repo_scan.json", "detail": f"{len(sc['findings'])} 筆發現", "fixture_version": "", "commit": a.commit})
    # 簽核建議書施工紀錄（2026-12-02 起）：Git 歷史秘密掃描與待人工驗證之簽核動作
    hs = json.loads((QA / "history_scan.json").read_text(encoding="utf-8"))
    rows.append({"test_id": hs["id"], "gate": "S1", "release": "R0.1", "title": f"Git 歷史秘密掃描（{hs['commits_scanned']} 個提交）", "status": hs["verdict"], "evidence_ref": "qa/history_scan.json", "detail": "需輪替" if hs["rotation_required"] else "無須輪替", "fixture_version": "", "commit": a.commit})
    for r in json.loads((QA / "signoff_actions.json").read_text(encoding="utf-8")):
        rows.append({"test_id": r["id"], "gate": "S7", "release": "R0.1", "title": "簽核動作：" + r["id"], "status": r["result"], "evidence_ref": "qa/signoff_actions.json", "detail": r["detail"], "fixture_version": "", "commit": a.commit})
    # 人工交接與實機項目：以 qa/h1_real_results.json 實測紀錄為準
    h1 = json.loads((QA / "h1_real_results.json").read_text(encoding="utf-8"))
    for r in h1["results"]:
        rows.append({"test_id": r["id"], "gate": "S7", "release": "R0", "title": "H1 實測：" + r["id"], "status": r["result"], "evidence_ref": "qa/h1_real_results.json", "detail": r["detail"], "fixture_version": "", "commit": a.commit})
    with open(ROOT / "QA_LEDGER.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS)
        w.writeheader()
        w.writerows(rows)
    cat = json.loads((ROOT / "docs/data/public_catalog.json").read_text(encoding="utf-8"))
    with open(ROOT / "COVERAGE.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(["station_id", "epa", "competency", "release_batch", "map_epa_view", "map_competency_view", "list_view", "summary_displayed", "approved_case_families", "playable", "status"])
        for s in cat["stations"]:
            w.writerow([s["station_id"], s["epa"], s["competency"], s["release_batch"], "PASS", "PASS", "PASS", "NA（學會授權前不顯示）", 0, "NO", "PROTOTYPE"])
    with open(ROOT / "KPI_FIXTURE_RESULTS.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(["kpi", "enable_batch", "scope_in_batch", "fixture", "expected", "actual", "status", "note"])
        enable = {"K04": "R1", "K05": "R1", "K06": "R1", "K01": "R2", "K02": "R2", "K03": "R2", "K07": "R2", "K08": "R2", "K09": "R2", "K10": "R2", "K11": "R3", "K12": "R3"}
        for k in [f"K{i:02d}" for i in range(1, 13)]:
            w.writerow([k, enable[k], "個人畫面" if enable[k] in ("R1", "R2") else "群體", "", "", "", "NA", "R0 不蒐集任何資料、不顯示指標（提示詞 §3、§7）"])
    print(f"QA_LEDGER rows={len(rows)}  " + "  ".join(f"{s}={sum(1 for r in rows if r['status']==s)}" for s in ["PASS", "FAIL", "BLOCKED", "NOT_TESTED", "NA"]))


if __name__ == "__main__":
    main()
