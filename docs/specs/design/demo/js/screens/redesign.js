/* Làm mới giao diện (Q39a): hướng "Mint Play" cho 8 màn ưu tiên. Route `#/redesign/<màn>` (không đè route cũ);
   Q39b–e code theo các màn này. Chữ mẫu cố định; dữ liệu thật của app nối ở bước code. Tiền tố .rd-, chỉ dùng token. */
(function () {
  'use strict';
  var PRACTICE = [
    ['Nghe', 'l', [['Chính tả', 'dictation', 'Chính tả'], ['Shadowing', 'shadowing', 'Shadowing'], ['Phát âm', 'pronunciation', 'Phát âm']]],
    ['Nói', 's', [['Nói ngay', 'impromptu', 'Impromptu'], ['Gia sư AI', 'tutor', 'Gia sư AI']]],
    ['Đọc · Viết', 'w', [['Từ vựng', 'vocab', 'Từ vựng'], ['Ngữ pháp', 'grammar', 'Ngữ pháp'], ['Bài mẫu', 'samples', 'Bài mẫu'], ['Nhận xét', 'feedback', 'Nhận xét']]],
    ['Thi và rà lỗi', 'r', [['Đề thi thử', 'mock-tests', 'Đề thi thử'], ['Nhật ký lỗi', 'error-log', 'Nhật ký lỗi'], ['Bài học', 'lessons', 'Bài học']]]
  ];
  var TASKS = [['Phát âm: Chữ và âm', '12 phút', 's', 'Phát âm', 1], ['Ngữ pháp: Am, is, are', '12 phút', 'w', 'Ngữ pháp', 0], ['Chép chính tả: Ở chợ', '16 phút', 'l', 'Chính tả', 0]];
  // Hình minh hoạ: mầm cây trên đất (đồng bộ màu theo token, dùng cho trạng thái trống và màn xong)
  function sprout(size, tone) {
    return '<svg class="rd-art rd-art-' + (tone || 'ok') + '" width="' + size + '" height="' + size + '" viewBox="0 0 96 96" fill="none" aria-hidden="true">' +
      '<circle class="rd-art-bg" cx="48" cy="50" r="40"/><path class="rd-art-soil" d="M22 70h52a4 4 0 0 1 0 8H26a4 4 0 0 1-4-8z"/>' +
      '<path class="rd-art-stem" d="M48 70V44" stroke-width="4" stroke-linecap="round"/><path class="rd-art-leaf" d="M48 50c-2-12-10-16-20-16 0 10 8 16 20 16zM48 44c2-12 10-18 20-18 0 12-8 18-20 18z"/></svg>';
  }
  function head(A, title, sub) { return '<header class="rd-head"><h1>' + title + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</header>'; }
  function row(A, t, done) {
    return '<a class="rd-task sk-' + t[2] + (done ? ' done' : '') + '" href="#/redesign/today"><span class="rd-ticon">' + A.ic(t[3], 20) + '</span>' +
      '<span class="rd-tbody"><b>' + t[0] + '</b><small>' + t[1] + '</small></span><span class="rd-check">' + (done ? A.ic('check', 16) : '') + '</span></a>';
  }
  /* 1 · Hôm nay: một việc chính (nút Bắt đầu) + vòng tiến độ + chuỗi */
  function today(q, A) {
    var done = q.s === 'done' ? 3 : q.s === 'half' ? 1 : 0, pct = Math.round(done / 3 * 100);
    var hero = done === 3
      ? '<section class="rd-hero rd-win"><div class="rd-burst" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>' + sprout(72, 'ok') +
        '<div><h2>Xong hôm nay!</h2><p>Chuỗi 5 ngày · +40 XP</p></div><a class="btn out" href="#/redesign/road">Xem lộ trình</a></section>'
      : '<section class="rd-hero"><div class="rd-hring">' + A.ui.ring(pct, 88) + '</div><div class="rd-htxt"><span class="rd-eyebrow">Bước 1 / 364 · Tiền IELTS</span><h2>Phát âm: Chữ và âm</h2>' +
        '<p>Còn ' + (3 - done) + ' mục · khoảng ' + (done ? 28 : 40) + ' phút</p></div><span class="rd-streak">' + A.ic('flame', 18) + '<b>5</b></span>' +
        '<a class="btn pri rd-go" href="#/redesign/today">' + A.ic('play', 16) + '<span>Bắt đầu</span></a></section>';
    return '<div class="page rd">' + head(A, 'Hôm nay') + hero + '<div class="rd-list">' + TASKS.map(function (t, i) { return row(A, t, i < done); }).join('') + '</div>' +
      '<p class="rd-links"><a href="#/redesign/today?s=half">Đang làm dở</a> · <a href="#/redesign/today?s=done">Xong hết</a> · <a href="#/redesign/today">Mới vào</a></p></div>';
  }
  /* 2 · Bản đồ lộ trình: nút to, 3 trạng thái, hiệu ứng mở khoá */
  function road(q, A) {
    var states = ['done', 'done', 'now', 'lock', 'lock', 'lock'], icons = ['check', 'check', 'star', 'lock', 'lock', 'lock'];
    var nodes = states.map(function (s, i) {
      var off = [0, 56, 84, 56, 0, -56][i];
      return '<div class="rd-node ' + s + (q.s === 'unlock' && i === 3 ? ' fresh' : '') + '" style="--off:' + off + 'px"><button type="button" aria-label="Bước ' + (i + 1) + '">' + A.ic(icons[i], 28) + '</button>' +
        (s === 'now' ? '<span class="rd-tip">Bắt đầu<small>0/3 mục</small></span>' : '') + '</div>';
    }).join('');
    return '<div class="page rd">' + head(A, 'Lộ trình') + '<section class="rd-banner"><span class="rd-eyebrow">Chặng 1 · Tiền IELTS</span><h2>Gia đình &amp; bạn bè</h2><div class="rd-bar"><i style="width:30%"></i></div><small>3/10 bước</small></section>' +
      '<div class="rd-path">' + nodes + '</div><p class="rd-links"><a href="#/redesign/road">Bình thường</a> · <a href="#/redesign/road?s=unlock">Vừa mở bước mới</a></p></div>';
  }
  /* 3 · Luyện tập: nhóm theo kỹ năng, ô tô màu kỹ năng, lưới tự giãn */
  function practice(q, A) {
    var groups = PRACTICE.map(function (g) {
      return '<section class="rd-group"><h2 class="sk-' + g[1] + '">' + g[0] + '</h2><div class="rd-tiles">' + g[2].map(function (it) {
        return '<a class="card rd-tile sk-' + g[1] + '" href="#/ielts/' + it[1] + '"><span class="rd-ticon">' + A.ic(it[2], 22) + '</span><b>' + it[0] + '</b></a>';
      }).join('') + '</div></section>';
    }).join('');
    return '<div class="page rd">' + head(A, 'Luyện tập') + '<a class="card rd-suggest" href="#/redesign/today"><span class="rd-ticon">' + A.ic('target', 22) + '</span><span><small>Gợi ý hôm nay</small><b>Phát âm: Chữ và âm</b></span>' + A.ic('chev', 20) + '</a><div class="rd-groups">' + groups + '</div>' + '</div>';
  }
  /* 4 · Từ vựng: đầu trang có vòng tiến độ, thẻ nhóm từ có dải màu cấp, bỏ nhãn lặp "Chủ đề" */
  function vocab(q, A) {
    var cards = [['Đám cưới và hôn nhân', 'Weddings and marriage', 'A2', 7, 1], ['Mùa thi', 'Exam time', 'A2', 8, 0], ['Cảnh quan và phong cảnh', 'Landscapes and scenery', 'A2', 8, 0], ['Trong nhà hàng', 'In the restaurant', 'A2', 8, 0], ['Du lịch bằng tàu', 'Train travel', 'B1', 9, 0], ['Sức khoẻ', 'Health', 'B1', 10, 0]];
    var list = cards.map(function (c) {
      return '<a class="card rd-vcard' + (c[4] ? ' next' : '') + '" href="#/ielts/vocab"><span class="rd-lvl">' + c[2] + '</span><b>' + c[0] + '</b><small>' + c[1] + '</small><span class="rd-vmeta">' + c[3] + ' từ · khoảng ' + c[3] + ' phút' + (c[4] ? ' <em>Tiếp theo</em>' : '') + '</span></a>';
    }).join('');
    return '<div class="page rd">' + head(A, 'Từ vựng') + '<section class="rd-hero rd-slim"><div class="rd-hring">' + A.ui.ring(0, 72) + '</div><div class="rd-htxt"><h2>Học nhóm mới</h2><p>Đám cưới và hôn nhân · 7 từ</p></div><a class="btn pri rd-go" href="#/ielts/vocab"><span>Bắt đầu học</span></a></section>' +
      '<div class="rd-chips"><button class="chip on">Nhóm từ</button><button class="chip mut">Gốc từ</button><button class="chip mut">Ôn tập</button><button class="chip mut">Từ của tôi</button><button class="chip mut">' + A.ic('sliders', 14) + 'Lọc</button></div><div class="rd-vgrid">' + list + '</div></div>';
  }
  /* 5 · Đề thi thử: bộ đề dạng thẻ, một việc chính mỗi thẻ */
  function exam(q, A) {
    var sets = [['Bộ mẫu B', 'Academic', 'Nghe + Đọc', '80 câu · 92 phút', 0], ['Bộ mẫu A', 'Academic', 'Nghe + Đọc', '80 câu · 92 phút', 62]];
    return '<div class="page rd">' + head(A, 'Đề thi thử') + '<div class="rd-egrid">' + sets.map(function (s) {
      return '<article class="card rd-set"><div class="rd-set-top"><span class="rd-ticon">' + A.ic('Đề thi thử', 22) + '</span><span class="chip">' + s[1] + '</span></div><h2>' + s[0] + '</h2><p>' + s[2] + ' · ' + s[3] + '</p>' +
        (s[4] ? '<div class="rd-bar"><i style="width:' + s[4] + '%"></i></div><small>Đã làm ' + s[4] + '%</small>' : '<small>Chưa làm</small>') + A.ui.btn(s[4] ? 'Làm tiếp' : 'Bắt đầu thi', { kind: 'pri', href: '#/ielts/exam', wide: true }) + '</article>';
    }).join('') + '</div></div>';
  }
  /* 6 · Tôi + Tài khoản: cùng một cột hẹp căn trái, cùng kiểu dòng */
  function me(q, A) {
    var rows = [['Tổng quan', 'ielts/dashboard', 'Tổng quan'], ['Thống kê', 'ielts/stats', 'Thống kê'], ['Thông báo', 'ielts/dashboard/notifications', 'bell'], ['Tài khoản', 'account', 'user'], ['Cài đặt', 'settings', 'gear'], ['Hướng dẫn sử dụng', 'guide', 'info']];
    return '<div class="page rd rd-narrow">' + head(A, 'Tôi') + '<section class="card rd-who"><span class="avatar" aria-hidden="true">N</span><span><b>Nguyễn An</b><small>an@example.com</small></span><span class="chip">Band 7.0 mục tiêu</span></section>' +
      '<ul class="card rd-rows">' + rows.map(function (r) { return '<li><a href="#/' + r[1] + '">' + A.ic(r[2], 20) + '<span>' + r[0] + '</span>' + A.ic('chev', 18) + '</a></li>'; }).join('') + '</ul>' +
      '<a class="rd-out" href="#/redesign/me">' + A.ic('logout', 18) + '<span>Đăng xuất</span></a></div>';
  }
  /* 7 · Kết quả bài: một con số lớn, hiệu ứng nhỏ, một nút đi tiếp */
  function result(q, A) {
    var pass = q.s !== 'low', pct = pass ? 90 : 60;
    return '<div class="page rd rd-narrow rd-center">' + (pass ? '<div class="rd-burst" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>' : '') + sprout(112, pass ? 'ok' : 'warn') +
      '<h1>' + (pass ? 'Tốt lắm!' : 'Gần được rồi') + '</h1><p class="rd-sub">' + (pass ? 'Bạn đạt 9/10 câu, qua bước này' : 'Bạn đạt 6/10 câu, cần 8/10 để qua bước') + '</p>' +
      '<div class="rd-score">' + A.ui.ring(pct, 120) + '</div><div class="rd-stats"><span class="card"><b>+30</b><small>XP</small></span><span class="card"><b>5</b><small>ngày liên tiếp</small></span><span class="card"><b>12:40</b><small>thời gian</small></span></div>' +
      '<div class="rd-actions">' + A.ui.btn(pass ? 'Bước tiếp theo' : 'Làm lại', { kind: 'pri', href: '#/redesign/today', wide: true }) + A.ui.btn('Xem lại đáp án', { kind: 'out', href: '#/redesign/result', wide: true }) + '</div>' +
      '<p class="rd-links"><a href="#/redesign/result">Đạt</a> · <a href="#/redesign/result?s=low">Chưa đạt</a></p></div>';
  }
  /* 8 · Trạng thái trống · đang tải · lỗi: cùng một hình, một câu nói cách xử lý, một nút */
  function states(q, A) {
    function box(tone, title, body, btn) { return '<section class="card rd-state">' + sprout(88, tone) + '<h2>' + title + '</h2><p>' + body + '</p>' + btn + '</section>'; }
    return '<div class="page rd">' + head(A, 'Trạng thái chung') + '<div class="rd-sgrid">' +
      box('ok', 'Chưa có bài nào', 'Làm một bài để thấy kết quả ở đây.', A.ui.btn('Làm bài đầu tiên', { kind: 'pri', href: '#/redesign/today' })) +
      box('warn', 'Không tải được', 'Kiểm tra mạng rồi thử lại.', A.ui.btn('Thử lại', { kind: 'out', icon: 'refresh', href: '#/redesign/states' })) +
      '<section class="card rd-state" role="status" aria-label="Đang tải"><div class="rd-skel"><i></i><i></i><i></i></div><p>Đang tải…</p></section></div></div>';
  }
  var ROUTES = { today: today, road: road, practice: practice, vocab: vocab, exam: exam, me: me, result: result, states: states };
  var ACTIVE = { today: 'plan', road: 'plan', practice: 'practice', vocab: 'practice', exam: 'practice', me: 'me', result: 'plan', states: 'practice' };
  EP.register({
    id: 'redesign', prefix: 'rd', sprint: 'Q39a', title: 'Làm mới giao diện',
    screens: [['#/redesign/today', 'Hôm nay'], ['#/redesign/today?s=done', 'Hôm nay: xong hết'], ['#/redesign/road', 'Lộ trình'], ['#/redesign/road?s=unlock', 'Lộ trình: vừa mở bước'], ['#/redesign/practice', 'Luyện tập'],
      ['#/redesign/vocab', 'Từ vựng'], ['#/redesign/exam', 'Đề thi thử'], ['#/redesign/me', 'Tôi'], ['#/redesign/result', 'Kết quả bài: đạt'], ['#/redesign/result?s=low', 'Kết quả bài: chưa đạt'], ['#/redesign/states', 'Trống · lỗi · tải']],
    route: function (p, q, A) {
      if (p[0] !== 'redesign' || !ROUTES[p[1]]) return null;
      return { active: ACTIVE[p[1]], html: ROUTES[p[1]](q, A) };
    },
    act: function () {}
  });
})();
