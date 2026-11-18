/* Phân hệ S3 · Từ vựng: Từ vựng: nhóm từ, ôn từ, tra từ (docs/specs/sprint-3, F9).
   FILE NÀY ĐANG TRỐNG (chỉ có 1 màn "đang làm"). Worker của phân hệ viết lại toàn bộ file theo luật trong docs/specs/design/README.md:
   - chỉ đăng ký route của mình; mọi class CSS bắt đầu bằng "s3v-" và nằm trong css/s3-vocab.css;
   - dùng component chung ở A.ui (thẻ, chip, nút, ô nhập, hộp thoại, trống/lỗi/đang tải, khung màn làm bài);
   - không sửa app.js, base.css, data.js, ui.js. Cần thêm component dùng chung thì ghi vào wip/ cho người điều phối. */
(function () {
  'use strict';
  var ID = 's3-vocab';
  EP.register({
    id: ID, prefix: 's3v', sprint: 'S3', title: 'Từ vựng',
    screens: [['#/wip/s3-vocab', 'Đang làm']],
    route: function (p, q, A) {
      if (p[0] === 'wip' && p[1] === ID) return { active: '', title: 'Từ vựng', html: A.ui.soon('Từ vựng') };
      return null;
    }
  });
})();
