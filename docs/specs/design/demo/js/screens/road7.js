/* Lộ trình 0 → 7.0 (Q10): màn "Hôm nay" (/ielts/plan) và màn "Lộ trình" (/ielts/plan/road). Dữ liệu = data/road.js (content/road/curriculum.json).
   Mô hình: 364 ngày; mỗi ngày ≤ 3 mục. Mục xong = progress.done('road', 'd<ngày>.<số thứ tự>'). Ngày hiện tại = ngày đầu tiên (từ ngày bắt đầu)
   chưa "qua": 1 ngày chỉ qua khi mọi mục bắt buộc xong VÀ ngày xong đã trước hôm nay (nút "Sang ngày mai"); không mở trước ngày.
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

  // ── Mô hình trạng thái: từ engine (thật) hoặc từ kịch bản sc=… (chụp ảnh) ──
  var SC = {
    first: { start: 1, cur: 1, done: {}, streak: 0, band: false },
    mid: { start: 1, cur: 37, done: { 0: 1 }, streak: 6, band: false },
    part: { start: 1, cur: 37, done: { 0: 1, 1: 1 }, streak: 6, band: false },
    done: { start: 1, cur: 37, done: { 0: 1 }, streak: 7, band: false, req: true },
    all: { start: 1, cur: 37, done: { 0: 1, 1: 1, 2: 1 }, streak: 7, band: false },
    rest: { start: 1, cur: 10, done: {}, streak: 9, band: false },
    check: { start: 1, cur: 141, done: {}, streak: 9, band: false },
    survey: { start: 0, cur: 0, done: {}, streak: 0, band: 5.5 },
    nosurvey: { start: 1, cur: 1, done: {}, streak: 0, band: false, nosurvey: true },
    end: { start: 1, cur: 365, done: {}, streak: 31, band: false }
  };
  function model(q) {
    var m = { start: 1, cur: 1, band: null, noSurvey: false, streak: 0, isDone: null, passed: null }, sc = q && SC[q.sc];
    if (sc) {
      var st = sc.band ? firstDay(startUnit(sc.band)) : sc.start;
      m.start = st; m.cur = sc.cur || st; m.band = sc.band || null; m.noSurvey = !!sc.nosurvey; m.streak = sc.streak;
      m.isDone = function (d, i) { return d === m.cur && !!sc.done[i]; };
      m.passed = function (d) { return d >= m.start && d < m.cur; };
      return m;
    }
    var E = eng(), b = selfBand(), today = E.today();
    m.band = b; m.noSurvey = !survey(); m.start = firstDay(startUnit(b));
    m.isDone = function (d, i) { return E.progress.isDone('road', itemId(d, i)); };
    function reqDone(d) { var dd = dayOf(d); return dd.items.every(function (it, i) { return !it.required || m.isDone(d, i); }); }
    function doneDate(d) { var dd = dayOf(d), best = ''; dd.items.forEach(function (it, i) { var r = E.progress.get('road', itemId(d, i)); if (r && r.date > best) best = r.date; }); return best; }
    m.passed = function (d) { return d >= m.start && reqDone(d) && doneDate(d) < today; };
    var c = m.start; while (c <= CUR.days_total && m.passed(c)) c++;
    m.cur = c; m.streak = E.streak();
    return m;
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
    return '<div class="seg r7-tabs" role="tablist"><a class="segb' + (active === 'today' ? ' on' : '') + '" role="tab" aria-selected="' + (active === 'today') + '" href="#/ielts/plan' + keep + '">Hôm nay</a>' +
      '<a class="segb' + (active === 'road' ? ' on' : '') + '" role="tab" aria-selected="' + (active === 'road') + '" href="#/ielts/plan/road' + keep + '">Lộ trình</a></div>';
  }
  function whyLine(m, A) {
    if (m.noSurvey) return '<p class="r7-why">Chưa có khảo sát đầu vào, nên bắt đầu từ ngày 1. <a class="r7-lk" href="#/onboarding/1">Làm khảo sát</a></p>';
    if (m.start > 1) return '<p class="r7-why">Bắt đầu từ ngày ' + m.start + ' vì bạn khai band ' + (m.band != null ? m.band.toFixed(1) : '') + ': bỏ qua ' + (m.start - 1) + ' ngày đã vững.</p>';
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
      dots += '<span class="r7-dot ' + cls + '" role="img" aria-label="Ngày ' + d + (cls === 'ok' ? ': xong' : cls === 'now' ? ': hôm nay' : st === 'skipped' ? ': bỏ qua' : ': sắp tới') + '"></span>';
    }
    return '<div class="r7-week" aria-label="Tuần này"><span class="r7-cap">Tuần này</span><span class="r7-dots">' + dots + '</span></div>';
  }
  function today(q, A) {
    var m = model(q), ic = A.ic, body;
    if (m.cur > CUR.days_total) {
      body = '<section class="r7-hero r7-end"><span class="r7-ok">' + ic('trophy', 32) + '</span><h1>Bạn đã hoàn thành lộ trình 0 → 7.0</h1><p class="r7-sub">' + CUR.days_total + ' ngày · chuỗi ' + m.streak + ' ngày</p>' +
        '<a class="btn out wide" href="#/ielts/plan/road' + (q.sc ? '?sc=' + q.sc : '') + '">Xem lộ trình</a></section>';
      return '<div class="page r7">' + tabs('today', q, A) + body + '</div>';
    }
    var d = dayOf(m.cur), c = counts(m, m.cur), minutes = d.items.reduce(function (s, i) { return s + i.minutes; }, 0);
    var next = -1; d.items.forEach(function (it, i) { if (next < 0 && !(m.isDone(m.cur, i))) next = i; });
    var rows = d.items.map(function (it, i) {
      var ok = m.isDone(m.cur, i);
      return '<li class="r7-it' + (ok ? ' ok' : i === next ? ' next' : '') + '"><span class="r7-ck" aria-hidden="true">' + (ok ? ic('check', 16) : '') + '</span>' +
        '<span class="r7-nm">' + esc(it.title_vi) + '</span><span class="r7-min">' + it.minutes + ' phút</span></li>';
    }).join('');
    var head = '<header class="r7-head"><p class="r7-eyebrow">Ngày ' + d.day + ' / ' + CUR.days_total + ' · ' + esc(tierName(d.tier)) + '</p><h1>' + esc(plainTitle(d)) + '</h1>' + dayTag(d) + '</header>';
    var action;
    if (c.all) {
      action = '<div class="r7-done">' + '<span class="r7-ok">' + ic('check', 24) + '</span><div><b>Hôm nay đã xong</b><span class="r7-sub">' + ic('flame', 14) + ' Chuỗi ' + m.streak + ' ngày</span></div></div>';
    } else if (c.req) {
      action = '<div class="r7-done"><span class="r7-ok">' + ic('check', 24) + '</span><div><b>Đã đạt hôm nay</b><span class="r7-sub">' + ic('flame', 14) + ' Chuỗi ' + m.streak + ' ngày</span></div></div>' +
        '<button type="button" class="btn out r7-go" data-act="r7:start" data-i="' + next + '">Làm thêm</button>';
    } else {
      action = '<button type="button" class="btn pri r7-go" data-act="r7:start" data-i="' + next + '">' + ic('play', 18) + (c.done ? 'Làm tiếp' : 'Bắt đầu') + '</button>';
    }
    var goal = d.goal_vi ? '<p class="r7-goal">' + esc(d.goal_vi) + '</p>' : '';
    // ≥ 1024: 2 cột (việc hôm nay | chuỗi, tuần, tiến độ); dưới 1024: 1 cột, dải tuần ở cuối như cũ
    return '<div class="page r7 r7-today">' + tabs('today', q, A) + '<div class="r7-cols"><div class="r7-main">' + head + goal + whyLine(m, A) + '<ul class="r7-list">' + rows + '</ul>' +
      '<p class="r7-sub r7-tot">' + d.items.length + ' mục · ' + minutes + ' phút</p>' + action + weekStrip(m, A) + '</div>' + side(m, d, c, A) + '</div></div>';
  }
  function side(m, d, c, A) {
    var ic = A.ic, base = Math.floor((m.cur - 1) / 7) * 7 + 1, cols = '';
    for (var i = 0; i < 7; i++) {
      var n = base + i; if (n > CUR.days_total) break;
      var st = dayState(m, n), cc = st === 'cur' ? counts(m, n) : null, cls = st === 'done' || (cc && cc.req) ? 'ok' : st === 'cur' ? 'now' : st === 'skipped' ? 'skip' : '';
      cols += '<li><span class="r7-dot ' + cls + '" role="img" aria-label="Ngày ' + n + (cls === 'ok' ? ': xong' : cls === 'now' ? ': hôm nay' : st === 'skipped' ? ': bỏ qua' : ': sắp tới') + '"></span><span class="r7-cap">' + n + '</span></li>';
    }
    var streak = '<section class="card r7-sc"><h2 class="r7-sh">Chuỗi ngày</h2><div class="r7-streak"><span class="r7-flame">' + ic('flame', 28) + '</span><b>' + m.streak + '</b><span>ngày liên tiếp</span></div>' +
      '<p class="r7-sub">' + (c.req ? 'Đã đạt hôm nay' : 'Xong 1 mục bắt buộc để giữ chuỗi') + '</p></section>';
    var week = '<section class="card r7-sc"><h2 class="r7-sh">Tuần này</h2><ol class="r7-wdots">' + cols + '</ol></section>';
    var tiers = CUR.tiers.map(function (t) {
      var days = CUR.days.filter(function (x) { return x.tier === t.code; }), a = days[0].day, b = days[days.length - 1].day, now = t.code === d.tier, past = b < m.cur;
      return '<li class="r7-tr' + (now ? ' now' : past ? ' past' : '') + '"><span class="r7-tm" aria-hidden="true">' + (past ? ic('check', 14) : '') + '</span><span class="r7-tn">' + esc(t.name_vi) + '</span><span class="r7-cnt">Ngày ' + a + '–' + b + '</span></li>';
    }).join('');
    var progress = '<section class="card r7-sc"><h2 class="r7-sh">Tiến độ</h2><p class="r7-pn"><b>Ngày ' + m.cur + '</b> / ' + CUR.days_total + '</p>' +
      '<div class="r7-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + CUR.days_total + '" aria-valuenow="' + (m.cur - 1) + '"><i style="width:' + Math.round((m.cur - 1) / CUR.days_total * 100) + '%"></i></div><ol class="r7-tiers">' + tiers + '</ol></section>';
    return '<aside class="r7-side" aria-label="Tiến độ của bạn">' + streak + week + progress + '</aside>';
  }

  // ── Màn Lộ trình: danh sách theo tuần ──
  function weekRange(w) { var a = (w - 1) * 7 + 1; return [a, Math.min(CUR.days_total, a + 6)]; }
  function road(q, A) {
    var m = model(q), ic = A.ic, weeks = Math.ceil(CUR.days_total / 7), curW = Math.ceil(Math.min(m.cur, CUR.days_total) / 7);
    if (ui.open == null) ui.open = {};
    if (ui.hash !== location.hash) { ui.hash = location.hash; ui.open = {}; ui.open[q.open ? +q.open : curW] = 1; }
    var skippedTo = m.start - 1, out = '', lastTier = null;
    if (skippedTo > 0) out += '<p class="r7-skip">' + ic('skip', 16) + 'Ngày 1–' + skippedTo + ': bỏ qua theo khảo sát</p>';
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
          var inner = '<span class="r7-dm" aria-hidden="true">' + mark + '</span><span class="r7-dn"><b>Ngày ' + e + '</b> ' + esc(plainTitle(dd)) + '</span>' + (st === 'cur' ? '<span class="chip">Hôm nay</span>' : '');
          out += st === 'cur'
            ? '<li><a class="r7-day cur" href="#/ielts/plan' + (q.sc ? '?sc=' + q.sc : '') + '">' + inner + '</a></li>'
            : '<li><div class="r7-day ' + st + '"' + (lock ? ' aria-disabled="true"' : '') + '>' + inner + '</div></li>';
        }
        out += '</ul>';
      }
      out += '</section>';
    }
    var d0 = Math.min(m.cur, CUR.days_total), dc = dayOf(d0);
    var sum = m.cur > CUR.days_total ? 'Đã hoàn thành' : 'Ngày ' + m.cur + ' / ' + CUR.days_total + ' · Chặng ' + dc.unit + ' · ' + tierName(dc.tier);
    return '<div class="page r7">' + tabs('road', q, A) + '<header class="r7-head"><h1>Lộ trình</h1><p class="r7-sub">' + sum + '</p></header><div class="r7-wks">' + out + '</div></div>';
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
  function route(p, q, A) {
    if (!CUR) return null;
    if (p[0] === 'ielts' && p[1] === 'plan' && !q.s) {
      if (!p[2]) return { active: 'plan', html: today(q, A) };
      if (p[2] === 'road') return { active: 'plan', html: road(q, A) };
    }
    if (q.node && /^d\d+\.\d$/.test(q.node)) { var n = nodeOf(q.node, A), h = n && EP.road.take(p, q, A, n); if (h) return { full: true, html: h }; }
    return null;
  }
  function act(a, el, A) {
    var q = A.parse().q;
    if (a === 'wk') { var w = +el.dataset.w; ui.open[w] = !ui.open[w]; return A.render(); }
    if (a === 'start') {
      var m = model(q), id = itemId(m.cur, +el.dataset.i), n = nodeOf(id, A), h = hrefFor(n, A);
      return A.go(h + (h.indexOf('?') < 0 ? '?' : '&') + 'from=road&node=' + id);
    }
  }
  // Nạp dữ liệu 1 lần rồi vẽ lại (route trả null cho tới khi nạp xong → màn cũ không lộ ra vì ta trả khung chờ)
  var loading = false;
  function gate(p, q, A) {
    if (!CUR && p[0] === 'ielts' && p[1] === 'plan' && !q.s && (!p[2] || p[2] === 'road')) {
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
  var SCREENS = [
    ['#/ielts/plan?sc=first', '1 · Hôm nay: ngày đầu'],
    ['#/ielts/plan?sc=mid', '2 · Hôm nay: đang làm dở'],
    ['#/ielts/plan?sc=done', '3 · Hôm nay: đã đạt, còn mục thêm'],
    ['#/ielts/plan?sc=all', '4 · Hôm nay: đã xong hết'],
    ['#/ielts/plan?sc=rest', '5 · Hôm nay: ngày kiểm tra chặng'],
    ['#/ielts/plan?sc=survey', '6 · Hôm nay: bắt đầu theo khảo sát'],
    ['#/ielts/plan?sc=nosurvey', '7 · Hôm nay: chưa khảo sát'],
    ['#/ielts/plan?sc=end', '8 · Hôm nay: hoàn thành toàn bộ'],
    ['#/ielts/plan/road?sc=mid', '9 · Lộ trình: tuần hiện tại mở'],
    ['#/ielts/plan/road?sc=survey', '10 · Lộ trình: bỏ qua theo khảo sát'],
    ['#/ielts/plan/road?sc=end', '11 · Lộ trình: hoàn thành toàn bộ']
  ];
  EP.register({ id: 'road7', prefix: 'r7', sprint: 'Q10', title: 'Hôm nay + Lộ trình 0→7.0', screens: SCREENS, route: gate, act: act, streak: streak,
    reset: function () { ui.open = null; ui.hash = null; } });
})();
