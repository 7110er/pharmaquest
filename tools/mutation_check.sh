#!/usr/bin/env bash
# 突變測試：故意破壞核心邏輯，對應測試必須轉為失敗；任何一個突變仍全綠即判定 FAIL（假綠）。
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
fail=0
mutate() { # 名稱 檔案 原字串 新字串 測試檔
  local name="$1" file="$2" from="$3" to="$4" tests="$5"
  rm -rf "$TMP/r"; mkdir -p "$TMP/r"; cp -r "$ROOT/engine" "$ROOT/tests" "$ROOT/docs" "$ROOT/schema" "$ROOT/gas" "$TMP/r/"
  python3 -I - "$TMP/r/$file" "$from" "$to" <<'PY'
import sys
p, a, b = sys.argv[1:4]
t = open(p, encoding='utf-8').read()
assert a in t, f'突變點不存在：{a}'
open(p, 'w', encoding='utf-8').write(t.replace(a, b, 1))
PY
  if (cd "$TMP/r" && PQ_TABLES="${PQ_TABLES:-}" node --test $tests > "$TMP/out.txt" 2>&1); then
    echo "FAIL  $name：測試仍全部通過（假綠）"; fail=1
  else
    echo "PASS  $name：$(grep -c '^not ok' "$TMP/out.txt") 項測試轉為失敗"
  fi
}
mutate "M1 守衛恆真" engine/core.js "function evalGuard(g, state) {" "function evalGuard(g, state) { return true;" "engine/test/s5_engine.test.js"
mutate "M2 重大錯誤可被抵銷" engine/core.js "if (out.critical_triggered.length) result = 'FAIL_CRITICAL';" "if (false) result = 'FAIL_CRITICAL';" "engine/test/s5_engine.test.js"
mutate "M3 死路不報錯" engine/core.js "if (!any) errors.push({ code: ERR.DEAD_END" "if (false) errors.push({ code: ERR.DEAD_END" "engine/test/s5_engine.test.js"
mutate "M4 版本不檢查" engine/core.js "if (trace.case_version !== caseDef.version) {" "if (false) {" "engine/test/s5_engine.test.js"
mutate "M5 Level 分布不檢查" engine/catalog.js "if ((levelCount[lv] || 0) !== EXPECT.levels[lv]) E(" "if (false) E(" "tests/s1_s2_catalog.test.js"
mutate "M6 洩漏偵測失效" engine/catalog.js "text.indexOf(v) >= 0) leaks.push" "false) leaks.push" "tests/s1_s2_catalog.test.js"
mutate "M7 nonce 不檢查" gas/AuthCore.gs "nonce: typeof c.nonce === 'string' && hashFn(c.nonce) === expected.nonce_hash," "nonce: true," "tests/auth_gas.test.js"
mutate "M8 已用 state 可重用" gas/AuthCore.gs "if (record.used_at) return 'ERR_STATE_USED';" "" "tests/auth_gas.test.js"
mutate "M9 瀏覽器版核心與 GAS 版不一致" docs/engine/core.js "var ENGINE_VERSION = '0.1.0';" "var ENGINE_VERSION = '0.1.1';" "tests/auth_gas.test.js"
exit $fail
