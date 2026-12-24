/* Cấu trúc gọn (Q35b): 4 tab Hôm nay · Lộ trình · Luyện tập · Tôi. Màn của file này: `#/ielts/today` (chuyển sang Hôm nay),
   `#/ielts/practice` (Luyện tập), `#/ielts/me` (Tôi). Các trang cũ (Tổng quan, Từ vựng…) vẫn mở được, nằm dưới 2 hub này. */
(function () {
  'use strict';
  // Same as the web (2026-12-08): three panels, one row per page with a short description; the panel title takes the skill colour.
  var PRACTICE = [
    ['Nghe · Nói', 'l', [['Chính tả', 'dictation', 'Chính tả', 'Nghe rồi gõ lại từng câu'], ['Nói ngay', 'impromptu', 'Impromptu', 'Nói ngay một chủ đề, AI chấm'], ['Shadowing', 'shadowing', 'Shadowing', 'Nghe và nói đuổi theo người bản xứ'], ['Phát âm', 'pronunciation', 'Phát âm', '44 âm, trọng âm, âm trong câu']]],
    ['Đọc · Viết', 'w', [['Nhận xét', 'feedback', 'Nhận xét', 'AI nhận xét bài viết và bài nói'], ['Ngữ pháp', 'grammar', 'Ngữ pháp', 'Ngữ pháp theo thứ tự, có bài tập'], ['Động từ bất quy tắc', 'irregular', 'repeat', 'V1 - V2 - V3 theo nhóm, có luyện gõ'], ['Từ vựng', 'vocab', 'Từ vựng', 'Nhóm từ, gốc từ, ôn lặp lại'], ['Công cụ', 'tools', 'Công cụ', 'Tính band, công cụ viết có AI'], ['Bài mẫu', 'samples', 'Bài mẫu', 'Bài mẫu band cao để học theo']]],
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
  // Irregular verbs (V1 - V2 - V3): grouped by pattern, with a search box and a typing drill.
  var IRR = [['Giống nhau cả 3 dạng', [['cut', 'cut', 'cut', 'cắt'], ['put', 'put', 'put', 'đặt'], ['set', 'set', 'set', 'đặt, lập'], ['hit', 'hit', 'hit', 'đánh']]],
    ['V2 giống V3', [['buy', 'bought', 'bought', 'mua'], ['teach', 'taught', 'taught', 'dạy'], ['make', 'made', 'made', 'làm'], ['find', 'found', 'found', 'tìm thấy']]],
    ['Ba dạng khác nhau', [['go', 'went', 'gone', 'đi'], ['write', 'wrote', 'written', 'viết'], ['take', 'took', 'taken', 'lấy'], ['speak', 'spoke', 'spoken', 'nói']]],
    ['Đổi nguyên âm i - a - u', [['begin', 'began', 'begun', 'bắt đầu'], ['drink', 'drank', 'drunk', 'uống'], ['swim', 'swam', 'swum', 'bơi'], ['sing', 'sang', 'sung', 'hát']]]];
  var irrBound = false;
  function irregular(A) {
    var tabs = '<span class="seg lt-tabs" role="tablist"><a class="segb" role="tab" aria-selected="false" href="#/ielts/grammar">Ngữ pháp</a><a class="segb" role="tab" aria-selected="false" href="#/ielts/lessons">Bài học</a><a class="segb on" role="tab" aria-selected="true" href="#/ielts/irregular">Động từ bất quy tắc</a></span>';
    var groups = IRR.map(function (g) {
      return '<section class="card stx-irg"><h2>' + g[0] + '</h2><ul>' + g[1].map(function (v) {
        return '<li class="stx-irv" data-q="' + v.join(' ').toLowerCase() + '"><span class="stx-irf"><b>' + v[0] + ' - ' + v[1] + ' - ' + v[2] + '</b><small>' + v[3] + '</small></span>' +
          '<input class="inp stx-irin" data-stx="irr" data-v2="' + v[1] + '" data-v3="' + v[2] + '" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="V2 V3" aria-label="Gõ V2 và V3 của ' + v[0] + '"><span class="stx-irr" aria-live="polite"></span></li>';
      }).join('') + '</ul></section>';
    }).join('');
    return '<div class="page stx"><h1>Động từ bất quy tắc</h1>' + tabs + '<label class="s3g-dsearch">' + A.ic('search', 18) + '<input class="inp" type="search" data-stx="irs" placeholder="Tìm động từ" aria-label="Tìm động từ"></label>' +
      '<p class="hint" id="stx-ircount">16 kết quả</p>' + groups + '</div>';
  }
  function after(A) {
    if (irrBound) return; irrBound = true;
    A.frame.addEventListener('input', function (ev) {
      var t = ev.target; if (!t || !t.dataset) return;
      if (t.dataset.stx === 'irs') {
        var q = t.value.trim().toLowerCase(), n = 0;
        A.$$('.stx-irv', A.frame).forEach(function (li) { var on = !q || li.dataset.q.indexOf(q) >= 0; li.hidden = !on; if (on) n++; });
        A.$$('.stx-irg', A.frame).forEach(function (g) { g.hidden = !A.$$('.stx-irv:not([hidden])', g).length; });
        var c = A.$('#stx-ircount', A.frame); if (c) c.textContent = n + ' kết quả';
      } else if (t.dataset.stx === 'irr') {
        var r = t.parentNode.querySelector('.stx-irr'), w = t.value.trim().toLowerCase().split(/[\s,\/-]+/).filter(Boolean);
        if (w.length < 2) { r.textContent = ''; t.classList.remove('ok', 'bad'); return; }
        var ok = w[0] === t.dataset.v2 && w[1] === t.dataset.v3;
        t.classList.toggle('ok', ok); t.classList.toggle('bad', !ok); r.textContent = ok ? 'Đúng' : 'Chưa đúng';
      }
    });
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
    after: after,
    route: function (p, q, A) {
      if (p[0] !== 'ielts') return null;
      if (p[1] === 'today' && !p[2]) return { redirect: '/ielts/plan/today' };
      if (p[1] === 'practice' && !p[2]) return { active: 'practice', html: practice(A) };
      if (p[1] === 'irregular' && !p[2]) return { active: 'practice', html: irregular(A) };
      if (p[1] === 'me' && !p[2]) return { active: 'me', html: me(A) };
      return null;
    },
    act: function () {}
  });
})();
