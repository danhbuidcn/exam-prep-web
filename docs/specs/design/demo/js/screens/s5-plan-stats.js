/* Phân hệ S5 · Kế hoạch & Thống kê (docs/specs/sprint-5, F1–F10). Đường học (F11) nằm ở road.js.
   Màn: Lộ trình sẵn sàng (F1) · Kiểm tra đầu vào Đọc+Nghe (F2) và Viết+Nói (F3) · Tổng quan (F8, F5, F4) · Thông báo (F9) · Thống kê (F10, F7).
   Route (đều dưới #/ielts): onboarding/ready · diagnostic[?step=run|result] · diagnostic/sw[/run|/result] · dashboard · dashboard/notifications · stats.
   Tham số demo: s=new|mid|done|stepdone (kịch bản, như Đường học) · f=ok|ambitious|very (khả thi) · n=<testlet 1–6> · pick=1 · err=audio|plan|chart ·
   load=1 · sug=baseline|four|remind|foundation|none · bell=1 · dlg=band · r=week|month|3m|6m|all|empty · notify=empty|err · perm=ask|blocked|granted.
   Mọi class CSS bắt đầu bằng "s5-" (css/s5-plan-stats.css). Dữ liệu mẫu riêng nằm trong file này. */
(function () {
  'use strict';
  var ID = 's5-plan-stats';
  var ui = { hash: null, bell: false, open: {}, dlgDone: false, rec: null, play: false };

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
  function scnOf(q) { return SC[q.s] ? q.s : 'mid'; }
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
      '<div class="s5-hero"><span class="s5-heroic">' + ic('party', 28) + '</span><h1>Lộ trình lên Band ' + GOAL + ' của An đã sẵn sàng!</h1></div>' +
      card('Hành trình', journey() + msHtml +
        '<div class="s5-feas"><span class="chip ' + f.cls + '">' + f.label + '</span><span>Cần ~' + f.need + ' giờ · bạn có ~' + f.have + ' giờ với ' + f.mins + ' phút/ngày</span></div>' +
        (f.ratio < 1 ? EP.ui.note(f.ratio < 0.5 ? 'Với ' + f.mins + ' phút mỗi ngày, bạn khó chạm mục tiêu đúng hạn. Tăng thời gian học hoặc dời mục tiêu ở Cài đặt.' : 'Hơi gấp so với thời gian bạn có. Thêm vài phút mỗi ngày sẽ nhẹ hơn.', 'warn') : '') +
        '<p class="s5-cap">Đây là hành trình, không phải dự đoán. Band cập nhật theo bài được chấm.</p>') +
      card('Các chặng đầu', '<ul class="s5-uns">' + units + '</ul><p class="s5-cap">Mỗi ngày một bước: Ôn từ · Nghe · Ngữ pháp · …</p>', { right: '<a class="lnk s5-lk" href="' + href('/ielts/plan', q) + '">Xem Lộ trình ' + ic('chev', 16) + '</a>' }) +
      '<div class="s5-cta">' + EP.ui.btn('Tìm band khởi đầu · ~10 phút', { kind: 'pri', href: dlink('/ielts/diagnostic', q), icon: 'target' }) +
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
      card('Kiểm tra Đọc + Nghe', '<div class="s5-chips">' + EP.ui.chip(ic('clock', 14) + '~10 phút') + EP.ui.chip('Tự đổi độ khó') + EP.ui.chip('Cập nhật lộ trình ngay') + '</div>' +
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
    var body = '<div class="s5-split">' + left + '<div class="s5-right"><div class="s5-lvl">' + EP.ui.chip(SK[t.sk].n + ' · Testlet ' + k + '/3', 'sk-' + t.sk) + '</div>' + qBlock(t, n, q, A) + '</div></div>';
    return A.ui.examFrame({
      back: diagBack(q), title: 'Đang xác định trình độ của bạn',
      primary: { label: n < 6 ? 'Tiếp' : 'Xem kết quả', act: 's5:dnext', disabled: !any },
      q: { label: SK[t.sk].n + ' · Testlet ' + k + '/3', bar: Math.round((n - (any ? 0.5 : 1)) / 6 * 100) + 8 }, body: body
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
      card('Hoàn thiện 4 kỹ năng', '<p>Viết 1 bài và Nói 3 phần để có band đủ 4 kỹ năng.</p><div class="s5-btns">' + EP.ui.btn('Bắt đầu', { kind: 'out', href: dlink('/ielts/diagnostic/sw', q) }) + '</div>', { right: '<span class="chip">~25 phút</span>' }) +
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
        '<div class="s5-chips">' + EP.ui.chip(ic('clock', 14) + '~20–25 phút') + EP.ui.chip(ic('sparkles', 14) + 'Dùng 2 lượt AI') + '</div>' +
        '<div class="s5-btns">' + EP.ui.btn('Bắt đầu', { kind: 'pri', href: dlink('/ielts/diagnostic/sw/run', q, { part: 'w' }) }) + EP.ui.btn('Để sau', { kind: 'out', href: href('/ielts/dashboard', q) }) + '</div>') + '</div>';
  }
  function swRun(q, A) {
    var part = q.part === 's' ? 's' : 'w';
    if (part === 'w') {
      var txt = A.store(ID).get('essay', null);
      if (txt == null) txt = q.w === 'short' ? ESSAY_SHORT : ESSAY_LONG;
      var n = words(txt), low = n < 50;
      var body = '<div class="s5-split s5-wr"><article class="s5-pass"><span class="chip sk-w">Task 2</span><h2>Đề bài</h2><p>Some people think children should start learning a foreign language at primary school. To what extent do you agree or disagree?</p>' +
        '<p class="s5-cap">~40 phút: lập ý 5 · viết 30 · soát 5</p></article>' +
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
  function planModel(q) {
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
    var base = KINDS[it.k].href;
    return '#' + base + (base.indexOf('?') < 0 ? '?' : '&') + 'from=road&node=' + it.id + '&s=' + scn;
  }
  function itemRow(it, m, q, lit) {
    var kd = KINDS[it.k], open = ui.open[it.id], sub = it.m + ' phút' + (it.band ? ' · ≈Band ' + it.band : '');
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
    var cap = '<p class="s5-eyebrow">Bước ' + c.no + ' · Chặng ' + c.unit + '</p>';
    if (m.full) {
      var nx = m.scn === 'stepdone' || m.full ? STEP25 : [];
      var rows = nx.map(function (o) { var kd = KINDS[o.k]; return '<li class="s5-it"><div class="s5-it-r"><span class="s5-ic k-' + kd.c + '">' + ic(kd.ic, 20) + '</span><span class="s5-it-t"><b>' + esc(o.t) + '</b><small>' + o.m + ' phút</small></span></div></li>'; }).join('');
      return card('Kế hoạch hôm nay', cap + '<div class="s5-allok">' + ic('trophy', 28) + '<div><b>Xong Bước ' + c.no + '</b><small>Đã mở Bước ' + (c.no + 1) + (m.met ? ' · hôm nay đã đạt' : '') + '</small></div></div>' +
        '<p class="s5-grp">BƯỚC ' + (c.no + 1) + ' · ' + nx.length + ' MỤC</p><ul class="s5-its">' + rows + '</ul>' +
        '<div class="s5-btns">' + EP.ui.btn('Mở Lộ trình →', { kind: 'pri', href: href('/ielts/plan', q) }) + '</div>', { cls: 's5-plan', right: right.replace('s5-ringw"', 's5-ringw ok"') });
    }
    var lit = m.next, rest = m.items.filter(function (o) { return o !== lit; });
    var extra = '<p class="s5-grp">VIỆC KHÁC</p><ul class="s5-its s5-extra">' +
      '<li class="s5-it"><div class="s5-it-r"><span class="s5-ic k-p">' + ic('repeat', 20) + '</span><span class="s5-it-t"><b>Ôn từ vựng</b><small>22 từ đến hạn</small></span><a class="btn out sm" href="#/ielts/vocab/review?kind=review">Bắt đầu</a></div></li>' +
      '<li class="s5-it"><div class="s5-it-r"><span class="s5-ic k-p">' + ic('Nhật ký lỗi', 20) + '</span><span class="s5-it-t"><b>Nhật ký lỗi</b><small>Ôn 6 câu sai</small></span><a class="btn out sm" href="#/ielts/error-log">Bắt đầu</a></div></li></ul>';
    return card('Kế hoạch hôm nay', cap + (m.met ? '<p class="s5-day ok">' + ic('check', 16) + 'Hôm nay đã đạt · ' + m.streak + ' ngày liên tiếp</p>' : '<p class="s5-day">' + ic('flame', 16) + 'Xong 1 mục bất kỳ là đạt hôm nay</p>') +
      '<p class="s5-grp">BẮT ĐẦU TỪ ĐÂY</p><ul class="s5-its">' + itemRow(lit, m, q, true) + '</ul>' +
      (rest.length ? '<p class="s5-grp">CÒN LẠI TRONG BƯỚC (' + rest.length + ')</p><ul class="s5-its">' + rest.map(function (o) { return itemRow(o, m, q, false); }).join('') + '</ul>' : '') + extra +
      '<a class="lnk s5-lk" href="' + href('/ielts/plan', q) + '">Mở Lộ trình ' + ic('chev', 16) + '</a>', { cls: 's5-plan', right: right });
  }
  function greetCard(m, q, A) {
    var unread = A.store(ID).get('read', false) ? 0 : 3;
    var bell = '<button type="button" class="s5-bellb" data-act="s5:bell" aria-label="Thông báo' + (unread ? ', ' + unread + ' chưa đọc' : '') + '" aria-expanded="' + ui.bell + '">' + ic('bell', 22) + (unread ? '<i class="s5-badge">' + unread + '</i>' : '') + '</button>';
    var band = m.c.band ? '<b class="s5-tl-v">' + m.c.band + ' <span>→ ' + GOAL + '</span></b><small>Band dự đoán · ước tính</small>' : '<b class="s5-tl-v">— <span>→ ' + GOAL + '</span></b><small>Chưa có band</small>';
    var body = q.load ? A.ui.loading() :
      '<div class="s5-tiles"><div class="s5-tile fl">' + ic('flame', 24) + '<div><b class="s5-tl-v">' + m.streak + ' ngày</b><small>' + (m.met ? 'Hôm nay đã đạt' : 'Chuỗi ngày') + '</small></div></div>' +
      '<button type="button" class="s5-tile bd" data-act="s5:band" aria-label="Xem band dự đoán">' + ic('target', 24) + '<div>' + band + '</div></button></div>';
    return '<section class="card s5-c s5-greet"><div class="s5-gh"><div><h2>Chào An</h2><p class="desc">Thứ Tư, 18/11/2026 · còn 304 ngày đến kỳ thi</p></div>' + bell + '</div>' + body + (ui.bell ? bellPop(q, A) : '') + '</section>';
  }
  var NOTES = [
    { ic: 'calendar', t: 'Hôm nay còn 2 mục (~45 phút) để xong Bước 24', w: '19:30', g: 0, u: 1, to: '/ielts/plan' },
    { ic: 'Từ vựng', t: 'Có 22 từ đang chờ ôn', w: '08:05', g: 0, u: 1, to: '/ielts/vocab' },
    { ic: 'award', t: 'Xong Bước 23!', w: 'Hôm qua · 21:40', g: 1, u: 1, to: '/ielts/plan' },
    { ic: 'flame', t: 'Còn 38 phút để giữ chuỗi 5 ngày', w: 'Hôm qua · 23:22', g: 1, u: 0, to: '/ielts/plan' },
    { ic: 'trophy', t: 'Bạn đạt Mốc 1: Band 5.0', w: '14/11', g: 2, u: 0, to: '/ielts/stats' },
    { ic: 'clock', t: 'Mốc 1 lùi thêm 4 tuần', w: '02/11', g: 2, u: 0, to: '/ielts/plan' }
  ];
  function noteLi(n, read) {
    var u = n.u && !read;
    return '<li><a class="s5-nt' + (u ? ' s5-unread' : '') + '" href="#' + n.to + '"><span class="s5-nic">' + ic(n.ic, 18) + '</span><span class="s5-nt-t"><b>' + esc(n.t) + '</b><small>' + n.w + '</small></span>' + (u ? '<i class="s5-dotu" aria-label="Chưa đọc"></i>' : '') + '</a></li>';
  }
  function bellPop(q, A) {
    var read = A.store(ID).get('read', false);
    return '<div class="s5-pop" role="dialog" aria-label="Thông báo mới nhất"><div class="s5-pop-h"><b>Thông báo</b><button type="button" class="lnkbtn strong" data-act="s5:readall">Đánh dấu đã đọc</button></div>' +
      '<ul class="s5-nl">' + NOTES.slice(0, 4).map(function (n) { return noteLi(n, read); }).join('') + '</ul>' +
      '<a class="lnk s5-pop-f" href="#/ielts/dashboard/notifications">Xem tất cả ' + ic('chev', 16) + '</a></div>';
  }
  function suggest(m, q, A) {
    if (q.load) return '<section class="card s5-c s5-sug">' + '<div class="s5-cb">' + A.ui.loading() + '</div></section>';
    var hidden = A.store(ID).get('later', {});
    var kind = q.sug || ({ new: 'baseline', mid: 'four', done: 'remind', stepdone: 'none' })[m.scn];
    if (kind === 'none' || hidden[kind]) return '';
    var b = { baseline: ['target', 'Tìm band khởi đầu', 'Làm bài ngắn ~10 phút để biết bạn đang ở đâu. Lộ trình cập nhật ngay.', ['Bắt đầu', dlink('/ielts/diagnostic', q)]],
      four: ['layers', 'Hoàn thiện 4 kỹ năng', 'Viết 1 bài và Nói 3 phần (~25 phút) để band đủ cả Viết, Nói.', ['Bắt đầu', dlink('/ielts/diagnostic/sw', q)]],
      remind: ['bell', 'Bật nhắc học', 'Nhận nhắc khi tới giờ học. Chỉ hiện khi tab đang mở.', ['Bật nhắc học', null, 's5:enable']] }[kind];
    if (kind === 'foundation') {
      return '<section class="card s5-c s5-sug"><div class="s5-ch"><h2>' + ic('layers', 20) + 'Xây nền tảng trước đã</h2></div><div class="s5-cb"><ol class="s5-fnd"><li>Ngữ pháp cơ bản</li><li>Từ vựng</li><li>Phát âm</li><li>Shadowing</li></ol>' +
        '<div class="s5-btns">' + EP.ui.btn('Thử một phần của đề', { kind: 'out', href: '#/ielts/mock-tests' }) + EP.ui.btn('Để sau', { kind: 'ghost', act: 's5:later', data: { k: kind } }) + '</div></div></section>';
    }
    return '<section class="card s5-c s5-sug"><div class="s5-ch"><h2>' + ic(b[0], 20) + b[1] + '</h2></div><div class="s5-cb"><p>' + b[2] + '</p><div class="s5-btns">' +
      (b[3][1] ? EP.ui.btn(b[3][0], { kind: 'pri', href: b[3][1] }) : EP.ui.btn(b[3][0], { kind: 'pri', act: b[3][2] })) + EP.ui.btn('Để sau', { kind: 'ghost', act: 's5:later', data: { k: kind } }) + '</div></div></section>';
  }
  function dash(q, A) {
    var m = planModel(q);
    return '<div class="page s5-page s5-dash">' + head('Tổng quan') +
      '<div class="s5-a-greet">' + greetCard(m, q, A) + '</div><div class="s5-a-plan">' + planCard(m, q, A) + '</div>' +
      '<div class="s5-a-sug">' + suggest(m, q, A) + '</div>' +
      '<div class="s5-a-link"><a class="btn out wide" href="#/ielts/stats">' + ic('Thống kê', 16) + 'Xem thống kê →</a></div></div>';
  }
  function bandDialog(q, A) {
    var isNew = scnOf(q) === 'new', src = isNew ? ['Tự khai', 'Tự khai', 'Tự khai', 'Tự khai'] : ['5 bài chấm gần nhất', '5 bài chấm gần nhất', 'Bài đầu vào', 'Tự khai'];
    var rows = ['r', 'l', 'w', 's'].map(function (k, i) {
      return '<li class="s5-bd-r sk-' + k + '"><span class="s5-sk-n">' + ic(SK[k].ic, 16) + SK[k].n + '</span><small>' + src[i] + '</small>' + bandOf(isNew ? '4.5' : BANDS[k], k) + '</li>';
    }).join('');
    return '<ul class="s5-bd">' + rows + '</ul><div class="s5-bd-t"><span>Band tổng</span>' + bandOf(isNew ? '4.5' : '5.0') + '</div><p class="s5-cap">Tầng của bạn: <b>' + (isNew ? 'Định dạng' : 'Định dạng') + '</b>. Band còn là ước tính cho tới khi đủ bài được chấm.</p>';
  }

  // ═════════ F9 · Thông báo ═════════
  function notif(q, A) {
    var read = A.store(ID).get('read', false), perm = q.perm || A.store(ID).get('perm', 'ask'), unread = read ? 0 : NOTES.filter(function (n) { return n.u; }).length;
    var body;
    if (q.notify === 'err') body = A.ui.error({ title: 'Không tải được thông báo', act: 's5:retry' });
    else if (q.notify === 'empty') body = A.ui.empty({ icon: 'bell', title: 'Chưa có thông báo' });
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
  function rnd(i, s) { var x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); }
  function snap(v) { return Math.round(v * 2) / 2; }
  function series(range) {
    var N = { week: 3, month: 8, '3m': 16, '6m': 24, all: 30 }[range] || 8, growth = { week: 0.0, month: 0.5, '3m': 1.0, '6m': 1.5, all: 2.0 }[range];
    var end = { r: 5.0, l: 5.5, w: 4.5, s: 5.0 }, out = {};
    ['r', 'l', 'w', 's'].forEach(function (k, ki) {
      var step = (k === 'w' || k === 's') ? 3 : 1, pts = [];
      for (var i = 0; i < N; i += step) {
        var t = N === 1 ? 1 : i / (N - 1), v = end[k] - growth * (1 - t) + (rnd(i, ki + 1) - 0.5) * 0.7;
        pts.push([t, Math.max(3.5, Math.min(7, snap(v))), i]);
      }
      if (pts[pts.length - 1][0] < 1) pts.push([1, end[k], N - 1]);
      out[k] = pts;
    });
    return out;
  }
  function lineChart(range) {
    var s = series(range), lo = 3.5, hi = 7.5;
    function Y(b) { return ((1 - (b - lo) / (hi - lo)) * 100).toFixed(2); }
    var grid = [4, 5, 6, 7].map(function (b) { return '<span class="s5-gl' + (b === 7 ? ' goal' : '') + '" style="top:' + Y(b) + '%"><small>' + b + '.0</small></span>'; }).join('');
    var svg = '', dots = '';
    ['r', 'l', 'w', 's'].forEach(function (k) {
      svg += '<polyline class="sk-' + k + '" points="' + s[k].map(function (p) { return (p[0] * 100).toFixed(2) + ',' + Y(p[1]); }).join(' ') + '"/>';
      dots += s[k].map(function (p) { return '<i class="s5-dot sk-' + k + '" style="left:' + (p[0] * 100).toFixed(2) + '%;top:' + Y(p[1]) + '%" title="' + SK[k].n + ' · ' + p[1].toFixed(1) + '"></i>'; }).join('');
    });
    var xl = { week: ['T2', 'T3', 'T4'], month: ['21/10', '04/11', '18/11'], '3m': ['T9', 'T10', 'T11'], '6m': ['T6', 'T9', 'T11'], all: ['T3', 'T7', 'T11'] }[range];
    var legend = '<ul class="s5-lg">' + ['r', 'l', 'w', 's'].map(function (k) { return '<li class="sk-' + k + '"><i></i>' + SK[k].n + '</li>'; }).join('') + '<li class="goal"><i></i>Mục tiêu ' + GOAL + '</li></ul>';
    return legend + '<div class="s5-plotw"><div class="s5-plot s5-lplot" role="img" aria-label="Band 4 kỹ năng theo thời gian, mỗi điểm một bài">' + grid + '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + svg + '</svg>' + dots + '</div>' +
      '<div class="s5-xl"><span>' + xl[0] + '</span><span>' + xl[1] + '</span><span>' + xl[2] + '</span></div></div>';
  }
  function heatmap() {
    var cells = '';
    for (var row = 0; row < 7; row++) for (var col = 0; col < 12; col++) {
      var d = col * 7 + row - (11 * 7 + 2); // ngày so với hôm nay (T4)
      if (d > 0) { cells += '<i class="s5-hc fut"></i>'; continue; }
      var lv = d >= -6 ? 1 + Math.floor(rnd(d, 3) * 3) : (d > -25 ? Math.floor(rnd(d, 3) * 4) : Math.floor(rnd(d, 3) * 3.2));
      if (d === 0) lv = 0;
      cells += '<i class="s5-hc l' + lv + '" title="' + (['0', '1–2', '3–5', '6+'][lv]) + ' hoạt động"></i>';
    }
    return '<div class="s5-hm" role="img" aria-label="Lịch học 12 tuần gần đây">' + cells + '</div>' +
      '<ul class="s5-hml"><li>Ít</li><li><i class="s5-hc l0"></i>0</li><li><i class="s5-hc l1"></i>1–2</li><li><i class="s5-hc l2"></i>3–5</li><li><i class="s5-hc l3"></i>6+</li><li>hoạt động/ngày</li></ul>';
  }
  var DAYS = { week: 6, month: 21, '3m': 58, '6m': 97, all: 131 };
  function blkActivity(range, empty) {
    var week = '<ol class="s5-wk">' + ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(function (d, i) {
      var on = !empty && i < 2, now = i === 2;
      return '<li class="' + (on ? 'on' : '') + (now ? ' now' : '') + (i > 2 ? ' fut' : '') + '"><span>' + (on ? ic('check', 14) : '') + '</span><small>' + d + '</small></li>';
    }).join('') + '</ol>';
    var days = empty ? 0 : DAYS[range];
    return card('Hoạt động', '<p class="s5-fig"><b class="num">' + days + '</b> ngày có học</p>' + week + heatmap(), { label: 'Hoạt động' });
  }
  function blkBand(empty, A) {
    if (empty) return card('Band hiện tại', '<p class="desc">Chưa có bài trong khoảng này</p>');
    return card('Band hiện tại', '<div class="s5-bandh"><b class="s5-bignum sm">5.0</b><div class="s5-bandc"><span class="chip">Ước tính</span><span class="chip mut">Tầng Nền tảng</span></div></div>' +
      '<ul class="s5-sks">' + ['r', 'l', 'w', 's'].map(function (k) { return skRow(k, BANDS[k]); }).join('') + '</ul>' +
      '<p class="s5-togoal">Còn tới mục tiêu: <b>2.0 band</b></p>', { right: '<button type="button" class="btn ghost sm" data-act="s5:band">Chi tiết</button>' });
  }
  function blkOverTime(range, empty, q, A) {
    if (q.err === 'chart') return card('Band theo thời gian', A.ui.error({ act: 's5:retry' }), { cls: 's5-span' });
    return card('Band theo thời gian', empty ? '<p class="desc">Chưa có bài trong khoảng này</p>' : lineChart(range), { cls: 's5-span' });
  }
  var QT = [['Matching headings', 'r', 18, 39, 71], ['Sentence completion', 'r', 24, 46, 58], ['True/False/Not Given', 'r', 30, 55, 49], ['Map labelling', 'l', 12, 58, 33], ['Multiple choice', 'l', 40, 64, 41], ['Form completion', 'l', 36, 83, 27], ['Note completion', 'l', 4, 25, 30]];
  function blkTypes(empty, q, A) {
    if (q.err === 'chart') return card('Đúng theo dạng câu', A.ui.error({ act: 's5:retry' }), { desc: 'Đọc, Nghe' });
    if (empty) return card('Đúng theo dạng câu', '<p class="desc">Chưa có bài trong khoảng này</p>', { desc: 'Đọc, Nghe' });
    var rows = QT.slice().sort(function (a, b) { return a[3] - b[3]; }).map(function (x) {
      var few = x[2] < 5;
      return '<li class="s5-qr' + (few ? ' few' : '') + '"><span class="s5-qr-n">' + esc(x[0]) + EP.ui.chip(x[1] === 'r' ? 'Đọc' : 'Nghe', 'sk-' + x[1]) + '</span>' +
        '<span class="s5-qr-b">' + EP.ui.bar(x[3]) + '<b class="num">' + x[3] + '%</b></span><small>' + x[2] + ' câu · ' + x[4] + ' giây/câu' + (few ? ' · ít dữ liệu' : '') + '</small></li>';
    }).join('');
    return card('Đúng theo dạng câu', '<ul class="s5-qrs">' + rows + '</ul>', { desc: 'Đọc, Nghe · thấp nhất ở trên' });
  }
  function critList(k, rows) {
    return '<ul class="s5-sks s5-crits">' + rows.map(function (r) { return '<li class="s5-sk sk-' + k + '"><span class="s5-sk-n">' + r[0] + '</span><span class="s5-bar"><i style="width:' + (r[1] / 9 * 100).toFixed(0) + '%"></i></span><b class="num">' + r[1].toFixed(1) + '</b></li>'; }).join('') + '</ul>';
  }
  function blkWS(empty) {
    if (empty) return card('Viết / Nói', '<p class="desc">Chưa có bài trong khoảng này</p>');
    return card('Viết / Nói', '<div class="s5-two2"><div><p class="s5-sub"><b>Viết</b> · 4 bài</p>' + critList('w', [['Task Response', 4.5], ['Coherence', 5.0], ['Lexical Resource', 4.5], ['Grammar', 4.0]]) + '</div>' +
      '<div><p class="s5-sub"><b>Nói</b> · 3 bài</p>' + critList('s', [['Fluency', 5.0], ['Lexical Resource', 5.0], ['Grammar', 4.5], ['Pronunciation', 5.5]]) + '</div></div>', { desc: 'Điểm trung bình 4 tiêu chí' });
  }
  var HOURS = {
    week: { unit: 'ngày', tgt: 60, lab: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], v: [62, 48, 0, null, null, null, null] },
    month: { unit: 'tuần', tgt: 420, lab: ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4', 'Tuần 5'], v: [255, 310, 280, 365, 110] },
    '3m': { unit: 'tuần', tgt: 420, lab: ['T1', '', '', '', 'T5', '', '', '', 'T9', '', '', '', 'T13'], v: [120, 180, 240, 200, 255, 300, 280, 310, 260, 330, 365, 300, 110] },
    '6m': { unit: 'tháng', tgt: 1800, lab: ['Th6', 'Th7', 'Th8', 'Th9', 'Th10', 'Th11'], v: [700, 980, 1250, 1100, 1320, 940] },
    all: { unit: 'tháng', tgt: 1800, lab: ['Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7', 'Th8', 'Th9', 'Th10', 'Th11'], v: [300, 520, 640, 800, 700, 980, 1250, 1100, 1320, 940] }
  };
  function blkHours(range, empty) {
    var h = HOURS[range], max = Math.max(h.tgt, Math.max.apply(null, h.v.map(function (x) { return x || 0; }))) * 1.15, last = -1;
    if (empty) return card('Giờ học / ' + h.unit, '<p class="desc">Chưa có bài trong khoảng này</p>');
    h.v.forEach(function (x, i) { if (x != null) last = i; });
    var bars = h.v.map(function (x, i) {
      var hrs = x == null ? 0 : x / 60;
      return '<div class="s5-hb' + (x == null ? ' fut' : '') + '" title="' + h.lab[i] + ' · ' + hrs.toFixed(1).replace('.', ',') + ' giờ"><span class="s5-hv">' + (i === last && x ? hrs.toFixed(1).replace('.', ',') + ' giờ' : '') + '</span><i style="--v:' + (x ? Math.max(2, x / max * 100).toFixed(1) : 0) + '"></i><small>' + h.lab[i] + '</small></div>';
    }).join('');
    return card('Giờ học / ' + h.unit, '<div class="s5-hrs"><span class="s5-tgt" style="--v:' + (h.tgt / max * 100).toFixed(1) + '"><small>Mục tiêu ' + (h.tgt / 60) + ' giờ</small></span>' + bars + '</div>');
  }
  function blkVocab(empty) {
    if (empty) return card('Từ vựng', '<p class="desc">Chưa có bài trong khoảng này</p>');
    var tiles = [['Đã lưu', '312'], ['Nhớ được', '86%'], ['Đến hạn hôm nay', '22'], ['Nhận diện / Vận dụng', '214 / 98']].map(function (t) { return '<li><b class="num">' + t[1] + '</b><small>' + t[0] + '</small></li>'; }).join('');
    var cefr = [['A2', 48], ['B1', 132], ['B2', 96], ['C1', 36]], tot = 312;
    var seg = cefr.map(function (c, i) { return '<i class="s5-cs s' + i + '" style="flex:' + c[1] + '" title="' + c[0] + ' · ' + c[1] + ' từ"></i>'; }).join('');
    var leg = '<ul class="s5-cl">' + cefr.map(function (c, i) { return '<li><i class="s5-cs s' + i + '"></i>' + c[0] + ' <b class="num">' + c[1] + '</b></li>'; }).join('') + '</ul>';
    return card('Từ vựng', '<ul class="s5-vt">' + tiles + '</ul><p class="s5-sub">Theo trình độ CEFR · ' + tot + ' từ</p><div class="s5-cefr">' + seg + '</div>' + leg +
      '<div class="s5-chips">' + EP.ui.chip('Bài đọc 120', 'mut') + EP.ui.chip('Bài nghe 64', 'mut') + EP.ui.chip('Danh sách 88', 'mut') + EP.ui.chip('Tự thêm 40', 'mut') + '</div>');
  }
  function mastGroup(title, band, types, cur) {
    var chips = types.map(function (t, i) {
      var st = i < cur ? 'done' : i === cur ? 'cur' : 'todo';
      return '<li class="s5-mc ' + st + '">' + (st === 'done' ? ic('check', 14) : '') + esc(t) + (st === 'cur' ? '<b class="num">' + (cur === 1 && types.length === 5 && title.indexOf('Task 2') >= 0 ? '1/2' : '0/2') + '</b>' : '') + '</li>';
    }).join('');
    return '<div class="s5-mg"><p class="s5-mgh"><b>' + title + '</b><span>Vòng 1 · Band ' + band + '</span></p><ul class="s5-mcs">' + chips + '</ul></div>';
  }
  function blkMastery(empty) {
    var body = mastGroup('Viết Task 2', '4.5 → 5.0', ['Opinion', 'Discussion', 'Two-part question', 'Advantages/disadvantages', 'Problem–solution'], 1) +
      mastGroup('Viết Task 1 Academic', '4.5 → 5.0', ['Line', 'Bar', 'Pie', 'Table', 'Process', 'Map', 'Mixed'], 0) +
      mastGroup('Nói Part 2', '5.0 → 5.5', ['Person', 'Place', 'Object', 'Event', 'Activity'], 1) +
      '<p class="s5-cap">Nói Part 1 & 3 đi kèm mỗi bài, không có bậc thang.</p><a class="lnk s5-lk" href="#/ielts/writing">Luyện dạng bất kỳ ' + ic('chev', 16) + '</a>';
    return card('Độ thành thạo', body, { cls: 's5-span', desc: 'Mỗi lần một dạng đề, ở band ngay trên mức hiện tại. 2 bài chấm đạt band đó = thành thạo; mọi dạng thành thạo → lên 0.5 band, tới khi chạm mục tiêu.' });
  }
  var RECENT = [['14/11', 'Đề thi thử · Cambridge 15 Test 3', '5.5', null], ['12/11', 'Nghe · Section 2', '5.5', 'l'], ['10/11', 'Đọc · Passage 1', '5.0', 'r'], ['08/11', 'Viết · Task 2', '4.5', 'w'], ['06/11', 'Nói · Part 1–3', '5.0', 's']];
  function blkRecent(empty) {
    if (empty) return card('Bài thi gần đây', '<p class="desc">Chưa có bài thi nào — làm một đề thi thử để thấy band ở đây.</p><div class="s5-btns">' + EP.ui.btn('Làm đề thi thử', { kind: 'pri', href: '#/ielts/mock-tests' }) + '</div>', { cls: 's5-span' });
    var rows = RECENT.map(function (r) { return '<li><a class="s5-rc" href="#/ielts/mock-tests"><span class="s5-rc-d num">' + r[0] + '</span><span class="s5-rc-t">' + esc(r[1]) + '</span>' + bandOf(r[2], r[3]) + ic('chev', 16) + '</a></li>'; }).join('');
    return card('Bài thi gần đây', '<p class="s5-fig sm">Số bài đã làm: <b class="num">12</b></p><ul class="s5-rcs">' + rows + '</ul><a class="lnk s5-lk" href="#/ielts/mock-tests">Xem tất cả ' + ic('chev', 16) + '</a>', { cls: 's5-span' });
  }
  function stats(q, A) {
    var range = q.r === 'empty' ? 'month' : (HOURS[q.r] ? q.r : 'month'), empty = q.r === 'empty';
    var seg = A.ui.seg(RANGES, empty ? 'month' : range, 's5:range');
    var skel = '<section class="card s5-c"><div class="s5-cb">' + A.ui.loading() + '</div></section>';
    var blocks = q.load ? new Array(7).join(skel) :
      blkActivity(range, empty) + blkBand(empty, A) + blkOverTime(range, empty, q, A) + blkTypes(empty, q, A) + blkWS(empty) + blkHours(range, empty) + blkVocab(empty) + blkMastery(empty) + blkRecent(empty);
    return '<div class="page s5-page s5-stats">' + head('Thống kê', '<div class="s5-filter">' + seg + '</div>') + '<div class="s5-grid">' + blocks + '</div></div>';
  }

  // ═════════ Bộ định tuyến ═════════
  function route(p, q, A) {
    if (p[0] !== 'ielts') return null;
    if (location.hash !== ui.hash) { ui.hash = location.hash; ui.bell = !!q.bell; ui.open = {}; ui.dlgDone = false; ui.rec = null; ui.play = false; }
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
    if (a === 'bell') { ui.bell = !ui.bell; return A.render(); }
    if (a === 'readall') { st.set('read', true); ui.bell = false; A.render(); return A.toast('Đã đánh dấu đã đọc'); }
    if (a === 'band') return A.openDialog({ title: 'Band dự đoán', body: bandDialog(q, A), closeLabel: 'Đóng' });
    if (a === 'later') { var h = st.get('later', {}); h[el.dataset.k] = 1; st.set('later', h); A.render(); return A.toast('Sẽ nhắc lại sau 7 ngày'); }
    if (a === 'retry') { return A.go(path + (q.s ? '?s=' + q.s : '')); }
    if (a === 'enable') {
      return A.openDialog({ title: 'Bật nhắc học', closeLabel: 'Huỷ', doneLabel: 'Cho phép',
        body: '<p>Trình duyệt sẽ hỏi quyền hiện thông báo. Nhắc học chỉ hiện khi tab này đang mở.</p>',
        onDone: function () { st.set('perm', 'granted'); A.render(); A.toast('Đã bật nhắc học'); } });
    }
    if (a === 'range') { return A.go('/ielts/stats?r=' + el.dataset.v); }
    if (a === 'dpick') {
      var pk = st.get('pick', {}), n = el.dataset.n, cur = pk[n] || (q.pick ? { 0: 1, 1: 0 } : {});
      cur[el.dataset.q] = +el.dataset.v; pk[n] = cur; st.set('pick', pk); return A.render();
    }
    if (a === 'dnext') { var n2 = Math.max(1, Math.min(6, +q.n || 1)); return A.go(dlinkPath(n2 < 6 ? { step: 'run', n: n2 + 1 } : { step: 'result' }, q)); }
    if (a === 'dagain') { st.set('pick', {}); return A.go(dlinkPath({}, q)); }
    if (a === 'dretry') return A.go(dlinkPath({ step: 'run', n: q.n }, q));
    if (a === 'play') { ui.play = !ui.play; return A.render(); }
    if (a === 'update') { A.toast('Đã cập nhật lộ trình', 'Band khởi đầu 5.0'); return A.go('/ielts/plan?s=mid'); }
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
    ['#/ielts/diagnostic?step=run&n=1&pick=1', '2a · Đọc: Testlet 1/3'],
    ['#/ielts/diagnostic?step=run&n=4&pick=1', '2b · Nghe: Testlet 1/3'],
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
    ['#/ielts/dashboard?bell=1', '4g · Chuông thông báo'],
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
    id: ID, prefix: 's5', sprint: 'S5', title: 'Kế hoạch & Thống kê', screens: SCREENS, route: route, act: act, overlay: overlay, after: after,
    reset: function () { ui.bell = false; ui.open = {}; }
  });
})();
