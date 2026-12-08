/* Lộ trình 0 → 7.0. Q20b (2026-11-29): `#/ielts/plan` = BẢN ĐỒ (nút 3D lượn theo ngày, chặng; F11), `#/ielts/plan/today` = Hôm nay (lối tắt),
   `#/ielts/plan/week` = Dạng danh sách (52 tuần); `#/ielts/plan/road` chuyển sang danh sách (như web). Dữ liệu = data/road.js (content/road/curriculum.json).
   Mô hình: 364 ngày; mỗi ngày ≤ 3 mục. Mục xong = progress.done('road', 'd<ngày>.<số thứ tự>'). Ngày hiện tại = ngày đầu tiên (từ ngày bắt đầu)
   chưa "qua": 1 ngày qua ngay khi mọi mục bắt buộc xong → ngày sau mở liền (Q35, học vượt; bỏ luật 1 ngày thật = 1 ngày học). Tốc độ 12/9/6 tháng (pace) chỉ đặt mục tiêu mỗi ngày.
   Ngày bắt đầu suy ra từ band tự khai ở khảo sát (ep-demo:s1-account:survey.current).
   Kịch bản chụp ảnh (không đụng engine): sc=first|mid|part|done|all|rest|check|survey|nosurvey|end ; open=<số tuần> (mở tuần ở màn Lộ trình).
   Màn làm bài: mục có màn thật (từ vựng, ngữ pháp…) dùng màn đó; mục còn lại dùng màn rút gọn của road.js (EP.road.take). Xong → r:finish → về Hôm nay. */
(function () {
  'use strict';
  var KMAP = { pronunciation: 'pron', grammar: 'grammar', vocab_new: 'vocab_new', vocab_review: 'vocab_review', reading: 'reading', listening: 'listening',
    speaking: 'speaking_p1', speaking_p1: 'speaking_p1', mistake_log: 'error_log', shadowing: 'shadowing', writing_task1: 'writing_t1', writing_task2: 'writing_t2',
    weekly_check: 'weekly_check', grammar_check: 'grammar_check', foundation_check: 'foundation_check', listening_graded: 'listening_lv', reading_graded: 'reading_lv',
    question_type_lesson: 'qtype_lesson', writing_sentence: 'writing_sentence', writing_paragraph: 'writing_paragraph', writing_rewrite: 'writing_sentence',
    milestone_check: 'milestone', dictation: 'dictation' };
  var CHECK = { weekly_check: 1, foundation_check: 1, milestone_check: 1, grammar_check: 1 };
  var REVIEW = { vocab_review: 1, mistake_log: 1 };
  window.ICONS = window.ICONS || {};
  window.ICONS.trend = window.ICONS.trend || '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>';
  var ui = { open: null, hash: null };
  var CUR = null;   // dữ liệu đã nạp

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function eng() { return EP.engine; }
  function survey() { try { return JSON.parse(localStorage.getItem('ep-demo:s1-account:survey')) || null; } catch (e) { return null; } }
  function selfBand() { var s = survey(), n = s && s.current ? parseFloat(s.current) : NaN; return n >= 4 ? n : null; }
  // Band tự khai → chặng bắt đầu (36 chặng): < 4 hoặc không nhớ → 1; 4.0 → 5 (qua Tiền IELTS); 4.5 → 8; 5.0 → 15 (sau Mốc 1); 5.5 → 21; 6.0 → 27 (sau Mốc 2); ≥ 6.5 → 32
  function startUnit(b) { return b == null ? 1 : b >= 6.5 ? 32 : b >= 6 ? 27 : b >= 5.5 ? 21 : b >= 5 ? 15 : b >= 4.5 ? 8 : 5; }
  function firstDay(unit) { return CUR.units.filter(function (u) { return u.unit === unit; })[0].first_day; }
  function dayOf(n) { return CUR.days[n - 1] || null; }
  function itemId(day, i) { return 'd' + day + '.' + i; }
  function tierName(code) { return CUR.tiers.filter(function (t) { return t.code === code; })[0].name_vi; }
  function plainTitle(d) { return d.title_vi.replace(/^Ngày \d+ · /, ''); }

  // ── Q35: tốc độ học (12 / 9 / 6 tháng). Số bước dự kiến cộng dồn sau n ngày: ngày 1–7 một bước/ngày, tăng dần tới ngày 30, rồi giữ nhịp r ──
  var PACE_D = { 12: 364, 9: 270, 6: 180 };
  function paceRate(p, n) { var r = 346 / (PACE_D[p] - 18); return n <= 7 ? 1 : n <= 30 ? 1 + (r - 1) * (n - 7) / 23 : r; }
  function paceCum(p, n) { var t = 0; for (var i = 1; i <= n; i++) t += paceRate(p, i); return Math.floor(t + 1e-9); }
  function paceMin(p, n) { return Math.max(1, Math.floor(paceRate(p, Math.max(1, n)) + 1e-9)); }
  function paceName(p) { return p === 12 ? '12 tháng' : p === 9 ? '9 tháng' : '6 tháng'; }
  function savedPace() { try { var v = +localStorage.getItem('ep-demo:ahead:pace'); return PACE_D[v] ? v : 12; } catch (e) { return 12; } }
  function addDays(iso, k) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); }
  function dmy(iso) { return iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4); }
  // So bước đã học (steps) với lịch: n = ngày thứ mấy kể từ ngày học đầu tiên (tính cả hôm nay). Lệch tính theo ngày: so với mốc cuối hôm qua.
  function paceStatus(m) {
    var steps = Math.max(0, m.cur - m.start), n = m.n, eq = 0;
    while (eq < 500 && paceCum(m.pace, eq + 1) <= steps) eq++;   // ngày lịch ứng với số bước đã học
    var diff = n ? eq - (n - (m.reached ? 0 : 1)) : 0, need = Math.max(0, CUR.days_total - m.start + 1), end = 0;
    while (end < 600 && paceCum(m.pace, end + 1) < need) end++;
    end++;
    return { diff: diff, kind: diff > 0 ? 'ahead' : diff < 0 ? 'behind' : 'on', end: addDays(m.todayIso, Math.max(0, end - eq - (m.reached ? 0 : 1))), min: paceMin(m.pace, Math.max(1, n)), target: Math.max(1, Math.round(paceRate(m.pace, Math.max(1, n)))) };
  }
  function dayDiff(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5); }

  // ── Mô hình trạng thái: từ engine (thật) hoặc từ kịch bản sc=… (chụp ảnh) ──
  var SC = {
    first: { start: 1, cur: 1, done: {}, streak: 0, band: false },
    mid: { start: 1, cur: 37, done: { 0: 1 }, streak: 6, band: false },
    part: { start: 1, cur: 37, done: { 0: 1, 1: 1 }, streak: 6, band: false },
    done: { start: 1, cur: 38, done: {}, streak: 7, band: false, today: 1, n: 37 },
    ahead: { start: 1, cur: 49, done: { 0: 1 }, streak: 12, band: false, pace: 6, n: 29, today: 3 },
    behind: { start: 1, cur: 32, done: {}, streak: 0, band: false, pace: 6, n: 27, today: 0 },
    pace6: { start: 1, cur: 44, done: { 0: 1 }, streak: 14, band: false, pace: 6, n: 31, today: 1 },
    all: { start: 1, cur: 38, done: { 0: 1 }, streak: 7, band: false, today: 1, n: 37 },
    rest: { start: 1, cur: 10, done: {}, streak: 9, band: false },
    check: { start: 1, cur: 141, done: {}, streak: 9, band: false },
    survey: { start: 0, cur: 0, done: {}, streak: 0, band: 5.5 },
    nosurvey: { start: 1, cur: 1, done: {}, streak: 0, band: false, nosurvey: true },
    end: { start: 1, cur: 365, done: {}, streak: 31, band: false }
  };
  function model(q) {
    var m = { start: 1, cur: 1, band: null, noSurvey: false, streak: 0, isDone: null, passed: null, pace: savedPace(), n: 0, today: 0, todayIso: '2026-12-03', mastered: {} }, sc = q && SC[q.sc];
    if (q && PACE_D[+q.pace]) m.pace = +q.pace;
    function finish() { m.min = paceMin(m.pace, Math.max(1, m.n)); m.reached = m.today >= m.min; return m; }
    if (sc) {
      var st = sc.band ? firstDay(startUnit(sc.band)) : sc.start;
      m.start = st; m.cur = sc.cur || st; m.band = sc.band || null; m.noSurvey = !!sc.nosurvey; m.streak = sc.streak;
      if (!q.pace && sc.pace) m.pace = sc.pace;
      m.today = sc.today || 0; m.n = sc.n != null ? sc.n : m.cur - m.start + 1;
      if (q.mastered) { m.mastered[+q.mastered] = 1; var mx = unitOf(+q.mastered); if (m.cur <= mx.last_day) m.cur = mx.last_day + 1; }
      m.isDone = function (d, i) { return d === m.cur && !!sc.done[i]; };
      m.passed = function (d) { return d >= m.start && d < m.cur; };
      return finish();
    }
    var E = eng(), b = selfBand(), today = E.today();
    m.todayIso = today;
    m.band = b; m.noSurvey = !survey(); m.start = firstDay(startUnit(b));
    m.isDone = function (d, i) { return E.progress.isDone('road', itemId(d, i)); };
    function reqDone(d) { var dd = dayOf(d); return dd.items.every(function (it, i) { return !it.required || m.isDone(d, i); }); }
    function doneDate(d) { var dd = dayOf(d), best = ''; dd.items.forEach(function (it, i) { var r = E.progress.get('road', itemId(d, i)); if (r && r.date > best) best = r.date; }); return best; }
    m.passed = function (d) { return d >= m.start && reqDone(d); };
    var c = m.start, first = ''; while (c <= CUR.days_total && m.passed(c)) { var dt = doneDate(c); if (dt === today) m.today++; if (dt && (!first || dt < first)) first = dt; c++; }
    m.cur = c; m.streak = E.streak(); m.n = first ? dayDiff(first, today) + 1 : 0;
    return finish();
  }
  function dayState(m, d) {   // done | cur | locked | skipped
    if (d < m.start) return 'skipped';
    if (d < m.cur) return 'done';
    return d === m.cur ? 'cur' : 'locked';
  }
  function counts(m, d) {
    var dd = dayOf(d), n = 0, req = true;
    dd.items.forEach(function (it, i) { var ok = m.isDone(d, i) || d < m.cur && d >= m.start; if (ok) n++; else if (it.required) req = false; });
    return { done: n, total: dd.items.length, req: req, all: n === dd.items.length };
  }

  // ── Màn Hôm nay ──
  function tabs(active, q, A) {
    var keep = q.sc ? '?sc=' + q.sc : '';
    return '<div class="seg r7-tabs" role="tablist"><a class="segb' + (active === 'today' ? ' on' : '') + '" role="tab" aria-selected="' + (active === 'today') + '" href="#/ielts/plan/today' + keep + '">Hôm nay</a>' +
      '<a class="segb' + (active === 'road' ? ' on' : '') + '" role="tab" aria-selected="' + (active === 'road') + '" href="#/ielts/plan' + keep + '">Lộ trình</a></div>';
  }
  function whyLine(m, A) {
    if (m.noSurvey) return '<p class="r7-why">Chưa có khảo sát đầu vào, nên bắt đầu từ bước 1. <a class="r7-lk" href="#/ielts/diagnostic">Làm khảo sát</a></p>';
    if (m.start > 1) return '<p class="r7-why">Bắt đầu từ bước ' + m.start + ' vì bạn khai band ' + (m.band != null ? m.band.toFixed(1) : '') + ': bỏ qua ' + (m.start - 1) + ' bước đã vững.</p>';
    return '';
  }
  function dayTag(d) {
    var kinds = d.items.map(function (i) { return i.kind; });
    if (kinds.some(function (k) { return CHECK[k]; })) return '<span class="chip warn">Kiểm tra</span>';
    if (kinds.every(function (k) { return REVIEW[k]; })) return '<span class="chip mut">Ôn tập</span>';
    return '';
  }
  function weekStrip(m, A) {
    var base = Math.floor((m.cur - 1) / 7) * 7 + 1, dots = '';
    for (var i = 0; i < 7; i++) {
      var d = base + i; if (d > CUR.days_total) break;
      var st = dayState(m, d), c = st === 'cur' ? counts(m, d) : null;
      var cls = st === 'done' || (c && c.req) ? 'ok' : st === 'cur' ? 'now' : st === 'skipped' ? 'skip' : '';
      dots += '<span class="r7-dot ' + cls + '" role="img" aria-label="Bước ' + d + (cls === 'ok' ? ': xong' : cls === 'now' ? ': hôm nay' : st === 'skipped' ? ': bỏ qua' : ': sắp tới') + '"></span>';
    }
    return '<div class="r7-week" aria-label="Tuần này"><span class="r7-cap">Tuần này</span><span class="r7-dots">' + dots + '</span></div>';
  }
  function today(q, A) {
    var m = model(q), ic = A.ic, body;
    if (m.cur > CUR.days_total) {
      body = '<section class="r7-hero r7-end"><span class="r7-ok">' + ic('trophy', 32) + '</span><h1>Bạn đã hoàn thành lộ trình 0 → 7.0</h1><p class="r7-sub">' + CUR.days_total + ' ngày · chuỗi ' + m.streak + ' ngày</p>' +
        '<a class="btn out wide" href="#/ielts/plan' + (q.sc ? '?sc=' + q.sc : '') + '">Xem lộ trình</a></section>';
      return '<div class="page r7">' + tabs('today', q, A) + body + '</div>';
    }
    var d = dayOf(m.cur), c = counts(m, m.cur), ps = paceStatus(m), minutes = d.items.reduce(function (s, i) { return s + i.minutes; }, 0);
    var next = -1; d.items.forEach(function (it, i) { if (next < 0 && !(m.isDone(m.cur, i))) next = i; });
    // 2026-12-08: same order as the web: hero (ring · step · title · items left · streak · Start) → items with a skill icon → pace card → goal → why.
    var KIND = { pronunciation: ['n', 'Shadowing'], grammar: ['p', 'Ngữ pháp'], grammar_check: ['p', 'Ngữ pháp'], vocab_new: ['p', 'Từ vựng'], vocab_review: ['p', 'repeat'], reading: ['r', 'book'], reading_graded: ['r', 'book'], question_type_lesson: ['r', 'book'],
      listening: ['l', 'headphones'], listening_graded: ['l', 'headphones'], dictation: ['l', 'headphones'], shadowing: ['l', 'headphones'], speaking: ['s', 'mic'], speaking_p1: ['s', 'mic'], mistake_log: ['p', 'repeat'],
      writing_task1: ['w', 'pen'], writing_task2: ['w', 'pen'], writing_sentence: ['w', 'pen'], writing_paragraph: ['w', 'pen'], writing_rewrite: ['w', 'pen'], weekly_check: ['a', 'award'], foundation_check: ['a', 'flag'], milestone_check: ['a', 'trophy'] };
    var rows = d.items.map(function (it, i) {
      var ok = m.isDone(m.cur, i), k = KIND[it.kind] || ['p', 'star'];
      return '<li class="r7-it' + (ok ? ' ok' : i === next ? ' next' : '') + '"><span class="r7-ki k-' + k[0] + '" aria-hidden="true">' + ic(k[1], 20) + '</span>' +
        '<span class="r7-nm">' + esc(it.title_vi) + '</span><span class="r7-min">' + it.minutes + ' phút</span><span class="r7-ck" aria-hidden="true">' + (ok ? ic('check', 16) : '') + '</span></li>';
    }).join('');
    var left = d.items.length - c.done, minLeft = d.items.reduce(function (s2, it, i) { return s2 + (m.isDone(m.cur, i) ? 0 : it.minutes); }, 0);
    var pct = d.items.length ? Math.round(c.done / d.items.length * 100) : 0, R = 33, C = 2 * Math.PI * R;
    var ring = '<span class="r7-ring" aria-hidden="true"><svg width="72" height="72" viewBox="0 0 72 72"><circle cx="36" cy="36" r="' + R + '" class="b"/><circle cx="36" cy="36" r="' + R + '" class="f" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct / 100)).toFixed(1) + '"/></svg><b>' + pct + '%</b></span>';
    var go = '<button type="button" class="btn pri r7-go" data-act="r7:start" data-i="' + next + '">' + ic('play', 18) + (m.reached ? 'Học tiếp Bước ' + m.cur : c.done ? 'Làm tiếp' : 'Bắt đầu') + '</button>';
    var hero = '<section class="r7-hero2">' + ring + '<header class="r7-head"><p class="r7-eyebrow">Bước ' + d.day + ' / ' + CUR.days_total + ' · ' + esc(tierName(d.tier)) + '</p><h1>' + esc(plainTitle(d)) + '</h1>' +
      '<p class="r7-sub">' + left + ' mục · ' + minLeft + ' phút</p>' + dayTag(d) + '</header>' + (m.streak > 0 ? '<span class="r7-fl" aria-label="Chuỗi ' + m.streak + ' ngày">' + ic('flame', 18) + m.streak + '</span>' : '<span></span>') + go + '</section>';
    var reached = m.reached ? '<div class="r7-done"><span class="r7-ok">' + ic('check', 24) + '</span><div><b>Đã đạt hôm nay</b><span class="r7-sub">' + ic('flame', 14) + ' Chuỗi ' + m.streak + ' ngày · xong ' + m.today + ' bước</span></div></div>' : '';
    var goal = d.goal_vi ? '<p class="r7-goal">' + esc(d.goal_vi) + '</p>' : '';
    // ≥ 1024: 2 cột (việc hôm nay | chuỗi, tuần, tiến độ); dưới 1024: 1 cột, dải tuần ở cuối
    return '<div class="page r7 r7-today">' + tabs('today', q, A) + '<div class="r7-cols"><div class="r7-main">' + hero + '<ul class="r7-list">' + rows + '</ul>' +
      paceCard(m, ps, A, q) + goal + whyLine(m, A) + reached + weekStrip(m, A) + '</div>' + todaySide(m, d, c, A) + '</div></div>';
  }
  // Q35: thẻ mục tiêu hôm nay theo tốc độ + trạng thái so với lịch (dùng ở Hôm nay; bản đồ dùng chip ở thanh trên)
  function paceStatusText(ps) { return ps.kind === 'ahead' ? 'Đi trước ' + ps.diff + ' ngày' : ps.kind === 'behind' ? 'Chậm ' + (-ps.diff) + ' ngày' : 'Đúng tiến độ'; }
  function paceCard(m, ps, A, q) {
    var ic = A.ic, last = m.cur + ps.target - 1 - (m.reached ? 0 : 0), keep = q.sc ? '&sc=' + q.sc : '', todo = Math.max(0, ps.min - m.today);
    var goal = ps.target > 1 ? 'Hôm nay: Bước ' + m.cur + ' → ' + Math.min(last, CUR.days_total) + ' (' + ps.target + ' bước)' : 'Hôm nay: Bước ' + m.cur + ' (1 bước)';
    return '<section class="card r7-pace" aria-label="Tốc độ học"><div class="r7-pace-h"><span class="r7-pace-i" aria-hidden="true">' + ic('target', 20) + '</span><div class="r7-pace-t"><b>' + goal + '</b>' +
      '<small>' + (m.reached ? 'Đã đạt mục tối thiểu hôm nay (' + ps.min + ' bước)' : 'Tối thiểu ' + ps.min + ' bước để giữ chuỗi' + (m.today ? ' · còn ' + todo : '')) + '</small></div></div>' +
      '<div class="r7-pace-r"><span class="r7-st ' + ps.kind + '">' + ic(ps.kind === 'ahead' ? 'trend' : ps.kind === 'behind' ? 'clock' : 'check', 14) + paceStatusText(ps) + '</span>' +
      '<span class="r7-sub">Dự kiến xong ' + dmy(ps.end) + '</span><a class="r7-lk" href="#/ielts/plan/pace?from=today' + keep + '">Tốc độ ' + paceName(m.pace) + '</a></div>' +
      (ps.kind === 'behind' ? '<p class="r7-why">Không sao: tuần này học thêm 1 bước mỗi ngày là bắt kịp.</p>' : '') + '</section>';
  }
  function todaySide(m, d, c, A) {
    var ic = A.ic, base = Math.floor((m.cur - 1) / 7) * 7 + 1, cols = '';
    for (var i = 0; i < 7; i++) {
      var n = base + i; if (n > CUR.days_total) break;
      var st = dayState(m, n), cc = st === 'cur' ? counts(m, n) : null, cls = st === 'done' || (cc && cc.req) ? 'ok' : st === 'cur' ? 'now' : st === 'skipped' ? 'skip' : '';
      cols += '<li><span class="r7-dot ' + cls + '" role="img" aria-label="Bước ' + n + (cls === 'ok' ? ': xong' : cls === 'now' ? ': hôm nay' : st === 'skipped' ? ': bỏ qua' : ': sắp tới') + '"></span><span class="r7-cap">' + n + '</span></li>';
    }
    var streak = '<section class="card r7-sc"><h2 class="r7-sh">Chuỗi ngày</h2><div class="r7-streak"><span class="r7-flame">' + ic('flame', 28) + '</span><b>' + m.streak + '</b><span>ngày liên tiếp</span></div>' +
      '<p class="r7-sub">' + (m.reached ? 'Đã đạt hôm nay' : 'Xong ' + m.min + ' bước để giữ chuỗi') + '</p></section>';
    var week = '<section class="card r7-sc"><h2 class="r7-sh">Tuần này</h2><ol class="r7-wdots">' + cols + '</ol></section>';
    var tiers = CUR.tiers.map(function (t) {
      var days = CUR.days.filter(function (x) { return x.tier === t.code; }), a = days[0].day, b = days[days.length - 1].day, now = t.code === d.tier, past = b < m.cur;
      return '<li class="r7-tr' + (now ? ' now' : past ? ' past' : '') + '"><span class="r7-tm" aria-hidden="true">' + (past ? ic('check', 14) : '') + '</span><span class="r7-tn">' + esc(t.name_vi) + '</span><span class="r7-cnt">Bước ' + a + '–' + b + '</span></li>';
    }).join('');
    var progress = '<section class="card r7-sc"><h2 class="r7-sh">Tiến độ</h2><p class="r7-pn"><b>Bước ' + m.cur + '</b> / ' + CUR.days_total + '</p>' +
      '<div class="r7-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + CUR.days_total + '" aria-valuenow="' + (m.cur - 1) + '"><i style="width:' + Math.round((m.cur - 1) / CUR.days_total * 100) + '%"></i></div><ol class="r7-tiers">' + tiers + '</ol></section>';
    return '<aside class="r7-side" aria-label="Tiến độ của bạn">' + streak + week + progress + '</aside>';
  }

  // ── Màn Lộ trình: danh sách theo tuần ──
  function weekRange(w) { var a = (w - 1) * 7 + 1; return [a, Math.min(CUR.days_total, a + 6)]; }
  function list(q, A) {
    var m = model(q), ic = A.ic, weeks = Math.ceil(CUR.days_total / 7), curW = Math.ceil(Math.min(m.cur, CUR.days_total) / 7);
    if (ui.open == null) ui.open = {};
    if (ui.hash !== location.hash) { ui.hash = location.hash; ui.open = {}; ui.open[q.open ? +q.open : curW] = 1; }
    var skippedTo = m.start - 1, out = '', lastTier = null;
    if (skippedTo > 0) out += '<p class="r7-skip">' + ic('skip', 16) + 'Bước 1–' + skippedTo + ': bỏ qua theo khảo sát</p>';
    for (var w = 1; w <= weeks; w++) {
      var r = weekRange(w), a = Math.max(r[0], m.start), b = r[1];
      if (b < m.start) continue;
      var first = dayOf(a), done = 0, tot = 0;
      for (var d = a; d <= b; d++) { var c = counts(m, d); tot++; if (dayState(m, d) === 'done' || (dayState(m, d) === 'cur' && c.req)) done++; }
      if (first.tier !== lastTier) { lastTier = first.tier; out += '<h2 class="r7-tier">' + esc(tierName(first.tier)) + '</h2>'; }
      var unit = CUR.units.filter(function (u) { return u.unit === first.unit; })[0], isOpen = !!ui.open[w], isCur = w === curW;
      out += '<section class="r7-wk' + (isCur ? ' cur' : '') + (done === tot ? ' full' : '') + '"><button type="button" class="r7-wkh" data-act="r7:wk" data-w="' + w + '" aria-expanded="' + isOpen + '">' +
        '<span class="r7-wkt"><b>Tuần ' + w + '</b><span class="r7-sub">Chặng ' + first.unit + ' · ' + esc(unit.topic_vi) + '</span></span>' +
        '<span class="r7-cnt">' + done + '/' + tot + '</span>' + ic(isOpen ? 'chevu' : 'chevd', 16) + '</button>';
      if (isOpen) {
        out += '<ul class="r7-days">';
        for (var e = a; e <= b; e++) {
          var dd = dayOf(e), st = dayState(m, e), cc = counts(m, e), lock = st === 'locked';
          var mark = st === 'done' ? ic('check', 16) : st === 'cur' ? ic('play', 14) : ic('lock', 14);
          var inner = '<span class="r7-dm" aria-hidden="true">' + mark + '</span><span class="r7-dn"><b>Bước ' + e + '</b> ' + esc(plainTitle(dd)) + '</span>' + (st === 'cur' ? '<span class="chip">Hôm nay</span>' : '');
          out += st === 'cur'
            ? '<li><a class="r7-day cur" href="#/ielts/plan/today' + (q.sc ? '?sc=' + q.sc : '') + '">' + inner + '</a></li>'
            : '<li><div class="r7-day ' + st + '"' + (lock ? ' aria-disabled="true"' : '') + '>' + inner + '</div></li>';
        }
        out += '</ul>';
      }
      out += '</section>';
    }
    var d0 = Math.min(m.cur, CUR.days_total), dc = dayOf(d0);
    var sum = m.cur > CUR.days_total ? 'Đã hoàn thành' : 'Bước ' + m.cur + ' / ' + CUR.days_total + ' · Chặng ' + dc.unit + ' · ' + tierName(dc.tier);
    return '<div class="page r7"><a class="r7-lk r7-back" href="#/ielts/plan' + (q.sc ? '?sc=' + q.sc : '') + '">' + ic('chevl', 16) + 'Về bản đồ</a><header class="r7-head"><h1>Dạng danh sách</h1><p class="r7-sub">' + sum + '</p></header><div class="r7-wks">' + out + '</div></div>';
  }

  // ── Bản đồ (Q20b, F11): màn Lộ trình mặc định. 1 ngày = 1 nút; 1 chặng (unit) = 10–11 nút; chỉ vẽ chặng đang chọn ──
  var ZIG = [0, 44, 72, 44, 0, -44, -72, -44];
  var TIERCLS = { pre: 'u-s', foundation: 'u-p', format: 'u-l', precision: 'u-r' };
  // Loại mục → màu (p chung · r đọc · l nghe · w viết · s nói · a kiểm tra · n phát âm) và icon
  var KI = { pronunciation: ['n', 'Phát âm'], grammar: ['p', 'Ngữ pháp'], grammar_check: ['p', 'Ngữ pháp'], vocab_new: ['p', 'Từ vựng'], vocab_review: ['p', 'repeat'],
    reading: ['r', 'bookopen'], reading_graded: ['r', 'bookopen'], listening: ['l', 'headphones'], listening_graded: ['l', 'headphones'], speaking: ['s', 'mic'], speaking_p1: ['s', 'mic'],
    mistake_log: ['p', 'Nhật ký lỗi'], shadowing: ['l', 'Shadowing'], dictation: ['l', 'pen'], writing_task1: ['w', 'Viết'], writing_task2: ['w', 'Viết'], writing_sentence: ['w', 'Viết'],
    writing_paragraph: ['w', 'Viết'], writing_rewrite: ['w', 'Viết'], weekly_check: ['a', 'flag'], foundation_check: ['a', 'flag'], milestone_check: ['a', 'trophy'], question_type_lesson: ['r', 'Bài học'] };
  var mu = { unit: null, sel: null, picker: false, hash: null, pk: null, toasted: null, locked: null };
  function unitOf(n) { return CUR.units[n - 1]; }
  function unitState(m, u) { var x = unitOf(u); return x.last_day < m.start ? 'skipped' : x.last_day < m.cur ? 'past' : x.first_day <= m.cur ? 'cur' : 'future'; }
  function msOf(u) { return CUR.milestones.filter(function (x) { return x.unit >= u; })[0] || CUR.milestones[CUR.milestones.length - 1]; }
  function msFrom(ms) { return ms.m === 1 ? 1 : CUR.milestones[ms.m - 2].unit + 1; }
  function msDay(ms) { return CUR.milestones[ms.m - 1].day; }
  function msPct(m) {
    var d = Math.min(m.cur, CUR.days_total), ms = msOf(dayOf(d).unit), from = ms.m === 1 ? 1 : CUR.milestones[ms.m - 2].day + 1;
    return Math.max(0, Math.min(100, Math.round((m.cur - from) / (ms.day - from + 1) * 100)));
  }
  function wide(A) { return A.frame.clientWidth >= 1024; }
  function mapUi(q) {
    if (mu.hash !== location.hash) { mu.hash = location.hash; mu.unit = q.unit ? +q.unit : null; mu.sel = q.sheet || null; mu.picker = !!q.picker; mu.pk = null; }
  }
  function selDay(m) {
    if (!mu.sel) return null;
    var d = mu.sel === 'cur' ? m.cur : +mu.sel;
    return d >= 1 && d <= CUR.days_total && dayState(m, d) !== 'locked' ? d : null;
  }
  function ring(total, done) {
    var C = 2 * Math.PI * 46, gap = total > 1 ? 7 : 0, seg = C / total, on = [];
    for (var i = 0; i < done; i++) on.push((seg - gap).toFixed(2), i < done - 1 ? gap : (C - done * seg + gap).toFixed(2));
    return '<svg class="rn-ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="rr-b" cx="50" cy="50" r="46" stroke-dasharray="' + (seg - gap).toFixed(2) + ' ' + gap + '"/>' +
      (done ? '<circle class="rr-on" cx="50" cy="50" r="46" stroke-dasharray="' + on.join(' ') + '"/>' : '') + '</svg>';
  }
  function nextItem(m) { var d = dayOf(m.cur), n = -1; if (d) d.items.forEach(function (it, i) { if (n < 0 && !m.isDone(m.cur, i)) n = i; }); return n; }
  function itemRow(m, d, i, A, sug) {
    var it = dayOf(d).items[i], k = KI[it.kind] || ['p', 'star'], st = dayState(m, d), ok = st === 'done' || st === 'skipped' || m.isDone(d, i), ic = A.ic;
    var btn = st !== 'cur' ? '' : ok ? '<span class="rwi-lk">' + ic('check', 14) + 'Xong</span>'
        : '<button type="button" class="btn ' + (sug ? 'pri' : 'out') + ' sm" data-act="r7:start" data-i="' + i + '">Bắt đầu</button>';
    return '<li class="rwi' + (sug ? ' lit' : '') + (ok ? ' ok' : '') + '"><span class="rsh-ic sm k-' + k[0] + (ok ? ' on' : '') + '">' + ic(ok ? 'check' : k[1], 18) + '</span>' +
      '<span class="rwi-t"><b>' + esc(it.title_vi) + (sug ? '<span class="rsug">Gợi ý</span>' : '') + '</b><small>' + it.minutes + ' phút · ' + (it.required ? 'Bắt buộc' : 'Thêm') + '</small></span>' + btn + '</li>';
  }
  // Nội dung thẻ ngày: dùng chung cho ô dưới nút (< 1024) và cột phải (≥ 1024)
  function dayBody(m, d, A, panel) {
    var dd = dayOf(d), st = dayState(m, d), c = counts(m, d), ic = A.ic, segs = '', nx = st === 'cur' ? nextItem(m) : -1, u = unitOf(dd.unit);
    for (var i = 0; i < c.total; i++) segs += '<i class="' + (i < c.done ? 'on' : '') + '"></i>';
    var ms = dd.items.some(function (x) { return x.kind === 'milestone_check'; });
    var goal = '<div class="rgoal' + (c.all ? ' ok' : '') + '"><span class="rgoal-b" aria-hidden="true">' + segs + '</span><span class="rgoal-t">' +
      (st === 'skipped' ? ic('skip', 16) + 'Đã bỏ qua theo khảo sát' : c.all ? ic('check', 16) + 'Đã xong ' + c.total + '/' + c.total + ' mục' : '<b>' + c.done + '/' + c.total + '</b> mục · ' + (c.req ? 'đã đạt hôm nay' : 'xong mục bắt buộc để mở ngày sau')) + '</span></div>';
    var list = '<ul class="rwl rsh-l">' + dd.items.map(function (it, i) { return itemRow(m, d, i, A, i === nx); }).join('') + '</ul>';
    var back = panel && d !== m.cur && m.cur <= CUR.days_total ? '<button type="button" class="btn ghost sm" data-act="r7:cur">' + ic('chevl', 16) + 'Về Bước ' + m.cur + '</button>' : '';
    var tid = panel ? 'rsp-t' : 'rsh-t', hic = ms || dd.step >= 9 ? 'k-a' : 'uic ' + TIERCLS[dd.tier];
    return '<div class="rsh-h"><span class="rsh-ic ' + hic + '">' + ic(st === 'done' || c.all ? 'check' : ms ? 'trophy' : dd.step === 10 ? 'flag' : 'star', 24) + '</span><div class="rsh-tt"><small>' + esc('Chặng ' + dd.unit + ' · ' + tierName(dd.tier) + ' · ' + u.topic_vi) + '</small>' +
      '<h2 id="' + tid + '">Bước ' + d + ' · ' + esc(plainTitle(dd)) + '</h2></div>' +
      (panel ? '' : '<button type="button" class="btn ghost ibtn" data-act="r7:close" aria-label="Đóng">' + ic('x', 20) + '</button>') + '</div>' +
      goal + (dd.goal_vi ? '<p class="r7-goal">' + esc(dd.goal_vi) + '</p>' : '') + list + back;
  }
  function bandHtml(m, A, u) {
    var ic = A.ic, x = unitOf(u), st = unitState(m, u), done = st === 'past' ? x.last_day - x.first_day + 1 : st === 'cur' ? Math.max(0, m.cur - x.first_day) : 0, tot = x.last_day - x.first_day + 1;
    var mst = !!m.mastered[u], line = st === 'future' ? 'Chưa mở · ' + tot + ' ngày' : st === 'skipped' ? 'Bỏ qua theo khảo sát' : mst ? 'Đã thi vượt · ≥ 80%' : done + '/' + tot + ' ngày' + (st === 'past' ? ' · đã xong' : '');
    return '<div class="ubw"><div class="ubn ' + TIERCLS[x.tier] + (st === 'future' ? ' fut' : '') + '">' +
      '<button type="button" class="ubn-a" data-act="r7:unitgo" data-u="' + (u - 1) + '" aria-label="Chặng trước"' + (u <= 1 ? ' disabled' : '') + '>' + ic('chevl', 20) + '</button>' +
      '<button type="button" class="ubn-m" data-act="r7:units" aria-expanded="' + mu.picker + '"><small>' + esc('Chặng ' + u + ' · ' + tierName(x.tier)) + '</small><b>' + esc(x.topic_vi) + '</b>' +
      '<span>' + esc(line) + ic(mu.picker ? 'chevu' : 'chevd', 16) + '</span></button>' +
      '<button type="button" class="ubn-a" data-act="r7:unitgo" data-u="' + (u + 1) + '" aria-label="Chặng sau"' + (u >= CUR.units.length ? ' disabled' : '') + '>' + ic('chev', 20) + '</button></div>' +
      (mu.picker ? picker(m, A, u) : '') + '</div>' + examEntry(m, A, u, st, mst);
  }
  function examEntry(m, A, u, st, mst) {
    var ic = A.ic;
    return ''
      + (st === 'cur' && !mst ? '<div class="r7-exb"><button type="button" class="btn out sm" data-act="r7:exam" data-u="' + u + '">' + ic('flag', 16) + 'Thi vượt chặng</button><small>' + EXAM_N + ' câu · ' + EXAM_MIN + ' phút · đạt ≥ 80% là qua cả chặng</small></div>' : '') +
      + (mst ? '<p class="r7-mst">' + ic('award', 16) + 'Đã thi vượt chặng này</p>' : '');
  }
  function picker(m, A, u) {
    var ic = A.ic, h = '', lastMs = null;
    CUR.units.forEach(function (x) {
      var ms = msOf(x.unit), st = unitState(m, x.unit), tot = x.last_day - x.first_day + 1, nd = st === 'past' ? tot : st === 'cur' ? Math.max(0, m.cur - x.first_day) : 0;
      if (ms !== lastMs) { lastMs = ms; h += '<li class="upk-g"><span>Mốc ' + ms.m + ' · Band ' + ms.band + '</span><small>Chặng ' + msFrom(ms) + '–' + ms.unit + '</small></li>'; }
      h += '<li><button type="button" class="upk-i st-' + (st === 'skipped' ? 'past' : st) + (x.unit === u ? ' on' : '') + '" data-act="r7:unitgo" data-u="' + x.unit + '">' +
        '<span class="upk-d ' + TIERCLS[x.tier] + (m.mastered[x.unit] ? ' mst' : '') + '">' + ic(m.mastered[x.unit] ? 'award' : st === 'past' ? 'check' : st === 'skipped' ? 'skip' : st === 'cur' ? 'star' : 'lock', 14) + '</span>' +
        '<span class="upk-t"><b>' + esc('Chặng ' + x.unit + ' · ' + x.topic_vi) + '</b><small>' + esc(tierName(x.tier) + ' · ' + x.focus_vi) + (st === 'cur' ? ' · đang học' : st === 'skipped' ? ' · bỏ qua' : '') + '</small></span>' +
        '<span class="upk-n">' + nd + '/' + tot + '</span></button></li>';
    });
    return '<div class="upk" role="region" aria-label="Các chặng"><ul>' + h + '</ul></div>';
  }
  function topBar(m, A, q) {
    var d = Math.min(m.cur, CUR.days_total), ms = msOf(dayOf(d).unit), pct = msPct(m), ps = paceStatus(m), keep = q.sc ? '&sc=' + q.sc : '';
    return '<div class="rtop"><div class="rtop-in">' +
      '<span class="rband" title="Band khai khi khảo sát → mục tiêu">' + A.ic('target', 16) + '<b>' + (m.band != null ? m.band.toFixed(1) : '—') + '</b><span class="arr">→</span>7.0</span>' +
      '<span class="rms"><span class="rms-t">Mốc ' + ms.m + ' · Chặng ' + dayOf(d).unit + '/' + ms.unit + '</span><span class="rbar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ mốc"><i style="width:' + Math.max(pct, 3) + '%"></i></span></span>' +
      '<span class="stat fl" title="Chuỗi ngày đạt">' + A.ic('flame', 16) + m.streak + '</span>' +
      '<a class="r7-st ' + ps.kind + '" href="#/ielts/plan/pace?from=map' + keep + '" title="Dự kiến xong ' + dmy(ps.end) + ' · tốc độ ' + paceName(m.pace) + '">' + A.ic(ps.kind === 'ahead' ? 'trend' : ps.kind === 'behind' ? 'clock' : 'check', 14) + paceStatusText(ps) + '</a>' +
      '<span class="rtoday' + (m.reached ? ' ok' : '') + '">' + (m.reached ? A.ic('check', 14) + 'Đạt hôm nay' : 'Hôm nay: xong <b>' + ps.min + ' bước</b> là đạt') + '</span>' +
      '<a class="btn out sm r7-tgo" href="#/ielts/plan/today' + (q.sc ? '?sc=' + q.sc : '') + '">' + A.ic('play', 14) + 'Hôm nay</a>' +
      '</div></div>';
  }
  // Cột phải ≥ 1024: 1) thẻ ngày · 2) Hôm nay (lối tắt, cùng mục kế tiếp với nút nhún) · 3) mục tiêu (band + mốc)
  function mapSide(m, A, panelDay, q) {
    var ic = A.ic, fin = m.cur > CUR.days_total, d = Math.min(m.cur, CUR.days_total), ms = msOf(dayOf(d).unit), pct = msPct(m), nx = fin ? -1 : nextItem(m);
    var base = Math.floor((d - 1) / 7) * 7 + 1, dots = '', keep = q.sc ? '?sc=' + q.sc : '';
    for (var i = 0; i < 7; i++) {
      var n = base + i; if (n > CUR.days_total) break;
      var st = dayState(m, n), cc = st === 'cur' ? counts(m, n) : null, on = st === 'done' || (cc && cc.req);
      dots += '<li class="' + (on ? 'on' : '') + (st === 'cur' ? ' now' : '') + '"><span>' + ic(on ? 'flame' : st === 'cur' ? 'target' : 'minus', 14) + '</span><small>' + n + '</small></li>';
    }
    var cur = fin ? null : dayOf(m.cur), c = fin ? null : counts(m, m.cur), ps = paceStatus(m);
    var go = nx < 0 ? '' : '<p class="r7-nx"><b>' + esc(cur.items[nx].title_vi) + '</b><small>' + cur.items[nx].minutes + ' phút</small></p>' +
      '<button type="button" class="btn pri wide" data-act="r7:start" data-i="' + nx + '">' + ic('play', 16) + (c.done ? 'Làm tiếp' : 'Bắt đầu') + '</button>';
    return '<aside class="rside" aria-label="Ngày, hôm nay và mục tiêu">' +
      (panelDay ? '<section class="rcard rstep" aria-labelledby="rsp-t">' + dayBody(m, panelDay, A, true) + '</section>' : '') +
      '<section class="rcard rday r7-tc"><div class="rday-h"><span class="rday-f">' + ic('flame', 22) + '</span><div><b>' + m.streak + ' ngày liên tiếp</b>' +
        '<small class="' + (m.reached ? 'ok' : '') + '">' + (fin ? 'Đã hoàn thành lộ trình' : m.reached ? 'Hôm nay đã đạt' : 'Hôm nay: xong ' + ps.min + ' bước là đạt') + '</small></div></div><ol class="rday-w">' + dots + '</ol>' + go +
        '<a class="btn ghost wide" href="#/ielts/plan/today' + keep + '">Mở Hôm nay</a></section>' +
      '<section class="rcard rgoalc"><div class="rgc-h"><div><small>Band khai khi khảo sát</small><b class="rbig">' + (m.band != null ? m.band.toFixed(1) : '—') + ' <span>→ 7.0</span></b></div><span class="rtro-s">' + ic('trophy', 20) + '</span></div>' +
        '<div class="rgc-m"><div class="rgc-mt"><b>Mốc ' + ms.m + ' · Band ' + ms.band + '</b><span>Chặng ' + dayOf(d).unit + '/' + ms.unit + '</span></div>' +
        '<span class="rbar"><i style="width:' + Math.max(pct, 3) + '%"></i></span><small>' + (fin ? 'Đã qua mọi mốc' : 'Kiểm tra mốc ở ngày ' + ms.day + ' · còn ' + Math.max(0, ms.day - m.cur) + ' ngày') + '</small></div></section></aside>';
  }
  function map(q, A) {
    var m = model(q), ic = A.ic;
    mapUi(q);
    var curUnit = dayOf(Math.min(m.cur, CUR.days_total)).unit, u = Math.max(1, Math.min(CUR.units.length, mu.unit || curUnit)), x = unitOf(u), isWide = wide(A);
    var sel = selDay(m), panelDay = sel || (m.cur <= CUR.days_total ? m.cur : null);
    var jm = /^d(\d+)\.\d$/.exec(q.just || ''), justDay = jm ? +jm[1] : 0, html = [], y = 56, pop = '', popY = 0;
    for (var d = x.first_day; d <= x.last_day; d++) {
      var dd = dayOf(d), st = dayState(m, d), lit = st === 'cur', ms = dd.items.some(function (it) { return it.kind === 'milestone_check'; });
      var i = d - x.first_day, nx = ms ? 0 : ZIG[i % ZIG.length], last = dd.step === 10 && !ms, review = dd.step === 9, c = counts(m, d);
      var vis = lit ? 'lit' : st === 'skipped' ? 'done' : st, icon = ms || last ? 'trophy' : review ? 'repeat' : st === 'done' || st === 'skipped' ? 'check' : st === 'locked' ? 'lock' : 'star';
      var cls = 'road-un st-' + vis + (lit ? ' lit' : '') + (last ? ' trophy' : '') + (ms ? ' msn' : '') + (review ? ' review' : '') + (sel === d ? ' sel' : '') + (st === 'skipped' ? ' skip' : '') + (st === 'done' && m.mastered[dd.unit] ? ' mst' : '') +
        (justDay === d ? ' just' : '') + (justDay && justDay === d - 1 && lit ? ' arrive' : '');
      if (ms) {
        var mo = CUR.milestones.filter(function (z) { return z.day === d; })[0];
        html.push('<div class="msdiv" style="top:' + (y - 6) + 'px"><span>' + ic('trophy', 14) + 'Mốc ' + mo.m + ' · Band ' + mo.band + '</span></div>'); y += 46;
      }
      if (lit) y += 76;
      var label = 'Bước ' + d + ' · ' + plainTitle(dd) + ': ' + c.total + ' mục · ' + ({ done: 'đã xong', skip: 'đã bỏ qua', lit: 'ngày hôm nay, ' + c.done + '/' + c.total + ' mục, bấm để xem mục', locked: 'đang khoá, xong ngày trước để mở' }[st === 'skipped' ? 'skip' : vis]);
      html.push('<button type="button" class="' + cls + '" style="top:' + y + 'px;left:calc(50% + ' + nx + 'px)" data-act="r7:node" data-d="' + d + '" aria-label="' + esc(label) + '">' +
        (lit ? '<span class="road-un-bub">' + (c.done ? 'Tiếp tục' : 'Bắt đầu') + '<small>' + (ms ? 'Kiểm tra mốc' : c.done + '/' + c.total + ' mục') + '</small></span>' : '') +
        (lit ? ring(c.total, c.done) : '') + '<span class="road-un-c">' + ic(icon, ms ? 40 : last ? 34 : 30) + '</span>' +
        (ms ? '<span class="road-un-cap">Kiểm tra mốc ' + mo.m + '</span>' : last ? '<span class="road-un-cap">Kiểm tra chặng</span>' : review ? '<span class="road-un-cap">Ôn tập</span>' : '') + '</button>');
      if (sel === d && !isWide) {
        popY = y + (ms ? 150 : lit ? 112 : 96);
        pop = '<div class="upop" style="top:' + popY + 'px" role="dialog" aria-labelledby="rsh-t" tabindex="-1"><span class="upop-ar" style="left:calc(50% + ' + nx + 'px)"></span>' + dayBody(m, d, A, false) + '</div>';
      }
      y += ms ? 170 : last ? 150 : lit ? 120 : review ? 124 : 92;
    }
    var nu = u < CUR.units.length ? unitOf(u + 1) : null, nst = nu ? unitState(m, u + 1) : null;
    var foot = '<div class="rend">' + (nu ? '<button type="button" class="btn out" data-act="r7:unitgo" data-u="' + (u + 1) + '">' + (nst === 'future' ? ic('lock', 16) + 'Xem trước chặng ' : 'Xem chặng ') + (u + 1) + '</button>' : '') +
      '<a class="btn ghost" href="#/ielts/plan/week' + (q.sc ? '?sc=' + q.sc : '') + '">' + ic('list', 16) + 'Dạng danh sách</a></div>';
    if (nu) foot = '<div class="udiv"><span>' + esc('Chặng ' + nu.unit + ' · ' + nu.topic_vi) + '</span></div>' + foot;
    return '<div class="road' + (q.rm ? ' rm' : '') + '"><h1 class="sr">Lộ trình</h1>' + topBar(m, A, q) + '<div class="rwrap"><div class="rcol">' + bandHtml(m, A, u) +
      '<div class="umap ' + TIERCLS[x.tier] + (pop ? ' has-pop' : '') + '" style="height:' + Math.max(y + 10, popY + (pop ? 460 : 0)) + 'px">' + html.join('') +
      (pop ? '<div class="scrim upop-s" data-act="r7:close"></div>' + pop : '') + '</div>' + foot + '</div>' + mapSide(m, A, panelDay, q) + '</div></div>';
  }

  // ── Màn làm bài rút gọn (mục không có màn thật) ──
  function nodeOf(id, A) {
    var mm = /^d(\d+)\.(\d)$/.exec(id || ''); if (!mm) return null;
    var d = dayOf(+mm[1]), it = d && d.items[+mm[2]]; if (!it) return null;
    return { kind: KMAP[it.kind], id: id, title: it.title_vi, detail: '', minutes: it.minutes, raw: it };
  }
  function hrefFor(n, A) {
    var h = EP.road.hrefOf(n, A), mm = /^milestone:(\d)/.exec(n.raw.ref || '');
    return mm ? h.replace('/milestone/1/', '/milestone/' + mm[1] + '/') : h;
  }

  // ── Q35: chọn tốc độ (khảo sát, Tài khoản, Hôm nay dùng chung 1 màn) ──
  function avgMinutes() { var t = 0; CUR.days.forEach(function (d) { d.items.forEach(function (i) { t += i.minutes; }); }); return Math.round(t / CUR.days.length); }
  var PACE_TXT = { 12: ['Thoải mái', 'Mỗi ngày 1 bước.'], 9: ['Vừa sức', 'Mỗi ngày 1–2 bước, tăng dần.'], 6: ['Nước rút', 'Tuần đầu 1 bước mỗi ngày, từ ngày 31 khoảng 2 bước mỗi ngày.'] };
  function pacePage(q, A) {
    var m = model(q), ic = A.ic, from = q.from || 'today', cur = q.pick ? +q.pick : m.pace, keep = q.sc ? '&sc=' + q.sc : '', avg = avgMinutes();
    var back = { survey: ['#/onboarding/1', 'Khảo sát'], account: ['#/account', 'Tài khoản'], map: ['#/ielts/plan' + (q.sc ? '?sc=' + q.sc : ''), 'Lộ trình'], today: ['#/ielts/plan/today' + (q.sc ? '?sc=' + q.sc : ''), 'Hôm nay'] }[from] || ['#/ielts/plan', 'Lộ trình'];
    var need = Math.max(0, CUR.days_total - m.start + 1);
    var cards = [12, 9, 6].map(function (p) {
      var e = 0; while (e < 600 && paceCum(p, e + 1) < need) e++; e++;
      var fin = addDays(m.todayIso, e - 1), hours = (avg * (p === 12 ? 1 : p === 9 ? 1.4 : 2.1) / 60).toFixed(1).replace('.0', '');
      return '<label class="r7-pc' + (cur === p ? ' on' : '') + '"><input type="radio" name="r7pace" class="sr" value="' + p + '"' + (cur === p ? ' checked' : '') + ' data-act="r7:pick" data-p="' + p + '">' +
        '<span class="r7-pc-r" aria-hidden="true"></span><span class="r7-pc-b"><b>' + paceName(p) + ' <i>' + PACE_TXT[p][0] + '</i></b><small>' + PACE_TXT[p][1] + '</small>' +
        '<small>Khoảng ' + hours + ' giờ mỗi ngày · xong khoảng ' + dmy(fin) + '</small></span></label>';
    }).join('');
    var title = from === 'survey' ? 'Bạn muốn học xong trong bao lâu?' : 'Tốc độ học';
    var sub = from === 'survey' ? 'Chọn nhịp hợp với bạn. Có thể đổi sau ở Tài khoản.' : 'Đổi lúc nào cũng được. Học nhanh hơn thì bước sau mở ngay, không phải chờ sang ngày mới.';
    return '<div class="page r7 r7-pacepg"><a class="r7-lk r7-back" href="' + back[0] + '">' + ic('chevl', 16) + back[1] + '</a><header class="r7-head"><h1>' + title + '</h1><p class="r7-sub">' + sub + '</p></header>' +
      '<div class="r7-pcs" role="radiogroup" aria-label="Tốc độ học">' + cards + '</div>' +
      '<p class="r7-why">Chuỗi ngày tính khi bạn xong ít nhất số bước tối thiểu của tốc độ đã chọn. Bài kiểm tra chặng dưới 70% chỉ gợi ý ôn lại, không khoá.</p>' +
      '<button type="button" class="btn pri r7-go" data-act="r7:savepace" data-p="' + cur + '" data-from="' + from + '">Lưu tốc độ ' + paceName(cur) + '</button></div>';
  }

  // ── Q35: thi vượt chặng — 20 câu trộn (nghĩa từ + ngữ pháp) của chặng, 10 phút, đạt ≥ 80% → cả chặng ✓ (màu khác "đã học") và mở chặng sau ──
  var EXAM_N = 20, EXAM_MIN = 10, EXAM_PASS = 16;
  var EXQ = [
    ['Từ “reduce” nghĩa là gì?', ['tăng lên', 'giảm bớt', 'giữ lại', 'chia sẻ'], 1, 'Từ vựng'],
    ['She ___ to school every day.', ['go', 'goes', 'going', 'gone'], 1, 'Ngữ pháp'],
    ['Từ “improve” nghĩa là gì?', ['làm tốt hơn', 'làm hỏng', 'bỏ qua', 'so sánh'], 0, 'Từ vựng'],
    ['They ___ playing football now.', ['is', 'am', 'are', 'be'], 2, 'Ngữ pháp'],
    ['Từ “journey” nghĩa là gì?', ['bữa ăn', 'chuyến đi', 'căn phòng', 'tấm vé'], 1, 'Từ vựng']
  ];
  var ex = { u: null, i: 0, pick: null, ok: 0, hash: null };
  function exUnit(q, m) { return +q.unit || dayOf(Math.min(m.cur, CUR.days_total)).unit; }
  function examPage(q, A) {
    var m = model(q), ic = A.ic, u = exUnit(q, m), x = unitOf(u), keep = q.sc ? '&sc=' + q.sc : '';
    if (ex.hash !== location.hash) { ex.hash = location.hash; ex.i = q.step === 'q' ? Math.max(0, (+q.n || 1) - 1) : 0; ex.pick = null; ex.ok = +q.ok || 0; }
    var step = q.step || 'intro', top = A.ui.examFrame, name = 'Chặng ' + u + ' · ' + x.topic_vi, mapHref = '#/ielts/plan?unit=' + u + keep;
    if (step === 'q') {
      var Q = EXQ[ex.i % EXQ.length], i = ex.i + 1, picked = ex.pick, opts = Q[1].map(function (t, k) {
        var cls = 'r7-op' + (picked == null ? '' : k === Q[2] ? ' right' : k === picked ? ' wrong' : '');
        return '<button type="button" class="' + cls + '" data-act="r7:ans" data-k="' + k + '"' + (picked != null ? ' disabled' : '') + '><span class="r7-opk">' + String.fromCharCode(65 + k) + '</span><span>' + esc(t) + '</span>' +
          (picked != null && k === Q[2] ? ic('check', 18) : picked === k ? ic('x', 18) : '') + '</button>';
      }).join('');
      var body = '<section class="r7-xq"><p class="r7-eyebrow">' + Q[3] + '</p><h2>' + esc(Q[0]) + '</h2><div class="r7-ops" role="group" aria-label="Đáp án">' + opts + '</div>' +
        (picked != null ? '<div class="r7-fb ' + (picked === Q[2] ? 'ok' : 'bad') + '" role="status">' + ic(picked === Q[2] ? 'check' : 'alert', 16) + (picked === Q[2] ? 'Đúng' : 'Chưa đúng. Đáp án: ' + esc(Q[1][Q[2]])) + '</div>' : '') + '</section>' +
        '<button type="button" class="btn pri r7-go" data-act="r7:next"' + (picked == null ? ' disabled' : '') + '>' + (i >= EXAM_N ? 'Xem kết quả' : 'Câu tiếp') + '</button>';
      return { full: true, html: top({ back: { label: 'Thoát', href: mapHref }, title: 'Thi vượt · ' + name, timer: 10 * 60 - i * 25, q: { bar: Math.round((i - 1) / EXAM_N * 100), label: 'Câu ' + i + '/' + EXAM_N }, body: body }) };
    }
    var res = step === 'pass' || step === 'fail', ok = step === 'pass' ? (+q.ok || 17) : (+q.ok || 13), pass = step === 'pass';
    if (step === 'intro') {
      var body2 = '<div class="page r7 r7-xin"><header class="r7-head"><p class="r7-eyebrow">' + esc(name) + '</p><h1>Thi vượt chặng</h1><p class="r7-sub">Đã quen bài của chặng này? Làm một bài trộn để đi thẳng sang chặng sau.</p></header>' +
        '<ul class="r7-xl"><li>' + ic('list', 18) + '<span><b>' + EXAM_N + ' câu</b> trộn: nghĩa từ và ngữ pháp của chặng</span></li><li>' + ic('clock', 18) + '<span><b>' + EXAM_MIN + ' phút</b>, làm một lần</span></li>' +
        '<li>' + ic('check', 18) + '<span>Đạt <b>≥ 80%</b> (' + EXAM_PASS + '/' + EXAM_N + '): cả chặng thành ✓, chặng sau mở ngay</span></li><li>' + ic('repeat', 18) + '<span>Chưa đạt: không mất gì, học bình thường hoặc thi lại (câu hỏi đổi mỗi lần)</span></li></ul>' +
        '<a class="btn pri r7-go" href="#/ielts/plan/exam?unit=' + u + '&step=q' + keep + '">' + ic('play', 18) + 'Bắt đầu thi</a><a class="btn ghost r7-go" href="' + mapHref + '">Để sau</a></div>';
      return { full: true, html: top({ back: { label: 'Lộ trình', href: mapHref }, title: 'Thi vượt', body: body2 }) };
    }
    var pct = Math.round(ok / EXAM_N * 100), nu = u < CUR.units.length ? unitOf(u + 1) : null;
    var weak = '<p class="r7-sub">Cần ôn thêm: <b>Ngữ pháp</b> (3 câu sai) · <b>Từ vựng</b> (4 câu sai)</p>';
    var body3 = '<div class="page r7 r7-xres ' + (pass ? 'pass' : 'fail') + '"><span class="r7-xbig" aria-hidden="true">' + ic(pass ? 'award' : 'repeat', 40) + '</span>' +
      '<h1>' + (pass ? 'Qua chặng ' + u + '!' : 'Chưa qua lần này') + '</h1><p class="r7-xsc"><b>' + ok + '/' + EXAM_N + '</b> · ' + pct + '%</p>' +
      '<div class="r7-bar r7-xbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i><em style="left:80%" aria-hidden="true"></em></div><p class="r7-sub">Cần ≥ 80% (' + EXAM_PASS + '/' + EXAM_N + ')</p>' +
      (pass ? '<p class="r7-why">Cả chặng ' + u + ' đã thành ✓ (màu riêng: thi vượt). ' + (nu ? 'Chặng ' + nu.unit + ' · ' + esc(nu.topic_vi) + ' đã mở.' : '') + '</p>' +
          '<a class="btn pri r7-go" href="#/ielts/plan?sc=' + (q.sc || 'mid') + '&unit=' + (nu ? nu.unit : u) + '&mastered=' + u + '&just=d' + (x.last_day) + '.0">Về bản đồ</a>' :
        weak + '<p class="r7-why">Không sao, chặng vẫn mở. Học bình thường hoặc thi lại ngay (câu hỏi đổi mỗi lần).</p><a class="btn pri r7-go" href="#/ielts/plan/exam?unit=' + u + '&step=q' + keep + '">Thi lại</a><a class="btn out r7-go" href="' + mapHref + '">Học bình thường</a>') + '</div>';
    return { full: true, html: top({ back: { label: 'Lộ trình', href: mapHref }, title: 'Kết quả thi vượt', body: body3 }) };
  }
  function route(p, q, A) {
    if (!CUR) return null;
    if (p[0] === 'ielts' && p[1] === 'plan' && !q.s) {
      if (!p[2]) return { active: 'plan', html: map(q, A) };
      if (p[2] === 'today') return { active: 'today', html: today(q, A) };
      if (p[2] === 'week') return { active: 'plan', html: list(q, A) };
      if (p[2] === 'pace') return { active: 'plan', html: pacePage(q, A) };
      if (p[2] === 'exam') return examPage(q, A);
      if (p[2] === 'road') { setTimeout(function () { A.redirect('/ielts/plan/week' + (q.sc ? '?sc=' + q.sc : '')); }, 0); return { active: 'plan', html: '<div class="page r7"></div>' }; }
    }
    if (q.node && /^d\d+\.\d$/.test(q.node)) { var n = nodeOf(q.node, A), h = n && EP.road.take(p, q, A, n); if (h) return { full: true, html: h }; }
    return null;
  }
  function act(a, el, A) {
    var q = A.parse().q;
    if (a === 'wk') { var w = +el.dataset.w; ui.open[w] = !ui.open[w]; return A.render(); }
    if (a === 'node') {
      var m0 = model(q), d0 = +el.dataset.d;
      if (dayState(m0, d0) === 'locked') { mu.locked = d0; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); return A.toast('Xong Bước ' + m0.cur + ' để mở', 'Còn ' + (counts(m0, m0.cur).total - counts(m0, m0.cur).done) + ' mục hôm nay', 'lock'); }
      mu.sel = String(d0); return A.render();
    }
    if (a === 'close') { var back = mu.sel; mu.sel = null; A.render(); var b = A.$('.road-un[data-d="' + back + '"]', A.frame); if (b) b.focus(); return; }
    if (a === 'cur') { mu.sel = null; return A.render(); }
    if (a === 'units') { mu.picker = !mu.picker; mu.pk = null; return A.render(); }
    if (a === 'unitgo') { mu.unit = Math.max(1, Math.min(CUR.units.length, +el.dataset.u)); mu.picker = false; mu.sel = null; mu.top = true; return A.render(); }
    if (a === 'exam') return A.go('/ielts/plan/exam?unit=' + el.dataset.u + (q.sc ? '&sc=' + q.sc : ''));
    if (a === 'pick') { var url = '/ielts/plan/pace?from=' + (q.from || 'today') + '&pick=' + el.dataset.p + (q.sc ? '&sc=' + q.sc : ''); return A.go(url); }
    if (a === 'savepace') {
      try { localStorage.setItem('ep-demo:ahead:pace', el.dataset.p); } catch (e) { /* demo only */ }
      A.toast('Đã lưu tốc độ ' + paceName(+el.dataset.p), 'Mục tiêu mỗi ngày đã cập nhật', 'check');
      return A.go(el.dataset.from === 'survey' ? '/onboarding/1' : el.dataset.from === 'account' ? '/account' : '/ielts/plan/today' + (q.sc ? '?sc=' + q.sc : ''));
    }
    if (a === 'ans') { if (ex.pick == null) { ex.pick = +el.dataset.k; if (ex.pick === EXQ[ex.i % EXQ.length][2]) ex.ok++; } return A.render(); }
    if (a === 'next') {
      if (ex.i + 1 >= EXAM_N) return A.go('/ielts/plan/exam?unit=' + exUnit(q, model(q)) + '&step=' + (ex.ok >= EXAM_PASS ? 'pass' : 'fail') + '&ok=' + ex.ok + (q.sc ? '&sc=' + q.sc : ''));
      ex.i++; ex.pick = null; return A.render();
    }
    if (a === 'start') {
      var m = model(q), id = itemId(m.cur, +el.dataset.i), n = nodeOf(id, A), h = hrefFor(n, A);
      return A.go(h + (h.indexOf('?') < 0 ? '?' : '&') + 'from=road&node=' + id);
    }
  }
  // Nạp dữ liệu 1 lần rồi vẽ lại (route trả null cho tới khi nạp xong → màn cũ không lộ ra vì ta trả khung chờ)
  var loading = false;
  function gate(p, q, A) {
    if (!CUR && p[0] === 'ielts' && p[1] === 'plan' && !q.s && (!p[2] || p[2] === 'today' || p[2] === 'week' || p[2] === 'road' || p[2] === 'pace' || p[2] === 'exam')) {
      if (!loading) { loading = true; A.loadData('road').then(function (d) { CUR = d; loading = false; A.render(); }, function () { loading = false; }); }
      return { active: 'plan', html: '<div class="page r7"><p class="r7-sub">Đang tải lộ trình…</p></div>' };
    }
    if (!CUR && q.node && /^d\d+\.\d$/.test(q.node)) {
      if (!loading) { loading = true; A.loadData('road').then(function (d) { CUR = d; loading = false; A.render(); }, function () { loading = false; }); }
      return { full: true, html: '<div class="page r7"><p class="r7-sub">Đang tải…</p></div>' };
    }
    return route(p, q, A);
  }
  function streak(r) { return null; }
  // Thanh trên của khung: số việc của bước hiện tại (cùng nguồn với Hôm nay) và tiến độ lộ trình tới band 7.0
  function topbar(p, q) {
    if (!CUR) return null;
    var m = model(q), c = counts(m, Math.min(m.cur, CUR.days_total));
    return { done: c.done, total: c.total, pct: Math.round(100 * (m.cur - 1) / CUR.days_total), target: '7.0' };
  }
  function after(A) {
    if (!CUR || !A.$('.road .umap', A.frame)) return;
    var q = A.parse().q, h = location.hash, sc = A.$('.scroll', A.frame), pk = A.$('.upk', A.frame), on = pk && A.$('.upk-i.on', pk);
    if (!wide(A) && mu.sel) { var b = A.$('.upop', A.frame); if (b && !b.contains(document.activeElement)) b.focus({ preventScroll: true }); }
    if (on && mu.pk !== mu.unit + ':' + h) { mu.pk = mu.unit + ':' + h; pk.scrollTop = on.offsetTop - pk.clientHeight / 2 + on.offsetHeight / 2; }
    if (mu.top && sc) { mu.top = false; sc.scrollTop = 0; }
    if (mu.toasted !== h) {
      var jm = /^d(\d+)\.(\d)$/.exec(q.just || ''), m = model(q);
      if (q.lock) { mu.toasted = h; var lk = A.$('.road-un.st-locked', A.frame); if (lk) setTimeout(function () { act('node', lk, A); }, 250); }
      else if (jm) {
        mu.toasted = h; var dd = dayOf(+jm[1]), c = counts(m, +jm[1]), it = dd && dd.items[+jm[2]];
        if (it) A.toast(+jm[1] < m.cur ? 'Xong Bước ' + dd.day : 'Xong: ' + it.title_vi, jm && +jm[1] < m.cur ? 'Bước ' + m.cur + ' đã mở: học tiếp ngay' : 'Bước ' + dd.day + ' · ' + c.done + '/' + c.total + ' mục', 'award');
      }
    }
  }
  var SCREENS = [
    ['#/ielts/plan?sc=mid', '1 · Lộ trình: bản đồ, ngày 37 đang làm'],
    ['#/ielts/plan?sc=first', '2 · Lộ trình: ngày đầu'],
    ['#/ielts/plan?sc=part&sheet=cur', '3 · Thẻ ngày: đang làm dở'],
    ['#/ielts/plan?sc=done&sheet=cur', '4 · Thẻ ngày: đã đạt, còn mục thêm'],
    ['#/ielts/plan?sc=mid&sheet=36', '5 · Thẻ ngày đã xong'],
    ['#/ielts/plan?sc=mid&lock=1', '6 · Bấm ngày khoá'],
    ['#/ielts/plan?sc=mid&just=d37.1', '7 · Vừa xong 1 mục'],
    ['#/ielts/plan?sc=mid&picker=1&focus=top', '8 · Danh sách chặng (chọn chặng)'],
    ['#/ielts/plan?sc=mid&unit=2&focus=top', '9 · Chặng đã qua (Chặng 2)'],
    ['#/ielts/plan?sc=mid&unit=5&focus=top', '10 · Xem trước chặng sau (Chặng 5)'],
    ['#/ielts/plan?sc=rest', '11 · Ngày Kiểm tra chặng (ngày 10)'],
    ['#/ielts/plan?sc=check&sheet=cur', '12 · Ngày Kiểm tra mốc 1 (ngày 141)'],
    ['#/ielts/plan?sc=survey', '13 · Bắt đầu theo khảo sát (bỏ qua ngày đầu)'],
    ['#/ielts/plan?sc=nosurvey', '14 · Chưa khảo sát'],
    ['#/ielts/plan?sc=end', '15 · Hoàn thành toàn bộ'],
    ['#/ielts/plan/today?sc=first', '16 · Hôm nay: ngày đầu'],
    ['#/ielts/plan/today?sc=mid', '17 · Hôm nay: đang làm dở'],
    ['#/ielts/plan/today?sc=done', '18 · Hôm nay: đã đạt, còn mục thêm'],
    ['#/ielts/plan/today?sc=ahead', '19 · Hôm nay: đi trước (tốc độ 6 tháng)'],
    ['#/ielts/plan/today?sc=rest', '20 · Hôm nay: ngày kiểm tra chặng'],
    ['#/ielts/plan/today?sc=survey', '21 · Hôm nay: bắt đầu theo khảo sát'],
    ['#/ielts/plan/today?sc=nosurvey', '22 · Hôm nay: chưa khảo sát'],
    ['#/ielts/plan/today?sc=end', '23 · Hôm nay: hoàn thành toàn bộ'],
    ['#/ielts/plan/week?sc=mid', '24 · Dạng danh sách: tuần hiện tại mở'],
    ['#/ielts/plan/week?sc=survey', '25 · Dạng danh sách: bỏ qua theo khảo sát'],
    ['#/ielts/plan/week?sc=end', '26 · Dạng danh sách: hoàn thành toàn bộ'],
    ['#/ielts/plan?sc=ahead', '27 · Bản đồ: đi trước 3 ngày (6 tháng)'],
    ['#/ielts/plan?sc=behind', '28 · Bản đồ: chậm 2 ngày'],
    ['#/ielts/plan/today?sc=behind', '29 · Hôm nay: chậm, mục tiêu 2 bước'],
    ['#/ielts/plan/today?sc=pace6', '30 · Hôm nay: 6 tháng, mục tiêu Bước 44 → 45'],
    ['#/ielts/plan?sc=done&just=d37.2', '31 · Xong bước → bước sau mở ngay'],
    ['#/ielts/plan/pace?from=survey&sc=first', '32 · Chọn tốc độ (khảo sát)'],
    ['#/ielts/plan/pace?from=account&pick=6&sc=mid', '33 · Chọn tốc độ (Tài khoản): 6 tháng'],
    ['#/ielts/plan?sc=mid&unit=4', '34 · Chặng đang học có nút Thi vượt'],
    ['#/ielts/plan/exam?unit=4&sc=mid', '35 · Thi vượt: giới thiệu'],
    ['#/ielts/plan/exam?unit=4&sc=mid&step=q&n=7', '36 · Thi vượt: câu 7/20'],
    ['#/ielts/plan/exam?unit=4&sc=mid&step=pass&ok=17', '37 · Thi vượt: đạt 17/20'],
    ['#/ielts/plan/exam?unit=4&sc=mid&step=fail&ok=13', '38 · Thi vượt: chưa đạt 13/20'],
    ['#/ielts/plan?sc=mid&unit=2&mastered=2', '39 · Chặng đã thi vượt (✓ màu riêng)']
  ];
  EP.register({ id: 'road7', prefix: 'r7', sprint: 'Q20b', title: 'Lộ trình 0→7.0: bản đồ + Hôm nay', screens: SCREENS, route: gate, act: act, streak: streak, topbar: topbar, after: after,
    reset: function () { ui.open = null; ui.hash = null; mu.hash = null; mu.unit = null; mu.sel = null; ex.hash = null; } });
})();
