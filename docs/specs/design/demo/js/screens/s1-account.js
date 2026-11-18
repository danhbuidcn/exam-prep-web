/* Phân hệ S1 · Tài khoản: Đăng nhập, đăng ký, khảo sát đầu vào, Cài đặt, Tài khoản (docs/specs/sprint-1; demo cũ sprint-1/design/demo).
   FILE NÀY ĐANG TRỐNG (chỉ có 1 màn "đang làm"). Worker của phân hệ viết lại toàn bộ file theo luật trong docs/specs/design/README.md:
   - chỉ đăng ký route của mình; mọi class CSS bắt đầu bằng "s1-" và nằm trong css/s1-account.css;
   - dùng component chung ở A.ui (thẻ, chip, nút, ô nhập, hộp thoại, trống/lỗi/đang tải, khung màn làm bài);
   - không sửa app.js, base.css, data.js, ui.js. Cần thêm component dùng chung thì ghi vào wip/ cho người điều phối. */
(function () {
  'use strict';
  var ID = 's1-account';
  EP.register({
    id: ID, prefix: 's1', sprint: 'S1', title: 'Tài khoản',
    screens: [['#/wip/s1-account', 'Đang làm']],
    route: function (p, q, A) {
      if (p[0] === 'wip' && p[1] === ID) return { active: '', title: 'Tài khoản', html: A.ui.soon('Tài khoản') };
      return null;
    }
  });
})();
