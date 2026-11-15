/* Demo S5 · F11 Đường học. Màn: /ielts/plan (đường), /ielts/plan/week (dạng danh sách), màn làm bài rút gọn (?from=road&node=…).
   Tham số: s=new|mid|done|missed (kịch bản), sheet=lit|<id> (mở thẻ việc), tap=locked (bấm nút khoá), just=<id> (vừa xong),
   rm=1 (giả lập giảm chuyển động), past=open (mở các tuần đã qua), focus=top|future|missed (chỗ cuộn tới khi mở; mặc định nút sáng).
   Việc bấm trong demo (xong, bỏ qua) lưu ở localStorage 'ep-demo-s5-road', theo từng kịch bản; "Đặt lại dữ liệu mẫu" xoá. */
(function () {
  'use strict';
  var LKEY = 'ep-demo-s5-road';
  var L = loadL();
  var ui = { hash: null, sheet: null, scrolled: null, tapped: null, toasted: null };

  function loadL() { try { return JSON.parse(localStorage.getItem(LKEY)) || {}; } catch (e) { return {}; } }
  function saveL() { try { localStorage.setItem(LKEY, JSON.stringify(L)); } catch (e) { /* bỏ qua */ } }
  function live(scn) { return L[scn] || (L[scn] = { done: {}, skip: {} }); }

  // ── Loại việc: tên, màu (p primary · r đọc · l nghe · a kiểm tra), icon, link sâu (F11 bảng Link sâu) ──
  var K = {
    diagnostic: { name: 'Kiểm tra đầu vào', short: 'Kiểm tra đầu vào', c: 'p', icon: 'target', screen: 'Kiểm tra đầu vào', href: '/ielts/diagnostic', pct: true },
    vocab_review: { name: 'Ôn từ vựng', short: 'Ôn từ', c: 'p', icon: 'repeat', screen: 'Ôn từ', href: '/ielts/vocab/review?kind=review' },
    vocab_new: { name: 'Học 10 từ mới', short: '10 từ mới', c: 'p', icon: 'Từ vựng', screen: 'Học từ mới', href: '/ielts/vocab/review?kind=new' },
    grammar: { name: 'Ngữ pháp', short: 'Ngữ pháp', c: 'p', icon: 'Ngữ pháp', screen: 'Luyện ngữ pháp', href: '/ielts/grammar/present-perfect/2/practice' },
    reading: { name: 'Đọc', short: 'Đọc', c: 'r', skill: 'Đọc', icon: 'bookopen', screen: 'Đọc', href: '/ielts/reading/cam15-t2?parts=1', pct: true },
    listening: { name: 'Nghe', short: 'Nghe', c: 'l', skill: 'Nghe', icon: 'headphones', screen: 'Nghe', href: '/ielts/listening/cam15-t3?parts=3', pct: true },
    dictation: { name: 'Chính tả', short: 'Chính tả', c: 'l', skill: 'Nghe', icon: 'pen', screen: 'Chính tả', href: '/ielts/dictation/d14' },
    weekly_check: { name: 'Kiểm tra tuần', short: 'Kiểm tra tuần', c: 'a', icon: 'flag', screen: 'Kiểm tra tuần', href: '/ielts/reading/cam14-t1?parts=2', pct: true }
  };
  var WD = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  // Mẫu ngày tầng Nền tảng (đã thay Viết/Nói bằng việc có màn, như F6). [loại, phút, chi tiết theo ngày T2..CN]
  var TPL = {
    even: [['vocab_review', 15, ['24 từ đến hạn', '', '21 từ đến hạn', '', '19 từ đến hạn']], ['vocab_new', 10, ['Chủ đề Education', '', 'Chủ đề Health', '', 'Chủ đề Work']],
      ['listening', 30, ['Section 2 · Multiple choice', '', 'Section 3 · Matching', '', 'Section 4 · Note completion']], ['grammar', 20, ['Present Perfect · Bài 1', '', 'Present Perfect · Bài 2', '', 'Past Perfect · Bài 1']],
      ['dictation', 15, ['Bài 13 · Weekend plans', '', 'Bài 14 · Daily routines', '', 'Bài 16 · Booking a room']]],
    odd: [['vocab_review', 15, ['', '18 từ đến hạn', '', '22 từ đến hạn']], ['vocab_new', 10, ['', 'Chủ đề Environment', '', 'Chủ đề Travel']],
      ['reading', 30, ['', 'Passage 1 · True/False/Not Given', '', 'Passage 2 · Matching headings']], ['grammar', 20, ['', 'Past Simple vs Present Perfect', '', 'Articles · Bài 1']],
      ['dictation', 15, ['', 'Bài 15 · At the library', '', 'Bài 17 · Lost property']]],
    sun: [['vocab_review', 15, []], ['weekly_check', 60, []]]
  };
  var MS = [{ m: 1, band: '5.0', week: 17 }, { m: 2, band: '6.0', week: 39 }, { m: 3, band: '6.5', week: 52 }, { m: 4, band: '7.0', week: 65 }];
  // Kịch bản. st: mỗi ngày 1 mảng theo thứ tự việc: số = đã xong (sao), 's' = bỏ qua, trống = chưa làm.
  var SC = {
    new: { week: 1, weekStart: '2026-11-16', today: 0, placement: true, band: null, streak: 0, past: null, st: {} },
    mid: { week: 3, weekStart: '2026-11-16', today: 2, band: '5.0', streak: 6, past: [[1, 25, 27, 70], [2, 27, 28, 78]], st: { 0: [3, 3, 2, 3, 3], 1: [3, 3, 3, 3, 3], 2: [3, 3] } },
    done: { week: 3, weekStart: '2026-11-16', today: 2, band: '5.0', streak: 7, past: [[1, 25, 27, 70], [2, 27, 28, 78]], st: { 0: [3, 3, 2, 3, 3], 1: [3, 3, 3, 3, 3], 2: [3, 3, 2, 3, 3] } },
    missed: { week: 3, weekStart: '2026-11-16', today: 2, band: '5.0', streak: 1, past: [[1, 25, 27, 70], [2, 27, 28, 78]], st: { 0: [3, 3, 2, 3, 3], 1: [3, 3, null, null, 's'], 2: [3] } }
  };
  var BANDS = { l: '5.5', r: '5.0', w: '4.5', s: '5.0' };

  function addDays(iso, n) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function dm(iso) { return iso.slice(8, 10) + '/' + iso.slice(5, 7); }
  function dmy(iso) { return dm(iso) + '/' + iso.slice(0, 4); }
  function scnOf(q) { return SC[q.s] ? q.s : 'mid'; }

  // ── Dữ liệu 1 kịch bản (giống GET /api/v1/ielts/road) ──
  function model(scn, q) {
    var c = SC[scn], lv = live(scn), days = [], lit = null;
    for (var d = 0; d < 7; d++) {
      var date = addDays(c.weekStart, d), rest = d === 5;
      var tpl = rest ? [] : d === 6 ? TPL.sun : d % 2 === 0 ? TPL.even : TPL.odd;
      var nodes = tpl.map(function (t, i) {
        var s = (c.st[d] || [])[i];
        return { id: 'd' + d + 'n' + i, kind: t[0], minutes: t[1], detail: d <= c.today ? (t[2][d] || (t[0] === 'weekly_check' ? '1 passage + 2 section' : '20 từ đến hạn')) : null,
          status: typeof s === 'number' ? 'done' : s === 's' ? 'skipped' : 'pending', stars: typeof s === 'number' ? s : 0, day: d };
      });
      if (c.placement && d === 0) nodes.unshift({ id: 'diag', kind: 'diagnostic', minutes: 10, detail: 'Đọc + Nghe · tự đổi độ khó', status: 'pending', stars: 0, day: 0 });
      nodes.forEach(function (n) {
        if (lv.done[n.id]) { n.status = 'done'; n.stars = lv.done[n.id]; } else if (lv.skip[n.id] && n.status !== 'done') n.status = 'skipped';
        if (q.just === n.id && n.status !== 'done') { n.status = 'done'; n.stars = K[n.kind].pct ? 2 : 3; }
        if (n.status === 'done' || n.status === 'skipped') n.vis = n.status;
        else if (d < c.today) n.vis = 'missed';
        else if (d === c.today && !lit) { n.vis = 'lit'; lit = n; } else n.vis = 'locked';
      });
      days.push({ d: d, date: date, rest: rest, isToday: d === c.today, nodes: nodes });
    }
    var today = days[c.today].nodes;
    var stars = 0; days.forEach(function (x) { x.nodes.forEach(function (n) { stars += n.stars; }); });
    return { scn: scn, c: c, days: days, lit: lit, allDone: !lit, todayDone: today.filter(function (n) { return n.status === 'done'; }).length, todayTotal: today.length,
      weekStars: stars, weekDone: days.reduce(function (a, x) { return a + x.nodes.filter(function (n) { return n.status === 'done'; }).length; }, 0),
      weekTotal: days.reduce(function (a, x) { return a + x.nodes.length; }, 0) };
  }
  function findNode(m, id) { var hit = null; m.days.forEach(function (x) { x.nodes.forEach(function (n) { if (n.id === id) hit = n; }); }); return hit; }
  function dayLabel(m, x) { return x.isToday ? 'Hôm nay' : WD[x.d] + ' ' + dm(x.date); }
  function nodeTitle(n) { var k = K[n.kind], first = n.detail ? n.detail.split(' · ')[0] : ''; return k.pct && n.kind !== 'diagnostic' && n.kind !== 'weekly_check' && first ? k.name + ' · ' + first : k.name; }
  function qType(n) { var k = K[n.kind]; return k.pct && n.detail && n.kind !== 'diagnostic' && n.kind !== 'weekly_check' ? n.detail.split(' · ')[1] : null; }
  function msWeekEnd(c, week) { return addDays(c.weekStart, (week - c.week) * 7 + 6); }
  function tierOf(w) { return w <= 10 ? 'Nền tảng' : 'Định dạng'; }

  function stars(n, A, sz) {
    var h = ''; for (var i = 1; i <= 3; i++) h += '<i class="' + (i <= n ? 'on' : '') + '">' + A.ic('star', sz || 14) + '</i>';
    return '<span class="rn-s" aria-hidden="true">' + h + '</span>';
  }
  function aria(m, x, n, i) {
    var where = x.isToday ? 'Bài ' + (i + 1) + '/' + x.nodes.length + ' hôm nay' : WD[x.d] + ' ' + dm(x.date) + ', bài ' + (i + 1) + '/' + x.nodes.length;
    var st = { done: 'đã xong · ' + n.stars + ' sao', lit: 'bài tiếp theo, bấm để bắt đầu', locked: 'đang khoá', missed: 'bỏ lỡ, làm bù được', skipped: 'đã bỏ qua' }[n.vis];
    return where + ': ' + nodeTitle(n) + (qType(n) ? ' · ' + qType(n) : '') + ' · ' + n.minutes + ' phút · ' + st;
  }

  // ── Đường ──
  var OFF = [0, 18, 27, 18, 0, -18, -27, -18];
  function road(q, A) {
    var scn = scnOf(q), m = model(scn, q), c = m.c, ic = A.ic, esc = A.esc;
    var y = 20, k = 0, pts = [], html = [], doneIdx = -1, litIdx = -1, justId = q.just, arriveId = q.just && m.lit ? m.lit.id : null;
    function wave() { var o = OFF[k % OFF.length]; k++; return 50 + o; }
    function pt(x, cy, kind) { pts.push({ x: x, y: cy, kind: kind }); return pts.length - 1; }
    var pastOpen = q.past === 'open';

    if (c.past && pastOpen) c.past.forEach(function (w) {
      var x = wave(), cy = y + 30;
      doneIdx = pt(x, cy);
      html.push('<button type="button" class="rn st-weekdone" style="left:' + x + '%;top:' + (cy - 28) + 'px" data-act="r:list" aria-label="Tuần ' + w[0] + ' · ' + w[1] + '/' + w[2] + ' bài · ' + w[3] + ' sao">' +
        '<span class="rn-c">' + ic('check', 24) + '</span><span class="rn-s one" aria-hidden="true"><i class="on">' + ic('star', 14) + '</i>' + w[3] + '</span>' +
        '<span class="rn-l"><b>Tuần ' + w[0] + '</b><small>' + w[1] + '/' + w[2] + ' bài</small></span></button>');
      y += 108;
    });

    m.days.forEach(function (x) {
      var cy = y + 26, done = x.nodes.filter(function (n) { return n.status === 'done'; }).length;
      var pi = pt(50, cy, 'station');
      if (x.d < c.today || (x.isToday && m.allDone)) doneIdx = pi;
      var cnt = x.rest || x.d > c.today || x.isToday ? '' : '<small class="' + (done === x.nodes.length ? 'ok' : 'warn') + '">' + (done === x.nodes.length ? ic('check', 14) : '') + done + '/' + x.nodes.length + '</small>';
      html.push('<div class="rs' + (x.isToday ? ' today' : '') + (x.rest ? ' rest' : '') + '" style="top:' + cy + 'px">' + (x.rest ? ic('moon', 14) : x.isToday ? ic('flag', 14) : '') +
        '<span>' + dayLabel(m, x) + (x.rest ? ' · Nghỉ' : '') + '</span>' + cnt + '</div>');
      y += 64;
      x.nodes.forEach(function (n, i) {
        var lit = n.vis === 'lit', r = lit ? 36 : 28;
        if (lit) y += 30;
        var cx = wave(), ncy = y + r + 4, idx = pt(cx, ncy, 'node');
        if (lit) litIdx = idx; else if (n.vis !== 'locked' && litIdx < 0 && x.d <= c.today) doneIdx = idx;
        var kd = K[n.kind], icon = n.vis === 'done' ? 'check' : n.vis === 'locked' ? 'lock' : n.vis === 'skipped' ? 'minus' : kd.icon;
        var sub = n.vis === 'skipped' ? 'Đã bỏ qua' : n.vis === 'missed' ? 'Bù · ' + n.minutes + ' phút' : n.vis === 'done' ? '' : n.minutes + ' phút';
        html.push('<button type="button" class="rn k-' + kd.c + ' st-' + n.vis + (n.id === justId ? ' just' : '') + (n.id === arriveId ? ' arrive' : '') + (n.kind === 'weekly_check' ? ' big' : '') + '"' +
          ' style="left:' + cx + '%;top:' + (ncy - r) + 'px" data-act="r:node" data-id="' + n.id + '" aria-label="' + esc(aria(m, x, n, i)) + '">' +
          (lit ? '<span class="rn-bub">Bắt đầu</span>' : '') +
          '<span class="rn-c">' + ic(icon, lit ? 30 : 24) + (n.vis === 'missed' ? '<span class="rn-tag">Bù</span>' : '') + '</span>' +
          (n.vis === 'done' ? stars(n.stars, A) : '') +
          '<span class="rn-l"><b>' + esc(kd.short) + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' +
          (n.id === justId ? '<span class="rn-plus" aria-hidden="true">+' + n.stars + ' ' + ic('star', 14) + '</span>' : '') + '</button>');
        if (lit && n.kind === 'diagnostic') html.push('<button type="button" class="rn-skip" style="left:' + cx + '%;top:' + (ncy + r + 58) + 'px" data-act="r:skip" data-id="' + n.id + '">Bỏ qua</button>');
        y += (lit ? 132 : 112) + (lit && n.kind === 'diagnostic' ? 36 : 0);
      });
      if (x.isToday && m.allDone) {
        var by = y + 92; doneIdx = pt(50, by, 'banner');
        var next = m.days[x.d + 1] && m.days[x.d + 1].rest ? m.days[x.d + 2] : m.days[x.d + 1];
        var mins = next ? next.nodes.reduce(function (a, n) { return a + n.minutes; }, 0) : 0;
        var tstars = x.nodes.reduce(function (a, n) { return a + n.stars; }, 0);
        html.push('<div class="rban" style="top:' + by + 'px" role="status"><span class="rban-i">' + ic('party', 28) + '</span><b>Hôm nay xong rồi</b>' +
          '<p><span class="st">' + ic('star', 16) + tstars + ' sao</span><span class="fl">' + ic('flame', 16) + c.streak + ' ngày liên tiếp</span></p>' +
          (next ? '<small>' + (next.isToday ? '' : WD[next.d] + ' ' + dm(next.date)) + ': ' + next.nodes.length + ' bài · ' + mins + ' phút</small>' : '') +
          '<button type="button" class="btn out" data-act="r:list">' + ic('list', 16) + 'Học thêm</button></div>');
        y += 192;
      }
    });

    var futureStart = pts.length;
    for (var w = c.week + 1; w <= MS[0].week - 1; w++) {
      var wx = wave(), wcy = y + 30; pt(wx, wcy, 'week');
      html.push('<button type="button" class="rn st-week" style="left:' + wx + '%;top:' + (wcy - 24) + 'px" data-act="r:week" data-w="' + w + '" aria-label="Tuần ' + w + ' · ' + tierOf(w) + ' · đang khoá">' +
        '<span class="rn-c">' + ic('lock', 20) + '</span><span class="rn-l"><b>Tuần ' + w + '</b><small>' + tierOf(w) + '</small></span></button>');
      y += 96;
    }
    var ty = y + 44; pt(50, ty, 'trophy');
    html.push('<button type="button" class="rn st-trophy" style="left:50%;top:' + (ty - 40) + 'px" data-act="r:trophy" aria-label="Mốc 1 · Band 5.0 · kiểm tra Chủ nhật ' + dmy(msWeekEnd(c, MS[0].week)) + '">' +
      '<span class="rn-c">' + ic('trophy', 34) + '</span><span class="rn-l"><b>Mốc 1 · Band ' + MS[0].band + '</b><small>Tuần ' + MS[0].week + ' · CN ' + dmy(msWeekEnd(c, MS[0].week)) + '</small></span></button>');
    y += 160;
    var ly = y + 24, tailFrom = pts.length - 1; pt(50, ly, 'later');
    html.push('<div class="rlater" style="top:' + ly + 'px"><div class="rlt">' + MS.slice(1).map(function (s) {
      return '<span class="rlt-i"><span class="rlt-c">' + ic('trophy', 18) + '</span><small>Mốc ' + s.m + ' · ' + s.band + '</small></span>';
    }).join('') + '</div><p>Còn ' + (MS[3].week - MS[0].week) + ' tuần · Mốc 2 → 4</p></div>');
    y += 150;

    var H = y, main = pts.slice(0, tailFrom + 1), upto = litIdx >= 0 ? litIdx : doneIdx;
    function d(ps) { if (ps.length < 2) return ''; var s = 'M' + ps[0].x + ' ' + ps[0].y; for (var i = 1; i < ps.length; i++) { var a = ps[i - 1], b = ps[i], my = (b.y - a.y) / 2; s += ' C' + a.x + ' ' + (a.y + my) + ' ' + b.x + ' ' + (b.y - my) + ' ' + b.x + ' ' + b.y; } return s; }
    var svg = '<svg class="rpath" viewBox="0 0 100 ' + H + '" preserveAspectRatio="none" style="height:' + H + 'px" aria-hidden="true">' +
      '<path class="rp-base" d="' + d(main) + '"/>' + (upto > 0 ? '<path class="rp-done" d="' + d(pts.slice(0, upto + 1)) + '"/>' : '') +
      '<path class="rp-mark" d="' + d(main) + '"/><path class="rp-tail" d="' + d(pts.slice(tailFrom)) + '"/></svg>';
    void futureStart;

    var pastBar = c.past ? '<button type="button" class="rpast" data-act="r:past" aria-expanded="' + pastOpen + '">' +
      '<span class="rpast-i">' + ic('check', 16) + '</span><span><b>Tuần 1–' + (c.week - 1) + '</b> · ' + c.past.reduce(function (a, w) { return a + w[1]; }, 0) + '/' + c.past.reduce(function (a, w) { return a + w[2]; }, 0) + ' bài · ' +
      '<span class="st">' + ic('star', 14) + c.past.reduce(function (a, w) { return a + w[3]; }, 0) + '</span></span>' + ic(pastOpen ? 'chevu' : 'chevd', 18) + '</button>' : '';

    return '<div class="road' + (q.rm ? ' rm' : '') + '"><h1 class="sr">Lộ trình</h1>' + topBar(m, A) +
      '<div class="rwrap"><div class="rcol">' + pastBar +
      '<div class="rmap" style="height:' + H + 'px">' + svg + html.join('') + '</div>' +
      '<div class="rend"><button type="button" class="btn out" data-act="r:list">' + ic('list', 16) + 'Xem dạng danh sách</button></div></div>' +
      side(m, A) + '</div></div>';
  }

  function topBar(m, A) {
    var c = m.c, pct = Math.round((c.week - 1) / MS[0].week * 100 + 100 / MS[0].week / 2);
    return '<div class="rtop"><div class="rtop-in">' +
      '<span class="rband" title="Band dự đoán → mục tiêu">' + A.ic('target', 16) + '<b>' + (c.band || '—') + '</b><span class="arr">→</span>7.0</span>' +
      '<span class="rms"><span class="rms-t">Mốc 1 · Tuần ' + c.week + '/' + MS[0].week + '</span><span class="rbar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ mốc 1"><i style="width:' + pct + '%"></i></span></span>' +
      '<span class="stat fl" title="Chuỗi ngày học">' + A.ic('flame', 16) + c.streak + '</span>' +
      '<span class="rtoday' + (m.allDone ? ' ok' : '') + '">' + (m.allDone ? A.ic('check', 14) : '') + 'Hôm nay <b>' + m.todayDone + '/' + m.todayTotal + '</b></span>' +
      '</div></div>';
  }

  function side(m, A) {
    var c = m.c, ic = A.ic, left = MS[0].week - c.week;
    var sk = [['l', 'Nghe'], ['r', 'Đọc'], ['w', 'Viết'], ['s', 'Nói']];
    return '<aside class="rside" aria-label="Mốc và band">' +
      '<section class="rcard"><div class="rch"><span class="rtro-s">' + ic('trophy', 20) + '</span><div><b>Mốc 1 · Band ' + MS[0].band + '</b><small>Tuần ' + c.week + '/' + MS[0].week + ' · còn ' + left + ' tuần</small></div></div>' +
      '<span class="rbar"><i style="width:' + Math.round(c.week / MS[0].week * 100) + '%"></i></span>' +
      '<p class="rmut">Kiểm tra mốc: CN ' + dmy(msWeekEnd(c, MS[0].week)) + ' · đề đủ 4 kỹ năng</p>' +
      '<ol class="rmsl">' + MS.map(function (s) { return '<li class="' + (s.m === 1 ? 'on' : '') + '"><span>Mốc ' + s.m + '</span><b>' + s.band + '</b><small>Tuần ' + s.week + '</small></li>'; }).join('') + '</ol></section>' +
      '<section class="rcard"><div class="rch"><div><small>Band dự đoán</small><b class="rbig">' + (c.band || '—') + ' <span>→ 7.0</span></b></div></div>' +
      (c.band ? '<ul class="rsk">' + sk.map(function (s) { return '<li><span class="dot k-' + s[0] + '"></span>' + s[1] + '<b class="bd k-' + s[0] + '">' + BANDS[s[0]] + '</b></li>'; }).join('') + '</ul>'
        : '<p class="rmut">Làm Kiểm tra đầu vào để có band.</p>') + '</section>' +
      '<section class="rcard row"><span>Tuần ' + c.week + '</span><span class="rmut">' + m.weekDone + '/' + m.weekTotal + ' bài</span><span class="st">' + ic('star', 16) + m.weekStars + '</span></section>' +
      '</aside>';
  }

  // ── Thẻ việc ──
  function sheet(A) {
    if (!ui.sheet) return '';
    var q = A.parse().q, m = model(scnOf(q), q), n = findNode(m, ui.sheet);
    if (!n || ['lit', 'missed', 'skipped'].indexOf(n.vis) < 0) return '';
    var k = K[n.kind], ic = A.ic, x = m.days[n.day], i = x.nodes.indexOf(n);
    var where = x.isToday ? 'Bài ' + (i + 1) + '/' + x.nodes.length + ' hôm nay' : WD[x.d] + ' ' + dm(x.date) + ' · bài ' + (i + 1) + '/' + x.nodes.length;
    var chips = (k.skill ? '<span class="chip k-' + k.c + '">' + k.skill + '</span>' : '') + '<span class="chip mut">' + ic('clock', 14) + n.minutes + ' phút</span>' +
      (qType(n) ? '<span class="chip mut">Dạng đề: ' + qType(n) + '</span>' : '') + (!k.pct || n.kind === 'diagnostic' || n.kind === 'weekly_check' ? '<span class="chip mut">' + A.esc(n.detail) + '</span>' : '');
    var note = n.vis === 'missed' ? '<p class="rsh-note warn">' + ic('alert', 16) + 'Việc của ' + WD[x.d] + ' ' + dm(x.date) + ' — làm bù lúc nào cũng được, không bị phạt.</p>'
      : n.vis === 'skipped' ? '<p class="rsh-note">' + ic('minus', 16) + 'Đã bỏ qua. Vẫn làm được nếu muốn.</p>' : '';
    var skip = n.vis === 'lit' ? '<button type="button" class="btn ghost wide" data-act="r:skip" data-id="' + n.id + '">' + ic('skip', 16) + (n.kind === 'diagnostic' ? 'Bỏ qua kiểm tra' : 'Bỏ qua bài này') + '</button>' : '';
    return '<div class="scrim" data-act="r:close"></div><div class="rsheet" role="dialog" aria-modal="true" aria-labelledby="rsh-t" tabindex="-1"><span class="grab" aria-hidden="true"></span>' +
      '<div class="rsh-h"><span class="rsh-ic k-' + k.c + '">' + ic(k.icon, 24) + '</span><div class="rsh-tt"><small>' + where + '</small><h2 id="rsh-t">' + A.esc(nodeTitle(n)) + '</h2></div>' +
      '<button type="button" class="ibtn" data-act="r:close" aria-label="Đóng">' + ic('x', 20) + '</button></div>' +
      '<div class="rsh-m">' + chips + '</div>' + note +
      '<button type="button" class="btn pri wide" data-act="r:start" data-id="' + n.id + '">' + ic('play', 16) + 'Bắt đầu</button>' + skip + '</div>';
  }

  // ── Màn làm bài rút gọn (đại diện cho màn thật ở S2/S3/F2) ──
  function take(p, q, A) {
    var scn = scnOf(q), m = model(scn, {}), n = findNode(m, q.node), ic = A.ic, esc = A.esc;
    if (!n) return null;
    var k = K[n.kind], fromRoad = q.from === 'road', res = q.step === 'result';
    var back = fromRoad ? 'Lộ trình' : 'Danh sách';
    var count = k.pct ? 'Câu 4/10' : n.kind === 'dictation' ? 'Câu 3/8' : 'Thẻ 6/' + (n.kind === 'vocab_new' ? 10 : 24);
    var head = '<header class="s2th rtk-h"><a class="s2x" href="#/ielts/plan" data-act="r:exit" aria-label="' + back + '">' + ic('chevl', 18) + '<span>' + back + '</span></a>' +
      '<span class="s2tt">' + k.screen + '</span><span class="rsp"></span>' +
      (res ? '' : '<span class="rtk-c">' + count + '</span>' + (k.pct ? '<span class="rtk-clock">' + ic('clock', 16) + '24:13</span>' : '') +
        '<button type="button" class="btn pri" data-act="r:submit">' + (k.pct ? 'Nộp bài' : 'Hoàn thành') + '</button>') + '</header>' +
      (res ? '' : '<div class="rtk-prog"><i style="width:' + (k.pct ? 40 : 25) + '%"></i></div>');
    var body;
    if (res) {
      var st = k.pct ? 2 : 3;
      body = '<section class="rcard rres"><span class="rres-st">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= st ? 'on' : '') + '">' + ic('star', 40) + '</i>'; }).join('') + '</span>' +
        '<h1>' + (n.kind === 'diagnostic' ? 'Band khởi đầu 5.0' : k.pct ? 'Đúng 7/10 · 70%' : 'Xong ' + (n.kind === 'vocab_new' ? '10 từ mới' : n.kind === 'dictation' ? '8 câu' : '24 thẻ')) + '</h1>' +
        '<p class="rmut">' + esc(nodeTitle(n)) + (n.detail ? ' · ' + esc(n.detail.split(' · ').slice(qType(n) ? 1 : 0).join(' · ')) : '') + '</p>' +
        '<div class="rres-b"><button type="button" class="btn pri" data-act="r:finish" data-st="' + st + '">' + ic('Lộ trình', 16) + (fromRoad ? 'Về Lộ trình' : 'Về danh sách') + '</button>' +
        '<button type="button" class="btn out" tabindex="-1" aria-disabled="true">' + ic('eye', 16) + 'Xem lại bài</button></div></section>';
    } else {
      var inner;
      if (k.pct && n.kind !== 'diagnostic') {
        inner = (n.kind === 'listening' ? '<div class="rtk-audio">' + ic('play', 18) + '<span class="rbar"><i style="width:36%"></i></span><span class="rmut">02:41 / 07:20</span></div>'
          : '<p class="rtk-pass">Urban farming has moved from a fringe hobby to a serious policy question. In several European cities, rooftop gardens now supply restaurants within walking distance, cutting both transport costs and emissions…</p>') +
          '<ol class="rtk-q" start="4"><li>The writer suggests rooftop gardens are <span class="blank"></span></li><li>Restaurants benefit mainly because of <span class="blank"></span></li><li>The main obstacle mentioned is <span class="blank"></span></li></ol>';
      } else if (n.kind === 'diagnostic') {
        inner = '<p class="rtk-pass">Tìm band khởi đầu Đọc, Nghe · ~10 phút · câu hỏi tự đổi độ khó.</p><ol class="rtk-q"><li>Choose the word that best completes the sentence <span class="blank"></span></li></ol>';
      } else if (n.kind === 'grammar') {
        inner = '<p class="rtk-pass">She <span class="blank"></span> in Hanoi since 2019.</p><div class="rtk-opts"><span>lives</span><span>has lived</span><span>lived</span></div>';
      } else if (n.kind === 'dictation') {
        inner = '<div class="rtk-audio">' + ic('play', 18) + '<span class="rbar"><i style="width:20%"></i></span><span class="rmut">00:04 / 00:09</span></div><div class="rtk-inp">I usually get up at <span class="blank"></span></div>';
      } else {
        inner = '<div class="rtk-word"><b>sustainable</b><span class="rmut">/səˈsteɪnəb(ə)l/ · adjective</span><p>able to continue over a period of time without damaging the environment</p></div>';
      }
      body = '<section class="rcard"><h2 class="rtk-t">' + esc(nodeTitle(n)) + (qType(n) ? ' · ' + esc(qType(n)) : '') + '</h2>' + inner + '</section>' +
        '<p class="rtk-demo">Demo: màn làm bài rút gọn. Bấm "' + (k.pct ? 'Nộp bài' : 'Hoàn thành') + '" để xem vòng quay về đường.</p>';
    }
    return '<div class="rtk">' + head + '<div class="rtk-body"><div class="rtk-in">' + body + '</div></div></div>';
  }

  // ── Dạng danh sách (nội dung cũ F6) ──
  function week(q, A) {
    var scn = scnOf(q), m = model(scn, {}), c = m.c, ic = A.ic, x = m.days[c.today];
    var tiles = m.days.map(function (dd) {
      return '<div class="rwt' + (dd.isToday ? ' on' : '') + (dd.rest ? ' rest' : '') + '"><b>' + WD[dd.d] + '</b><small>' + dm(dd.date) + '</small><span class="dots">' +
        (dd.rest ? '<i class="mut"></i>' : dd.nodes.map(function (n) { return '<i class="k-' + K[n.kind].c + (n.status === 'done' ? ' on' : '') + '"></i>'; }).join('')) + '</span></div>';
    }).join('');
    var items = x.nodes.map(function (n) {
      var k = K[n.kind];
      return '<li class="rwi' + (n.vis === 'lit' ? ' lit' : '') + '"><span class="rsh-ic sm k-' + k.c + (n.status === 'done' ? ' on' : '') + '">' + ic(n.status === 'done' ? 'check' : k.icon, 18) + '</span>' +
        '<span class="rwi-t"><b>' + A.esc(nodeTitle(n)) + '</b><small>' + n.minutes + ' phút' + (qType(n) ? ' · ' + qType(n) : '') + '</small></span>' +
        (n.status === 'done' ? stars(n.stars, A, 12) : n.status === 'skipped' ? '<span class="rmut">Đã bỏ qua</span>' : '<button type="button" class="btn ' + (n.vis === 'lit' ? 'pri' : 'out') + ' sm" data-act="r:start" data-id="' + n.id + '">' + (n.vis === 'lit' ? 'Bắt đầu' : 'Mở') + '</button>') + '</li>';
    }).join('');
    var tiers = ['Tiền IELTS', 'Nền tảng', 'Định dạng', 'Chính xác'];
    return '<div class="page rweek">' +
      '<a class="rback" href="#/ielts/plan" data-act="r:toroad">' + ic('chevl', 18) + 'Lộ trình</a>' +
      '<section class="rcard rwb"><small>' + (MS[3].week - c.week + 1) + ' tuần để đạt Band 7.0</small><b class="rbig">' + (c.band || '—') + ' <span>→ 7.0</span></b>' +
      '<p>Mốc 1: Band ' + MS[0].band + ' · Tuần ' + c.week + '/' + MS[0].week + '</p><span class="rbar"><i style="width:' + Math.round(c.week / MS[0].week * 100) + '%"></i></span></section>' +
      '<section class="rcard"><h2>Tuần này</h2><div class="rwts">' + tiles + '</div></section>' +
      '<section class="rcard"><small class="rcap">TUẦN ' + c.week + ' · KẾ HOẠCH HẰNG NGÀY</small><div class="rch sp"><h2>Kế hoạch hôm nay</h2><span class="chip">' + m.todayDone + '/' + m.todayTotal + ' xong</span></div><ul class="rwl">' + items + '</ul></section>' +
      '<section class="rcard"><h2>' + MS[3].week + ' tuần của bạn</h2><ol class="rtiers">' + tiers.map(function (t, i) { return '<li class="' + (i === 1 ? 'on' : '') + '">' + t + (i === 1 ? '<small>Bạn đang ở đây</small>' : '') + '</li>'; }).join('') + '</ol>' +
      '<ol class="rmsl wide">' + MS.map(function (s) { return '<li class="' + (s.m === 1 ? 'on' : '') + '"><span>Mốc ' + s.m + '</span><b>' + s.band + '</b><small>Tuần ' + s.week + ' · ' + dmy(msWeekEnd(c, s.week)) + '</small></li>'; }).join('') + '</ol></section>' +
      '</div>';
  }

  // ── Bộ định tuyến cho app.js ──
  function route(p, q, A) {
    if (location.hash !== ui.hash) { ui.hash = location.hash; ui.sheet = null; if (q.sheet) { var m0 = model(scnOf(q), q); ui.sheet = q.sheet === 'lit' ? (m0.lit && m0.lit.id) : q.sheet; } }
    if (p[1] === 'plan' && !p[2]) return { active: 'plan', html: road(q, A) };
    if (p[1] === 'plan' && p[2] === 'week') return { active: 'plan', html: week(q, A) };
    if (q.node) { var h = take(p, q, A); if (h) return { full: true, html: h }; }
    return null;
  }
  function overlay(A) { var p = A.parse().parts; return p[1] === 'plan' && !p[2] ? sheet(A) : ''; }
  function after(A) {
    var q = A.parse().q, sc = A.$('.scroll', A.frame), h = location.hash;
    if (ui.sheet) { var b = A.$('.rsheet', A.frame); if (b && !b.contains(document.activeElement)) b.focus({ preventScroll: true }); }
    if (!A.$('.road', A.frame)) return;
    if (sc && ui.scrolled !== h) {
      ui.scrolled = h;
      var target = q.focus === 'top' || q.past === 'open' ? null : q.focus === 'future' ? A.$('.st-week', A.frame) : q.focus === 'missed' ? A.$('.st-missed', A.frame) : A.$('.rn.just', A.frame) || A.$('.st-lit', A.frame) || A.$('.rban', A.frame);
      if (target) { var r = target.getBoundingClientRect(), s = sc.getBoundingClientRect(); sc.scrollTop += r.top - s.top - sc.clientHeight * 0.42; } else sc.scrollTop = 0;
    }
    if (q.tap === 'locked' && ui.tapped !== h) { ui.tapped = h; var lk = A.$('.st-locked', A.frame); if (lk) setTimeout(function () { shake(lk, A); }, 250); }
    if (q.just && ui.toasted !== h) {
      ui.toasted = h; var m = model(scnOf(q), q), n = findNode(m, q.just);
      if (n) A.toast('Xong: ' + nodeTitle(n), n.stars + ' sao' + (m.lit ? ' · tiếp theo: ' + K[m.lit.kind].short : ' · xong hết hôm nay'), 'award');
    }
  }
  function shake(el, A) {
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    var q = A.parse().q, m = model(scnOf(q), q), n = findNode(m, el.dataset.id);
    var msg = n && n.day > m.c.today ? 'Mở vào ' + WD[n.day] + ' ' + dm(m.days[n.day].date) : 'Xong bài trước để mở';
    A.toast(msg, null, 'lock');
  }
  function withQ(path, q, keep) {
    var parts = []; Object.keys(keep).forEach(function (k2) { if (keep[k2]) parts.push(k2 + '=' + keep[k2]); });
    return path + (parts.length ? (path.indexOf('?') < 0 ? '?' : '&') + parts.join('&') : '');
  }
  function act(a, el, A) {
    var q = A.parse().q, scn = scnOf(q), lv = live(scn), id = el.dataset.id;
    var keep = { s: q.s, rm: q.rm };
    if (a === 'node') {
      var m = model(scn, q), n = findNode(m, id);
      if (!n) return;
      if (n.vis === 'locked') return shake(el, A);
      if (n.vis === 'done') return A.go(withQ(K[n.kind].href, q, { from: 'road', node: n.id, s: q.s, rm: q.rm }));
      ui.sheet = n.id; return A.render();
    }
    if (a === 'close') { ui.sheet = null; A.render(); var back = A.$('.rn[data-id="' + id + '"]', A.frame); if (back) back.focus(); return; }
    if (a === 'start') { ui.sheet = null; var m2 = model(scn, q), n2 = findNode(m2, id); return A.go(withQ(K[n2.kind].href, q, { from: 'road', node: id, s: q.s, rm: q.rm })); }
    if (a === 'skip') { lv.skip[id] = 1; saveL(); ui.sheet = null; A.go(withQ('/ielts/plan', q, keep)); A.render(); return A.toast(id === 'diag' ? 'Đã bỏ qua Kiểm tra đầu vào' : 'Đã bỏ qua bài này', 'Nút sáng chuyển sang bài kế', 'skip'); }
    if (a === 'past') { return A.go(withQ('/ielts/plan', q, { s: q.s, rm: q.rm, past: q.past === 'open' ? '' : 'open' })); }
    if (a === 'list') return A.go(withQ('/ielts/plan/week', q, { s: q.s }));
    if (a === 'toroad') { return A.go(withQ('/ielts/plan', q, keep)); }
    if (a === 'week') { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); return A.toast('Mở vào Tuần ' + el.dataset.w, null, 'lock'); }
    if (a === 'trophy') return A.toast('Kiểm tra mốc 1 mở vào Chủ nhật tuần ' + MS[0].week, 'Đề đủ 4 kỹ năng, Chế độ thi', 'award');
    if (a === 'submit') { var path = A.parse().path; return A.go(withQ(path, q, { from: q.from, node: q.node, s: q.s, rm: q.rm, step: 'result', kind: q.kind, parts: q.parts })); }
    if (a === 'exit') { return A.go(q.from === 'road' ? withQ('/ielts/plan', q, keep) : '/ielts/dashboard'); }
    if (a === 'finish') { live(scn).done[q.node] = +el.dataset.st; saveL(); return A.go(q.from === 'road' ? withQ('/ielts/plan', q, { s: q.s, rm: q.rm, just: q.node }) : '/ielts/dashboard'); }
  }
  // Esc đóng thẻ việc
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && ui.sheet) { var b = document.querySelector('.rsheet [data-act="r:close"]'); if (b) b.click(); }
  });
  // Bấm link "‹ Lộ trình" (thẻ <a>) cũng đi qua act để giữ kịch bản
  document.addEventListener('click', function (ev) { var a = ev.target.closest('a[data-act^="r:"]'); if (a) ev.preventDefault(); }, true);

  window.ROAD = { route: route, overlay: overlay, after: after, act: act, reset: function () { L = {}; saveL(); ui.sheet = null; } };
})();
