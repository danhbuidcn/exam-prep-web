/* Cấu trúc gọn (Q35b): 4 tab Hôm nay · Lộ trình · Luyện tập · Tôi. Màn của file này: `#/ielts/today` (chuyển sang Hôm nay),
   `#/ielts/practice` (Luyện tập), `#/ielts/me` (Tôi). Các trang cũ (Tổng quan, Từ vựng…) vẫn mở được, nằm dưới 2 hub này. */
(function () {
  'use strict';
  // Same as the web (2026-12-08): three panels, one row per page with a short description; the panel title takes the skill colour.
  var PRACTICE = [
    ['Nghe · Nói', 'l', [['Chính tả', 'dictation', 'Chính tả', 'Nghe rồi gõ lại từng câu'], ['Nói ngay', 'impromptu', 'Impromptu', 'Nói ngay một chủ đề, AI chấm'], ['Shadowing', 'shadowing', 'Shadowing', 'Nghe và nói đuổi theo người bản xứ'], ['Phát âm', 'pronunciation', 'Phát âm', '44 âm, trọng âm, âm trong câu']]],
    ['Đọc · Viết', 'w', [['Nhận xét', 'feedback', 'Nhận xét', 'AI nhận xét bài viết và bài nói'], ['Ngữ pháp', 'grammar', 'Ngữ pháp', 'Ngữ pháp theo thứ tự, có bài tập'], ['Từ vựng', 'vocab', 'Từ vựng', 'Nhóm từ, gốc từ, ôn lặp lại'], ['Công cụ', 'tools', 'Công cụ', 'Tính band, công cụ viết có AI'], ['Bài mẫu', 'samples', 'Bài mẫu', 'Bài mẫu band cao để học theo']]],
    ['Thi và rà lỗi', 'r', [['Đề thi thử', 'mock-tests', 'Đề thi thử', 'Đề đủ 4 kỹ năng, tính band'], ['Nhật ký lỗi', 'error-log', 'Nhật ký lỗi', 'Câu đã sai, làm lại cho nhớ'], ['Bài học', 'lessons', 'Bài học', 'Gia sư AI dạy từng phần qua trò chuyện']]]
  ];
  function survey() { try { return JSON.parse(localStorage.getItem('ep-demo:s1-account:survey')) || null; } catch (e) { return null; } }
  function bandLine() {
    var s = survey(), n = s && s.current ? parseFloat(s.current) : NaN;
    return n >= 0 ? 'Band ' + n.toFixed(1) + ' (tự khai) → 7.0' : null;
  }
  function practice(A) {
    var panels = PRACTICE.map(function (g) {
      return '<section class="card stx-panel sk-' + g[1] + '"><h2>' + g[0] + '</h2><ul>' + g[2].map(function (it) {
        return '<li><a class="stx-prow" href="#/ielts/' + it[1] + '"><span class="stx-ic" aria-hidden="true">' + A.ic(it[2], 22) + '</span><span class="stx-pt"><b>' + it[0] + '</b><small>' + it[3] + '</small></span>' + A.ic('chev', 16) + '</a></li>';
      }).join('') + '</ul></section>';
    }).join('');
    return '<div class="page stx stx-wide"><h1>Luyện tập</h1><div class="stx-panels">' + panels + '</div></div>';
  }
  function me(A) {
    var u = A.S.user, bl = bandLine();
    // Same rows and order as the web: overview, stats, guide, notifications (unread count), account, settings, sign out.
    var unread = 0; EP.modules.some(function (m) { var r = m.notifs ? m.notifs(A) : null; if (r) unread = r.unread; return !!r; });
    var rows = [['Tổng quan', 'ielts/dashboard', 'Tổng quan'], ['Thống kê', 'ielts/stats', 'Thống kê'], ['Hướng dẫn sử dụng', 'guide', 'info'], ['Thông báo', 'ielts/dashboard/notifications', 'bell', unread], ['Tài khoản', 'account', 'user'], ['Cài đặt', 'settings', 'gear']]
      .map(function (r) { return '<li><a class="stx-row" href="#/' + r[1] + '">' + A.ic(r[2], 20) + '<span>' + r[0] + '</span>' + (r[3] ? '<i class="nbadge" aria-label="' + r[3] + ' chưa đọc">' + r[3] + '</i>' : '') + A.ic('chev', 16) + '</a></li>'; }).join('') +
      '<li><button type="button" class="stx-row dng" data-act="app:logout">' + A.ic('logout', 20) + '<span>Đăng xuất</span></button></li>';
    return '<div class="page stx"><p class="stx-ver">Phiên bản 0.7.2</p><section class="card stx-who"><span class="avatar" aria-hidden="true">' + A.esc(u.name.charAt(0)) + '</span><span><b>' + A.esc(u.name) + '</b><small>' + A.esc(u.email) + '</small></span></section>' +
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
