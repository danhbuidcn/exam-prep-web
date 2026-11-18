/* Bộ thành phần dùng chung + khung màn làm bài mẫu. Là tài liệu sống của docs/specs/design-system.md · Thành phần:
   phân hệ nào cần component nào thì xem ở đây trước khi viết mới. Route: #/kit (thành phần), #/kit/states (tải/rỗng/lỗi), #/kit/exam (khung làm bài). */
(function () {
  'use strict';
  var ID = 'kit', st = { dlg: null, tools: false, seg: 'task1', pick: 'a', tab: 'x' };

  function page(A) {
    var U = A.ui;
    var row = function (title, body) { return U.card('<div class="kit-row">' + body + '</div>', { title: title }); };
    var bands = U.band('7.0') + U.band('7.5', 'l') + U.band('7.0', 'r') + U.band('6.5', 'w') + U.band('6.5', 's') + U.band('3.0');
    return '<div class="page kit-page">' + U.pageTitle('Thành phần dùng chung') +
      row('Nút', U.btn('Chính', { kind: 'pri', act: 'kit:toast' }) + U.btn('Phụ', { kind: 'sec' }) + U.btn('Viền', { kind: 'out' }) + U.btn('Ghost', { kind: 'ghost' }) +
        U.btn('Nguy hiểm', { kind: 'dng', icon: 'trash' }) + U.btn('Vô hiệu', { kind: 'pri', disabled: true }) + U.iconBtn('sliders', 'Cài đặt màn này')) +
      row('Chip', U.chip('Mới') + U.chip('Đã xong', 'ok') + U.chip('Sắp hết hạn', 'warn') + U.chip('Sai', 'err') + U.chip('Nghe', 'sk-l') + U.chip('Đọc', 'sk-r') + U.chip('Viết', 'sk-w') + U.chip('Nói', 'sk-s')) +
      row('Huy hiệu band · vòng tiến độ · đồng hồ', bands + U.ring(72, 64) + U.timer(1500) + U.timer(240) + U.timer(45)) +
      row('Công tắc nhóm · thẻ chọn', '<div class="kit-col">' + U.seg([['a', 'Chép câu'], ['b', 'Điền từ']], st.pick, 'kit:pick') +
        U.choice([['a', 'Academic', 'Du học, làm việc chuyên môn'], ['b', 'General', 'Định cư, làm việc phổ thông']], st.pick, 'kit:pick') + '</div>') +
      row('Ô nhập', '<div class="kit-col">' + U.field({ label: 'Email', name: 'email', value: 'an@example.com' }) + U.field({ label: 'Mật khẩu', name: 'pw', type: 'password', value: 'abc', err: 'Mật khẩu phải có ít nhất 8 ký tự' }) +
        U.field({ label: 'Bài viết', name: 'essay', multiline: true, placeholder: 'Viết ở đây…' }) + '</div>') +
      row('Bảng số câu', U.qgrid(20, { cur: 7, done: [1, 2, 3, 4, 5, 6], flag: [4] })) +
      row('Thanh tiến độ · dòng cảnh báo', '<div class="kit-col">' + U.bar(40) + U.note('Còn 5 phút, nộp bài trước khi hết giờ.', 'warn') + U.note('Chuỗi ngày học được giữ nguyên.', 'info') + '</div>') +
      row('Hộp thoại · toast', U.btn('Mở hộp thoại', { kind: 'out', act: 'kit:dialog' }) + U.btn('Hiện toast', { kind: 'out', act: 'kit:toast' }) + U.btn('Toast lỗi', { kind: 'out', act: 'kit:toasterr' })) +
      '</div>';
  }
  function states(A) {
    var U = A.ui;
    return '<div class="page kit-page">' + U.pageTitle('Đang tải · rỗng · lỗi') +
      U.card(U.loading(), { title: 'Đang tải' }) +
      U.card(U.empty({ icon: 'bookmark', title: 'Chưa có từ nào', desc: 'Lưu từ khi đọc để ôn ở đây.', action: U.btn('Học từ mới', { kind: 'pri', href: '#/ielts/vocab' }) }), { title: 'Rỗng' }) +
      U.card(U.error({ act: 'app:retry' }), { title: 'Lỗi' }) + '</div>';
  }
  function exam(q, A) {
    var U = A.ui, v = q.v || 'nav';
    var seg = { items: [['task1', 'Task 1'], ['task2', 'Task 2']], on: st.seg, act: 'kit:seg' };
    var body = U.card('<p class="kit-p">The chart below shows the percentage of households with internet access in three countries between 2000 and 2020. Summarise the information by selecting and reporting the main features.</p>' +
      U.field({ label: 'Bài làm', name: 'essay', multiline: true, placeholder: 'Viết ở đây…' }) + '<p class="hint">0 từ · tối thiểu 150 từ</p>', { title: 'Writing Task 1' });
    var o = { back: { label: 'Danh sách', href: '#/kit' }, title: v === 'exam' ? 'Đề thi thử' : 'Viết', exam: v === 'exam', seg: seg, timer: v === 'exam' ? 3540 : null,
      tools: v === 'bar' ? null : '<b>Cỡ chữ</b>' + U.seg([['s', 'A'], ['m', 'A+'], ['l', 'A++']], 'm', 'app:noop'), toolsOpen: st.tools, toolsAct: 'kit:tools',
      primary: { label: 'Nộp bài', act: 'app:noop' }, body: body };
    if (v === 'bar') { o.seg = null; o.q = { label: 'Thẻ 6/24', bar: 25 }; o.title = 'Ôn từ'; o.primary = { label: 'Hoàn thành', act: 'app:noop' }; o.back.label = 'Lộ trình'; }
    else if (v === 'exam') o.q = { total: 40, cur: 12, done: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], flag: [5], nav: true, act: 'kit:goto' };
    else o.q = { total: 2, cur: st.seg === 'task1' ? 1 : 2, done: [], nav: false };
    return { full: true, active: 'kit', html: U.examFrame(o) };
  }
  EP.register({
    id: ID, prefix: 'kit', sprint: 'Nền', title: 'Thành phần',
    screens: [['#/kit', 'Thành phần dùng chung'], ['#/kit?menu=1', 'Sheet "Thêm" (tablet, điện thoại)'], ['#/kit?dialog=1', 'Hộp thoại giữa màn'], ['#/kit/states', 'Đang tải · rỗng · lỗi'], ['#/kit/exam', 'Khung làm bài · Viết'], ['#/kit/exam?v=exam', 'Khung làm bài · Chế độ thi'], ['#/kit/exam?v=bar', 'Khung làm bài · thẻ + thanh tiến độ']],
    route: function (p, q, A) {
      if (p[0] !== 'kit') return null;
      if (p[1] === 'exam') return exam(q, A);
      if (p[1] === 'states') return { active: '', title: 'Thành phần', sub: true, html: states(A) };
      return { active: '', title: 'Thành phần', sub: true, html: page(A) };
    },
    act: function (a, el, A) {
      if (a === 'toast') return A.toast('Đã lưu', 'Toast tự ẩn sau 4 giây');
      if (a === 'toasterr') return A.toast('Không lưu được', 'Kiểm tra mạng rồi thử lại', 'err');
      if (a === 'pick') { st.pick = el.dataset.v; return A.render(); }
      if (a === 'seg') { st.seg = el.dataset.v; return A.render(); }
      if (a === 'tools') { st.tools = !st.tools; return A.render(); }
      if (a === 'goto') return A.toast('Câu ' + el.dataset.n);
      if (a === 'dialog') return A.openDialog({ title: 'Xoá tài khoản?', doneLabel: 'Xoá', closeLabel: 'Huỷ', body: '<p>Không khôi phục được.</p>' + A.ui.note('Toàn bộ dữ liệu học sẽ mất.', 'warn') });
    },
    after: function (A) {
      var q = A.parse().q, h = location.hash;
      if (q.dialog && st.dlg !== h) { st.dlg = h; this.act('dialog', null, A); }
    },
    reset: function () { st = { tools: false, seg: 'task1', pick: 'a', tab: 'x' }; }
  });
})();
