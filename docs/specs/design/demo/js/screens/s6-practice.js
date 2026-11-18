/* Phân hệ S6 · Luyện tập: Chính tả, Shadowing, Phát âm, Gia sư, Bài học, Công cụ, Bài mẫu (docs/specs/sprint-6).
   FILE NÀY ĐANG TRỐNG (chỉ có 1 màn "đang làm"). Worker của phân hệ viết lại toàn bộ file theo luật trong docs/specs/design/README.md:
   - chỉ đăng ký route của mình; mọi class CSS bắt đầu bằng "s6-" và nằm trong css/s6-practice.css;
   - dùng component chung ở A.ui (thẻ, chip, nút, ô nhập, hộp thoại, trống/lỗi/đang tải, khung màn làm bài);
   - không sửa app.js, base.css, data.js, ui.js. Cần thêm component dùng chung thì ghi vào wip/ cho người điều phối. */
(function () {
  'use strict';
  var ID = 's6-practice';
  EP.register({
    id: ID, prefix: 's6', sprint: 'S6', title: 'Luyện tập',
    screens: [['#/wip/s6-practice', 'Đang làm']],
    route: function (p, q, A) {
      if (p[0] === 'wip' && p[1] === ID) return { active: '', title: 'Luyện tập', html: A.ui.soon('Luyện tập') };
      return null;
    }
  });
})();
