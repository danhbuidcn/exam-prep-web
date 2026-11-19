# Màn hình — Sprint 1

> **Mockup hiện hành:** [demo chung](../../design/demo/index.html) (cả project IELTS) · mục lục mọi màn: [design/screens.md](../../design/screens.md) · tài liệu màn của phân hệ: [design/screens/s1-account.md](../../design/screens/s1-account.md).
> Thư mục `demo/` và `screenshots/` cũ của sprint này **thay bởi `docs/specs/design/demo`**; giữ làm tham khảo, chưa xoá (chờ owner duyệt).

Thuộc: [Sprint 1](../index.md). Mockup bấm được: [demo/index.html](demo/index.html) (chọn thiết bị, sáng/tối, màn ở thanh trên cùng).

Link mở thẳng 1 màn: `demo/index.html#/<route>?d=desktop|tablet|mobile`.

| # | Màn | Link trong demo | Có gì | Chức năng |
| --- | --- | --- | --- | --- |
| 1 | Khung IELTS | `#/ielts/dashboard` | Menu 8 mục, dải tab nhóm, header | [F1](../F1-app-shell.md) |
| 2 | Khung TOEIC | `#/toeic/dashboard` | Menu 7 mục | [F1](../F1-app-shell.md) |
| 3 | Menu điện thoại / tablet | `#/ielts/dashboard?menu=1` | Tablet: ☰ mở menu trái. Điện thoại: thanh tab dưới + "Thêm" mở hộp thoại đủ mục | [F1](../F1-app-shell.md) |
| 4 | Sắp có | `#/ielts/mock-tests` | "Sắp có" + "Tính năng này đang được xây dựng." | [F1](../F1-app-shell.md) |
| 5 | Cài đặt | `#/settings` | 6 thẻ: Mục tiêu IELTS, Mục tiêu TOEIC (thẻ của chương trình đang chọn đứng trước), Học tập & nhắc nhở, Giao diện, AI, Làm lại kiểm tra đầu vào | [F2](../F2-settings.md) |
| 6 | Tài khoản | `#/account` | Email, đổi mật khẩu | [F2](../F2-settings.md) |
| 7 | Màu tối | mọi màn | Cài đặt → Giao diện → Chế độ màu (hoặc ô "Màu" ở thanh công cụ demo) | [F1](../F1-app-shell.md) |
| 8 | Toast huy hiệu | nút "Nhận huy hiệu" | "Huy hiệu mới: Chuỗi 3 ngày" + "+10 XP" | [F3](../F3-progress-xp-streak.md) |
| 9 | Đăng nhập | `#/login` | Email, mật khẩu, link Đăng ký / Quên mật khẩu | [F6](../F6-auth.md) |
| 10 | Đăng ký | `#/signup` | Email, mật khẩu, nhập lại → "Kiểm tra email" | [F6](../F6-auth.md) |
| 11 | Quên mật khẩu | `#/forgot` | Email → "Kiểm tra email" → Đặt mật khẩu mới | [F6](../F6-auth.md) |
| 12 | Khảo sát 10 bước | `#/onboarding/1` … `/10` | Thanh bước, 1 câu mỗi bước, cảnh báo ở bước 9 | [F7](../F7-onboarding-survey.md) |
| 13 | Điều khoản sử dụng | `#/terms` | 14 mục, công khai | [F6](../F6-auth.md) |
| 14 | Chính sách bảo mật | `#/privacy` | 13 mục, công khai | [F6](../F6-auth.md) |

Màn #10 Đăng ký có thêm 2 ô tick (đồng ý bắt buộc, giọng nói tuỳ chọn). Màn #6 Tài khoản có thẻ "Quyền của bạn".

- Lỗi form: dòng chữ đỏ nhỏ dưới ô. Báo thành công: toast góc dưới phải, tự ẩn 4 giây.
- Giao diện chỉ hiện chữ cho người học: không có tên biến, file, lệnh, model AI, bảng DB, số sprint.
- Mở menu tài khoản: bấm ảnh đại diện ở header (Tài khoản · Cài đặt · Đăng xuất). Không có icon ⚙ ở nơi khác.
- Thiết bị "Máy tính" trong demo chiếm full cửa sổ trình duyệt.
- Điện thoại: Cài đặt, Tài khoản dạng danh sách nhóm; bấm 1 dòng → hộp thoại giữa màn để sửa, lưu ngay. Máy tính/tablet: thẻ + nút Lưu.
- Mọi ô chọn là ô chọn tự vẽ (máy tính/tablet: thả xuống; điện thoại: hộp thoại giữa màn). Giờ nhắc tự nhập `HH:MM`.
