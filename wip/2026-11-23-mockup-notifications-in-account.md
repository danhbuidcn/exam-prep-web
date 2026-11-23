# Mockup: chuyển Thông báo vào phần Tài khoản

Nhánh: mockup/real

## Input
Owner (2026-11-23) gửi ảnh màn Tổng quan (máy tính): hộp Thông báo đang bật ra đè lên thẻ "Chào An" (chuông ở góc thẻ, badge 3), trong khi menu tài khoản (Tài khoản · Cài đặt · Đăng xuất) mở ở góc dưới trái. Yêu cầu: "thông báo hiển thị ở phần tài khoản".

## Context
- Hiểu yêu cầu (đề xuất Claude): Thông báo thuộc về người dùng nên nằm cùng chỗ với Tài khoản, không nằm trong thẻ của trang Tổng quan.
  - Khối tài khoản ở chân menu bên (avatar An, email): thêm **chấm/badge số chưa đọc** trên avatar.
  - Menu tài khoản có thêm mục **Thông báo** (kèm badge số) đứng đầu, trên Tài khoản · Cài đặt · Đăng xuất.
  - Bấm Thông báo → hộp thông báo (nội dung giữ nguyên: tiêu đề, "Đánh dấu đã đọc", danh sách, "Xem tất cả") mở **neo vào khối tài khoản**: máy tính = popover cạnh phải khối tài khoản, mở từ dưới lên, không đè trang; tablet 768 = như máy tính nếu menu bên còn, nếu menu thu gọn = sheet dưới; điện thoại 390 = sheet từ dưới (menu tài khoản trên điện thoại nằm ở sheet "Thêm": thêm dòng Thông báo + badge ở đó).
  - **Bỏ chuông** khỏi thẻ "Chào An" và mọi màn khác; thẻ chào chỉ còn tên, ngày, số ngày đến kỳ thi.
- Không đổi nội dung thông báo, chỉ đổi chỗ. Đóng khi bấm ra ngoài / Esc; mở thông báo đóng menu tài khoản (và ngược lại). "Đánh dấu đã đọc" cập nhật badge ở avatar. Số chưa đọc tính từ `engine` nếu có (không có thì giữ dữ liệu mẫu hiện tại).
- File: khung app dùng chung (`js/app.js`, `css/base.css`: menu bên, khối tài khoản, sheet "Thêm") + nơi vẽ chuông/hộp thông báo hiện tại (tìm `Đánh dấu đã đọc` trong `docs/specs/design/demo/js`, nhiều khả năng `screens/s5-plan-stats.js` + css). Worker này được sửa `app.js`/`base.css` cho việc này. Spec: [S1 F1 app shell](../docs/specs/sprint-1/F1-app-shell.md) và spec thông báo S5 — cập nhật 1–2 dòng cho khớp.
- Chỉ dùng token trong design-system, 3 cỡ × sáng/tối.

## Plan
- [ ] Tìm mọi chỗ vẽ chuông, hộp thông báo, khối tài khoản, sheet "Thêm"; ghi vào Kết quả
- [ ] Chuyển theo Context (menu bên, sheet điện thoại), bỏ chuông ở mọi màn; kiểm tra bấm: mở/đóng, đánh dấu đã đọc, Xem tất cả, Esc, bấm ngoài
- [ ] Chụp 1440 / 768 / 390 × sáng/tối: menu tài khoản đóng có badge, menu mở có mục Thông báo, hộp thông báo mở; `mockup-shots` xanh (0 tràn ngang, 0 lỗi console); `check-tokens.sh` xanh
- [ ] Cập nhật spec và `docs/specs/design/screens/*.md` liên quan; commit chỉ tiêu đề
## Kết quả
