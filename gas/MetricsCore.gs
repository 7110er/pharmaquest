/*
 * 指標核心（K01–K12）純函式：不呼叫 Apps Script 服務，可在 Node 測試。
 * 依據：藍圖 R0.1→R3 §7、RQ-051～056；附件 E 定義未取得原文者，以本檔 metric_version 'R3-local-1' 標示為本站近似定義。
 * 原則：
 *   - 每張卡帶 metric_version、as_of、期間、單位、分子、分母、distinct_n、狀態（NO_DATA／NOT_ENABLED／IMMATURE／SUPPRESSED／STALE／VALID）；0 不是缺資料
 *   - 群體卡不同人數 < 門檻（預設 10）即抑制，且做互補抑制（同一組切面只抑制一格時，再抑制次小格），防止相減反推（RQ-055）
 *   - 不做個人排名；不輸出 person_id；前端只拿到抑制後的值
 */
var PQMetricsCore = (function () {
  'use strict';
  var VERSION = 'R3-local-1';
  var DAY = 86400000;

  function uniq(a) { var o = {}; a.forEach(function (x) { o[x] = 1; }); return Object.keys(o).length; }

  function card(id, title, unit, num, den, distinctN, meta, status) {
    var st = status || (den > 0 ? 'VALID' : 'NO_DATA');
    return { id: id, title: title, unit: unit, numerator: num, denominator: den, distinct_n: distinctN, value: st === 'VALID' && den ? num / den : null,
      status: st, metric_version: VERSION, as_of: meta.as_of, period: meta.period };
  }

  // 抑制：先依門檻，再做互補抑制（同組只剩一格被抑制時，補抑制 distinct_n 次小的格）
  function suppress(cards, threshold) {
    var th = Number(threshold || 10);
    cards.forEach(function (c) { if (c.status === 'VALID' && c.distinct_n < th) { c.status = 'SUPPRESSED'; c.numerator = null; c.denominator = null; c.value = null; } });
    var groups = {};
    cards.forEach(function (c) { var g = c.group || c.id; (groups[g] = groups[g] || []).push(c); });
    Object.keys(groups).forEach(function (g) {
      var cs = groups[g];
      if (cs.length < 2) return;
      var sup = cs.filter(function (c) { return c.status === 'SUPPRESSED'; });
      if (sup.length !== 1) return;
      var rest = cs.filter(function (c) { return c.status === 'VALID'; }).sort(function (a, b) { return a.distinct_n - b.distinct_n; });
      if (rest.length) { var c = rest[0]; c.status = 'SUPPRESSED'; c.numerator = null; c.denominator = null; c.value = null; c.complementary = true; }
    });
    return cards;
  }

  // 每人每病例只取第一次（未見挑戰本來就只允許一次；練習取首次以免重做灌水）
  function firstPer(list) {
    var seen = {}, out = [];
    list.slice().sort(function (a, b) { return a.at - b.at; }).forEach(function (a) { var k = a.person_id + '|' + a.case_key; if (!seen[k]) { seen[k] = 1; out.push(a); } });
    return out;
  }

  function org(input) {
    var now = input.now, th = input.threshold || 10, days = input.period_days || 90;
    var from = now - days * DAY;
    var meta = { as_of: new Date(now).toISOString(), period: new Date(from).toISOString().slice(0, 10) + '～' + new Date(now).toISOString().slice(0, 10) };
    var att = (input.attempts || []).filter(function (a) { return a.at >= from && a.at <= now; });
    var cards = [];
    var push = function (c, group) { c.group = group; cards.push(c); return c; };

    // K01 未見安全表現：未見挑戰首次作答中，無重大錯誤者；遷移（同站不同家族）與保留（同家族）分列
    var un = firstPer(att.filter(function (a) { return a.purpose === 'UNSEEN'; }));
    ['same_station', 'same_family'].forEach(function (t) {
      var r = un.filter(function (a) { return a.contrast_type === t; });
      push(card('K01-' + (t === 'same_station' ? '遷移' : '保留'), '未見挑戰無重大錯誤（' + (t === 'same_station' ? '同站不同家族' : '同家族') + '）', '比例',
        r.filter(function (a) { return !a.critical; }).length, r.length, uniq(r.map(function (a) { return a.person_id; })), meta), 'K01');
    });
    // K02 未見挑戰完成全部必要行動，同上分列
    ['same_station', 'same_family'].forEach(function (t) {
      var r = un.filter(function (a) { return a.contrast_type === t; });
      push(card('K02-' + (t === 'same_station' ? '遷移' : '保留'), '未見挑戰完成全部必要行動（' + (t === 'same_station' ? '同站不同家族' : '同家族') + '）', '比例',
        r.filter(function (a) { return a.result === 'PASS'; }).length, r.length, uniq(r.map(function (a) { return a.person_id; })), meta), 'K02');
    });
    // K03 重大安全機會：有重大錯誤規準之病例的作答＝機會；觸發重大錯誤＝例次（伺服器重播；不含前端）
    var opp = att.filter(function (a) { return a.has_critical_rule; });
    push(card('K03', '重大錯誤例次／重大安全機會', '每次作答', opp.filter(function (a) { return a.critical; }).length, opp.length, uniq(opp.map(function (a) { return a.person_id; })), meta), 'K03');
    // K04 機構：期間內有作答者中，至少完成一站者
    var active = uniq(att.map(function (a) { return a.person_id; }));
    var passers = uniq(att.filter(function (a) { return a.result === 'PASS'; }).map(function (a) { return a.person_id; }));
    push(card('K04', '至少完成一個學習站的人', '人', passers, active, active, meta), 'K04');
    // K05 首次送出滿 14 日之（人×病例）中，14 日內達成 PASS
    var byPC = {};
    (input.attempts || []).forEach(function (a) { var k = a.person_id + '|' + a.case_key; (byPC[k] = byPC[k] || []).push(a); });
    var mat = 0, ok = 0, matP = {};
    Object.keys(byPC).forEach(function (k) {
      var l = byPC[k].sort(function (x, y) { return x.at - y.at; });
      if (l[0].at < from || now - l[0].at < 14 * DAY || l[0].purpose === 'UNSEEN') return;
      mat++; matP[l[0].person_id] = 1;
      if (l.some(function (a) { return a.result === 'PASS' && a.at - l[0].at <= 14 * DAY; })) ok++;
    });
    push(card('K05', '14 日內完成（成熟者）', '比例', ok, mat, Object.keys(matP).length, meta, mat ? null : (Object.keys(byPC).length ? 'IMMATURE' : 'NO_DATA')), 'K05');
    // K06 首次登入滿 7 日者，第 2–7 天回訪
    var coh = (input.persons || []).filter(function (p) { return p.first_login && p.first_login >= from && now - p.first_login >= 7 * DAY; });
    var back = coh.filter(function (p) { return (input.sessions || []).some(function (s) { if (s.person_id !== p.person_id) return false; var d = Math.floor((s.at - p.first_login) / DAY); return d >= 1 && d <= 6; }); }).length;
    push(card('K06', '第 2–7 天回訪（成熟世代）', '比例', back, coh.length, coh.length, meta, coh.length ? null : ((input.persons || []).length ? 'IMMATURE' : 'NO_DATA')), 'K06');
    // K07／K08 教師劇場（錨點符合不是評分者一致性）
    var ta = (input.theater || []).filter(function (t) { return t.at >= from; });
    var tp = uniq(ta.map(function (t) { return t.person_id; }));
    push(card('K07', '督導判斷落在可接受集合', '比例', ta.filter(function (t) { return t.in_set; }).length, ta.length, tp, meta), 'K07');
    ['高於', '低於', '集合缺口', '危險高估'].forEach(function (d) {
      push(card('K08-' + d, '督導判斷' + d, '比例', ta.filter(function (t) { return d === '危險高估' ? t.danger : t.direction === d; }).length, ta.length, tp, meta), 'K08');
    });
    // K09 回饋四要素自評（自評，不是實際回饋品質）
    var fbSum = ta.reduce(function (m, t) { return m + Number(t.fb || 0); }, 0);
    push(card('K09', '回饋四要素自評平均（滿分 4）', '平均要素數', fbSum, ta.length, tp, meta), 'K09');
    // K10 任務卡閉環：到期者中已回報（自填，不是 WBA）
    var tc = (input.tasks || []).filter(function (t) { return t.due_at <= now && t.due_at >= from; });
    push(card('K10', '到期任務卡已回報', '比例', tc.filter(function (t) { return t.status === '已回報'; }).length, tc.length, uniq(tc.map(function (t) { return t.person_id; })), meta), 'K10');
    suppress(cards, th);
    return { cards: cards, threshold: th, metric_version: VERSION, period: meta.period, as_of: meta.as_of };
  }

  // 營運：K11 內容健康、K12 後端呼叫健康（不是全站可用性；不需抑制，因不含個人）
  function platform(input) {
    var now = input.now;
    var meta = { as_of: new Date(now).toISOString(), period: '最近 30 日' };
    var cs = input.cases || [];
    var stale = cs.filter(function (c) { return c.review_due && c.review_due < now && /已發布/.test(c.status); }).length;
    var pub = cs.filter(function (c) { return /已發布/.test(c.status); }).length;
    var svc = (input.svc || []).filter(function (r) { return r.day >= new Date(now - 30 * DAY).toISOString().slice(0, 10); });
    var req = svc.reduce(function (m, r) { return m + Number(r.request_count || 0); }, 0);
    var sysErr = svc.reduce(function (m, r) { return m + Number(r.system_error_count || 0); }, 0);
    var hist = { '<1s': 0, '1-3s': 0, '3-10s': 0, '>10s': 0 };
    svc.forEach(function (r) { var h = {}; try { h = JSON.parse(r.latency_histogram_json || '{}'); } catch (e) { h = {}; } Object.keys(hist).forEach(function (k) { hist[k] += Number(h[k] || 0); }); });
    return {
      k11: { cases_total: cs.length, published: pub, draft: cs.filter(function (c) { return /草稿/.test(c.status); }).length, stale_published: stale,
        card: card('K11', '已發布病例超過複審日', '件', stale, pub, null, meta) },
      k12: { card: card('K12', '到達後端的呼叫中系統錯誤', '比例', sysErr, req, null, meta), latency: hist, days: svc.length },
      metric_version: VERSION, as_of: meta.as_of
    };
  }

  return { VERSION: VERSION, suppress: suppress, org: org, platform: platform };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = PQMetricsCore;
