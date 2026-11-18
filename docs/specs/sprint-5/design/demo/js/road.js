/* Demo S5 · F11 Đường học. Màn: /ielts/plan (đường), /ielts/plan/week (dạng danh sách), màn làm bài rút gọn (?from=road&node=…).
   Mô hình: đường = chuỗi Bước (không gắn ngày). 1 Bước = nhiều mục; xong hết mục của Bước hiện tại mới mở Bước sau.
   Mục tiêu ngày: xong 1 mục bất kỳ = đạt hôm nay (giữ chuỗi ngày). 7 Bước = 1 Chặng (6 bước học + 1 bước Kiểm tra chặng).
   Tham số: s=new|mid|done|stepdone (kịch bản), sheet=cur|b<số bước> (mở thẻ bước), tap=locked (bấm nút khoá), just=<id mục> (vừa xong),
   rm=1 (giả lập giảm chuyển động), past=open (mở các chặng đã qua), focus=top|future (chỗ cuộn tới khi mở; mặc định bước hiện tại).
   Mục đã xong trong demo lưu ở localStorage 'ep-demo-s5-road2', theo từng kịch bản; "Đặt lại dữ liệu mẫu" xoá. */
(function () {
  'use strict';
  var LKEY = 'ep-demo-s5-road2';
  var L = loadL();
  var ui = { hash: null, sheet: null, scrolled: null, tapped: null, toasted: null };

  function loadL() { try { return JSON.parse(localStorage.getItem(LKEY)) || {}; } catch (e) { return {}; } }
  function saveL() { try { localStorage.setItem(LKEY, JSON.stringify(L)); } catch (e) { /* bỏ qua */ } }
  function live(scn) { return L[scn] || (L[scn] = { done: {}, skip: {} }); }

  // ── Loại mục: tên, màu (p primary · r đọc · l nghe · a kiểm tra), icon, link sâu (F11 bảng Link sâu) ──
  var K = {
    diagnostic: { name: 'Kiểm tra đầu vào', c: 'p', icon: 'target', screen: 'Kiểm tra đầu vào', href: '/ielts/diagnostic', pct: true },
    vocab_review: { name: 'Ôn từ vựng', c: 'p', icon: 'repeat', screen: 'Ôn từ', href: '/ielts/vocab/review?kind=review' },
    vocab_new: { name: 'Học 10 từ mới', c: 'p', icon: 'Từ vựng', screen: 'Học từ mới', href: '/ielts/vocab/review?kind=new' },
    grammar: { name: 'Ngữ pháp', c: 'p', icon: 'Ngữ pháp', screen: 'Luyện ngữ pháp', href: '/ielts/grammar/present-perfect/2/practice' },
    reading: { name: 'Đọc', c: 'r', skill: 'Đọc', icon: 'bookopen', screen: 'Đọc', href: '/ielts/reading/cam15-t2?parts=1', pct: true },
    listening: { name: 'Nghe', c: 'l', skill: 'Nghe', icon: 'headphones', screen: 'Nghe', href: '/ielts/listening/cam15-t3?parts=3', pct: true },
    dictation: { name: 'Chính tả', c: 'l', skill: 'Nghe', icon: 'pen', screen: 'Chính tả', href: '/ielts/dictation/d14' },
    weekly_check: { name: 'Kiểm tra chặng', c: 'a', icon: 'flag', screen: 'Kiểm tra chặng', href: '/ielts/reading/cam14-t1?parts=2', pct: true }
  };
  // Mẫu bước tầng Nền tảng (Viết/Nói đã thay bằng mục có màn, như F6). [loại, phút, chi tiết theo bước 0..5 trong chặng]
  var TPL = {
    even: [['vocab_review', 15, ['24 từ đến hạn', '', '21 từ đến hạn', '', '19 từ đến hạn']], ['vocab_new', 10, ['Chủ đề Education', '', 'Chủ đề Health', '', 'Chủ đề Work']],
      ['listening', 30, ['Section 2 · Multiple choice', '', 'Section 3 · Matching', '', 'Section 4 · Note completion']], ['grammar', 20, ['Present Perfect · Bài 1', '', 'Present Perfect · Bài 2', '', 'Past Perfect · Bài 1']],
      ['dictation', 15, ['Bài 13 · Weekend plans', '', 'Bài 14 · Daily routines', '', 'Bài 16 · Booking a room']]],
    odd: [['vocab_review', 15, ['', '18 từ đến hạn', '', '22 từ đến hạn', '', '20 từ đến hạn']], ['vocab_new', 10, ['', 'Chủ đề Environment', '', 'Chủ đề Travel', '', 'Chủ đề Media']],
      ['reading', 30, ['', 'Passage 1 · True/False/Not Given', '', 'Passage 2 · Matching headings', '', 'Passage 1 · Sentence completion']], ['grammar', 20, ['', 'Past Simple vs Present Perfect', '', 'Articles · Bài 1', '', 'Articles · Bài 2']],
      ['dictation', 15, ['', 'Bài 15 · At the library', '', 'Bài 17 · Lost property', '', 'Bài 18 · Train times']]],
    check: [['vocab_review', 15, []], ['weekly_check', 60, []]]
  };
  var PER = 7; // bước mỗi chặng
  var MS = [{ m: 1, band: '5.0', unit: 17 }, { m: 2, band: '6.0', unit: 39 }, { m: 3, band: '6.5', unit: 52 }, { m: 4, band: '7.0', unit: 65 }];
  // Kịch bản. unit = chặng hiện tại; cur = bước hiện tại trong chặng (0..6); prog = mục đã xong của bước hiện tại (từ hôm trước);
  // today = số mục đã xong hôm nay; streak = chuỗi ngày tới hết hôm qua; past = [chặng, mục đã xong].
  var SC = {
    new: { unit: 1, cur: 0, placement: true, band: null, streak: 0, today: 0, past: null, prog: [] },
    mid: { unit: 3, cur: 2, band: '5.0', streak: 6, today: 0, past: [[1, 32], [2, 32]], prog: [1, 1] },
    done: { unit: 3, cur: 2, band: '5.0', streak: 6, today: 1, past: [[1, 32], [2, 32]], prog: [1, 1, 1] },
    stepdone: { unit: 3, cur: 2, band: '5.0', streak: 6, today: 2, past: [[1, 32], [2, 32]], prog: [1, 1, 1, 1] }
  };
  var BANDS = { l: '5.5', r: '5.0', w: '4.5', s: '5.0' };

  function scnOf(q) { return SC[q.s] ? q.s : 'mid'; }
  function tierOf(u) { return u <= 10 ? 'Nền tảng' : 'Định dạng'; }

  // ── Dữ liệu 1 kịch bản (giống GET /api/v1/ielts/road) ──
  function model(scn, q) {
    var c = SC[scn], lv = live(scn), steps = [], fresh = 0;
    for (var i = 0; i < PER; i++) {
      var no = (c.unit - 1) * PER + i + 1, check = i === PER - 1;
      var tpl = check ? TPL.check : i % 2 === 0 ? TPL.even : TPL.odd;
      var items = tpl.map(function (t, j) {
        return { id: 'b' + no + 'm' + j, kind: t[0], minutes: t[1], step: i, done: i < c.cur || (i === c.cur && c.prog[j] === 1),
          detail: t[2][i] || (t[0] === 'weekly_check' ? '1 passage + 2 section' : t[0] === 'vocab_review' ? '20 từ đến hạn' : '') };
      });
      if (c.placement && i === 0 && !lv.skip.diag) items.unshift({ id: 'diag', kind: 'diagnostic', minutes: 10, detail: 'Đọc + Nghe · tự đổi độ khó', done: false, step: 0 });
      items.forEach(function (n) { if (!n.done && (lv.done[n.id] || q.just === n.id)) { n.done = true; fresh++; } });
      var done = items.filter(function (n) { return n.done; }).length;
      steps.push({ i: i, no: no, id: 'b' + no, check: check, items: items, done: done, total: items.length, full: done === items.length,
        minutes: items.reduce(function (s, n) { return s + n.minutes; }, 0) });
    }
    // Bước hiện tại = bước đầu tiên chưa xong hết; các bước sau nó khoá.
    var cur = null;
    steps.forEach(function (s) {
      if (!cur && !s.full) { cur = s; s.vis = 'lit'; } else s.vis = cur ? 'locked' : 'done';
      var nx = null; s.items.forEach(function (n) { if (!n.done && !nx) nx = n; }); s.next = nx;
    });
    var today = c.today + fresh;
    return { scn: scn, c: c, steps: steps, cur: cur, today: today, met: today > 0, streak: c.streak + (today > 0 ? 1 : 0),
      unitDone: steps.filter(function (s) { return s.full; }).length };
  }
  function findItem(m, id) { var hit = null; m.steps.forEach(function (s) { s.items.forEach(function (n) { if (n.id === id) hit = n; }); }); return hit; }
  function stepOf(m, id) { var hit = null; m.steps.forEach(function (s) { if (s.id === id) hit = s; }); return hit; }
  function stepName(s) { return s.check ? 'Kiểm tra chặng' : 'Bước ' + s.no; }
  function nodeTitle(n) { var k = K[n.kind], first = n.detail ? n.detail.split(' · ')[0] : ''; return k.pct && n.kind !== 'diagnostic' && n.kind !== 'weekly_check' && first ? k.name + ' · ' + first : k.name; }
  function qType(n) { var k = K[n.kind]; return k.pct && n.detail && n.kind !== 'diagnostic' && n.kind !== 'weekly_check' ? n.detail.split(' · ')[1] : null; }

  // Vòng chia đoạn quanh nút bước: mỗi đoạn = 1 mục, đoạn tô màu = mục đã xong.
  function ring(total, done) {
    if (!total) return '';
    var C = 2 * Math.PI * 46, gap = total > 1 ? 7 : 0, seg = C / total, on = [];
    for (var i = 0; i < done; i++) on.push((seg - gap).toFixed(2), gap);
    on.push(0, C.toFixed(2));
    return '<svg class="rn-ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="rr-b" cx="50" cy="50" r="46" stroke-dasharray="' + (seg - gap).toFixed(2) + ' ' + gap + '"/>' +
      (done ? '<circle class="rr-on" cx="50" cy="50" r="46" stroke-dasharray="' + on.join(' ') + '"/>' : '') + '</svg>';
  }
  function aria(s) {
    var st = { done: 'đã xong', lit: 'bước hiện tại, ' + s.done + '/' + s.total + ' mục, bấm để chọn mục', locked: 'đang khoá, xong bước trước để mở' }[s.vis];
    return stepName(s) + (s.check ? ' · bước ' + s.no : '') + ': ' + s.total + ' mục · ' + st;
  }

  // ── Đường ──
  var OFF = [0, 22, 30, 22, 0, -22, -30, -22];
  function road(q, A) {
    var scn = scnOf(q), m = model(scn, q), c = m.c, ic = A.ic, esc = A.esc;
    var y = 20, k = 0, pts = [], html = [], doneIdx = -1, litIdx = -1;
    var just = q.just ? findItem(m, q.just) : null, justStep = just ? m.steps[just.step] : null, stepJustDone = justStep && justStep.full;
    function wave() { var o = OFF[k % OFF.length]; k++; return 50 + o; }
    function pt(x, cy) { pts.push({ x: x, y: cy }); return pts.length - 1; }
    var pastOpen = q.past === 'open';

    if (c.past && pastOpen) c.past.forEach(function (w) {
      var x = wave(), cy = y + 30;
      doneIdx = pt(x, cy);
      html.push('<button type="button" class="rn st-weekdone" style="left:' + x + '%;top:' + (cy - 28) + 'px" data-act="r:list" aria-label="Chặng ' + w[0] + ' · đã xong · ' + w[1] + ' mục">' +
        '<span class="rn-c">' + ic('check', 24) + '</span><span class="rn-l"><b>Chặng ' + w[0] + '</b><small>' + PER + '/' + PER + ' bước</small></span></button>');
      y += 104;
    });

    var wy = y + 22; pt(50, wy);
    html.push('<div class="rs" style="top:' + wy + 'px">' + ic('flag', 14) + '<span>Chặng ' + c.unit + ' · ' + tierOf(c.unit) + '</span></div>');
    y += 58;

    m.steps.forEach(function (s) {
      var lit = s.vis === 'lit', r = lit ? 38 : s.check ? 34 : 30;
      if (lit) y += 34;
      var cx = wave(), ncy = y + r + 8, idx = pt(cx, ncy);
      if (lit) litIdx = idx; else if (s.vis === 'done') doneIdx = idx;
      var icon = s.vis === 'done' ? 'check' : s.vis === 'locked' ? 'lock' : s.check ? 'flag' : 'star';
      var sub = s.vis === 'done' ? 'Đã xong' : lit ? s.done + '/' + s.total + ' mục' : s.total + ' mục · ' + s.minutes + ' phút';
      var cls = (justStep === s ? ' just' : '') + (stepJustDone && lit && justStep.i === s.i - 1 ? ' arrive' : '');
      html.push('<button type="button" class="rn k-' + (s.check ? 'a' : 'p') + ' st-' + s.vis + cls + (s.check ? ' big' : '') + '"' +
        ' style="left:' + cx + '%;top:' + (ncy - r) + 'px" data-act="r:node" data-id="' + s.id + '" aria-label="' + esc(aria(s)) + '">' +
        (lit ? '<span class="rn-bub">' + (s.done ? 'Tiếp tục' : 'Bắt đầu') + '</span>' : '') +
        '<span class="rn-c">' + (s.vis === 'done' ? '' : ring(s.total, s.done)) + ic(icon, lit ? 32 : 26) + '</span>' +
        '<span class="rn-l"><b>' + stepName(s) + '</b><small>' + sub + '</small></span></button>');
      y += lit ? 150 : 124;
      if (lit && m.met) {
        var by = y + 112; pt(50, by);
        var left = s.total - s.done;
        html.push('<div class="rban' + (just && !stepJustDone && m.today === 1 ? ' pop' : '') + '" style="top:' + by + 'px" role="status"><span class="rban-i">' + ic('flame', 28) + '</span><b>Hôm nay đạt rồi</b>' +
          '<p><span class="fl">' + ic('flame', 16) + m.streak + ' ngày liên tiếp</span><span>' + m.today + ' mục hôm nay</span></p>' +
          '<small>Còn ' + left + ' mục để xong ' + stepName(s) + ' và mở bước sau</small>' +
          '<button type="button" class="btn out" data-act="r:node" data-id="' + s.id + '">' + ic('play', 16) + 'Làm tiếp</button></div>');
        y += 236;
      }
    });

    for (var u = c.unit + 1; u <= MS[0].unit - 1; u++) {
      var wx = wave(), wcy = y + 30; pt(wx, wcy);
      html.push('<button type="button" class="rn st-week" style="left:' + wx + '%;top:' + (wcy - 24) + 'px" data-act="r:week" data-w="' + u + '" aria-label="Chặng ' + u + ' · ' + tierOf(u) + ' · đang khoá">' +
        '<span class="rn-c">' + ic('lock', 20) + '</span><span class="rn-l"><b>Chặng ' + u + '</b><small>' + tierOf(u) + '</small></span></button>');
      y += 96;
    }
    var ty = y + 44; pt(50, ty);
    html.push('<button type="button" class="rn st-trophy" style="left:50%;top:' + (ty - 40) + 'px" data-act="r:trophy" aria-label="Mốc 1 · Band 5.0 · sau chặng ' + MS[0].unit + '">' +
      '<span class="rn-c">' + ic('trophy', 34) + '</span><span class="rn-l"><b>Mốc 1 · Band ' + MS[0].band + '</b><small>Kiểm tra mốc sau chặng ' + MS[0].unit + '</small></span></button>');
    y += 160;
    var ly = y + 24, tailFrom = pts.length - 1; pt(50, ly);
    html.push('<div class="rlater" style="top:' + ly + 'px"><div class="rlt">' + MS.slice(1).map(function (s2) {
      return '<span class="rlt-i"><span class="rlt-c">' + ic('trophy', 18) + '</span><small>Mốc ' + s2.m + ' · ' + s2.band + '</small></span>';
    }).join('') + '</div><p>Còn ' + (MS[3].unit - MS[0].unit) + ' chặng · Mốc 2 → 4</p></div>');
    y += 150;

    var H = y, main = pts.slice(0, tailFrom + 1), upto = litIdx >= 0 ? litIdx : doneIdx;
    function d(ps) { if (ps.length < 2) return ''; var s2 = 'M' + ps[0].x + ' ' + ps[0].y; for (var i = 1; i < ps.length; i++) { var a = ps[i - 1], b = ps[i], my = (b.y - a.y) / 2; s2 += ' C' + a.x + ' ' + (a.y + my) + ' ' + b.x + ' ' + (b.y - my) + ' ' + b.x + ' ' + b.y; } return s2; }
    var svg = '<svg class="rpath" viewBox="0 0 100 ' + H + '" preserveAspectRatio="none" style="height:' + H + 'px" aria-hidden="true">' +
      '<path class="rp-base" d="' + d(main) + '"/>' + (upto > 0 ? '<path class="rp-done" d="' + d(pts.slice(0, upto + 1)) + '"/>' : '') +
      '<path class="rp-mark" d="' + d(main) + '"/><path class="rp-tail" d="' + d(pts.slice(tailFrom)) + '"/></svg>';

    var pastBar = c.past ? '<button type="button" class="rpast" data-act="r:past" aria-expanded="' + pastOpen + '">' +
      '<span class="rpast-i">' + ic('check', 16) + '</span><span><b>Chặng 1–' + (c.unit - 1) + '</b> · ' + (c.unit - 1) * PER + ' bước đã xong</span>' + ic(pastOpen ? 'chevu' : 'chevd', 18) + '</button>' : '';

    return '<div class="road' + (q.rm ? ' rm' : '') + '"><h1 class="sr">Lộ trình</h1>' + topBar(m, A) +
      '<div class="rwrap"><div class="rcol">' + pastBar +
      '<div class="rmap" style="height:' + H + 'px">' + svg + html.join('') + '</div>' +
      '<div class="rend"><button type="button" class="btn out" data-act="r:list">' + ic('list', 16) + 'Xem dạng danh sách</button></div></div>' +
      side(m, A) + '</div></div>';
  }

  function topBar(m, A) {
    var c = m.c, pct = Math.round(((c.unit - 1) + m.unitDone / PER) / MS[0].unit * 100);
    return '<div class="rtop"><div class="rtop-in">' +
      '<span class="rband" title="Band dự đoán → mục tiêu">' + A.ic('target', 16) + '<b>' + (c.band || '—') + '</b><span class="arr">→</span>7.0</span>' +
      '<span class="rms"><span class="rms-t">Mốc 1 · Chặng ' + c.unit + '/' + MS[0].unit + '</span><span class="rbar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ mốc 1"><i style="width:' + Math.max(pct, 3) + '%"></i></span></span>' +
      '<span class="stat fl" title="Chuỗi ngày đạt">' + A.ic('flame', 16) + m.streak + '</span>' +
      '<span class="rtoday' + (m.met ? ' ok' : '') + '">' + (m.met ? A.ic('check', 14) + 'Đạt hôm nay' : 'Hôm nay: <b>1 mục</b> là đạt') + '</span>' +
      '</div></div>';
  }

  function side(m, A) {
    var c = m.c, ic = A.ic, left = MS[0].unit - c.unit;
    var sk = [['l', 'Nghe'], ['r', 'Đọc'], ['w', 'Viết'], ['s', 'Nói']];
    return '<aside class="rside" aria-label="Mốc và band">' +
      '<section class="rcard"><div class="rch"><span class="rtro-s">' + ic('trophy', 20) + '</span><div><b>Mốc 1 · Band ' + MS[0].band + '</b><small>Chặng ' + c.unit + '/' + MS[0].unit + ' · còn ' + left + ' chặng</small></div></div>' +
      '<span class="rbar"><i style="width:' + Math.round(c.unit / MS[0].unit * 100) + '%"></i></span>' +
      '<p class="rmut">Kiểm tra mốc mở sau chặng ' + MS[0].unit + ' · đề đủ 4 kỹ năng</p>' +
      '<ol class="rmsl">' + MS.map(function (s2) { return '<li class="' + (s2.m === 1 ? 'on' : '') + '"><span>Mốc ' + s2.m + '</span><b>' + s2.band + '</b><small>Chặng ' + s2.unit + '</small></li>'; }).join('') + '</ol></section>' +
      '<section class="rcard"><div class="rch"><div><small>Band dự đoán</small><b class="rbig">' + (c.band || '—') + ' <span>→ 7.0</span></b></div></div>' +
      (c.band ? '<ul class="rsk">' + sk.map(function (s2) { return '<li><span class="dot k-' + s2[0] + '"></span>' + s2[1] + '<b class="bd k-' + s2[0] + '">' + BANDS[s2[0]] + '</b></li>'; }).join('') + '</ul>'
        : '<p class="rmut">Làm Kiểm tra đầu vào để có band.</p>') + '</section>' +
      '<section class="rcard row"><span>Chặng ' + c.unit + '</span><span class="rmut">' + m.unitDone + '/' + PER + ' bước</span><span class="fl">' + ic('flame', 16) + m.streak + '</span></section>' +
      '</aside>';
  }

  // ── Thẻ bước: danh sách mục ──
  function itemRow(n, A, sug) {
    var k = K[n.kind], ic = A.ic, sub = n.minutes + ' phút' + (qType(n) ? ' · ' + qType(n) : n.detail && (!k.pct || n.kind === 'diagnostic' || n.kind === 'weekly_check') ? ' · ' + A.esc(n.detail) : '');
    return '<li class="rwi' + (sug ? ' lit' : '') + (n.done ? ' ok' : '') + '"><span class="rsh-ic sm k-' + k.c + (n.done ? ' on' : '') + '">' + ic(n.done ? 'check' : k.icon, 18) + '</span>' +
      '<span class="rwi-t"><b>' + A.esc(nodeTitle(n)) + (sug ? '<span class="rsug">Gợi ý</span>' : '') + '</b><small>' + sub + '</small></span>' +
      (n.done ? '<button type="button" class="btn ghost sm" data-act="r:start" data-id="' + n.id + '">Làm lại</button>'
        : '<button type="button" class="btn ' + (sug ? 'pri' : 'out') + ' sm" data-act="r:start" data-id="' + n.id + '">Bắt đầu</button>') + '</li>';
  }
  function sheet(A) {
    if (!ui.sheet) return '';
    var q = A.parse().q, m = model(scnOf(q), q), s = ui.sheet === 'cur' ? m.cur : stepOf(m, ui.sheet), ic = A.ic;
    if (!s || s.vis === 'locked') return '';
    var segs = '', nxt = m.steps[s.i + 1];
    for (var i = 0; i < s.total; i++) segs += '<i class="' + (i < s.done ? 'on' : '') + '"></i>';
    var goal = '<div class="rgoal' + (s.full ? ' ok' : '') + '"><span class="rgoal-b" aria-hidden="true">' + segs + '</span><span class="rgoal-t">' +
      (s.full ? ic('check', 16) + 'Đã xong ' + s.total + '/' + s.total + ' mục' : '<b>' + s.done + '/' + s.total + '</b> mục · xong hết để mở ' + (nxt ? stepName(nxt) : 'chặng sau')) + '</span></div>';
    var day = s.vis === 'lit' ? '<p class="rsh-day' + (m.met ? ' ok' : '') + '">' + ic(m.met ? 'check' : 'flame', 16) + (m.met ? 'Hôm nay đã đạt · ' + m.streak + ' ngày liên tiếp' : 'Xong 1 mục bất kỳ là đạt hôm nay') + '</p>' : '';
    var list = '<ul class="rwl rsh-l">' + s.items.map(function (n) { return itemRow(n, A, n === s.next && s.vis === 'lit'); }).join('') + '</ul>';
    var skip = s.items.some(function (n) { return n.id === 'diag' && !n.done; }) ? '<button type="button" class="btn ghost wide" data-act="r:skip" data-id="diag">' + ic('skip', 16) + 'Bỏ qua kiểm tra đầu vào</button>' : '';
    return '<div class="scrim" data-act="r:close" data-id="' + s.id + '"></div><div class="rsheet" role="dialog" aria-modal="true" aria-labelledby="rsh-t" tabindex="-1"><span class="grab" aria-hidden="true"></span>' +
      '<div class="rsh-h"><span class="rsh-ic k-' + (s.check ? 'a' : 'p') + '">' + ic(s.full ? 'check' : s.check ? 'flag' : 'star', 24) + '</span><div class="rsh-tt"><small>Chặng ' + m.c.unit + ' · ' + tierOf(m.c.unit) + (s.check ? ' · Bước ' + s.no : '') + '</small>' +
      '<h2 id="rsh-t">' + stepName(s) + '</h2></div>' +
      '<button type="button" class="ibtn" data-act="r:close" data-id="' + s.id + '" aria-label="Đóng">' + ic('x', 20) + '</button></div>' +
      goal + day + list + skip + '</div>';
  }

  // ── Màn làm bài rút gọn (đại diện cho màn thật ở S2/S3/F2) ──
  function take(p, q, A) {
    var scn = scnOf(q), m = model(scn, {}), n = findItem(m, q.node), ic = A.ic, esc = A.esc;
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
      var m2 = model(scn, { just: n.id }), s = m2.steps[n.step], nxt = m2.steps[s.i + 1], first = !n.done && m.today === 0;
      var goalTxt = s.full ? 'Xong ' + stepName(s) + (nxt ? ' · mở ' + stepName(nxt) : '') : stepName(s) + ' · ' + s.done + '/' + s.total + ' mục';
      body = '<section class="rcard rres"><span class="rres-ic' + (s.full ? ' ok' : '') + '">' + ic(s.full ? 'trophy' : 'check', 40) + '</span>' +
        '<h1>' + (n.kind === 'diagnostic' ? 'Band khởi đầu 5.0' : k.pct ? 'Đúng 7/10 · 70%' : 'Xong ' + (n.kind === 'vocab_new' ? '10 từ mới' : n.kind === 'dictation' ? '8 câu' : '24 thẻ')) + '</h1>' +
        '<p class="rmut">' + esc(nodeTitle(n)) + (n.detail ? ' · ' + esc(n.detail.split(' · ').slice(qType(n) ? 1 : 0).join(' · ')) : '') + '</p>' +
        '<p class="rres-goal' + (s.full ? ' ok' : '') + '">' + ic(s.full ? 'award' : 'star', 16) + goalTxt + '</p>' +
        (first ? '<p class="rres-goal day">' + ic('flame', 16) + 'Đạt mục tiêu hôm nay · ' + m2.streak + ' ngày liên tiếp</p>' : '') +
        '<div class="rres-b"><button type="button" class="btn pri" data-act="r:finish">' + ic('Lộ trình', 16) + (fromRoad ? 'Về Lộ trình' : 'Về danh sách') + '</button>' +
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

  // ── Dạng danh sách ──
  function week(q, A) {
    var scn = scnOf(q), m = model(scn, {}), c = m.c, ic = A.ic, s = m.cur;
    var tiles = m.steps.map(function (st) {
      return '<div class="rwt' + (st.vis === 'lit' ? ' on' : '') + (st.vis === 'locked' ? ' rest' : '') + '"><b>' + (st.check ? ic('flag', 14) : st.no) + '</b><small>' + (st.vis === 'done' ? 'Xong' : st.done + '/' + st.total) + '</small><span class="dots">' +
        st.items.map(function (n) { return '<i class="k-' + K[n.kind].c + (n.done ? ' on' : '') + '"></i>'; }).join('') + '</span></div>';
    }).join('');
    var items = s ? s.items.map(function (n) { return itemRow(n, A, n === s.next); }).join('') : '';
    var tiers = ['Tiền IELTS', 'Nền tảng', 'Định dạng', 'Chính xác'];
    return '<div class="page rweek">' +
      '<a class="rback" href="#/ielts/plan" data-act="r:toroad">' + ic('chevl', 18) + 'Lộ trình</a>' +
      '<section class="rcard rwb"><small>Còn ' + (MS[3].unit - c.unit + 1) + ' chặng tới Band 7.0</small><b class="rbig">' + (c.band || '—') + ' <span>→ 7.0</span></b>' +
      '<p>Mốc 1: Band ' + MS[0].band + ' · Chặng ' + c.unit + '/' + MS[0].unit + '</p><span class="rbar"><i style="width:' + Math.round(c.unit / MS[0].unit * 100) + '%"></i></span></section>' +
      '<section class="rcard"><h2>Chặng ' + c.unit + ' · ' + m.unitDone + '/' + PER + ' bước</h2><div class="rwts">' + tiles + '</div></section>' +
      (s ? '<section class="rcard"><small class="rcap">BƯỚC HIỆN TẠI · XONG HẾT ĐỂ MỞ BƯỚC SAU</small><div class="rch sp"><h2>' + stepName(s) + '</h2><span class="chip">' + s.done + '/' + s.total + ' mục</span></div><ul class="rwl">' + items + '</ul></section>' : '') +
      '<section class="rcard"><h2>' + MS[3].unit + ' chặng của bạn</h2><ol class="rtiers">' + tiers.map(function (t, i) { return '<li class="' + (i === 1 ? 'on' : '') + '">' + t + (i === 1 ? '<small>Bạn đang ở đây</small>' : '') + '</li>'; }).join('') + '</ol>' +
      '<ol class="rmsl wide">' + MS.map(function (s2) { return '<li class="' + (s2.m === 1 ? 'on' : '') + '"><span>Mốc ' + s2.m + '</span><b>' + s2.band + '</b><small>Sau chặng ' + s2.unit + '</small></li>'; }).join('') + '</ol></section>' +
      '</div>';
  }

  // ── Bộ định tuyến cho app.js ──
  function route(p, q, A) {
    if (location.hash !== ui.hash) { ui.hash = location.hash; ui.sheet = q.sheet || null; }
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
      var target = q.focus === 'top' || q.past === 'open' ? null : q.focus === 'future' ? A.$('.st-week', A.frame) : A.$('.st-lit', A.frame) || A.$('.rn.just', A.frame);
      if (target) { var r = target.getBoundingClientRect(), s2 = sc.getBoundingClientRect(); sc.scrollTop += r.top - s2.top - sc.clientHeight * 0.36; } else sc.scrollTop = 0;
    }
    if (q.tap === 'locked' && ui.tapped !== h) { ui.tapped = h; var lk = A.$('.st-locked', A.frame); if (lk) setTimeout(function () { shake(lk, A); }, 250); }
    if (q.just && ui.toasted !== h) {
      ui.toasted = h; var m = model(scnOf(q), q), n = findItem(m, q.just);
      if (n) {
        var s = m.steps[n.step], nxt = m.steps[s.i + 1];
        if (s.full) A.toast('Xong ' + stepName(s), nxt ? 'Đã mở ' + stepName(nxt) : 'Xong chặng', 'award');
        else if (m.today === 1) A.toast('Đạt mục tiêu hôm nay', m.streak + ' ngày liên tiếp · còn ' + (s.total - s.done) + ' mục để xong ' + stepName(s), 'award');
        else A.toast('Xong: ' + nodeTitle(n), stepName(s) + ' · ' + s.done + '/' + s.total + ' mục', 'award');
      }
    }
  }
  function shake(el, A) {
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    var q = A.parse().q, m = model(scnOf(q), q);
    A.toast('Xong ' + (m.cur ? stepName(m.cur) : 'bước trước') + ' để mở', m.cur ? 'Còn ' + (m.cur.total - m.cur.done) + ' mục' : null, 'lock');
  }
  function withQ(path, q, keep) {
    var parts = []; Object.keys(keep).forEach(function (k2) { if (keep[k2]) parts.push(k2 + '=' + keep[k2]); });
    return path + (parts.length ? (path.indexOf('?') < 0 ? '?' : '&') + parts.join('&') : '');
  }
  function act(a, el, A) {
    var q = A.parse().q, scn = scnOf(q), lv = live(scn), id = el.dataset.id;
    var keep = { s: q.s, rm: q.rm };
    if (a === 'node') {
      var s = stepOf(model(scn, q), id);
      if (!s) return;
      if (s.vis === 'locked') return shake(el, A);
      ui.sheet = s.id; return A.render();
    }
    if (a === 'close') { ui.sheet = null; A.render(); var back = A.$('.rn[data-id="' + id + '"]', A.frame); if (back) back.focus(); return; }
    if (a === 'start') { ui.sheet = null; var n2 = findItem(model(scn, q), id); return A.go(withQ(K[n2.kind].href, q, { from: 'road', node: id, s: q.s, rm: q.rm })); }
    if (a === 'skip') { lv.skip[id] = 1; saveL(); A.render(); return A.toast('Đã bỏ qua Kiểm tra đầu vào', 'Làm sau ở tab Đề thi thử', 'skip'); }
    if (a === 'past') { return A.go(withQ('/ielts/plan', q, { s: q.s, rm: q.rm, past: q.past === 'open' ? '' : 'open' })); }
    if (a === 'list') return A.go(withQ('/ielts/plan/week', q, { s: q.s }));
    if (a === 'toroad') { return A.go(withQ('/ielts/plan', q, keep)); }
    if (a === 'week') { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); return A.toast('Xong chặng ' + (el.dataset.w - 1) + ' để mở', null, 'lock'); }
    if (a === 'trophy') return A.toast('Kiểm tra mốc 1 mở sau chặng ' + MS[0].unit, 'Đề đủ 4 kỹ năng, Chế độ thi', 'award');
    if (a === 'submit') { var path = A.parse().path; return A.go(withQ(path, q, { from: q.from, node: q.node, s: q.s, rm: q.rm, step: 'result', kind: q.kind, parts: q.parts })); }
    if (a === 'exit') { return A.go(q.from === 'road' ? withQ('/ielts/plan', q, keep) : '/ielts/dashboard'); }
    if (a === 'finish') { var was = findItem(model(scn, {}), q.node); live(scn).done[q.node] = 1; saveL(); return A.go(q.from === 'road' ? withQ('/ielts/plan', q, was && was.done ? keep : { s: q.s, rm: q.rm, just: q.node }) : '/ielts/dashboard'); }
  }
  // Esc đóng thẻ bước
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && ui.sheet) { var b = document.querySelector('.rsheet [data-act="r:close"]'); if (b) b.click(); }
  });
  // Bấm link "‹ Lộ trình" (thẻ <a>) cũng đi qua act để giữ kịch bản
  document.addEventListener('click', function (ev) { var a = ev.target.closest('a[data-act^="r:"]'); if (a) ev.preventDefault(); }, true);

  window.ROAD = { route: route, overlay: overlay, after: after, act: act, reset: function () { L = {}; saveL(); ui.sheet = null; } };
})();
