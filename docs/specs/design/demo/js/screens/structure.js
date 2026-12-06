/* Cấu trúc gọn (Q35b): 4 tab Hôm nay · Lộ trình · Luyện tập · Tôi. Màn của file này: `#/ielts/today` (chuyển sang Hôm nay),
   `#/ielts/practice` (Luyện tập), `#/ielts/me` (Tôi). Các trang cũ (Tổng quan, Từ vựng…) vẫn mở được, nằm dưới 2 hub này. */
(function () {
  'use strict';
  var PRACTICE = [
    ['Từ vựng', 'vocab', 'Từ vựng'], ['Ngữ pháp', 'grammar', 'Ngữ pháp'], ['Chính tả', 'dictation', 'Chính tả'], ['Shadowing', 'shadowing', 'Shadowing'],
    ['Phát âm', 'pronunciation', 'Phát âm'], ['Đề thi thử', 'mock-tests', 'Đề thi thử'], ['Nhận xét', 'feedback', 'Nhận xét'], ['Nhật ký lỗi', 'error-log', 'Nhật ký lỗi'], ['Bài mẫu', 'samples', 'Bài mẫu']
  ];
  function survey() { try { return JSON.parse(localStorage.getItem('ep-demo:s1-account:survey')) || null; } catch (e) { return null; } }
  function bandLine() {
    var s = survey(), n = s && s.current ? parseFloat(s.current) : NaN;
    return n >= 0 ? 'Band ' + n.toFixed(1) + ' (tự khai) → 7.0' : null;
  }
  function practice(A) {
    var cards = PRACTICE.map(function (it) {
      return '<a class="card stx-tile" href="#/ielts/' + it[1] + '"><span class="stx-ic" aria-hidden="true">' + A.ic(it[2], 22) + '</span><b>' + it[0] + '</b></a>';
    }).join('');
    return '<div class="page stx"><h1>Luyện tập</h1><div class="stx-grid">' + cards + '</div></div>';
  }
  function me(A) {
    var u = A.S.user, bl = bandLine();
    var rows = [['Tổng quan', 'dashboard', 'Tổng quan'], ['Thống kê', 'stats', 'Thống kê'], ['Thông báo', 'dashboard/notifications', 'bell'], ['Tài khoản', 'account', 'user'], ['Cài đặt', 'settings', 'gear'], ['Hướng dẫn sử dụng', 'guide', 'info']]
      .map(function (r) { return '<li><a class="stx-row" href="#/' + (r[1] === 'account' || r[1] === 'settings' || r[1] === 'guide' ? '' : 'ielts/') + r[1] + '">' + A.ic(r[2], 20) + '<span>' + r[0] + '</span>' + A.ic('chev', 16) + '</a></li>'; }).join('');
    return '<div class="page stx"><h1>Tôi</h1><section class="card stx-who"><span class="avatar" aria-hidden="true">' + A.esc(u.name.charAt(0)) + '</span><span><b>' + A.esc(u.name) + '</b><small>' + A.esc(u.email) + '</small></span></section>' +
      '<p class="stx-band">' + (bl ? A.esc(bl) : 'Chưa có band · <a class="lnk" href="#/ielts/diagnostic">làm khảo sát</a>') + '</p><ul class="card stx-list">' + rows + '</ul></div>';
  }
  EP.register({
    id: 'structure', prefix: 'stx', sprint: 'Q35b', title: 'Cấu trúc gọn: 4 tab',
    screens: [['#/ielts/practice', 'Luyện tập (hub)'], ['#/ielts/me', 'Tôi (hub)'], ['#/ielts/pronunciation', 'Phát âm: danh sách luyện thêm'], ['#/ielts/plan/today', 'Hôm nay (thanh trên có nhãn)']],
    route: function (p, q, A) {
      if (p[0] !== 'ielts') return null;
      if (p[1] === 'today' && !p[2]) return { redirect: '/ielts/plan/today' };
      if (p[1] === 'practice' && !p[2]) return { active: 'practice', html: practice(A) };
      if (p[1] === 'me' && !p[2]) return { active: 'me', html: me(A) };
      return null;
    },
    act: function () {}
  });
})();
