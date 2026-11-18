/* Phân hệ S5 · Tổng quan & Thống kê: Tổng quan, Thống kê (docs/specs/sprint-5). Đường học nằm ở road.js.
   FILE NÀY ĐANG TRỐNG (chỉ có 1 màn "đang làm"). Worker của phân hệ viết lại toàn bộ file theo luật trong docs/specs/design/README.md:
   - chỉ đăng ký route của mình; mọi class CSS bắt đầu bằng "s5-" và nằm trong css/s5-plan-stats.css;
   - dùng component chung ở A.ui (thẻ, chip, nút, ô nhập, hộp thoại, trống/lỗi/đang tải, khung màn làm bài);
   - không sửa app.js, base.css, data.js, ui.js. Cần thêm component dùng chung thì ghi vào wip/ cho người điều phối. */
(function () {
  'use strict';
  var ID = 's5-plan-stats';
  EP.register({
    id: ID, prefix: 's5', sprint: 'S5', title: 'Tổng quan & Thống kê',
    screens: [['#/wip/s5-plan-stats', 'Đang làm']],
    route: function (p, q, A) {
      if (p[0] === 'wip' && p[1] === ID) return { active: '', title: 'Tổng quan & Thống kê', html: A.ui.soon('Tổng quan & Thống kê') };
      return null;
    }
  });
})();
