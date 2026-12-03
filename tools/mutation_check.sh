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
  if (cd "$TMP/r" && PQ_TABLES="${PQ_TABLES:-}" PQ_TEMPLATE_VALUES="${PQ_TEMPLATE_VALUES:-}" node --test $tests > "$TMP/out.txt" 2>&1); then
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
# R1 學員端：閘門、雙審、邀請碼一次性、閒置逾時、伺服器重播計分（PQ_TEMPLATE_VALUES 未提供時 r1 測試會跳過而誤判假綠，故先檢查）
if [ -z "${PQ_TEMPLATE_VALUES:-}" ]; then echo "FAIL  M10–M14：未提供 PQ_TEMPLATE_VALUES，無法驗證"; fail=1; else
mutate "M10 上線閘門恆開" gas/LearnerCore.gs "return { open: unmet.length === 0," "return { open: true," "tests/r1_learner.test.js"
mutate "M11 審查人可兼作者" gas/LearnerCore.gs "if (names[keys[i]] && names[keys[i]] === names[keys[j]])" "if (false)" "tests/r1_learner.test.js"
mutate "M12 邀請碼可重複使用" gas/Learner.gs "if (String(o.status) !== '未使用') return false;" "" "tests/r1_learner.test.js"
mutate "M13 閒置不逾時" gas/LearnerCore.gs "if (!(last + idle > nowMs)) return 'ERR_SESSION_IDLE';" "" "tests/r1_learner.test.js"
mutate "M14 計分信任呼叫端狀態" engine/core.js "var finalState = rp.state;" "var finalState = given;" "engine/test/r01_counterexamples.test.js"
mutate "M15 保留區病例混入練習清單" gas/Learner.gs "if (reservedPart) { out.reserved[key] = { c: JSON.parse(o['內容JSON']), row: o }; return; }" "" "tests/r2_r3.test.js"
mutate "M16 教師劇場不檢查角色" gas/R2.gs "return /^(教師|管理者)\$/.test(String(who.person['角色'])) ? null :" "return null ||" "tests/r2_r3.test.js"
fi
mutate "M17 群體卡不抑制小樣本" gas/MetricsCore.gs "if (c.status === 'VALID' && c.distinct_n < th)" "if (false)" "tests/metrics_core.test.js"
mutate "M18 星等不看伺服器結果" engine/game.js "var pass = !!score && score.result === 'PASS';" "var pass = true;" "engine/test/game.test.js"
mutate "M19 授權名單不檢查狀態" gas/Learner.gs "    if (String(o['狀態']).trim() !== '啟用') continue;" "" "tests/r2_r3.test.js"
exit $fail
