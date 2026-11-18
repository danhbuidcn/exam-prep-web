/* Phân hệ S2 · Đề thi thử: Đọc, Nghe, Đề thi thử, Chế độ thi (docs/specs/sprint-2).
   FILE NÀY ĐANG TRỐNG (chỉ có 1 màn "đang làm"). Worker của phân hệ viết lại toàn bộ file theo luật trong docs/specs/design/README.md:
   - chỉ đăng ký route của mình; mọi class CSS bắt đầu bằng "s2-" và nằm trong css/s2-tests.css;
   - dùng component chung ở A.ui (thẻ, chip, nút, ô nhập, hộp thoại, trống/lỗi/đang tải, khung màn làm bài);
   - không sửa app.js, base.css, data.js, ui.js. Cần thêm component dùng chung thì ghi vào wip/ cho người điều phối. */
(function () {
  'use strict';
  var ID = 's2-tests';
  EP.register({
    id: ID, prefix: 's2', sprint: 'S2', title: 'Đề thi thử',
    screens: [['#/wip/s2-tests', 'Đang làm']],
    route: function (p, q, A) {
      if (p[0] === 'wip' && p[1] === ID) return { active: '', title: 'Đề thi thử', html: A.ui.soon('Đề thi thử') };
      return null;
    }
  });
})();
