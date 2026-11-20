/* Đường học (S5 · F11), chuyển từ demo sprint-5 sang demo chung. Màn: /ielts/plan (đường), /ielts/plan/week (dạng danh sách), màn làm bài rút gọn (?from=road&node=…).
   Mô hình: đường = chuỗi Bước (không gắn ngày). 1 Bước = nhiều mục; xong hết mục của Bước hiện tại mới mở Bước sau.
   Mục tiêu ngày: xong 1 mục bất kỳ = đạt hôm nay (giữ chuỗi ngày). 7 Bước = 1 Chặng (6 bước học + 1 bước Kiểm tra chặng).
   Tham số: s=new|mid|done|stepdone (kịch bản), sheet=cur|b<số bước> (mở thẻ bước), tap=locked (bấm nút khoá), just=<id mục> (vừa xong),
   rm=1 (giả lập giảm chuyển động), open=<u,u> (chặng mở sẵn; mặc định chặng hiện tại), focus=top|future (chỗ cuộn tới khi mở; mặc định bước hiện tại).
   Mục đã xong trong demo lưu ở localStorage 'ep-demo:road:state', theo từng kịch bản; "Đặt lại dữ liệu mẫu" xoá. */
(function () {
  'use strict';
  var LKEY = 'ep-demo:road:state';
  var L = loadL();
  var ui = { unit: null, picker: false, hash: null, sheet: null, scrolled: null, tapped: null, toasted: null };

  function loadL() { try { return JSON.parse(localStorage.getItem(LKEY)) || {}; } catch (e) { return {}; } }
  function saveL() { try { localStorage.setItem(LKEY, JSON.stringify(L)); } catch (e) { /* bỏ qua */ } }
  function live(scn) { return L[scn] || (L[scn] = { done: {}, skip: {} }); }

  // ── Loại mục: tên, màu (p primary · r đọc · l nghe · a kiểm tra), icon, link sâu (F11 bảng Link sâu) ──
  var K = {
    diagnostic: { short: 'Đầu vào', name: 'Kiểm tra đầu vào', c: 'p', icon: 'target', screen: 'Kiểm tra đầu vào', href: '/ielts/diagnostic', pct: true },
    vocab_review: { short: 'Ôn từ', name: 'Ôn từ vựng', c: 'p', icon: 'repeat', screen: 'Ôn từ', href: '/ielts/vocab/review?kind=review' },
    vocab_new: { short: 'Từ mới', name: 'Học nhóm từ', c: 'p', icon: 'Từ vựng', screen: 'Học từ mới', href: '/ielts/vocab/review?kind=new' },
    grammar: { short: 'Ngữ pháp', name: 'Ngữ pháp', c: 'p', icon: 'Ngữ pháp', screen: 'Luyện ngữ pháp', href: '/ielts/grammar/present-perfect/2/practice' },
    reading: { short: 'Đọc', name: 'Đọc', c: 'r', skill: 'Đọc', icon: 'bookopen', screen: 'Đọc', href: '/ielts/reading/cam15-t2?parts=1', pct: true },
    listening: { short: 'Nghe', name: 'Nghe', c: 'l', skill: 'Nghe', icon: 'headphones', screen: 'Nghe', href: '/ielts/listening/cam15-t3?parts=3', pct: true },
    dictation: { short: 'Chính tả', name: 'Chính tả', c: 'l', skill: 'Nghe', icon: 'pen', screen: 'Chính tả', href: '/ielts/dictation/d14' },
    grammar_check: { short: 'Ôn NP', name: 'Ôn ngữ pháp', c: 'p', icon: 'Ngữ pháp', screen: 'Kiểm tra ngữ pháp', href: '/ielts/grammar/check/run' },
    weekly_check: { short: 'Kiểm tra', name: 'Kiểm tra chặng', c: 'a', icon: 'flag', screen: 'Kiểm tra chặng', href: '/ielts/reading/cam14-t1?parts=2', pct: true },
    pron: { short: 'Phát âm', name: 'Phát âm: bước tiếp theo', c: 'n', icon: 'Phát âm', screen: 'Phát âm', href: '/ielts/pronunciation/step/next' } // F8: bước hiện tại của lộ trình phát âm (s6-pron.js)
  };
  // Mẫu bước tầng Nền tảng (Viết/Nói đã thay bằng mục có màn, như F6). [loại, phút, chi tiết theo bước 0..5 trong chặng]
  // Mẫu bước (kiểu Duolingo: bước ngắn 3–4 mục). Bước 0–7 xoay vòng A/B/C; bước 8 = Ôn tập chặng; bước 9 = Kiểm tra chặng.
  // [loại, phút, chi tiết theo bước 0..7]
  var D = {
    rev: ['24 từ đến hạn', '18 từ đến hạn', '21 từ đến hạn', '22 từ đến hạn', '19 từ đến hạn', '20 từ đến hạn', '17 từ đến hạn', '23 từ đến hạn'],
    neu: ['Nhóm Trường học', 'Nhóm Kỳ thi', 'Nhóm Môn học', 'Nhóm Giáo viên', 'Nhóm Bằng cấp', 'Nhóm Học online', 'Nhóm Thư viện', 'Nhóm Học phí'],
    lis: ['Section 1 · Form completion', 'Section 2 · Multiple choice', 'Section 3 · Matching', 'Section 1 · Note completion', 'Section 2 · Map labelling', 'Section 3 · Multiple choice', 'Section 4 · Note completion', 'Section 2 · Matching'],
    rea: ['Passage 1 · True/False/Not Given', 'Passage 1 · Matching headings', 'Passage 2 · Sentence completion', 'Passage 1 · Summary completion', 'Passage 2 · True/False/Not Given', 'Passage 1 · Short answer', 'Passage 2 · Matching headings', 'Passage 1 · Multiple choice'],
    gra: ['Present Perfect · Bài 1', 'Present Perfect · Bài 2', 'Past Simple vs Present Perfect', 'Articles · Bài 1', 'Articles · Bài 2', 'Comparatives · Bài 1', 'Comparatives · Bài 2', 'Relative clauses · Bài 1'],
    dic: ['Bài 13 · Weekend plans', 'Bài 14 · Daily routines', 'Bài 15 · At the library', 'Bài 16 · Booking a room', 'Bài 17 · Lost property', 'Bài 18 · Train times', 'Bài 19 · Campus tour', 'Bài 20 · Course fees']
  };
  var TPL = {
    a: [['vocab_review', 10, D.rev], ['vocab_new', 10, D.neu], ['listening', 30, D.lis], ['grammar', 15, D.gra]],
    b: [['vocab_review', 10, D.rev], ['reading', 30, D.rea], ['dictation', 15, D.dic]],
    c: [['vocab_new', 10, D.neu], ['grammar', 15, D.gra], ['dictation', 15, D.dic]],
    review: [['vocab_review', 15, []], ['grammar_check', 20, []], ['dictation', 15, D.dic]],
    check: [['vocab_review', 15, []], ['weekly_check', 60, []]]
  };
  function tplOf(i) { return i === PER - 1 ? TPL.check : i === PER - 2 ? TPL.review : [TPL.a, TPL.b, TPL.c][i % 3]; }
  // F8: tầng Tiền IELTS / Nền tảng (chặng 1–12), mỗi bước học thêm 1 mục "Phát âm: bước tiếp theo"
  function tplFor(u, i) { return u <= 12 && i < PER - 2 ? tplOf(i).concat([['pron', 12, []]]) : tplOf(i); }
  function pronDetail(scn) { return EP.pronNext ? EP.pronNext(scn === 'new' ? 'new' : 'mid').label : ''; }
  var TOPICS = ['Bản thân & gia đình', 'Thói quen hằng ngày', 'Giáo dục', 'Sức khoẻ', 'Công việc', 'Môi trường', 'Du lịch', 'Công nghệ', 'Truyền thông', 'Thành phố', 'Thể thao', 'Ẩm thực'];
  function topicOf(u) { return TOPICS[(u - 1) % TOPICS.length]; }
  var PER = 10; // bước mỗi chặng: 8 bước học + Ôn tập chặng + Kiểm tra chặng
  var MS = [{ m: 1, band: '5.0', unit: 12 }, { m: 2, band: '6.0', unit: 28 }, { m: 3, band: '6.5', unit: 37 }, { m: 4, band: '7.0', unit: 46 }];
  // Kịch bản. unit = chặng hiện tại; cur = bước hiện tại trong chặng (0..6); prog = mục đã xong của bước hiện tại (từ hôm trước);
  // today = số mục đã xong hôm nay; streak = chuỗi ngày tới hết hôm qua; past = [chặng, mục đã xong].
  var SC = {
    new: { unit: 1, cur: 0, placement: true, band: null, streak: 0, today: 0, past: null, prog: [] },
    mid: { unit: 3, cur: 3, band: '5.0', streak: 6, today: 0, past: [[1, 32], [2, 32]], prog: [1, 1] },
    done: { unit: 3, cur: 3, band: '5.0', streak: 6, today: 1, past: [[1, 32], [2, 32]], prog: [1, 1, 1] },
    stepdone: { unit: 3, cur: 3, band: '5.0', streak: 6, today: 2, past: [[1, 32], [2, 32]], prog: [1, 1, 1, 0, 1] }
  };
  var BANDS = { l: '5.5', r: '5.0', w: '4.5', s: '5.0' };

  function scnOf(q) { return SC[q.s] ? q.s : 'mid'; }
  function tierOf(u) { return u <= 2 ? 'Tiền IELTS' : u <= 12 ? 'Nền tảng' : u <= 28 ? 'Định dạng' : 'Chính xác'; }
  var UNITS = 46;

  // ── Dữ liệu 1 kịch bản (giống GET /api/v1/ielts/road) ──
  function model(scn, q) {
    var c = SC[scn], lv = live(scn), steps = [], fresh = 0;
    for (var i = 0; i < PER; i++) {
      var no = (c.unit - 1) * PER + i + 1, check = i === PER - 1;
      var tpl = tplFor(c.unit, i);
      var items = tpl.map(function (t, j) {
        return { id: 'b' + no + 'm' + j, kind: t[0], minutes: t[1], step: i, done: i < c.cur || (i === c.cur && c.prog[j] === 1),
          detail: t[0] === 'pron' ? pronDetail(scn) : t[2][i] || (t[0] === 'weekly_check' ? '1 passage + 2 section' : t[0] === 'vocab_review' ? 'Từ của cả chặng' : t[0] === 'grammar_check' ? 'Ngữ pháp của cả chặng' : '') };
      });
      if (c.placement && i === 0 && !lv.skip.diag) items.unshift({ id: 'diag', kind: 'diagnostic', minutes: 10, detail: 'Đọc + Nghe · tự đổi độ khó', done: false, step: 0 });
      items.forEach(function (n) { if (!n.done && (lv.done[n.id] || q.just === n.id)) { n.done = true; fresh++; } });
      var done = items.filter(function (n) { return n.done; }).length;
      steps.push({ unit: c.unit, i: i, no: no, id: 'b' + no, check: check, items: items, done: done, total: items.length, full: done === items.length,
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
  // Bước của 1 chặng bất kỳ: chặng qua = xong hết; chặng sau = khoá; chặng hiện tại = m.steps.
  function unitSteps(m, u) {
    if (u === m.c.unit) return m.steps;
    var past = u < m.c.unit, out = [];
    for (var i = 0; i < PER; i++) {
      var no = (u - 1) * PER + i + 1, check = i === PER - 1, tpl = tplFor(u, i);
      var items = tpl.map(function (t, j) { return { id: 'b' + no + 'm' + j, kind: t[0], minutes: t[1], step: i, done: past, detail: past ? t[2][i] || '' : '' }; });
      out.push({ unit: u, i: i, no: no, id: 'b' + no, check: check, items: items, done: past ? items.length : 0, total: items.length, full: past, vis: past ? 'done' : 'locked', next: null,
        minutes: items.reduce(function (a, n) { return a + n.minutes; }, 0) });
    }
    return out;
  }
  function unitOfId(id) { return id === 'diag' ? null : Math.ceil(parseInt(id.slice(1), 10) / PER); }
  function stepOf(m, id) { var u = unitOfId(id); return unitSteps(m, u).filter(function (s) { return s.id === id; })[0] || null; }
  function findItem(m, id) {
    var u = unitOfId(id), hit = null;
    (u ? unitSteps(m, u) : m.steps).forEach(function (s) { s.items.forEach(function (n) { if (n.id === id) { hit = n; n.sid = s.id; } }); });
    return hit;
  }
  function stepName(s) { return s.check ? 'Kiểm tra chặng' : s.i === PER - 2 ? 'Ôn tập chặng' : 'Bước ' + s.no; }
  function nodeTitle(n) { var k = K[n.kind], first = n.detail ? n.detail.split(' · ')[0] : ''; return k.pct && n.kind !== 'diagnostic' && n.kind !== 'weekly_check' && first ? k.name + ' · ' + first : k.name; }
  function qType(n) { var k = K[n.kind]; return k.pct && n.detail && n.kind !== 'diagnostic' && n.kind !== 'weekly_check' ? n.detail.split(' · ')[1] : null; }

  // Vòng chia đoạn quanh nút bước: mỗi đoạn = 1 mục, đoạn tô màu = mục đã xong.
  function ring(total, done) {
    if (!total) return '';
    var C = 2 * Math.PI * 46, gap = total > 1 ? 7 : 0, seg = C / total, on = [];
    for (var i = 0; i < done; i++) on.push((seg - gap).toFixed(2), i < done - 1 ? gap : (C - done * seg + gap).toFixed(2));
    return '<svg class="rn-ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="rr-b" cx="50" cy="50" r="46" stroke-dasharray="' + (seg - gap).toFixed(2) + ' ' + gap + '"/>' +
      (done ? '<circle class="rr-on" cx="50" cy="50" r="46" stroke-dasharray="' + on.join(' ') + '"/>' : '') + '</svg>';
  }
  function aria(s) {
    var st = { done: 'đã xong', lit: 'bước hiện tại, ' + s.done + '/' + s.total + ' mục, bấm để chọn mục', locked: 'đang khoá, xong bước trước để mở' }[s.vis];
    return stepName(s) + (s.check ? ' · bước ' + s.no : '') + ': ' + s.total + ' mục · ' + st;
  }

  // ── Đường kiểu Duolingo: dải chặng dính trên đầu (đổi chặng ‹ › hoặc danh sách), chỉ hiện các bước của chặng đang chọn.
  //    Mỗi bước = việc của 1 ngày. Nút tròn 3D xếp lượn, cuối chặng là cúp Kiểm tra chặng.
  var ZIG = [0, 44, 72, 44, 0, -44, -72, -44];
  function tierCls(u) { return u <= 2 ? 'u-s' : u <= 12 ? 'u-p' : u <= 28 ? 'u-l' : 'u-r'; }
  function selUnit(q, c) { if (!ui.unit) ui.unit = +q.unit || c.unit; return ui.unit; }
  function unitState(c, u) { return u < c.unit ? 'past' : u === c.unit ? 'cur' : 'future'; }
  function picker(m, A, u) {
    var c = m.c, ic = A.ic, h = '';
    MS.forEach(function (ms, mi) {
      var from = mi ? MS[mi - 1].unit + 1 : 1;
      h += '<li class="upk-g"><span>Mốc ' + ms.m + ' · Band ' + ms.band + '</span><small>Chặng ' + from + '–' + ms.unit + '</small></li>';
      for (var x = from; x <= ms.unit; x++) {
        var st = unitState(c, x), nd = st === 'past' ? PER : st === 'cur' ? m.unitDone : 0;
        h += '<li><button type="button" class="upk-i st-' + st + (x === u ? ' on' : '') + '" data-act="r:unitgo" data-u="' + x + '">' +
          '<span class="upk-d ' + tierCls(x) + '">' + ic(st === 'past' ? 'check' : st === 'cur' ? 'star' : 'lock', 14) + '</span>' +
          '<span class="upk-t"><b>Chặng ' + x + ' · ' + topicOf(x) + '</b><small>' + tierOf(x) + (st === 'cur' ? ' · đang học' : '') + '</small></span>' +
          '<span class="upk-n">' + nd + '/' + PER + '</span></button></li>';
      }
    });
    return '<div class="upk" role="region" aria-label="Các chặng"><ul>' + h + '</ul></div>';
  }
  function road(q, A) {
    var scn = scnOf(q), m = model(scn, q), c = m.c, ic = A.ic, esc = A.esc, u = selUnit(q, c), steps = unitSteps(m, u), ust = unitState(c, u);
    var nDone = steps.filter(function (x) { return x.full; }).length, html = [], y = 56, pop = '', popY = 0;
    var selId = ui.sheet === 'cur' ? (m.cur && m.cur.id) : ui.sheet;
    var just = q.just ? findItem(m, q.just) : null, justStep = just ? stepOf(m, just.sid) : null, stepJustDone = justStep && justStep.full;
    var bn = '<div class="ubw"><div class="ubn ' + tierCls(u) + (ust === 'future' ? ' fut' : '') + '">' +
      '<button type="button" class="ubn-a" data-act="r:unitgo" data-u="' + (u - 1) + '" aria-label="Chặng trước"' + (u <= 1 ? ' disabled' : '') + '>' + ic('chevl', 20) + '</button>' +
      '<button type="button" class="ubn-m" data-act="r:units" aria-expanded="' + !!ui.picker + '"><small>Chặng ' + u + ' · ' + tierOf(u) + '</small><b>' + topicOf(u) + '</b>' +
      '<span>' + (ust === 'future' ? 'Chưa mở · ' + PER + ' bước' : nDone + '/' + PER + ' bước' + (ust === 'past' ? ' · đã xong' : '')) + ic(ui.picker ? 'chevu' : 'chevd', 16) + '</span></button>' +
      '<button type="button" class="ubn-a" data-act="r:unitgo" data-u="' + (u + 1) + '" aria-label="Chặng sau"' + (u >= UNITS ? ' disabled' : '') + '>' + ic('chev', 20) + '</button></div>' +
      (ui.picker ? picker(m, A, u) : '') + '</div>';
    steps.forEach(function (s, i) {
      var lit = s.vis === 'lit', x = ZIG[i % ZIG.length], last = s.check;
      var icon = last ? 'trophy' : s.i === PER - 2 ? 'repeat' : s.vis === 'done' ? 'check' : s.vis === 'locked' ? 'lock' : 'star';
      var cls = 'road-un st-' + s.vis + (lit ? ' lit' : '') + (last ? ' trophy' : '') + (s.i === PER - 2 ? ' review' : '') + (selId === s.id ? ' sel' : '') + (justStep === s ? ' just' : '') + (stepJustDone && lit && justStep.i === s.i - 1 ? ' arrive' : '');
      if (lit) y += 76;
      html.push('<button type="button" class="' + cls + '" style="top:' + y + 'px;left:calc(50% + ' + x + 'px)" data-act="r:node" data-id="' + s.id + '" aria-label="' + esc(aria(s)) + '">' +
        (lit ? '<span class="road-un-bub">' + (s.done ? 'Tiếp tục' : 'Bắt đầu') + '<small>' + s.done + '/' + s.total + ' mục</small></span>' : '') +
        (lit ? ring(s.total, s.done) : '') + '<span class="road-un-c">' + ic(icon, last ? 34 : 30) + '</span>' +
        (last ? '<span class="road-un-cap">Kiểm tra chặng</span>' : s.i === PER - 2 ? '<span class="road-un-cap">Ôn tập</span>' : '') + '</button>');
      if (selId === s.id && !wide(A) && s.vis !== 'locked') {
        popY = y + (lit ? 112 : 96);
        pop = '<div class="upop" style="top:' + popY + 'px" role="dialog" aria-labelledby="rsh-t"><span class="upop-ar" style="left:calc(50% + ' + x + 'px)"></span>' + stepBody(m, s, A, false) + '</div>';
      }
      y += last ? 150 : lit ? 120 : s.i === PER - 2 ? 124 : 92;
    });
    var nx = u < UNITS ? u + 1 : null;
    var foot = nx ? '<div class="udiv"><span>Chặng ' + nx + ' · ' + topicOf(nx) + '</span></div><div class="rend"><button type="button" class="btn out" data-act="r:unitgo" data-u="' + nx + '">' + (unitState(c, nx) === 'future' ? ic('lock', 16) + 'Xem trước chặng ' + nx : 'Xem chặng ' + nx) + '</button>' +
      '<button type="button" class="btn ghost" data-act="r:list">' + ic('list', 16) + 'Dạng danh sách</button></div>' : '';
    return '<div class="road' + (q.rm ? ' rm' : '') + '"><h1 class="sr">Lộ trình</h1>' + topBar(m, A) +
      '<div class="rwrap"><div class="rcol">' + bn + '<div class="umap ' + tierCls(u) + (pop ? ' has-pop' : '') + '" style="height:' + Math.max(y + 10, popY + 460) + 'px">' + html.join('') + (pop ? '<div class="scrim upop-s" data-act="r:close" data-id="' + ui.sheet + '"></div>' + pop : '') + '</div>' + foot + '</div>' +
      side(m, A) + '</div></div>';
  }

  function msPct(m) { return Math.round(((m.c.unit - 1) + m.unitDone / PER) / MS[0].unit * 100); }
  function topBar(m, A) {
    var c = m.c, pct = msPct(m);
    return '<div class="rtop"><div class="rtop-in">' +
      '<span class="rband" title="Band dự đoán → mục tiêu">' + A.ic('target', 16) + '<b>' + (c.band || '—') + '</b><span class="arr">→</span>7.0</span>' +
      '<span class="rms"><span class="rms-t">Mốc 1 · Chặng ' + c.unit + '/' + MS[0].unit + '</span><span class="rbar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ mốc 1"><i style="width:' + Math.max(pct, 3) + '%"></i></span></span>' +
      '<span class="stat fl" title="Chuỗi ngày đạt">' + A.ic('flame', 16) + m.streak + '</span>' +
      '<span class="rtoday' + (m.met ? ' ok' : '') + '">' + (m.met ? A.ic('check', 14) + 'Đạt hôm nay' : 'Hôm nay: <b>1 mục</b> là đạt') + '</span>' +
      '</div></div>';
  }

  // Cột phải ≥ 1024, xếp theo thứ tự việc cần làm: 1) Bước (hành động) · 2) Hôm nay (chuỗi ngày) · 3) Mục tiêu (band + mốc).
  function side(m, A) {
    var c = m.c, ic = A.ic, st = selStep(m) || m.cur;
    var sk = [['l', 'Nghe'], ['r', 'Đọc'], ['w', 'Viết'], ['s', 'Nói']];
    var wd = ['T5', 'T6', 'T7', 'CN', 'T2', 'T3', 'T4'], dots = '';
    for (var i = 0; i < 7; i++) {
      var today = i === 6, on = today ? m.met : i >= 6 - c.streak;
      dots += '<li class="' + (on ? 'on' : '') + (today ? ' now' : '') + '"><span>' + ic(on ? 'flame' : today ? 'target' : 'minus', 14) + '</span><small>' + (today ? 'Nay' : wd[i]) + '</small></li>';
    }
    var pct = msPct(m);
    return '<aside class="rside" aria-label="Bước, hôm nay và mục tiêu">' +
      (st ? '<section class="rcard rstep" aria-labelledby="rsp-t">' + stepBody(m, st, A, true) + '</section>' : '') +
      '<section class="rcard rday"><div class="rday-h"><span class="rday-f">' + ic('flame', 22) + '</span><div><b>' + m.streak + ' ngày liên tiếp</b>' +
        '<small class="' + (m.met ? 'ok' : '') + '">' + (m.met ? 'Hôm nay đã đạt · ' + m.today + ' mục' : 'Hôm nay: xong 1 mục là đạt') + '</small></div></div><ol class="rday-w">' + dots + '</ol></section>' +
      '<section class="rcard rgoalc"><div class="rgc-h"><div><small>Band dự đoán</small><b class="rbig">' + (c.band || '—') + ' <span>→ 7.0</span></b></div><span class="rtro-s">' + ic('trophy', 20) + '</span></div>' +
        (c.band ? '<ul class="rsk2">' + sk.map(function (s2) { return '<li class="k-' + s2[0] + '"><span>' + s2[1] + '</span><b>' + BANDS[s2[0]] + '</b></li>'; }).join('') + '</ul>' : '<p class="rmut">Làm Kiểm tra đầu vào để có band.</p>') +
        '<div class="rgc-m"><div class="rgc-mt"><b>Mốc 1 · Band ' + MS[0].band + '</b><span>Chặng ' + c.unit + '/' + MS[0].unit + '</span></div>' +
        '<span class="rbar"><i style="width:' + Math.max(pct, 3) + '%"></i></span><small>Kiểm tra mốc sau chặng ' + MS[0].unit + ' · còn ' + (MS[0].unit - c.unit) + ' chặng</small></div></section>' +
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
  // Nội dung 1 bước: dùng chung cho tấm dưới đáy (< 1024) và cột phải (≥ 1024).
  function stepBody(m, s, A, panel) {
    var ic = A.ic, segs = '', nxt = m.steps[s.i + 1];
    for (var i = 0; i < s.total; i++) segs += '<i class="' + (i < s.done ? 'on' : '') + '"></i>';
    var goal = '<div class="rgoal' + (s.full ? ' ok' : '') + '"><span class="rgoal-b" aria-hidden="true">' + segs + '</span><span class="rgoal-t">' +
      (s.full ? ic('check', 16) + 'Đã xong ' + s.total + '/' + s.total + ' mục' : '<b>' + s.done + '/' + s.total + '</b> mục · xong hết để mở ' + (nxt ? stepName(nxt) : 'chặng sau')) + '</span></div>';
    var day = s.vis === 'lit' && !panel ? '<p class="rsh-day' + (m.met ? ' ok' : '') + '">' + ic(m.met ? 'check' : 'flame', 16) + (m.met ? 'Hôm nay đã đạt · ' + m.streak + ' ngày liên tiếp' : 'Xong 1 mục bất kỳ là đạt hôm nay') + '</p>' : '';
    var list = '<ul class="rwl rsh-l">' + s.items.map(function (n) { return itemRow(n, A, n === s.next && s.vis === 'lit'); }).join('') + '</ul>';
    var skip = s.items.some(function (n) { return n.id === 'diag' && !n.done; }) ? '<button type="button" class="btn ghost wide" data-act="r:skip" data-id="diag">' + ic('skip', 16) + 'Bỏ qua kiểm tra đầu vào</button>' : '';
    var tid = panel ? 'rsp-t' : 'rsh-t';
    var back = panel && s !== m.cur ? '<button type="button" class="btn ghost sm" data-act="r:cur">' + ic('chevl', 16) + 'Về ' + stepName(m.cur) + '</button>' : '';
    return '<div class="rsh-h"><span class="rsh-ic ' + (s.check || s.i === PER - 2 ? 'k-a' : 'uic ' + tierCls(s.unit)) + '">' + ic(s.full ? 'check' : s.check ? 'flag' : 'star', 24) + '</span><div class="rsh-tt"><small>Chặng ' + s.unit + ' · ' + tierOf(s.unit) + ' · ' + topicOf(s.unit) + (s.i >= PER - 2 ? ' · Bước ' + s.no : '') + '</small>' +
      '<h2 id="' + tid + '">' + stepName(s) + '</h2></div>' +
      (panel ? '' : '<button type="button" class="ibtn" data-act="r:close" data-id="' + s.id + '" aria-label="Đóng">' + ic('x', 20) + '</button>') + '</div>' +
      goal + day + list + skip + back;
  }
  function selStep(m) { var s = ui.sheet ? (ui.sheet === 'cur' ? m.cur : stepOf(m, ui.sheet)) : null; return s && s.vis !== 'locked' ? s : null; }
  function wide(A) { return A.frame.clientWidth >= 1024; }
  function sheet(A) {
    return ''; // < 1024: ô chi tiết hiện ngay dưới nút (trong bản đồ), ≥ 1024: cột phải
    if (!ui.sheet || wide(A)) return '';
    var q = A.parse().q, m = model(scnOf(q), q), s = selStep(m);
    if (!s) return '';
    return '<div class="scrim" data-act="r:close" data-id="' + s.id + '"></div><div class="rsheet" role="dialog" aria-modal="true" aria-labelledby="rsh-t" tabindex="-1"><span class="grab" aria-hidden="true"></span>' +
      stepBody(m, s, A, false) + '</div>';
  }

  // ── Màn làm bài rút gọn (đại diện cho màn thật ở S2/S3/F2) ──
  function take(p, q, A) {
    var scn = scnOf(q), m = model(scn, {}), n = findItem(m, q.node), ic = A.ic, esc = A.esc;
    if (!n) return null;
    var k = K[n.kind], fromRoad = q.from === 'road', res = q.step === 'result';
    var back = fromRoad ? 'Lộ trình' : 'Danh sách';
    var count = k.pct ? 'Câu 4/10' : n.kind === 'dictation' ? 'Câu 3/8' : 'Thẻ 6/' + (n.kind === 'vocab_new' ? 10 : 24);
    var totalQ = k.pct ? 10 : n.kind === 'dictation' ? 8 : 0;
    var body;
    if (res) {
      var m2 = model(scn, { just: n.id }), s = stepOf(m2, n.sid), nxt = unitSteps(m2, s.unit)[s.i + 1], first = !n.done && m.today === 0;
      var goalTxt = s.full ? 'Xong ' + stepName(s) + (nxt ? ' · mở ' + stepName(nxt) : '') : stepName(s) + ' · ' + s.done + '/' + s.total + ' mục';
      body = '<section class="rcard rres"><span class="rres-ic' + (s.full ? ' ok' : '') + '">' + ic(s.full ? 'trophy' : 'check', 40) + '</span>' +
        '<h1>' + (n.kind === 'diagnostic' ? 'Band khởi đầu 5.0' : k.pct ? 'Đúng 7/10 · 70%' : 'Xong ' + (n.kind === 'vocab_new' ? 'nhóm từ' : n.kind === 'dictation' ? '8 câu' : '24 thẻ')) + '</h1>' +
        '<p class="rmut">' + esc(nodeTitle(n)) + (n.detail ? ' · ' + esc(n.detail.split(' · ').slice(qType(n) ? 1 : 0).join(' · ')) : '') + '</p>' +
        '<p class="rres-goal' + (s.full ? ' ok' : '') + '">' + ic(s.full ? 'award' : 'star', 16) + goalTxt + '</p>' +
        (first ? '<p class="rres-goal day">' + ic('flame', 16) + 'Đạt hôm nay · ' + m2.streak + ' ngày liên tiếp</p>' : '') +
        '<div class="rres-b"><button type="button" class="btn pri" data-act="r:finish">' + ic('Lộ trình', 16) + (fromRoad ? 'Về Lộ trình' : 'Về danh sách') + '</button>' +
        '<button type="button" class="btn out" tabindex="-1" aria-disabled="true">' + ic('eye', 16) + 'Xem lại bài</button></div></section>';
    } else {
      var inner;
      if (k.pct && n.kind !== 'diagnostic') {
        inner = n.kind === 'listening'
          ? '<div class="rtk-audio">' + ic('play', 18) + '<span class="rbar"><i style="width:36%"></i></span><span class="rmut">02:41 / 07:20</span></div>' +
            '<p class="rtk-pass"><b>Riverside Sports Centre · booking form</b></p><ol class="rtk-q" start="4"><li>Name: Sarah <span class="blank"></span></li><li>Day of first lesson: <span class="blank"></span></li><li>Fee per month: £ <span class="blank"></span></li></ol>'
          : '<p class="rtk-pass">Urban farming has moved from a fringe hobby to a serious policy question. In several European cities, rooftop gardens now supply restaurants within walking distance, cutting both transport costs and emissions…</p>' +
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
      body = '<section class="rcard"><h2 class="rtk-t">' + esc(nodeTitle(n)) + (qType(n) ? ' · ' + esc(qType(n)) : '') + '</h2>' + inner + '</section>';
    }
    var o = { back: { label: back, href: '#/ielts/plan', act: 'r:exit' }, title: k.screen, body: body };
    if (!res) {
      o.primary = { label: k.pct ? 'Nộp bài' : 'Hoàn thành', act: 'r:submit' };
      if (k.pct) o.timer = 1453;
      o.q = totalQ ? { total: totalQ, cur: totalQ === 10 ? 4 : 3, done: totalQ === 10 ? [1, 2, 3] : [1, 2], nav: false } : { label: count, bar: 25 };
    }
    return A.ui.examFrame(o);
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
      '<p>Mốc 1: Band ' + MS[0].band + ' · Chặng ' + c.unit + '/' + MS[0].unit + '</p><span class="rbar"><i style="width:' + msPct(m) + '%"></i></span></section>' +
      '<section class="rcard"><h2>Chặng ' + c.unit + ' · ' + m.unitDone + '/' + PER + ' bước</h2><div class="rwts">' + tiles + '</div></section>' +
      (s ? '<section class="rcard"><small class="rcap">BƯỚC HIỆN TẠI · XONG HẾT ĐỂ MỞ BƯỚC SAU</small><div class="rch sp"><h2>' + stepName(s) + '</h2><span class="chip">' + s.done + '/' + s.total + ' mục</span></div><ul class="rwl">' + items + '</ul></section>' : '') +
      '<section class="rcard"><h2>' + MS[3].unit + ' chặng của bạn</h2><ol class="rtiers">' + tiers.map(function (t, i) { return '<li class="' + (i === 1 ? 'on' : '') + '">' + t + (i === 1 ? '<small>Bạn đang ở đây</small>' : '') + '</li>'; }).join('') + '</ol>' +
      '<ol class="rmsl wide">' + MS.map(function (s2) { return '<li class="' + (s2.m === 1 ? 'on' : '') + '"><span>Mốc ' + s2.m + '</span><b>' + s2.band + '</b><small>Sau chặng ' + s2.unit + '</small></li>'; }).join('') + '</ol></section>' +
      '</div>';
  }

  // ── Bộ định tuyến cho app.js ──
  function route(p, q, A) {
    if (location.hash !== ui.hash) { ui.hash = location.hash; ui.sheet = q.sheet || null; ui.unit = null; ui.picker = !!q.picker; }
    if (p[1] === 'plan' && !p[2]) return { active: 'plan', html: road(q, A) };
    if (p[1] === 'plan' && p[2] === 'week') return { active: 'plan', html: week(q, A) };
    if (q.node) { var h = take(p, q, A); if (h) return { full: true, html: h }; }
    return null;
  }
  function overlay(A) { var p = A.parse().parts; return p[1] === 'plan' && !p[2] ? sheet(A) : ''; }
  function after(A) {
    var q = A.parse().q, sc = A.$('.scroll', A.frame), h = location.hash;
    if (ui.sheet && !wide(A)) { var b = A.$('.upop', A.frame); if (b && !b.contains(document.activeElement)) b.focus({ preventScroll: true }); }
    var rd = A.$('.road', A.frame);
    if (!rd) return;
    var tb = A.$('.rtop', A.frame);
    if (tb) rd.style.setProperty('--rtop-h', tb.offsetHeight + 'px');
    if (sc) rd.style.setProperty('--vh', sc.clientHeight + 'px');
    var pk = A.$('.upk', A.frame), on = pk && A.$('.upk-i.on', pk);
    if (on && ui.pkScrolled !== ui.unit + ':' + h) { ui.pkScrolled = ui.unit + ':' + h; pk.scrollTop = on.offsetTop - pk.clientHeight / 2 + on.offsetHeight / 2; }
    if (sc && ui.scrolled !== h) {
      ui.scrolled = h;
      var target = q.focus === 'top' ? null : q.focus === 'future' ? A.$('.rend', A.frame) : A.$('.road-un.sel', A.frame) || A.$('.road-un.lit', A.frame) || A.$('.road-un.just', A.frame);
      if (target) { var r = target.getBoundingClientRect(), s2 = sc.getBoundingClientRect(); sc.scrollTop += r.top - s2.top - sc.clientHeight * 0.36; } else sc.scrollTop = 0;
    }
    if (q.tap === 'locked' && ui.tapped !== h) { ui.tapped = h; var lk = A.$('.road-un.st-locked', A.frame); if (lk) setTimeout(function () { shake(lk, A); }, 250); }
    if (q.just && ui.toasted !== h) {
      ui.toasted = h; var m = model(scnOf(q), q), n = findItem(m, q.just);
      if (n) {
        var s = stepOf(m, n.sid), nxt = unitSteps(m, s.unit)[s.i + 1];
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
    if (a === 'units') { ui.picker = !ui.picker; ui.pkScrolled = null; return A.render(); }
    if (a === 'unitgo') { ui.unit = Math.max(1, Math.min(UNITS, +el.dataset.u)); ui.picker = false; ui.sheet = null; ui.scrolled = null; return A.render(); }
    if (a === 'cur') { ui.sheet = null; return A.render(); }
    if (a === 'close') { ui.sheet = null; A.render(); var back = A.$('.road-un[data-id="' + id + '"]', A.frame); if (back) back.focus(); return; }
    if (a === 'start') { ui.sheet = null; var n2 = findItem(model(scn, q), id); return A.go(withQ(K[n2.kind].href, q, { from: 'road', node: id, s: q.s, rm: q.rm })); }
    if (a === 'skip') { lv.skip[id] = 1; saveL(); A.render(); return A.toast('Đã bỏ qua Kiểm tra đầu vào', 'Làm sau ở tab Đề thi thử', 'skip'); }
    if (a === 'list') return A.go(withQ('/ielts/plan/week', q, { s: q.s }));
    if (a === 'toroad') { return A.go(withQ('/ielts/plan', q, keep)); }
    if (a === 'week') { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); return A.toast('Xong chặng ' + (el.dataset.w - 1) + ' để mở', null, 'lock'); }
    if (a === 'trophy') { var ms = MS[+el.dataset.m - 1]; return A.toast('Kiểm tra mốc ' + ms.m + ' mở sau chặng ' + ms.unit, 'Đề đủ 4 kỹ năng, Chế độ thi', 'award'); }
    if (a === 'submit') { var path = A.parse().path; return A.go(withQ(path, q, { from: q.from, node: q.node, s: q.s, rm: q.rm, step: 'result', kind: q.kind, parts: q.parts })); }
    if (a === 'exit') { return A.go(q.from === 'road' ? withQ('/ielts/plan', q, keep) : '/ielts/dashboard'); }
    if (a === 'finish') { var was = findItem(model(scn, {}), q.node); live(scn).done[q.node] = 1; saveL(); return A.go(q.from === 'road' ? withQ('/ielts/plan', q, was && was.done ? keep : { s: q.s, rm: q.rm, just: q.node }) : '/ielts/dashboard'); }
  }
  // Esc đóng thẻ bước
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && ui.sheet && document.querySelector('.upop')) { var b = document.querySelector('.upop [data-act="r:close"]'); if (b) b.click(); }
  });
  // Bấm link "‹ Lộ trình" (thẻ <a>) cũng đi qua act để giữ kịch bản
  document.addEventListener('click', function (ev) { var a = ev.target.closest('a[data-act^="r:"]'); if (a) ev.preventDefault(); }, true);

  function streak(r) { return r.parts[1] === 'plan' ? model(scnOf(r.q), r.q).streak : null; }
  var SCREENS = [
    ['#/ielts/plan?s=new', '1 · Người mới: Bước 1'],
    ['#/ielts/plan?s=mid', '2 · Giữa chặng: Bước 17 đang làm'],
    ['#/ielts/plan?s=done', '3 · Đạt hôm nay (1 mục)'],
    ['#/ielts/plan?s=stepdone&just=b24m3', '4 · Vừa xong bước → mở bước sau'],
    ['#/ielts/plan?s=mid&sheet=cur', '5 · Chi tiết bước (dưới nút / cột phải)'],
    ['#/ielts/plan?s=done&sheet=cur', '5b · Thẻ bước: đã đạt hôm nay'],
    ['#/ielts/plan?s=new&sheet=cur', '5c · Thẻ bước: người mới'],
    ['#/ielts/plan?s=mid&sheet=b23', '5d · Thẻ bước đã xong'],
    ['#/ielts/plan?s=mid&tap=locked', '6 · Bấm bước khoá'],
    ['#/ielts/plan?s=mid&just=b24m2', '7 · Vừa xong 1 mục (hiệu ứng)'],
    ['#/ielts/plan?s=mid&just=b24m2&rm=1', '7b · Vừa xong · giảm chuyển động'],
    ['#/ielts/plan?s=mid&picker=1&focus=top', '8 · Danh sách chặng (chọn chặng)'],
    ['#/ielts/plan?s=mid&unit=2', '8b · Chặng đã qua (Chặng 2)'],
    ['#/ielts/plan?s=mid&unit=4&focus=top', '9 · Xem trước chặng sau (Chặng 4)'],
    ['#/ielts/plan/week?s=mid', '10 · Dạng danh sách'],
    ['#/ielts/listening/cam15-t3?parts=3&from=road&node=b24m2&s=mid', '11 · Màn làm bài từ đường'],
    ['#/ielts/listening/cam15-t3/result?attempt=a1&from=road&node=b24m2&s=mid', '11b · Kết quả → Về Lộ trình']
  ];
  EP.register({ id: 'road', prefix: 'r', sprint: 'S5', title: 'Đường học', screens: SCREENS, streak: streak, route: route, overlay: overlay, after: after, act: act,
    reset: function () { L = {}; saveL(); ui.sheet = null; } });
})();
