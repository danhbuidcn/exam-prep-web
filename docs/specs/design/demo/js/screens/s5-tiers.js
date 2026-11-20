/* Đường học theo tầng (S5 · F11 "Nội dung theo tầng" + "Kiểm tra mốc", F6 mẫu tuần), 2026-11-20.
   Màn riêng của phân hệ: /ielts/plan/milestone/<m>/run (Kiểm tra mốc, Chế độ thi rút gọn) · /ielts/plan/milestone/<m>?r=pass|fail|fail2 (kết quả 3 điều kiện).
   Đường, Chặng Ôn luyện, dạng danh sách tuần nằm ở road.js; danh sách màn dưới đây chỉ gom các trạng thái mới để xem và chụp ảnh (s5-tiers-*).
   Tham số: s=<kịch bản road.js>, from=road&node=<mục> (mở từ Đường học). Phải nạp TRƯỚC road.js (road.js bắt mọi link có node=). */
(function () {
  'use strict';
  // Điểm mẫu theo kết quả: pass (lần 1 đạt) · fail (thiếu Viết + từ) · fail2 (lần 2, còn thiếu Viết)
  var RES = {
    pass: { overall: '5.5', sk: { l: '6.0', r: '5.5', w: '4.5', s: '5.0' }, words: 2560 },
    fail: { overall: '5.0', sk: { l: '5.5', r: '5.0', w: '4.0', s: '5.0' }, words: 2420 },
    fail2: { overall: '5.0', sk: { l: '5.5', r: '5.0', w: '4.0', s: '5.0' }, words: 2510 }
  };
  var SKN = [['l', 'Nghe'], ['r', 'Đọc'], ['w', 'Viết'], ['s', 'Nói']];
  function fmtN(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function msOf(m) { return EP.road.MS[Math.max(0, Math.min(3, (+m || 1) - 1))]; }
  function keepQ(q, extra) {
    var o = Object.assign({ s: q.s, from: q.from, node: q.node }, extra || {}), a = [];
    Object.keys(o).forEach(function (k) { if (o[k]) a.push(k + '=' + o[k]); });
    return a.length ? '?' + a.join('&') : '';
  }

  // ── Màn Kiểm tra mốc (Chế độ thi, rút gọn; bản thật = /ielts/exam ở S2) ──
  function run(p, q, A) {
    var ic = A.ic, ms = msOf(p[3]);
    var parts = [['Nghe', '30 phút · 40 câu', 'headphones'], ['Đọc', '60 phút · 40 câu', 'bookopen'], ['Viết', '60 phút · Task 1 + 2', 'Viết'], ['Nói', '14 phút · Part 1–3', 'mic']];
    var body = '<section class="rcard"><h2 class="rtk-t">Kiểm tra mốc ' + ms.m + ' · đích Band ' + ms.band + '</h2>' +
      '<ol class="tr-parts">' + parts.map(function (x, i) { return '<li class="' + (i === 0 ? 'on' : '') + '"><span class="tr-pi">' + ic(x[2], 18) + '</span><b>' + x[0] + '</b><small>' + x[1] + '</small></li>'; }).join('') + '</ol>' +
      '<div class="rtk-audio">' + ic('play', 18) + '<span class="rbar"><i style="width:12%"></i></span><span class="rmut">03:40 / 30:00</span></div>' +
      '<ol class="rtk-q" start="3"><li>The library opens at <span class="blank"></span> on Saturdays.</li><li>Members must bring a <span class="blank"></span></li></ol></section>' +
      A.ui.note('Chế độ thi: không xem đáp án giữa chừng. Kết quả mốc hiện khi chấm xong Viết và Nói.', 'info', 'info');
    var back = q.from === 'road' ? { label: 'Lộ trình', href: '#/ielts/plan', act: 'r:exit' } : { label: 'Đề thi thử', href: '#/ielts/mock-tests' };
    return A.ui.examFrame({ back: back, title: 'Kiểm tra mốc ' + ms.m, exam: true, timer: 1580, primary: { label: 'Nộp bài', act: 'tr:submit' }, q: { label: 'Phần 1/4 · Nghe · Câu 3/40', bar: 4 }, body: body });
  }

  // ── Kết quả Kiểm tra mốc: 3 điều kiện ✓/✗ ──
  function result(p, q, A) {
    var ic = A.ic, ms = msOf(p[2]), r = RES[q.r] ? q.r : 'pass', x = RES[r], pass = r === 'pass';
    var floor = parseFloat(ms.band) - 0.5, wordsNeed = +ms.words.replace('.', ''), next = EP.road.MS[ms.m] || null;
    var c1 = parseFloat(x.overall) >= parseFloat(ms.band), lowSk = SKN.filter(function (s) { return parseFloat(x.sk[s[0]]) < floor; }), c2 = !lowSk.length, c3 = x.words >= wordsNeed;
    function row(ok, title, you, extra) {
      return '<li class="tr-c ' + (ok ? 'ok' : 'no') + '"><span class="tr-ci" aria-hidden="true">' + ic(ok ? 'check' : 'x', 18) + '</span><div class="tr-ct"><b>' + title + '</b><small>' + you + '</small>' + (extra || '') + '</div>' +
        '<span class="chip ' + (ok ? 'ok' : 'warn') + '">' + (ok ? 'Đạt' : 'Thiếu') + '</span></li>';
    }
    var skills = '<ul class="tr-sk">' + SKN.map(function (s) { var low = parseFloat(x.sk[s[0]]) < floor; return '<li class="k-' + s[0] + (low ? ' low' : '') + '"><span>' + s[1] + '</span><b>' + x.sk[s[0]] + '</b></li>'; }).join('') + '</ul>';
    var pct = Math.min(100, Math.round(x.words / wordsNeed * 100));
    var conds = '<section class="rcard"><div class="rch sp"><h2>3 điều kiện</h2><span class="chip ' + (pass ? 'ok' : 'warn') + '">' + [c1, c2, c3].filter(Boolean).length + '/3 đạt</span></div><ol class="tr-cl">' +
      row(c1, 'Band tổng ≥ ' + ms.band, 'Bạn: ' + x.overall) +
      row(c2, 'Mỗi kỹ năng ≥ ' + floor.toFixed(1), c2 ? 'Cả 4 kỹ năng đạt' : lowSk.map(function (s) { return s[1] + ' ' + x.sk[s[0]]; }).join(', ') + ' · cần ' + floor.toFixed(1), skills) +
      row(c3, 'Từ đã thuộc ≥ ' + ms.words, 'Bạn: ' + fmtN(x.words) + '/' + ms.words + (c3 ? '' : ' · thiếu ' + (wordsNeed - x.words)), '<span class="rbar tr-wb' + (c3 ? '' : ' low') + '"><i style="width:' + pct + '%"></i></span><small class="tr-note">Từ đã thuộc = thẻ ở trạng thái Ôn (đã nhớ qua nhiều lần ôn).</small>') +
      '</ol></section>';
    var hero = '<section class="rcard tr-hero ' + (pass ? 'ok' : 'miss') + '"><span class="tr-hic">' + ic(pass ? 'trophy' : 'target', 40) + '</span>' +
      '<h1>' + (pass ? 'Đạt Mốc ' + ms.m : 'Chưa đạt Mốc ' + ms.m) + '</h1>' +
      '<p class="rmut">Kiểm tra mốc ' + ms.m + (r === 'fail2' ? ' · lần 2' : '') + ' · đề đủ 4 kỹ năng · Chế độ thi</p>' +
      '<div class="tr-band"><span>Band tổng</span><b>' + x.overall + '</b><small>đích ' + ms.band + '</small></div></section>';
    var tail;
    if (pass) {
      tail = '<section class="rcard tr-next"><div class="rch"><span class="rsh-ic k-r">' + ic('star', 22) + '</span><div><small class="rcap">ĐÃ MỞ</small><h2>Mốc ' + next.m + ' · Band ' + next.band + '</h2></div></div>' +
        '<ul class="tr-ul"><li>Chặng 13–28 · tầng Định dạng</li><li>Mỗi chặng 1 dạng đề chính, bắt đầu: Chặng 13 · ' + EP.road.qtName(13) + '</li><li>Từ đây có Viết Task 1/2 đủ bài, Nói Part 1–3</li></ul>' +
        '<div class="tr-btns">' + A.ui.btn('Vào Chặng 13', { kind: 'pri', icon: 'chev', act: 'tr:go', data: { to: '/ielts/plan?s=m2&ms=pass' } }) + A.ui.btn('Xem bài chấm', { kind: 'out', icon: 'eye', act: 'app:noop' }) + '</div></section>';
    } else {
      var miss = [];
      if (!c2) miss.push('<li><b>' + lowSk.map(function (s) { return s[1]; }).join(', ') + ' thấp</b>: thêm Viết đoạn + AI mỗi bước, 2 bài sửa lỗi ngữ pháp hay gặp</li>');
      if (!c3) miss.push('<li><b>Thiếu ' + (wordsNeed - x.words) + ' từ đã thuộc</b>: mỗi bước thêm 10 từ mới + ôn từ đến hạn</li>');
      tail = (r === 'fail2'
        ? '<section class="rcard tr-sug"><h2>Chưa đạt lần 2 · gợi ý</h2><p class="rmut">Bạn đã gần đạt. Chọn 1 cách để kịp mục tiêu:</p><div class="tr-opts">' +
          A.ui.btn('Tăng phút/ngày', { kind: 'out', icon: 'clock', href: '#/settings' }) + A.ui.btn('Hạ mục tiêu', { kind: 'out', icon: 'target', href: '#/settings' }) + A.ui.btn('Dời ngày thi', { kind: 'out', icon: 'calendar', href: '#/settings' }) + '</div></section>'
        : '') +
        '<section class="rcard tr-rev"><div class="rch"><span class="rsh-ic k-a">' + ic('repeat', 22) + '</span><div><small class="rcap">ĐÃ CHÈN SAU CHẶNG ' + ms.unit + '</small><h2>Chặng Ôn luyện · 10 bước</h2></div></div>' +
        '<p>Dồn vào điều kiện còn thiếu:</p><ul class="tr-ul">' + miss.join('') + '<li>Bước 10: kiểm tra lại Mốc ' + ms.m + '</li></ul>' +
        '<div class="tr-btns">' + A.ui.btn(r === 'fail2' ? 'Ôn luyện thêm 1 chặng' : 'Bắt đầu Chặng Ôn luyện', { kind: 'pri', icon: 'chev', act: 'tr:go', data: { to: '/ielts/plan?s=rev&ms=fail' } }) + A.ui.btn('Xem bài chấm', { kind: 'out', icon: 'eye', act: 'app:noop' }) + '</div></section>';
    }
    return '<div class="page tr-ms"><a class="rback" href="#/ielts/plan" data-act="tr:go" data-to="/ielts/plan' + (q.s ? '?s=' + q.s : '') + '">' + ic('chevl', 18) + 'Lộ trình</a>' + hero + '<div class="tr-grid">' + conds + tail + '</div></div>';
  }

  function route(p, q, A) {
    if (p[0] !== 'ielts' || p[1] !== 'plan' || p[2] !== 'milestone') return null;
    if (p[4] === 'run') return { full: true, active: 'plan', html: run(p, q, A) };
    return { active: 'plan', html: result(p, q, A) };
  }
  function act(a, el, A) {
    var q = A.parse().q, p = A.parse().parts;
    if (a === 'submit') { var r = q.s === 'msf' ? 'fail' : 'pass'; return A.go('/ielts/plan/milestone/' + p[3] + keepQ(q, { r: r })); }
    if (a === 'go') return A.go(el.dataset.to);
  }
  document.addEventListener('click', function (ev) { var a = ev.target.closest('a[data-act^="tr:"]'); if (a) ev.preventDefault(); }, true);

  var SCREENS = [
    ['#/ielts/plan?s=new&sheet=cur', '1 · Tiền IELTS · Chặng 1: thẻ bước'],
    ['#/ielts/plan?s=mid&sheet=cur', '2 · Nền tảng · Chặng 3: Nghe theo cấp, Viết câu'],
    ['#/ielts/plan?s=f9&sheet=cur', '3 · Nền tảng · Chặng 9: Viết đoạn'],
    ['#/ielts/plan?s=mid&picker=1&focus=top', '4 · Danh sách chặng: ngữ pháp từng chặng'],
    ['#/ielts/plan?s=fmt', '5 · Định dạng · Chặng 14: dải dạng đề chính'],
    ['#/ielts/plan?s=fmt&sheet=cur', '6 · Định dạng: thẻ bước luyện dạng đề'],
    ['#/ielts/plan?s=fmt&picker=1&focus=top&unit=14', '7 · Danh sách chặng: dạng đề từng chặng'],
    ['#/ielts/graded/reading/a2-12?from=road&node=b23m1&s=mid', '8 · Màn Đọc theo cấp'],
    ['#/ielts/qtype/lesson?from=road&node=b131m1&s=fmt', '9 · Bài học dạng True/False/Not Given'],
    ['#/ielts/plan?s=ms', '10 · Cúp Kiểm tra mốc 1 sáng'],
    ['#/ielts/plan?s=ms&sheet=M1', '11 · Thẻ cúp: 3 điều kiện'],
    ['#/ielts/plan/milestone/1/run?from=road&node=M1m0&s=ms', '12 · Màn Kiểm tra mốc (Chế độ thi)'],
    ['#/ielts/plan/milestone/1?r=pass&from=road&s=ms', '13 · Kết quả mốc: đạt'],
    ['#/ielts/plan/milestone/1?r=fail&from=road&s=msf', '14 · Kết quả mốc: chưa đạt'],
    ['#/ielts/plan/milestone/1?r=fail2&from=road&s=rev', '15 · Kết quả mốc: chưa đạt lần 2'],
    ['#/ielts/plan?s=m2&ms=pass', '16 · Đạt mốc: Mốc 2 mở, Chặng 13'],
    ['#/ielts/plan?s=rev&ms=fail', '17 · Chặng Ôn luyện trên đường'],
    ['#/ielts/plan?s=rev&sheet=cur', '18 · Chặng Ôn luyện: thẻ bước'],
    ['#/ielts/plan?s=rev&picker=1&focus=top', '19 · Danh sách chặng có Chặng Ôn luyện'],
    ['#/ielts/plan?s=rev&unit=12&focus=future', '20 · Chặng 12: cúp mốc làm lại sau Ôn luyện'],
    ['#/ielts/plan/week?s=mid', '21 · Tuần Nền tảng: hôm nay T4'],
    ['#/ielts/plan/week?s=mid&day=7', '22 · Tuần Nền tảng: xem trước CN'],
    ['#/ielts/plan/week?s=mid&today=7', '23 · CN: Kiểm tra tuần nền tảng'],
    ['#/ielts/plan/check?from=road&node=w7m1&s=mid&today=7', '24 · Màn Kiểm tra tuần nền tảng'],
    ['#/ielts/plan/check?from=road&node=w7m1&s=mid&today=7&step=result', '25 · Kết quả kiểm tra tuần']
  ];
  EP.register({ id: 's5-tiers', prefix: 'tr', sprint: 'S5', title: 'Đường học theo tầng', screens: SCREENS, route: route, act: act });
})();
