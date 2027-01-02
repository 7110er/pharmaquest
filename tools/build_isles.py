#!/usr/bin/env python3
"""紙島字型子集：只留網頁、關卡與後端訊息用得到的字，輸出 docs/assets/fonts/*.woff2。

用法：python3 -I tools/build_isles.py --chars <文字檔> --ttf <ttf 資料夾> --out docs/assets/fonts
- 字集與原始字型都沒變就不重做（fonts.json 記指紋），輸出可重現（不寫入建置時間）。
"""
import argparse
import hashlib
import json
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

NAMES = ("N9", "N5", "IA", "DG")
sha = lambda b: hashlib.sha256(b).hexdigest()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--chars", required=True)
    ap.add_argument("--ttf", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    chars = {ord(c) for c in Path(a.chars).read_text(encoding="utf-8")} | set(range(32, 127))
    chars = {c for c in chars if c > 31}
    man_path = out / "fonts.json"
    src = {n: sha((Path(a.ttf) / f"{n}.ttf").read_bytes()) for n in NAMES}
    key = sha(json.dumps([sorted(chars), src]).encode())
    if man_path.exists():
        old = json.loads(man_path.read_text(encoding="utf-8"))
        if old.get("stamp") == key and all((out / f"{n}.woff2").exists() and sha((out / f"{n}.woff2").read_bytes()) == old["files"].get(n) for n in NAMES):
            print(json.dumps({"fonts": "unchanged"}))
            return
    files, missing = {}, {}
    for n in NAMES:
        f = TTFont(Path(a.ttf) / f"{n}.ttf", recalcTimestamp=False)
        cmap = set(f.getBestCmap())
        want = {c for c in chars if c < 127} if n == "DG" else chars
        o = subset.Options()
        o.layout_features = []
        o.hinting = False
        s = subset.Subsetter(o)
        s.populate(unicodes=want & cmap)
        s.subset(f)
        f.flavor = "woff2"
        p = out / f"{n}.woff2"
        f.save(p)
        files[n] = sha(p.read_bytes())
        missing[n] = "".join(chr(c) for c in sorted(want - cmap) if c > 127)
    man_path.write_text(json.dumps({"stamp": key, "files": files, "missing": missing}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(json.dumps({"fonts": "built", "kb": {n: (out / f"{n}.woff2").stat().st_size // 1024 for n in NAMES}, "missing": {k: v for k, v in missing.items() if v}}, ensure_ascii=False))


if __name__ == "__main__":
    main()
