/* Phân hệ S5 · Kế hoạch & Thống kê (docs/specs/sprint-5, F1–F10). Đường học (F11) nằm ở road.js.
   Màn: Lộ trình sẵn sàng (F1) · Kiểm tra đầu vào Đọc+Nghe (F2) và Viết+Nói (F3) · Tổng quan (F8, F5, F4) · Thông báo (F9) · Thống kê (F10, F7).
   Route (đều dưới #/ielts): onboarding/ready · diagnostic[?step=run|result] · diagnostic/sw[/run|/result] · dashboard · dashboard/notifications · stats.
   Tham số demo: s=new|mid|done|stepdone (kịch bản, như Đường học) · f=ok|ambitious|very (khả thi) · n=<testlet 1–6> · pick=1 · err=audio|plan|chart ·
   load=1 · sug=baseline|four|remind|foundation|none · bell=1 (mở hộp thông báo ở khối tài khoản) · acct=1 (mở menu tài khoản) · dlg=band · r=week|month|3m|6m|all|empty · notify=empty|err · perm=ask|blocked|granted.
   Mọi class CSS bắt đầu bằng "s5-" (css/s5-plan-stats.css). Dữ liệu mẫu riêng nằm trong file này. */
(function () {
  'use strict';
  var ID = 's5-plan-stats';
  var ui = { hash: null, open: {}, dlgDone: false, rec: null, play: false };

  // ── Dữ liệu mẫu ──
  var GOAL = '7.0';
  var BANDS = { l: '5.5', r: '5.0', w: '4.5', s: '5.0' }; // khớp Đường học (road.js)
  var SK = { r: { n: 'Đọc', ic: 'bookopen' }, l: { n: 'Nghe', ic: 'headphones' }, w: { n: 'Viết', ic: 'pen' }, s: { n: 'Nói', ic: 'mic' } };
  var TOPICS = ['Bản thân & gia đình', 'Thói quen hằng ngày', 'Giáo dục', 'Sức khoẻ', 'Công việc', 'Môi trường'];
  var KINDS = {
    vocab_review: { ic: 'repeat', c: 'p', href: '/ielts/vocab/review?kind=review' },
    vocab_new: { ic: 'Từ vựng', c: 'p', href: '/ielts/vocab/review?kind=new' },
    grammar: { ic: 'Ngữ pháp', c: 'p', href: '/ielts/grammar/present-perfect/2/practice' },
    listening: { ic: 'headphones', c: 'l', href: '/ielts/listening/cam15-t3?parts=3' },
    reading: { ic: 'bookopen', c: 'r', href: '/ielts/reading/cam15-t2?parts=1' },
    dictation: { ic: 'pen', c: 'l', href: '/ielts/dictation/d14' },
    diagnostic: { ic: 'target', c: 'p', href: '/ielts/diagnostic' },
    // Nội dung theo tầng (F11, 2026-11-20): Tiền IELTS, Nền tảng không có dạng đề IELTS
    pron: { ic: 'Phát âm', c: 'n', href: '/ielts/pronunciation/step/next' },
    listening_lv: { ic: 'headphones', c: 'l', href: '/ielts/graded/listening/voa-a2-07' },
    reading_lv: { ic: 'bookopen', c: 'r', href: '/ielts/graded/reading/a2-12' },
    writing_sentence: { ic: 'Viết', c: 'w', href: '/ielts/writing/short?mode=sentence' }
  };
  var STEP1 = [
    { id: 'diag', k: 'diagnostic', t: 'Kiểm tra đầu vào', m: 10, d: 'Đọc + Nghe · tự đổi độ khó' },
    { id: 'b1m0', k: 'vocab_review', t: 'Ôn từ vựng', m: 10, d: '24 từ đến hạn' },
    { id: 'b1m1', k: 'vocab_new', t: 'Học nhóm từ', m: 10, d: 'Nhóm Trường học' },
    { id: 'b1m2', k: 'grammar', t: 'Ngữ pháp', m: 20, d: 'Động từ to be' },
    { id: 'b1m3', k: 'pron', t: 'Phát âm: bước tiếp theo', m: 15, d: 'Lộ trình phát âm' }];
  var STEP24 = [
    { id: 'b24m0', k: 'vocab_review', t: 'Ôn từ vựng', m: 10, d: '22 từ đến hạn' },
    { id: 'b24m1', k: 'grammar', t: 'Ngữ pháp', m: 20, d: 'Từ loại + vị trí · Bài 2' },
    { id: 'b24m2', k: 'listening_lv', t: 'Nghe theo cấp', m: 25, d: 'VOA · A2 · The weekend market' },
    { id: 'b24m3', k: 'writing_sentence', t: 'Viết câu', m: 25, d: '3 câu · cuối tuần trước · vị trí từ' }];
  var STEP25 = [
    { id: 'b25m0', k: 'vocab_new', t: 'Học nhóm từ', m: 10, d: 'Nhóm Bằng cấp' },
    { id: 'b25m1', k: 'grammar', t: 'Ngữ pháp', m: 20, d: 'Từ loại + vị trí · Bài 3' },
    { id: 'b25m2', k: 'dictation', t: 'Chính tả', m: 15, d: 'Bài 17 · Lost property' },
    { id: 'b25m3', k: 'pron', t: 'Phát âm: bước tiếp theo', m: 15, d: 'Lộ trình phát âm' }];
  var SC = {
    new: { no: 1, unit: 1, steps: STEP1, prog: [], today: 0, streak: 0, band: null },
    mid: { no: 24, unit: 3, steps: STEP24, prog: [1, 1], today: 0, streak: 6, band: '5.0' },
    done: { no: 24, unit: 3, steps: STEP24, prog: [1, 1, 1], today: 1, streak: 6, band: '5.0' },
    stepdone: { no: 24, unit: 3, steps: STEP24, prog: [1, 1, 1, 1], today: 2, streak: 6, band: '5.0' }
  };

  // ── Hàm nhỏ ──
  function esc(s) { return EP.ui.esc(s); }
  function scnOf(q) { return q.s && SC[q.s] ? q.s : 'live'; }
  // Link nội bộ giữ các tham số kịch bản: href('/ielts/plan', q, { n: 2 }, ['s','rm','from','node'])
  function href(path, q, add, keys) {
    var parts = [];
    Object.keys(add || {}).forEach(function (k) { if (add[k] != null) parts.push(k + '=' + encodeURIComponent(add[k])); });
    (keys || ['s', 'rm']).forEach(function (k) { if (q[k] && !(add && k in add)) parts.push(k + '=' + encodeURIComponent(q[k])); });
    return '#' + path + (parts.length ? '?' + parts.join('&') : '');
  }
  var DK = ['s', 'rm', 'from', 'node'];
  function dlink(path, q, add) { return href(path, q, add, DK); }
  function ic(n, s) { return EP.ui.ic(n, s); }
  function roadState() { try { return JSON.parse(localStorage.getItem('ep-demo:road:state')) || {}; } catch (e) { return {}; } }
  function words(t) { var m = String(t || '').trim().match(/\S+/g); return m ? m.length : 0; }
  function card(title, body, o) {
    o = o || {};
    return '<section class="card s5-c' + (o.cls ? ' ' + o.cls : '') + '"' + (o.label ? ' aria-label="' + esc(o.label) + '"' : '') + '><div class="s5-ch"><h2>' + title + '</h2>' + (o.right || '') + '</div>' +
      (o.desc ? '<p class="s5-cd">' + o.desc + '</p>' : '') + '<div class="s5-cb">' + body + '</div></section>';
  }
  function bandOf(v, k) { return EP.ui.band(v, k); }
  function skRow(k, v, goal) {
    var pct = Math.max(4, parseFloat(v) / parseFloat(goal || GOAL) * 100);
    return '<li class="s5-sk sk-' + k + '"><span class="s5-sk-n">' + ic(SK[k].ic, 16) + SK[k].n + '</span><span class="s5-bar" role="progressbar" aria-valuenow="' + parseFloat(v) + '" aria-valuemin="0" aria-valuemax="' + parseFloat(goal || GOAL) + '"><i style="width:' + pct.toFixed(0) + '%"></i></span>' + bandOf(v, k) + '</li>';
  }
  function head(title, right) { return '<div class="ptitle s5-pt"><h1>' + esc(title) + '</h1>' + (right || '') + '</div>'; }

  // ═════════ F1 · Lộ trình đã sẵn sàng ═════════
  var FEAS = {
    ok: { label: 'Khả thi', cls: 'ok', need: '380–460', have: '420', mins: 60, ratio: 1.1 },
    ambitious: { label: 'Tham vọng', cls: 'warn', need: '380–460', have: '230', mins: 40, ratio: 0.55 },
    very: { label: 'Rất tham vọng', cls: 'err', need: '380–460', have: '120', mins: 20, ratio: 0.29 }
  };
  function journey() {
    // (t = vị trí theo tuần / 65, band): Hiện tại 4.5 → mốc 1..4 (tuần 17 / 39 / 52 / 65)
    var pts = [[0, 4.5], [17 / 65, 5.0], [39 / 65, 6.0], [52 / 65, 6.5], [1, 7.0]], lo = 4.0, hi = 7.5;
    function X(t) { return (t * 100).toFixed(2); }
    function Y(b) { return ((1 - (b - lo) / (hi - lo)) * 100).toFixed(2); }
    var d = 'M' + X(pts[0][0]) + ' ' + Y(pts[0][1]);
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], mx = (a[0] + b[0]) / 2;
      d += ' C' + X(mx) + ' ' + Y(a[1]) + ' ' + X(mx) + ' ' + Y(b[1]) + ' ' + X(b[0]) + ' ' + Y(b[1]);
    }
    var dots = pts.map(function (p, i) {
      return '<i class="s5-jd' + (i === 0 ? ' now' : '') + '" style="left:' + X(p[0]) + '%;top:' + Y(p[1]) + '%"><b>' + (i === 0 ? '' : i) + '</b></i>';
    }).join('');
    var grid = [5, 6, 7].map(function (b) { return '<span class="s5-gl" style="top:' + Y(b) + '%"><small>' + b + '.0</small></span>'; }).join('');
    return '<div class="s5-jwrap" role="img" aria-label="Hành trình từ Band 4.5 tới Band 7.0 qua 4 mốc"><div class="s5-plot s5-jplot">' + grid +
      '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '"/></svg>' + dots + '</div></div>';
  }
  function ready(q, A) {
    var f = FEAS[q.f] || FEAS.ok, ms = [[1, '5.0', 17], [2, '6.0', 39], [3, '6.5', 52], [4, '7.0', 65]];
    var msHtml = '<ol class="s5-ms">' + ms.map(function (m) { return '<li><span class="s5-msn">' + m[0] + '</span><b>Band ' + m[1] + '</b><small>Tuần ' + m[2] + '</small></li>'; }).join('') + '</ol>';
    var units = TOPICS.slice(0, 5).map(function (t, i) {
      return '<li class="s5-un"><small>Chặng ' + (i + 1) + '</small><b>' + t + '</b>' + EP.ui.chip(i < 2 ? 'Tiền IELTS' : 'Nền tảng', i < 2 ? 'sk-l' : '') + '</li>';
    }).join('') + '<li class="s5-un more"><b>+41 chặng</b><small>tới Band ' + GOAL + '</small></li>';
    return '<div class="page s5-page s5-ready">' +
      '<div class="s5-hero"><span class="s5-heroic">' + ic('party', 28) + '</span><h1>Lộ trình lên Band ' + GOAL + ' của ' + esc(A.S.user.name || 'bạn') + ' đã sẵn sàng!</h1></div>' +
      card('Hành trình', journey() + msHtml +
        '<div class="s5-feas"><span class="chip ' + f.cls + '">' + f.label + '</span><span>Cần khoảng ' + f.need + ' giờ · bạn có khoảng ' + f.have + ' giờ với ' + f.mins + ' phút/ngày</span></div>' +
        (f.ratio < 1 ? EP.ui.note(f.ratio < 0.5 ? 'Với ' + f.mins + ' phút mỗi ngày, bạn khó chạm mục tiêu đúng hạn. Tăng thời gian học hoặc dời mục tiêu ở Cài đặt.' : 'Hơi gấp so với thời gian bạn có. Thêm vài phút mỗi ngày sẽ nhẹ hơn.', 'warn') : '') +
        '<p class="s5-cap">Đây là hành trình, không phải dự đoán. Band cập nhật theo bài được chấm.</p>') +
      card('Các chặng đầu', '<ul class="s5-uns">' + units + '</ul><p class="s5-cap">Mỗi ngày một bước: Ôn từ · Nghe · Ngữ pháp · …</p>', { right: '<a class="lnk s5-lk" href="' + href('/ielts/plan', q) + '">Xem Lộ trình ' + ic('chev', 16) + '</a>' }) +
      '<div class="s5-cta">' + EP.ui.btn('Tìm band khởi đầu · khoảng 10 phút', { kind: 'pri', href: dlink('/ielts/diagnostic', q), icon: 'target' }) +
      EP.ui.btn('Bỏ qua, vào Lộ trình', { kind: 'out', href: href('/ielts/plan', q) }) + '</div></div>';
  }

  // ═════════ F2 · Kiểm tra đầu vào Đọc + Nghe ═════════
  var LV = ['Vừa', 'Khó', 'Khó'];
  var TESTLETS = [
    { sk: 'r', title: 'Urban farming', text: 'Urban farming has moved from a fringe hobby to a serious policy question. In several European cities, rooftop gardens now supply restaurants within walking distance, cutting both transport costs and emissions. Critics argue that the yield is too small to matter, while supporters point to the educational value for residents.',
      qs: [['Rooftop gardens mainly reduce…', ['Staff costs', 'Transport costs', 'Rent']], ['Critics say the yield is…', ['Too small', 'Too expensive', 'Unsafe']], ['Supporters stress the…', ['Profit', 'Educational value', 'Speed']], ['The writer’s tone is…', ['Hostile', 'Balanced', 'Humorous']]] },
    { sk: 'r', title: 'The history of tea', text: 'Tea reached Europe in the early seventeenth century, carried by Dutch traders. For decades it remained a luxury, taxed heavily and kept in locked caddies. Only when prices fell in the nineteenth century did it become a daily drink for ordinary households.',
      qs: [['Tea first arrived in Europe through…', ['Dutch traders', 'Pilgrims', 'Soldiers']], ['For decades tea was…', ['Cheap', 'A luxury', 'Banned']], ['It became common because…', ['Prices fell', 'Taste changed', 'Laws changed']], ['Caddies were used to…', ['Sell tea', 'Lock tea away', 'Brew tea']]] },
    { sk: 'r', title: 'Sleep and memory', text: 'Researchers have long suspected that sleep helps the brain sort the day’s information. A recent study found that students who slept after learning new vocabulary recalled about a fifth more words than those who stayed awake for the same period.',
      qs: [['The study involved…', ['Students', 'Children', 'Athletes']], ['Sleepers recalled…', ['Fewer words', 'The same', 'More words']], ['The comparison group…', ['Slept less', 'Stayed awake', 'Took tests twice']], ['Researchers had…', ['Long suspected this', 'Never considered it', 'Just begun']]] },
    { sk: 'l', title: 'Booking a sports centre lesson', text: 'Hội thoại 1 · Đăng ký lớp bơi',
      qs: [['Name of the caller', ['Sarah', 'Sara', 'Sandra']], ['Day of the first lesson', ['Tuesday', 'Thursday', 'Saturday']], ['Monthly fee (£)', ['32', '42', '52']], ['Pool temperature', ['Warm', 'Cool', 'Not mentioned']]] },
    { sk: 'l', title: 'University accommodation', text: 'Hội thoại 2 · Hỏi về chỗ ở',
      qs: [['The student wants a room…', ['On campus', 'Near the station', 'With a garden']], ['The deposit is…', ['One month’s rent', 'Two weeks’ rent', 'Nothing']], ['Contract length', ['6 months', '9 months', '12 months']], ['Internet is…', ['Included', 'Extra', 'Unavailable']]] },
    { sk: 'l', title: 'A lecture on coastal erosion', text: 'Bài giảng · Xói mòn bờ biển',
      qs: [['The main cause discussed', ['Wind', 'Waves', 'Rain']], ['The speaker’s example is a…', ['Village', 'Port', 'Farm']], ['Barriers were built in…', ['1960', '1980', '2000']], ['The speaker concludes that…', ['Barriers work', 'Costs are high', 'Nothing helps']]] }
  ];
  function picksOf(n, q, A) {
    var st = A.store(ID).get('pick', {}), v = st[n];
    if (v) return v;
    return q.pick ? { 0: 1, 1: 0 } : {};
  }
  function diagBack(q) { return { label: 'Lộ trình', href: href('/ielts/plan', q), act: q.from === 'road' ? 'r:exit' : null }; }
  function diagIntro(q, A) {
    return '<div class="page s5-page s5-narrow">' +
      '<div class="s5-hero"><span class="s5-heroic">' + ic('target', 28) + '</span><h1>Tìm band khởi đầu</h1></div>' +
      card('Kiểm tra Đọc + Nghe', '<div class="s5-chips">' + EP.ui.chip(ic('clock', 14) + 'khoảng 10 phút') + EP.ui.chip('Tự đổi độ khó') + EP.ui.chip('Cập nhật lộ trình ngay') + '</div>' +
        '<ol class="s5-how"><li><b>Đọc</b> 3 phần nhỏ</li><li><b>Nghe</b> 3 phần nhỏ</li><li>Xem <b>band</b> khởi đầu</li></ol>' +
        EP.ui.note('Làm một lần cho xong — tải lại trang là làm lại từ đầu.', 'warn') +
        '<div class="s5-btns">' + EP.ui.btn('Bắt đầu', { kind: 'pri', href: dlink('/ielts/diagnostic', q, { step: 'run', n: 1 }) }) +
        EP.ui.btn('Tự khai band', { kind: 'out', href: '#/settings' }) + '</div>' +
        '<a class="lnk s5-lk" href="' + dlink('/ielts/diagnostic/sw', q) + '">Chỉ làm Viết & Nói ' + ic('chev', 16) + '</a>') + '</div>';
  }
  function qBlock(t, n, q, A) {
    var pk = picksOf(n, q, A), nq = t.qs.length;
    return '<ol class="s5-qs">' + t.qs.map(function (x, i) {
      return '<li><p class="s5-qt"><b>' + (i + 1) + '.</b> ' + esc(x[0]) + '</p><div class="s5-opts" role="radiogroup" aria-label="Câu ' + (i + 1) + '">' + x[1].map(function (o, j) {
        var on = pk[i] === j;
        return '<button type="button" role="radio" aria-checked="' + on + '" class="s5-opt' + (on ? ' on' : '') + '" data-act="s5:dpick" data-n="' + n + '" data-q="' + i + '" data-v="' + j + '"><span>' + String.fromCharCode(65 + j) + '</span>' + esc(o) + '</button>';
      }).join('') + '</div></li>';
    }).join('') + '</ol>' + (nq ? '' : '');
  }
  function diagRun(q, A) {
    var n = Math.max(1, Math.min(6, +q.n || 1)), t = TESTLETS[n - 1], pk = picksOf(n, q, A), any = Object.keys(pk).length > 0, isR = t.sk === 'r', k = (n - 1) % 3 + 1;
    var left;
    if (isR) left = '<article class="s5-pass"><h2>' + esc(t.title) + '</h2><p>' + esc(t.text) + '</p></article>';
    else {
      var bad = q.err === 'audio';
      left = '<article class="s5-pass s5-audio"><h2>' + esc(t.title) + '</h2><p class="desc">' + esc(t.text) + '</p>' +
        (bad ? EP.ui.note('Không phát được âm thanh. Bạn vẫn trả lời được câu hỏi.', 'warn', 'wifioff') + EP.ui.btn('Thử lại', { kind: 'out', icon: 'refresh', act: 's5:dretry' })
          : '<div class="s5-player"><button type="button" class="s5-pl" data-act="s5:play" aria-label="' + (ui.play ? 'Tạm dừng' : 'Phát') + '">' + ic(ui.play ? 'pause' : 'play', 20) + '</button>' +
            '<span class="s5-bar" role="progressbar" aria-valuenow="24" aria-valuemin="0" aria-valuemax="100"><i style="width:24%"></i></span><span class="num s5-tm">01:12 / 04:58</span></div>') +
        '</article>';
    }
    var body = '<div class="s5-split">' + left + '<div class="s5-right"><div class="s5-lvl">' + EP.ui.chip(SK[t.sk].n + ' · Phần ' + k + '/3', 'sk-' + t.sk) + '</div>' + qBlock(t, n, q, A) + '</div></div>';
    return A.ui.examFrame({
      back: diagBack(q), title: 'Đang xác định trình độ của bạn',
      primary: { label: n < 6 ? 'Tiếp' : 'Xem kết quả', act: 's5:dnext', disabled: !any },
      q: { label: SK[t.sk].n + ' · Phần ' + k + '/3', bar: Math.round((n - (any ? 0.5 : 1)) / 6 * 100) + 8 }, body: body
    });
  }
  function diagResult(q, A) {
    var cards = [['r', '5.0', ['Vừa', 'Khó', 'Khó']], ['l', '5.0', ['Vừa', 'Vừa', 'Khó']]].map(function (x) {
      return '<div class="s5-rs sk-' + x[0] + '"><span class="s5-rs-n">' + ic(SK[x[0]].ic, 18) + SK[x[0]].n + '</span>' + bandOf(x[1], x[0]) +
        '<span class="s5-rs-l">' + x[2].map(function (l) { return EP.ui.chip(l, 'mut'); }).join('') + '</span></div>';
    }).join('');
    var fin = q.from === 'road' ? { act: 'r:finish', label: 'Về Lộ trình' } : { act: 's5:update', label: 'Cập nhật lộ trình' };
    return '<div class="page s5-page s5-narrow">' +
      '<div class="s5-big"><span class="chip">Ước tính</span><b class="s5-bignum">5.0</b><span class="s5-bigl">Band khởi đầu</span></div>' +
      '<div class="s5-rss">' + cards + '</div>' +
      '<p class="s5-cap">Ước tính nhanh từ bài ngắn. Một đề thi thử được chấm luôn chính xác hơn.</p>' +
      card('Hoàn thiện 4 kỹ năng', '<p>Viết 1 bài và Nói 3 phần để có band đủ 4 kỹ năng.</p><div class="s5-btns">' + EP.ui.btn('Bắt đầu', { kind: 'out', href: dlink('/ielts/diagnostic/sw', q) }) + '</div>', { right: '<span class="chip">khoảng 25 phút</span>' }) +
      '<div class="s5-btns">' + EP.ui.btn('Làm lại', { kind: 'out', act: 's5:dagain', icon: 'redo' }) +
      EP.ui.btn(fin.label + ' →', { kind: 'pri', act: fin.act }) + '</div></div>';
  }

  // ═════════ F3 · Kiểm tra đầu vào Viết + Nói ═════════
  var ESSAY_LONG = 'Nowadays many people believe that children should start learning a foreign language at primary school. I agree with this view for several reasons. Firstly, young children absorb sounds and patterns far more easily than adults, so they usually speak with a better accent. Secondly, early lessons build confidence, which makes later study less stressful. However, schools must provide trained teachers, otherwise pupils may learn mistakes. In conclusion, starting early is clearly beneficial if the lessons are well planned.';
  var ESSAY_SHORT = 'Many people think children should learn a foreign language at primary school. I agree because young pupils learn fast.';
  function swIntro(q) {
    return '<div class="page s5-page s5-narrow">' +
      '<div class="s5-hero"><span class="s5-heroic">' + ic('pen', 28) + '</span><h1>Kiểm tra Viết + Nói</h1></div>' +
      card('2 phần', '<ol class="s5-how"><li><b>Viết</b> — 1 bài Task 2 (không đồng hồ)</li><li><b>Nói</b> — Part 1, 2, 3 (ghi âm, AI chấm)</li></ol>' +
        '<div class="s5-chips">' + EP.ui.chip(ic('clock', 14) + 'khoảng 20–25 phút') + EP.ui.chip(ic('sparkles', 14) + 'Dùng 2 lượt AI') + '</div>' +
        '<div class="s5-btns">' + EP.ui.btn('Bắt đầu', { kind: 'pri', href: dlink('/ielts/diagnostic/sw/run', q, { part: 'w' }) }) + EP.ui.btn('Để sau', { kind: 'out', href: href('/ielts/dashboard', q) }) + '</div>') + '</div>';
  }
  function swRun(q, A) {
    var part = q.part === 's' ? 's' : 'w';
    if (part === 'w') {
      var txt = A.store(ID).get('essay', null);
      if (txt == null) txt = q.w === 'short' ? ESSAY_SHORT : ESSAY_LONG;
      var n = words(txt), low = n < 50;
      var body = '<div class="s5-split s5-wr"><article class="s5-pass"><span class="chip sk-w">Task 2</span><h2>Đề bài</h2><p>Some people think children should start learning a foreign language at primary school. To what extent do you agree or disagree?</p>' +
        '<p class="s5-cap">khoảng 40 phút: lập ý 5 · viết 30 · soát 5</p></article>' +
        '<div class="s5-right"><textarea class="inp s5-essay" aria-label="Bài viết" rows="12">' + esc(txt) + '</textarea>' +
        '<div class="s5-wcrow"><span class="s5-wc num"><b>' + n + '</b> / 250 từ</span><span class="s5-saved">' + ic('check', 14) + 'Đã tự lưu</span></div>' +
        '<div class="s5-wmsg">' + (low ? EP.ui.note('Viết ít nhất 50 từ để nộp.', 'warn') : n < 250 ? '<p class="s5-cap">Dưới 250 từ sẽ bị giới hạn band.</p>' : '') + '</div></div></div>';
      return A.ui.examFrame({ back: { label: 'Danh sách', href: dlink('/ielts/diagnostic/sw', q) }, title: 'Phần 1/2 · Viết', primary: { label: 'Nộp phần thi', act: 's5:wsubmit', disabled: low }, body: body });
    }
    var p = +q.part_n || 1; p = q.p ? +q.p : p;
    var rec = q.rec || ui.rec || 'idle', info;
    if (p === 1) info = { t: 'Part 1 · Câu 1/2', qt: 'What do you usually do in your free time?', tm: '00:30', next: 'Câu tiếp', hint: 'Tự dừng sau 30 giây' };
    else if (p === 2) info = { t: 'Part 2', qt: 'Describe a place you enjoy visiting. You should say where it is, how often you go there, and why you like it.', tm: rec === 'on' ? '01:34' : '01:00', next: 'Sang Part 3', hint: rec === 'idle' ? 'Chuẩn bị 1:00, rồi nói tối đa 2:00' : 'Nói tối đa 2:00' };
    else info = { t: 'Part 3', qt: 'How has the way people travel changed in your country?', tm: '01:00', next: 'Nộp phần thi', hint: 'Tự dừng sau 60 giây' };
    var recHtml = '<div class="s5-rec">' +
      '<button type="button" class="s5-micbtn ' + rec + '" data-act="s5:rec" data-p="' + p + '" aria-label="' + (rec === 'on' ? 'Dừng ghi âm' : 'Bắt đầu ghi âm') + '">' + ic(rec === 'on' ? 'pause' : rec === 'done' ? 'check' : 'mic', 28) + '</button>' +
      '<div class="s5-wave' + (rec === 'on' ? ' on' : '') + '" aria-hidden="true">' + new Array(24).join('<i></i>') + '</div>' +
      '<p class="s5-rec-t">' + (rec === 'on' ? 'Đang ghi · ' + info.tm : rec === 'done' ? 'Đã ghi · bấm để ghi lại' : rec === 'silent' ? 'Không nghe thấy giọng. Thử lại' : 'Bấm để bắt đầu ghi âm') + '</p>' +
      (rec === 'silent' ? EP.ui.note('Ghi âm quá ngắn hoặc im lặng. Nói gần micro hơn rồi thử lại.', 'warn', 'mic') : '') + '</div>';
    var body2 = '<article class="s5-pass s5-cue"><div class="s5-cue-h">' + EP.ui.chip(info.t, 'sk-s') + '<span class="s5-cap">' + info.hint + '</span></div><p class="s5-cue-q">' + esc(info.qt) + '</p></article>' + recHtml;
    return A.ui.examFrame({ back: { label: 'Danh sách', href: dlink('/ielts/diagnostic/sw', q) }, title: 'Phần 2/2 · Nói', timer: null,
      primary: { label: info.next, act: 's5:snext', disabled: rec !== 'done' }, q: { label: info.t, bar: p === 1 ? 20 : p === 2 ? 55 : 85 }, body: body2 });
  }
  function swResult(q, A) {
    var st = q.st || 'done', grading = st === 'grading', quota = st === 'quota';
    function box(k, name, band, crit, fix) {
      var inner;
      if (grading) inner = '<div class="s5-pend">' + EP.ui.loading() + '<p class="desc">Đang chấm…</p></div>';
      else if (quota) inner = EP.ui.note('Bài sẽ được chấm vào ngày mai.', 'info', 'clock');
      else inner = '<ul class="s5-crit">' + crit.map(function (c) { return '<li><span>' + c[0] + '</span><b class="num">' + c[1] + '</b></li>'; }).join('') + '</ul>' +
        '<p class="s5-fix"><b>Sửa trước tiên</b> ' + fix[0] + '</p><a class="lnk s5-lk" href="#/ielts/feedback">' + fix[1] + ' chỗ cần sửa ' + ic('chev', 16) + '</a>';
      return '<section class="card s5-c s5-swc sk-' + k + '"><div class="s5-ch"><h2>' + ic(SK[k].ic, 20) + name + '</h2>' + (st === 'done' ? bandOf(band, k) : '') + '</div><div class="s5-cb">' + inner + '</div></section>';
    }
    return '<div class="page s5-page"><div class="ptitle s5-pt"><h1>Kết quả Viết + Nói</h1></div><div class="s5-two">' +
      box('w', 'Viết', '4.5', [['Task Response', '4.5'], ['Coherence', '5.0'], ['Lexical Resource', '4.5'], ['Grammar', '4.0']], ['Dùng từ nối giữa các ý', 6]) +
      box('s', 'Nói', '5.0', [['Fluency', '5.0'], ['Lexical Resource', '5.0'], ['Grammar', '4.5'], ['Pronunciation', '5.5']], ['Mở rộng câu trả lời Part 1', 4]) + '</div>' +
      '<div class="s5-btns">' + EP.ui.btn('Về Tổng quan', { kind: 'pri', href: href('/ielts/dashboard', q) }) + '</div></div>';
  }

  // ═════════ F8 · Tổng quan (+ F5 kế hoạch hôm nay, F4 band dự đoán) ═════════
  function planModel(q, A) {
    if (scnOf(q) === 'live') return liveModel(A || EP.api());
    var scn = scnOf(q), c = SC[scn], L = (roadState()[scn] || {}).done || {}, items = c.steps.map(function (it, j) {
      var o = Object.assign({}, it), hasDiag = c.steps[0].id === 'diag', idx = hasDiag ? j - 1 : j;
      o.done = !!L[it.id] || (!hasDiag || j > 0 ? c.prog[idx] === 1 : false);
      return o;
    });
    var fresh = items.filter(function (o) { return L[o.id]; }).length, done = items.filter(function (o) { return o.done; }).length;
    var today = c.today + fresh;
    return { scn: scn, c: c, items: items, done: done, total: items.length, full: done === items.length, today: today, met: today > 0, streak: c.streak + (today > 0 ? 1 : 0),
      next: items.filter(function (o) { return !o.done; })[0] || null };
  }
  function itemHref(it, q, scn) {
    var base = scn === 'live' ? EP.road.hrefOf({ kind: it.k }, EP.api()) : KINDS[it.k].href;
    return '#' + base + (base.indexOf('?') < 0 ? '?' : '&') + 'from=road&node=' + it.id + (scn === 'live' ? '' : '&s=' + scn);
  }
  function itemRow(it, m, q, lit) {
    var kd = rkind(it.k), open = ui.open[it.id], sub = it.m + ' phút' + (it.band ? ' · ≈Band ' + it.band : '');
    var nxt = m.items.filter(function (o) { return !o.done && o.id !== it.id; })[0];
    return '<li class="s5-it' + (lit ? ' lit' : '') + (it.done ? ' ok' : '') + '"><div class="s5-it-r"><span class="s5-ic k-' + kd.c + (it.done ? ' on' : '') + '">' + ic(it.done ? 'check' : kd.ic, 20) + '</span>' +
      '<span class="s5-it-t"><b>' + esc(it.t) + '</b><small>' + sub + '</small></span>' +
      (it.done ? '<a class="btn ghost sm" href="' + itemHref(it, q, m.scn) + '">Làm lại</a>' : '<a class="btn ' + (lit ? 'pri' : 'out') + ' sm" href="' + itemHref(it, q, m.scn) + '">Bắt đầu' + (lit ? ' →' : '') + '</a>') + '</div>' +
      '<button type="button" class="s5-more" data-act="s5:more" data-id="' + it.id + '" aria-expanded="' + !!open + '">Chi tiết ' + ic(open ? 'chevu' : 'chevd', 14) + '</button>' +
      (open ? '<div class="s5-det"><p><b>Dạng đề:</b> ' + esc(it.d) + '</p>' + (nxt ? '<p><b>Tiếp theo:</b> ' + esc(nxt.t) + '</p>' : '') + '</div>' : '') + '</li>';
  }
  function planCard(m, q, A) {
    if (q.load) return card('Kế hoạch hôm nay', A.ui.loading(), { cls: 's5-plan' });
    if (q.err === 'plan') return card('Kế hoạch hôm nay', A.ui.error({ title: 'Không tải được', desc: 'Kế hoạch hôm nay chưa tải được.', act: 's5:retry' }), { cls: 's5-plan' });
    var c = m.c, pct = m.done / m.total * 100, right = '<span class="s5-ringw">' + EP.ui.ring(pct, 56) + '<small>' + m.done + '/' + m.total + ' xong</small></span>';
    var cap = '<p class="s5-eyebrow">' + (m.scn === 'live' ? esc(m.stepName) : 'Bước ' + c.no) + ' · Chặng ' + c.unit + '</p>';
    if (m.full) {
      var nx = m.scn === 'live' ? [] : STEP25;
      var rows = nx.map(function (o) { var kd = rkind(o.k); return '<li class="s5-it"><div class="s5-it-r"><span class="s5-ic k-' + kd.c + '">' + ic(kd.ic, 20) + '</span><span class="s5-it-t"><b>' + esc(o.t) + '</b><small>' + o.m + ' phút</small></span></div></li>'; }).join('');
      return card('Kế hoạch hôm nay', cap + '<div class="s5-allok">' + ic('trophy', 28) + '<div><b>' + (m.scn === 'live' ? 'Xong hết các Bước đang mở' : 'Xong Bước ' + c.no) + '</b><small>' + (m.scn === 'live' ? 'Mở Lộ trình để xem Bước sau' : 'Đã mở Bước ' + (c.no + 1)) + (m.met ? ' · hôm nay đã đạt' : '') + '</small></div></div>' +
        (nx.length ? '<p class="s5-grp">BƯỚC ' + (c.no + 1) + ' · ' + nx.length + ' MỤC</p><ul class="s5-its">' + rows + '</ul>' : '') +
        '<div class="s5-btns">' + EP.ui.btn('Mở Lộ trình →', { kind: 'pri', href: href('/ielts/plan', q) }) + '</div>', { cls: 's5-plan', right: right.replace('s5-ringw"', 's5-ringw ok"') });
    }
    var lit = m.next, rest = m.items.filter(function (o) { return o !== lit; });
    var extra = '<p class="s5-grp">VIỆC KHÁC</p><ul class="s5-its s5-extra">' +
      '<li class="s5-it"><div class="s5-it-r"><span class="s5-ic k-p">' + ic('repeat', 20) + '</span><span class="s5-it-t"><b>Ôn từ vựng</b><small>' + A.engine.srs.due().length + ' từ đến hạn</small></span><a class="btn out sm" href="#/ielts/vocab/review?kind=review">Bắt đầu</a></div></li>' +
      '<li class="s5-it"><div class="s5-it-r"><span class="s5-ic k-p">' + ic('Nhật ký lỗi', 20) + '</span><span class="s5-it-t"><b>Nhật ký lỗi</b><small>Xem lại câu sai</small></span><a class="btn out sm" href="#/ielts/error-log">Bắt đầu</a></div></li></ul>';
    return card('Kế hoạch hôm nay', cap + (m.met ? '<p class="s5-day ok">' + ic('check', 16) + 'Hôm nay đã đạt · ' + m.streak + ' ngày liên tiếp</p>' : '<p class="s5-day">' + ic('flame', 16) + 'Xong 1 mục bất kỳ là đạt hôm nay</p>') +
      '<p class="s5-grp">BẮT ĐẦU TỪ ĐÂY</p><ul class="s5-its">' + itemRow(lit, m, q, true) + '</ul>' +
      (rest.length ? '<p class="s5-grp">CÒN LẠI TRONG BƯỚC (' + rest.length + ')</p><ul class="s5-its">' + rest.map(function (o) { return itemRow(o, m, q, false); }).join('') + '</ul>' : '') + extra +
      '<a class="lnk s5-lk" href="' + href('/ielts/plan', q) + '">Mở Lộ trình ' + ic('chev', 16) + '</a>', { cls: 's5-plan', right: right });
  }
  function greetCard(m, q, A) {
    var band = m.c.band ? '<b class="s5-tl-v">' + m.c.band + ' <span>→ ' + GOAL + '</span></b><small>Band dự đoán · ước tính</small>' : '<b class="s5-tl-v">— <span>→ ' + GOAL + '</span></b><small>Chưa có band</small>';
    var body = q.load ? A.ui.loading() :
      '<div class="s5-tiles"><div class="s5-tile fl">' + ic('flame', 24) + '<div><b class="s5-tl-v">' + m.streak + ' ngày</b><small>' + (m.met ? 'Hôm nay đã đạt' : 'Chuỗi ngày') + '</small></div></div>' +
      '<button type="button" class="s5-tile bd" data-act="s5:band" aria-label="Xem band dự đoán">' + ic('target', 24) + '<div>' + band + '</div></button></div>';
    return '<section class="card s5-c s5-greet"><div class="s5-gh"><div><h2>Chào ' + esc(A.S.user.name || 'bạn') + '</h2><p class="desc">' + todayLine(A) + '</p></div></div>' + body + '</section>';
  }
  var NOTES = [];   // dựng lại từ tiến độ thật mỗi lần vẽ (refreshNotes)
  // read = true (all read) or { <title>: 1 } (the notes the user opened)
  function isUnread(n, read) { return !!n.u && !(read === true || (read && read[n.t])); }
  function unreadCount(read) { return NOTES.filter(function (n) { return isUnread(n, read); }).length; }
  function noteLi(n, read) {
    var u = isUnread(n, read);
    return '<li><a class="s5-nt' + (u ? ' s5-unread' : '') + '" href="#' + n.to + '" data-act="s5:noteopen" data-k="' + esc(n.t) + '" data-to="' + n.to + '"><span class="s5-nic">' + ic(n.ic, 18) + '</span><span class="s5-nt-t"><b>' + esc(n.t) + '</b><small>' + n.w + '</small></span>' + (u ? '<i class="s5-dotu" aria-label="Chưa đọc"></i>' : '') + '</a></li>';
  }
  // Hộp thông báo: khung app (js/app.js) đặt ở khối tài khoản; phân hệ chỉ đưa số chưa đọc + nội dung
  function notifs(A) {
    refreshNotes(A, planModel({}, A));
    var read = A.store(ID).get('read', false), unread = unreadCount(read);
    return { unread: unread, html: '<div class="s5-pop-h"><b>Thông báo</b><button type="button" class="lnkbtn strong" data-act="s5:readall">Đánh dấu đã đọc</button></div>' +
      '<ul class="s5-nl">' + NOTES.slice(0, 4).map(function (n) { return noteLi(n, read); }).join('') + '</ul>' +
      '<a class="lnk s5-pop-f" href="#/ielts/dashboard/notifications">Xem tất cả ' + ic('chev', 16) + '</a>' };
  }
  function suggest(m, q, A) {
    if (q.load) return '<section class="card s5-c s5-sug">' + '<div class="s5-cb">' + A.ui.loading() + '</div></section>';
    var hidden = A.store(ID).get('later', {});
    var kind = q.sug || (m.scn === 'live' ? (m.c.band == null ? 'baseline' : m.met ? 'remind' : 'none') : ({ new: 'baseline', mid: 'four', done: 'remind', stepdone: 'none' })[m.scn]);
    if (kind === 'none' || hidden[kind]) return '';
    var b = { baseline: ['target', 'Tìm band khởi đầu', 'Làm bài ngắn khoảng 10 phút để biết bạn đang ở đâu. Lộ trình cập nhật ngay.', ['Bắt đầu', dlink('/ielts/diagnostic', q)]],
      four: ['layers', 'Hoàn thiện 4 kỹ năng', 'Viết 1 bài và Nói 3 phần (khoảng 25 phút) để band đủ cả Viết, Nói.', ['Bắt đầu', dlink('/ielts/diagnostic/sw', q)]],
      remind: ['bell', 'Bật nhắc học', 'Nhận nhắc khi tới giờ học. Chỉ hiện khi tab đang mở.', ['Bật nhắc học', null, 's5:enable']] }[kind];
    if (kind === 'foundation') {
      return '<section class="card s5-c s5-sug"><div class="s5-ch"><h2>' + ic('layers', 20) + 'Xây nền tảng trước đã</h2></div><div class="s5-cb"><ol class="s5-fnd"><li>Ngữ pháp cơ bản</li><li>Từ vựng</li><li>Phát âm</li><li>Shadowing</li></ol>' +
        '<div class="s5-btns">' + EP.ui.btn('Thử một phần của đề', { kind: 'out', href: '#/ielts/mock-tests' }) + EP.ui.btn('Để sau', { kind: 'ghost', act: 's5:later', data: { k: kind } }) + '</div></div></section>';
    }
    return '<section class="card s5-c s5-sug"><div class="s5-ch"><h2>' + ic(b[0], 20) + b[1] + '</h2></div><div class="s5-cb"><p>' + b[2] + '</p><div class="s5-btns">' +
      (b[3][1] ? EP.ui.btn(b[3][0], { kind: 'pri', href: b[3][1] }) : EP.ui.btn(b[3][0], { kind: 'pri', act: b[3][2] })) + EP.ui.btn('Để sau', { kind: 'ghost', act: 's5:later', data: { k: kind } }) + '</div></div></section>';
  }
  function dash(q, A) {
    var m = planModel(q, A);
    return '<div class="page s5-page s5-dash">' + head('Tổng quan') +
      '<div class="s5-a-greet">' + greetCard(m, q, A) + '</div><div class="s5-a-plan">' + planCard(m, q, A) + '</div>' +
      '<div class="s5-a-sug">' + suggest(m, q, A) + '</div>' +
      '<div class="s5-a-link"><a class="btn out wide" href="#/ielts/stats">' + ic('Thống kê', 16) + 'Xem thống kê →</a></div></div>';
  }
  function bandDialog(q, A) {
    var sb = skillBands(A), ov = overallBand(A);
    var rows = ['r', 'l', 'w', 's'].map(function (k) {
      return '<li class="s5-bd-r sk-' + k + '"><span class="s5-sk-n">' + ic(SK[k].ic, 16) + SK[k].n + '</span><small>' + (sb[k] ? sb[k].src : 'Chưa có') + '</small>' + (sb[k] ? bandOf(sb[k].v, k) : '<span class="num">—</span>') + '</li>';
    }).join('');
    return '<ul class="s5-bd">' + rows + '</ul><div class="s5-bd-t"><span>Band tổng</span>' + (ov ? bandOf(ov) : '<span class="num">—</span>') + '</div><p class="s5-cap">Tầng của bạn: <b>' + tierName(EP.road.live({}).c.unit) + '</b>. Band còn là ước tính cho tới khi đủ bài được chấm.</p>';
  }

  // ═════════ F9 · Thông báo ═════════
  function notif(q, A) {
    refreshNotes(A, planModel({}, A));
    var read = A.store(ID).get('read', false), perm = q.perm || A.store(ID).get('perm', 'ask'), unread = unreadCount(read);
    var body;
    if (q.notify === 'err') body = A.ui.error({ title: 'Không tải được thông báo', act: 's5:retry' });
    else if (q.notify === 'empty' || !NOTES.length) body = A.ui.empty({ icon: 'bell', title: 'Chưa có thông báo', desc: 'Làm một mục trong Đường học để có thông báo đầu tiên.' });
    else {
      var gs = ['HÔM NAY', 'HÔM QUA', 'TRƯỚC ĐÓ'];
      body = [0, 1, 2].map(function (g) {
        var it = NOTES.filter(function (n) { return n.g === g; });
        return it.length ? '<p class="s5-grp">' + gs[g] + '</p><ul class="s5-nl card s5-nlc">' + it.map(function (n) { return noteLi(n, read); }).join('') + '</ul>' : '';
      }).join('');
    }
    var permHtml = '';
    if (perm === 'ask') permHtml = '<div class="s5-perm card"><span class="s5-nic">' + ic('bell', 18) + '</span><div><b>Nhắc học trên trình duyệt</b><small>Chỉ nhắc khi tab đang mở</small></div>' + EP.ui.btn('Bật nhắc học', { kind: 'pri', sm: true, act: 's5:enable' }) + '</div>';
    else if (perm === 'blocked') permHtml = EP.ui.note('Trình duyệt đang chặn thông báo. Mở khoá trong cài đặt trình duyệt của trang này rồi tải lại.', 'warn');
    return '<div class="page s5-page s5-narrow">' + head('Thông báo', '<span class="chip' + (unread ? '' : ' mut') + '">' + (unread ? unread + ' chưa đọc' : 'Đã đọc hết') + '</span>') +
      '<div class="s5-nbar">' + EP.ui.btn('Đánh dấu tất cả đã đọc', { kind: 'out', sm: true, act: 's5:readall', disabled: !unread }) +
      '<a class="btn ghost sm" href="#/settings">' + ic('gear', 16) + 'Cấu hình nhắc</a></div>' + permHtml + body + '</div>';
  }

  // ═════════ F10 · Thống kê (+ F7 Mastery) ═════════
  var RANGES = [['week', 'Tuần'], ['month', 'Tháng'], ['3m', '3 tháng'], ['6m', '6 tháng'], ['all', 'Tất cả']];
  // ── Số liệu thật từ A.engine (progress, srs) + Đường học live: Tổng quan, Thống kê ──
  var BASE_DAY = '2026-11-18', DAY_MS = 86400000;
  var KIND_LABEL = { vocab_group: 'Học nhóm từ', vocab_review: 'Ôn từ vựng', grammar_lesson: 'Ngữ pháp', grammar_check: 'Tìm lỗ hổng ngữ pháp', reading: 'Đọc', listening: 'Nghe', writing: 'Viết', speaking: 'Nói', dictation: 'Chính tả', road: 'Mục Đường học' };
  var KIND_HREF = { vocab_group: '/ielts/vocab', vocab_review: '/ielts/vocab?tab=review', grammar_lesson: '/ielts/grammar', grammar_check: '/ielts/grammar/check', reading: '/ielts/mock-tests', listening: '/ielts/mock-tests', writing: '/ielts/writing', speaking: '/ielts/speaking', dictation: '/ielts/dictation' };
  var SK_KIND = { reading: 'r', listening: 'l', writing: 'w', speaking: 's' };
  function ENGX(A) { return A.engine; }
  function surveyOf() { try { return JSON.parse(localStorage.getItem('ep-demo:s1-account:survey')) || null; } catch (e) { return null; } }
  function syncGoal() { var s = surveyOf(), n = s && parseFloat(s.target); GOAL = n >= 4 ? n.toFixed(1) : '7.0'; }
  function addDays(iso, n) { return EP.Engine.fromDays(EP.Engine.toDays(iso) + n); }
  function dow(iso) { return (new Date(EP.Engine.toDays(iso) * DAY_MS).getUTCDay() + 6) % 7; }   // 0 = T2
  function prog(A, noRoad) { return ENGX(A).progress.list().filter(function (r) { return !(noRoad && r.kind === 'road'); }); }
  function activeMap(A) {
    var m = {}; prog(A).forEach(function (r) { m[r.date] = (m[r.date] || 0) + (r.kind === 'road' ? 0 : 1); });
    Object.keys(m).forEach(function (k) { if (!m[k]) m[k] = 1; });
    for (var k = 1; k <= (A.D.USER.streak || 0); k++) { var d = addDays(BASE_DAY, -k); m[d] = m[d] || 1; }   // chuỗi gốc của người dùng mẫu
    return m;
  }
  function srsAll() { try { return JSON.parse(localStorage.getItem('ep-demo:engine:srs')) || {}; } catch (e) { return {}; } }
  function bandRecords(A) { return prog(A, true).filter(function (r) { return SK_KIND[r.kind] && r.score != null && r.score <= 9; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }); }
  function skillBands(A) {
    var out = { r: null, l: null, w: null, s: null }, self = null, sv = surveyOf();
    if (sv && parseFloat(sv.current) >= 4) self = parseFloat(sv.current);
    Object.keys(out).forEach(function (k) {
      var rs = bandRecords(A).filter(function (r) { return SK_KIND[r.kind] === k; }).slice(-5);
      out[k] = rs.length ? { v: (Math.round(rs.reduce(function (s, r) { return s + r.score; }, 0) / rs.length * 2) / 2).toFixed(1), src: rs.length + ' bài chấm gần nhất' } : self ? { v: self.toFixed(1), src: 'Tự khai' } : null;
    });
    return out;
  }
  function overallBand(A) {
    var b = skillBands(A), a = ['r', 'l', 'w', 's'].map(function (k) { return b[k] ? parseFloat(b[k].v) : null; }).filter(function (x) { return x != null; });
    return a.length ? (Math.round(a.reduce(function (s, x) { return s + x; }, 0) / a.length * 2) / 2).toFixed(1) : null;
  }
  function tierName(u) { return u <= 2 ? 'Tiền IELTS' : u <= 12 ? 'Nền tảng' : u <= 28 ? 'Định dạng' : 'Chính xác'; }
  function recLabel(r) { return KIND_LABEL[r.kind] || r.kind; }
  function dateVn(iso) { return iso.slice(8) + '/' + iso.slice(5, 7); }
  function rkind(k) { var x = KINDS[k] || (EP.road && EP.road.K && EP.road.K[k]); return x ? { ic: x.ic || x.icon, c: x.c } : { ic: 'star', c: 'p' }; }

  function liveModel(A) {
    var m = EP.road.live({}), s = m.cur, items = s ? s.items.map(function (n) { return { id: n.id, k: n.kind, t: EP.road.nodeTitle(n), m: n.minutes, d: n.detail, done: n.done }; }) : [];
    var done = items.filter(function (o) { return o.done; }).length;
    return { scn: 'live', c: { no: s ? s.no || 1 : 0, unit: m.c.unit, band: overallBand(A) || m.c.band, steps: items }, items: items, done: done, total: items.length, full: !s || done === items.length, today: m.today, met: m.met, streak: m.streak,
      next: items.filter(function (o) { return !o.done; })[0] || null, stepName: s ? EP.road.stepName(s) : '' };
  }
  function refreshNotes(A, m) {
    NOTES.length = 0;
    var left = m.items.filter(function (o) { return !o.done; }), due = ENGX(A).srs.due().length;
    if (left.length) NOTES.push({ ic: 'calendar', t: 'Hôm nay còn ' + left.length + ' mục (khoảng ' + left.reduce(function (s, o) { return s + o.m; }, 0) + ' phút) để xong ' + (m.stepName || 'bước này'), w: 'Hôm nay', g: 0, u: 1, to: '/ielts/plan' });
    if (due) NOTES.push({ ic: 'Từ vựng', t: 'Có ' + due + ' từ đang chờ ôn', w: 'Hôm nay', g: 0, u: 1, to: '/ielts/vocab?tab=review' });
    if (m.streak >= 2) NOTES.push({ ic: 'flame', t: 'Chuỗi ' + m.streak + ' ngày liên tiếp' + (m.met ? '' : ' · làm 1 mục để giữ chuỗi'), w: 'Hôm nay', g: 0, u: m.met ? 0 : 1, to: '/ielts/plan' });
    var t = ENGX(A).today();
    prog(A, true).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; }).slice(0, 4).forEach(function (r) {
      var gap = EP.Engine.toDays(t) - EP.Engine.toDays(r.date);
      NOTES.push({ ic: 'award', t: 'Xong: ' + recLabel(r) + (r.score != null ? ' · ' + r.score + '%' : '') + (r.xp ? ' · +' + r.xp + ' XP' : ''), w: dateVn(r.date), g: gap <= 0 ? 0 : gap === 1 ? 1 : 2, u: 0, to: KIND_HREF[r.kind] || '/ielts/plan' });
    });
    NOTES.sort(function (a, b) { return a.g - b.g; });
  }
  function todayLine(A) {
    var t = ENGX(A).today(), names = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'], sv = surveyOf(), left = '';
    if (sv && sv.exam && !sv.noExam && sv.exam >= t) left = ' · còn ' + (EP.Engine.toDays(sv.exam) - EP.Engine.toDays(t)) + ' ngày đến kỳ thi';
    return names[dow(t)] + ', ' + t.slice(8) + '/' + t.slice(5, 7) + '/' + t.slice(0, 4) + left;
  }

  // ── Thống kê ──
  var RANGE_DAYS = { week: 7, month: 30, '3m': 91, '6m': 182, all: 100000 };
  function levelOf(n) { return n >= 6 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0; }
  function heatmapR(A) {
    var t = ENGX(A).today(), am = {}, cells = '', lastRow = dow(t);
    prog(A).forEach(function (r) { am[r.date] = (am[r.date] || 0) + (r.kind === 'road' ? 0 : 1); });
    Object.keys(am).forEach(function (k) { if (!am[k]) am[k] = 1; });
    for (var k = 1; k <= (A.D.USER.streak || 0); k++) { var bd = addDays(BASE_DAY, -k); am[bd] = am[bd] || 1; }
    for (var row = 0; row < 7; row++) for (var col = 0; col < 12; col++) {
      var d = col * 7 + row - (11 * 7 + lastRow);
      if (d > 0) { cells += '<i class="s5-hc fut"></i>'; continue; }
      var n = am[addDays(t, d)] || 0;
      cells += '<i class="s5-hc l' + levelOf(n) + '" title="' + dateVn(addDays(t, d)) + ' · ' + n + ' hoạt động"></i>';
    }
    return '<div class="s5-hm" role="img" aria-label="Lịch học 12 tuần gần đây">' + cells + '</div>' +
      '<ul class="s5-hml"><li>Ít</li><li><i class="s5-hc l0"></i>0</li><li><i class="s5-hc l1"></i>1–2</li><li><i class="s5-hc l2"></i>3–5</li><li><i class="s5-hc l3"></i>6+</li><li>hoạt động/ngày</li></ul>';
  }
  function blkActivity(range, empty, A) {
    var t = ENGX(A).today(), am = activeMap(A), mon = addDays(t, -dow(t)), days = 0, from = addDays(t, -(RANGE_DAYS[range] - 1));
    Object.keys(am).forEach(function (d) { if (d >= from && d <= t) days++; });
    var week = '<ol class="s5-wk">' + ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(function (d, i) {
      var date = addDays(mon, i), on = !!am[date] && date <= t, now = date === t, fut = date > t;
      return '<li class="' + (on ? 'on' : '') + (now ? ' now' : '') + (fut ? ' fut' : '') + '"><span>' + (on ? ic('check', 14) : '') + '</span><small>' + d + '</small></li>';
    }).join('') + '</ol>';
    return card('Hoạt động', '<p class="s5-fig"><b class="num">' + (empty ? 0 : days) + '</b> ngày có học</p>' + week + heatmapR(A), { label: 'Hoạt động' });
  }
  function blkBand(empty, A, q) {
    var b = skillBands(A), ov = overallBand(A), m = EP.road.live({});
    if (empty || !ov) return card('Band hiện tại', '<p class="desc">Chưa có band: làm khảo sát hoặc một bài chấm band để có ước tính.</p>');
    var rows = ['r', 'l', 'w', 's'].map(function (k) { return b[k] ? skRow(k, b[k].v) : '<li class="s5-sk sk-' + k + '"><span class="s5-sk-n">' + ic(SK[k].ic, 16) + SK[k].n + '</span><span class="s5-bar"><i style="width:0"></i></span><b class="num">—</b></li>'; }).join('');
    return card('Band hiện tại', '<div class="s5-bandh"><b class="s5-bignum sm">' + ov + '</b><div class="s5-bandc"><span class="chip">Ước tính</span><span class="chip mut">Tầng ' + tierName(m.c.unit) + '</span></div></div><ul class="s5-sks">' + rows + '</ul>' +
      '<p class="s5-togoal">Còn tới mục tiêu: <b>' + Math.max(0, parseFloat(GOAL) - parseFloat(ov)).toFixed(1) + ' band</b></p>', { right: '<button type="button" class="btn ghost sm" data-act="s5:band">Chi tiết</button>' });
  }
  function lineChartR(recs) {
    var lo = 3.5, hi = 7.5, N = recs.length;
    function Y(b) { return ((1 - (Math.max(lo, Math.min(hi, b)) - lo) / (hi - lo)) * 100).toFixed(2); }
    var grid = [4, 5, 6, 7].map(function (b) { return '<span class="s5-gl' + (b === 7 ? ' goal' : '') + '" style="top:' + Y(b) + '%"><small>' + b + '.0</small></span>'; }).join(''), svg = '', dots = '';
    ['r', 'l', 'w', 's'].forEach(function (k) {
      var pts = []; recs.forEach(function (r, i) { if (SK_KIND[r.kind] === k) pts.push([N === 1 ? 0.5 : i / (N - 1), r.score]); });
      if (!pts.length) return;
      svg += '<polyline class="sk-' + k + '" points="' + pts.map(function (p) { return (p[0] * 100).toFixed(2) + ',' + Y(p[1]); }).join(' ') + '"/>';
      dots += pts.map(function (p) { return '<i class="s5-dot sk-' + k + '" style="left:' + (p[0] * 100).toFixed(2) + '%;top:' + Y(p[1]) + '%" title="' + SK[k].n + ' · ' + p[1].toFixed(1) + '"></i>'; }).join('');
    });
    var legend = '<ul class="s5-lg">' + ['r', 'l', 'w', 's'].map(function (k) { return '<li class="sk-' + k + '"><i></i>' + SK[k].n + '</li>'; }).join('') + '<li class="goal"><i></i>Mục tiêu ' + GOAL + '</li></ul>';
    return legend + '<div class="s5-plotw"><div class="s5-plot s5-lplot" role="img" aria-label="Band 4 kỹ năng theo thời gian, mỗi điểm một bài">' + grid + '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + svg + '</svg>' + dots + '</div>' +
      '<div class="s5-xl"><span>' + dateVn(recs[0].date) + '</span><span></span><span>' + dateVn(recs[N - 1].date) + '</span></div></div>';
  }
  function blkOverTime(range, empty, q, A) {
    if (q.err === 'chart') return card('Band theo thời gian', A.ui.error({ act: 's5:retry' }), { cls: 's5-span' });
    var recs = bandRecords(A);
    return card('Band theo thời gian', empty || !recs.length ? '<p class="desc">Chưa có bài chấm band. Làm một bài Đọc, Nghe, Viết hoặc Nói để thấy biểu đồ.</p>' : lineChartR(recs), { cls: 's5-span' });
  }
  function blkTypes(empty, q, A) {
    var by = {}; prog(A, true).forEach(function (r) { var o = by[r.kind] || (by[r.kind] = { n: 0, xp: 0, sum: 0, sc: 0 }); o.n++; o.xp += r.xp; if (r.score != null) { o.sum += r.score; o.sc++; } });
    var keys = Object.keys(by).sort(function (a, b) { return by[b].n - by[a].n; });
    if (empty || !keys.length) return card('Bài đã làm theo loại', '<p class="desc">Chưa có bài nào. Học một nhóm từ hoặc bài ngữ pháp để thấy số liệu ở đây.</p>');
    var mx = Math.max.apply(null, keys.map(function (k) { return by[k].n; }));
    return card('Bài đã làm theo loại', '<ul class="s5-qrs">' + keys.map(function (k) {
      var o = by[k];
      return '<li class="s5-qr"><span class="s5-qr-n">' + esc(KIND_LABEL[k] || k) + '</span><span class="s5-qr-b">' + EP.ui.bar(o.n / mx * 100) + '<b class="num">' + o.n + '</b></span><small>' + o.xp + ' XP' + (o.sc ? ' · điểm trung bình ' + Math.round(o.sum / o.sc) + '%' : '') + '</small></li>';
    }).join('') + '</ul>', { desc: 'Số lần hoàn thành · nhiều nhất ở trên' });
  }
  function blkWS(empty, A) {
    var recs = bandRecords(A);
    var w = recs.filter(function (r) { return r.kind === 'writing'; }), s = recs.filter(function (r) { return r.kind === 'speaking'; });
    if (empty || (!w.length && !s.length)) return card('Viết / Nói', '<p class="desc">Chưa có bài Viết hoặc Nói được chấm.</p>');
    function avg(a) { return (a.reduce(function (t, r) { return t + r.score; }, 0) / a.length).toFixed(1); }
    return card('Viết / Nói', '<div class="s5-two2"><div><p class="s5-sub"><b>Viết</b> · ' + w.length + ' bài</p><p class="s5-fig sm">Band trung bình: <b class="num">' + (w.length ? avg(w) : '—') + '</b></p></div><div><p class="s5-sub"><b>Nói</b> · ' + s.length + ' bài</p><p class="s5-fig sm">Band trung bình: <b class="num">' + (s.length ? avg(s) : '—') + '</b></p></div></div>');
  }
  function xpBuckets(range, A) {
    var t = ENGX(A).today(), mon = addDays(t, -dow(t)), out = [], i, goal = ENGX(A).DAILY_XP_GOAL;
    if (range === 'week') { var L = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']; for (i = 0; i < 7; i++) out.push({ lab: L[i], from: addDays(mon, i), to: addDays(mon, i) }); return { unit: 'ngày', tgt: goal, b: out }; }
    if (range === 'month' || range === '3m') { var n = range === 'month' ? 5 : 13; for (i = n - 1; i >= 0; i--) out.push({ lab: i === 0 ? 'Tuần này' : (range === 'month' || i % 4 === 0 ? dateVn(addDays(mon, -7 * i)) : ''), from: addDays(mon, -7 * i), to: addDays(mon, -7 * i + 6) }); return { unit: 'tuần', tgt: goal * 7, b: out }; }
    var m = range === '6m' ? 6 : 10; for (i = m - 1; i >= 0; i--) out.push({ lab: i === 0 ? 'Nay' : dateVn(addDays(t, -30 * i - 29)).slice(0, 2) + '/' + dateVn(addDays(t, -30 * i - 29)).slice(3), from: addDays(t, -30 * i - 29), to: addDays(t, -30 * i) });
    return { unit: '30 ngày', tgt: goal * 30, b: out };
  }
  function blkHours(range, empty, A) {
    var cfg = xpBuckets(range, A), t = ENGX(A).today(), recs = prog(A);
    if (empty) return card('XP mỗi ' + cfg.unit, '<p class="desc">Chưa có bài trong khoảng này</p>');
    var vals = cfg.b.map(function (b) { if (b.from > t) return null; return recs.reduce(function (s, r) { return s + (r.date >= b.from && r.date <= b.to ? r.xp : 0); }, 0); });
    var max = Math.max(cfg.tgt, Math.max.apply(null, vals.map(function (x) { return x || 0; }))) * 1.15, last = -1;
    vals.forEach(function (x, i) { if (x != null) last = i; });
    var bars = vals.map(function (x, i) {
      return '<div class="s5-hb' + (x == null ? ' fut' : '') + '" title="' + cfg.b[i].lab + ' · ' + (x || 0) + ' XP"><span class="s5-hv">' + (i === last && x ? x + ' XP' : '') + '</span><i style="--v:' + (x ? Math.max(2, x / max * 100).toFixed(1) : 0) + '"></i><small>' + cfg.b[i].lab + '</small></div>';
    }).join('');
    return card('XP mỗi ' + cfg.unit, '<div class="s5-hrs"><span class="s5-tgt" style="--v:' + (cfg.tgt / max * 100).toFixed(1) + '"><small>Mục tiêu ' + cfg.tgt + ' XP</small></span>' + bars + '</div>');
  }
  var cefrCache = null;
  function blkVocab(empty, A) {
    var all = srsAll(), ids = Object.keys(all), t = ENGX(A).today(), due = ids.filter(function (i) { return all[i].due <= t; }).length, strong = ids.filter(function (i) { return all[i].box >= 4; }).length;
    if (empty || !ids.length) return card('Từ vựng', '<p class="desc">Chưa học từ nào. Học một nhóm từ để từ vào lịch ôn.</p><div class="s5-btns">' + EP.ui.btn('Học nhóm từ', { kind: 'pri', href: '#/ielts/vocab' }) + '</div>');
    var boxes = [0, 0, 0, 0, 0]; ids.forEach(function (i) { boxes[all[i].box - 1]++; });
    var tiles = [['Đã học', ids.length], ['Nhớ chắc (hộp 4–5)', Math.round(strong / ids.length * 100) + '%'], ['Đến hạn hôm nay', due], ['Nhóm đã học', ENGX(A).progress.list('vocab_group').length]].map(function (x) { return '<li><b class="num">' + x[1] + '</b><small>' + x[0] + '</small></li>'; }).join('');
    var seg = boxes.map(function (c, i) { return c ? '<i class="s5-cs s' + Math.min(3, i) + '" style="flex:' + c + '" title="Hộp ' + (i + 1) + ' · ' + c + ' từ"></i>' : ''; }).join('');
    var leg = '<ul class="s5-cl">' + boxes.map(function (c, i) { return '<li><i class="s5-cs s' + Math.min(3, i) + '"></i>Hộp ' + (i + 1) + ' <b class="num">' + c + '</b></li>'; }).join('') + '</ul>';
    return card('Từ vựng', '<ul class="s5-vt">' + tiles + '</ul><p class="s5-sub">Theo hộp ôn lặp lại · ' + ids.length + ' từ</p><div class="s5-cefr">' + seg + '</div>' + leg);
  }
  function blkMastery(empty, A) {
    var m = EP.road.live({}), c = m.c, ms = EP.road.MS, nxt = ms.filter(function (x) { return x.unit >= c.unit; })[0] || ms[ms.length - 1];
    var body = '<div class="s5-two2"><div><p class="s5-sub"><b>Chặng</b></p><p class="s5-fig sm"><b class="num">' + c.unit + '</b> / 46 · Tầng ' + tierName(c.unit) + '</p></div><div><p class="s5-sub"><b>Mốc kế tiếp</b></p><p class="s5-fig sm"><b class="num">Mốc ' + nxt.m + '</b> · Band ' + nxt.band + ' · sau chặng ' + nxt.unit + '</p></div></div>' + EP.ui.bar(Math.round((c.unit - 1) / 46 * 100)) +
      '<a class="lnk s5-lk" href="#/ielts/plan">Mở Đường học ' + ic('chev', 16) + '</a>';
    return card('Tiến độ Đường học', body, { cls: 's5-span', desc: 'Xong hết mục của Bước mới mở Bước sau; mỗi Mốc cần đạt band và số từ đã thuộc.' });
  }
  function blkRecent(empty, A) {
    var recs = prog(A, true).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    if (empty || !recs.length) return card('Bài đã làm gần đây', '<p class="desc">Chưa có bài nào. Mở Đường học và làm mục đầu tiên.</p><div class="s5-btns">' + EP.ui.btn('Mở Đường học', { kind: 'pri', href: '#/ielts/plan' }) + '</div>', { cls: 's5-span' });
    var rows = recs.slice(0, 6).map(function (r) {
      return '<li><a class="s5-rc" href="#' + (KIND_HREF[r.kind] || '/ielts/plan') + '"><span class="s5-rc-d num">' + dateVn(r.date) + '</span><span class="s5-rc-t">' + esc(recLabel(r)) + (r.xp ? ' · +' + r.xp + ' XP' : '') + '</span>' + (r.score != null ? '<span class="chip">' + r.score + '%</span>' : '') + ic('chev', 16) + '</a></li>';
    }).join('');
    return card('Bài đã làm gần đây', '<p class="s5-fig sm">Tổng số bài đã làm: <b class="num">' + recs.length + '</b> · Tổng XP: <b class="num">' + ENGX(A).xpTotal() + '</b></p><ul class="s5-rcs">' + rows + '</ul>', { cls: 's5-span' });
  }
  function stats(q, A) {
    var range = q.r === 'empty' ? 'month' : (RANGE_DAYS[q.r] ? q.r : 'month'), empty = q.r === 'empty';
    var cur = empty ? 'month' : range;
    // One drop-down button instead of a sideways-scrolling tab row (owner 2026-12-24); opens a list sheet
    var seg = '<button type="button" class="s5-rngbtn" data-act="s5:rangepick" data-v="' + cur + '" aria-haspopup="dialog">' + RANGES.filter(function (r) { return r[0] === cur; })[0][1] + ic('chevd', 16) + '</button>';
    var skel = '<section class="card s5-c"><div class="s5-cb">' + A.ui.loading() + '</div></section>';
    var blocks = q.load ? new Array(7).join(skel) :
      blkActivity(range, empty, A) + blkBand(empty, A, q) + blkOverTime(range, empty, q, A) + blkTypes(empty, q, A) + blkWS(empty, A) + blkHours(range, empty, A) + blkVocab(empty, A) + blkMastery(empty, A) + blkRecent(empty, A);
    return '<div class="page s5-page s5-stats">' + head('Thống kê', '<div class="s5-filter">' + seg + '</div>') + '<div class="s5-grid">' + blocks + '</div></div>';
  }

  // ═════════ Bộ định tuyến ═════════
  function route(p, q, A) {
    if (p[0] !== 'ielts') return null;
    syncGoal();
    if (location.hash !== ui.hash) { ui.hash = location.hash; ui.open = {}; ui.dlgDone = false; ui.rec = null; ui.play = false; }
    var s = p[1];
    if (s === 'onboarding' && p[2] === 'ready') return { active: 'plan', html: ready(q, A) };
    if (s === 'diagnostic') {
      if (p[2] === 'sw') {
        if (p[3] === 'run') return { full: true, active: 'plan', html: swRun(q, A) };
        if (p[3] === 'result') return { active: 'plan', html: swResult(q, A) };
        return { active: 'plan', html: swIntro(q) };
      }
      if (q.step === 'run') return { full: true, active: 'plan', html: diagRun(q, A) };
      if (q.step === 'result') return { active: 'plan', html: diagResult(q, A) };
      return { active: 'plan', html: diagIntro(q, A) };
    }
    if (s === 'dashboard' && !p[2]) return { active: 'dashboard', html: dash(q, A) };
    if (s === 'dashboard' && p[2] === 'notifications') return { active: 'dashboard', sub: true, title: 'Thông báo', html: notif(q, A) };
    if (s === 'stats') return { active: 'stats', html: stats(q, A) };
    return null;
  }
  function after(A) {
    var q = A.parse().q, p = A.parse().parts;
    if (q.dlg === 'band' && !ui.dlgDone && p[1] === 'dashboard') { ui.dlgDone = true; A.openDialog({ title: 'Band dự đoán', body: bandDialog(q, A), closeLabel: 'Đóng' }); }
  }
  function overlay() { return ''; }

  function act(a, el, A) {
    var q = A.parse().q, st = A.store(ID), path = A.parse().path;
    if (a === 'more') { ui.open[el.dataset.id] = !ui.open[el.dataset.id]; return A.render(); }
    if (a === 'noteopen') {
      var rd = st.get('read', false); if (rd !== true) { rd = rd || {}; rd[el.dataset.k] = 1; st.set('read', rd); }
      A.render(); return A.go(el.dataset.to);
    }
    if (a === 'readall') { st.set('read', true); A.render(); return A.toast('Đã đánh dấu đã đọc'); }
    if (a === 'band') return A.openDialog({ title: 'Band dự đoán', body: bandDialog(q, A), closeLabel: 'Đóng' });
    if (a === 'later') { var h = st.get('later', {}); h[el.dataset.k] = 1; st.set('later', h); A.render(); return A.toast('Sẽ nhắc lại sau 7 ngày'); }
    if (a === 'retry') { return A.go(path + (q.s ? '?s=' + q.s : '')); }
    if (a === 'enable') {
      return A.openDialog({ title: 'Bật nhắc học', closeLabel: 'Huỷ', doneLabel: 'Cho phép',
        body: '<p>Trình duyệt sẽ hỏi quyền hiện thông báo. Nhắc học chỉ hiện khi tab này đang mở.</p>',
        onDone: function () { st.set('perm', 'granted'); A.render(); A.toast('Đã bật nhắc học'); } });
    }
    if (a === 'rangepick') {
      return A.openDialog({ title: 'Khoảng thời gian', closeLabel: 'Đóng', body: '<ul class="s5-rnglist">' + RANGES.map(function (r) {
        return '<li><button type="button" class="s5-rngopt' + (r[0] === el.dataset.v ? ' on' : '') + '" data-act="s5:range" data-v="' + r[0] + '">' + r[1] + (r[0] === el.dataset.v ? ic('check', 18) : '') + '</button></li>';
      }).join('') + '</ul>' });
    }
    if (a === 'range') { A.closeDialog(); return A.go('/ielts/stats?r=' + el.dataset.v); }
    if (a === 'dpick') {
      var pk = st.get('pick', {}), n = el.dataset.n, cur = pk[n] || (q.pick ? { 0: 1, 1: 0 } : {});
      cur[el.dataset.q] = +el.dataset.v; pk[n] = cur; st.set('pick', pk); return A.render();
    }
    if (a === 'dnext') { var n2 = Math.max(1, Math.min(6, +q.n || 1)); return A.go(dlinkPath(n2 < 6 ? { step: 'run', n: n2 + 1 } : { step: 'result' }, q)); }
    if (a === 'dagain') { st.set('pick', {}); return A.go(dlinkPath({}, q)); }
    if (a === 'dretry') return A.go(dlinkPath({ step: 'run', n: q.n }, q));
    if (a === 'play') { ui.play = !ui.play; return A.render(); }
    if (a === 'update') { A.engine.progress.done('road', 'diag', { xp: 10, score: 5 }); A.toast('Đã cập nhật lộ trình', 'Band khởi đầu 5.0'); return A.go('/ielts/plan'); }
    if (a === 'wsubmit') { return A.go('/ielts/diagnostic/sw/run?part=s&p=1'); }
    if (a === 'rec') { var r = ui.rec || q.rec || 'idle'; ui.rec = r === 'idle' || r === 'silent' ? 'on' : r === 'on' ? 'done' : 'on'; return A.render(); }
    if (a === 'snext') { var p2 = +q.p || 1; ui.rec = null; return p2 < 3 ? A.go('/ielts/diagnostic/sw/run?part=s&p=' + (p2 + 1)) : A.go('/ielts/diagnostic/sw/result?st=grading'); }
  }
  function dlinkPath(add, q) { return dlink('/ielts/diagnostic', q, add).slice(1); }
  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (!t || !t.classList || !t.classList.contains('s5-essay')) return;
    var n = words(t.value), root = t.closest('.s5-right'), api = EP.api();
    api.store(ID).set('essay', t.value);
    var wc = document.querySelector('.s5-wc'); if (wc) wc.innerHTML = '<b>' + n + '</b> / 250 từ';
    var btn = document.querySelector('[data-act="s5:wsubmit"]'); if (btn) btn.disabled = n < 50;
    var msg = root && root.querySelector('.s5-wmsg');
    if (msg) msg.innerHTML = n < 50 ? EP.ui.note('Viết ít nhất 50 từ để nộp.', 'warn') : n < 250 ? '<p class="s5-cap">Dưới 250 từ sẽ bị giới hạn band.</p>' : '';
  });

  var SCREENS = [
    ['#/ielts/onboarding/ready', '1 · Lộ trình sẵn sàng (khả thi)'],
    ['#/ielts/onboarding/ready?f=very', '1b · Lộ trình sẵn sàng (rất tham vọng)'],
    ['#/ielts/diagnostic', '2 · Kiểm tra đầu vào: giới thiệu'],
    ['#/ielts/diagnostic?step=run&n=1&pick=1', '2a · Đọc: Phần 1/3'],
    ['#/ielts/diagnostic?step=run&n=4&pick=1', '2b · Nghe: Phần 1/3'],
    ['#/ielts/diagnostic?step=run&n=5&err=audio', '2c · Nghe: lỗi âm thanh'],
    ['#/ielts/diagnostic?step=result', '2d · Kết quả Đọc + Nghe'],
    ['#/ielts/diagnostic/sw', '3 · Viết + Nói: giới thiệu'],
    ['#/ielts/diagnostic/sw/run?part=w', '3a · Viết Task 2'],
    ['#/ielts/diagnostic/sw/run?part=w&w=short', '3b · Viết: dưới 50 từ'],
    ['#/ielts/diagnostic/sw/run?part=s&p=1', '3c · Nói Part 1'],
    ['#/ielts/diagnostic/sw/run?part=s&p=2&rec=on', '3d · Nói Part 2: đang ghi âm'],
    ['#/ielts/diagnostic/sw/result?st=grading', '3e · Kết quả: đang chấm'],
    ['#/ielts/diagnostic/sw/result?st=done', '3f · Kết quả Viết + Nói'],
    ['#/ielts/diagnostic/sw/result?st=quota', '3g · Kết quả: hết lượt AI'],
    ['#/ielts/dashboard', '4 · Tổng quan: Bước giữa chừng'],
    ['#/ielts/dashboard?s=new', '4a · Tổng quan: người mới'],
    ['#/ielts/dashboard?s=done', '4b · Tổng quan: đã đạt hôm nay'],
    ['#/ielts/dashboard?s=stepdone', '4c · Tổng quan: xong Bước'],
    ['#/ielts/dashboard?sug=foundation', '4d · Tổng quan: tầng Tiền IELTS'],
    ['#/ielts/dashboard?err=plan', '4e · Tổng quan: khối kế hoạch lỗi'],
    ['#/ielts/dashboard?load=1', '4f · Tổng quan: đang tải'],
    ['#/ielts/dashboard?acct=1', '4g · Menu tài khoản (có Thông báo)'],
    ['#/ielts/dashboard?bell=1', '4g2 · Hộp thông báo mở từ tài khoản'],
    ['#/ielts/dashboard?dlg=band', '4h · Band dự đoán'],
    ['#/ielts/dashboard/notifications', '5 · Thông báo'],
    ['#/ielts/dashboard/notifications?perm=blocked', '5a · Thông báo: trình duyệt chặn'],
    ['#/ielts/dashboard/notifications?notify=empty&perm=granted', '5b · Thông báo: rỗng'],
    ['#/ielts/dashboard/notifications?notify=err&perm=granted', '5c · Thông báo: lỗi'],
    ['#/ielts/stats', '6 · Thống kê: tháng'],
    ['#/ielts/stats?r=week', '6a · Thống kê: tuần'],
    ['#/ielts/stats?r=6m', '6b · Thống kê: 6 tháng'],
    ['#/ielts/stats?r=empty', '6c · Thống kê: chưa có bài'],
    ['#/ielts/stats?err=chart', '6d · Thống kê: khối lỗi'],
    ['#/ielts/stats?load=1', '6e · Thống kê: đang tải']
  ];
  EP.register({
    id: ID, prefix: 's5', sprint: 'S5', title: 'Kế hoạch & Thống kê', screens: SCREENS, route: route, act: act, overlay: overlay, after: after, notifs: notifs,
    reset: function () { ui.open = {}; }
  });
})();
