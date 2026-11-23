# Code đồng bộ: bảng band, XP, ghi nhận lệch cố ý

Trạng thái: 🔄 owner ok (toàn quyền, 2026-11-23). Chỉ `packages/core/src/scoring`, `progress/xp.ts`, spec/mockup; độc lập các plan khác.

## Input
Báo cáo [web vs mockup](../docs/reviews/2026-11-23-web-vs-mockup-gaps.md) (3 dòng Minor: bảng band, band Viết, XP). Mockup chuẩn: `demo/js/engine.js`.

## Context
- Web đúng hơn mockup ở: band Viết `(Task1 + 2·Task2)/3`, FSRS thay Leitner → **không đổi web**, sửa mockup/spec cho khớp.
- Bảng band Nghe/Đọc: web dừng ở hàng thấp nhất rồi "≤ band" (sàn 3.5 / 3.0) có test; mockup liệt kê tới 0. Giữ web.
- XP: web theo loại (`XP` map) + `award_xp`; mockup theo mục, làm lại không cộng.

## Plan
- [ ] Kiểm `award_xp`/`progress/service.ts`: làm lại cùng bài không cộng XP lần 2; nếu có, thêm test, nếu không, sửa
- [ ] Đổi band Viết ở `engine.js` + test `engine.test.mjs` + spec s4 sang công thức Task1/Task2
- [ ] Ghi vào spec s2/s4 rằng band dưới hàng thấp nhất hiển thị "≤ band" (web) để mockup không lệch
- [ ] `npm test`, `tsc`, `lint`, `node tools/engine.test.mjs` xanh
