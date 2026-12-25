# Mockup quên mật khẩu bằng mã (2026-12-25)

Chờ owner duyệt. Chưa sửa `apps/`, `packages/`. Mockup nằm ở `docs/specs/design/demo` (trang xem thử, không phải sản phẩm). Xem: mở `docs/specs/design/demo/index.html`, menu "Màn" mục 6, 9–12d. Mã mẫu đúng: `482917`.

Luồng: (1) nhập email → "Gửi mã"; (2) nhập mã + mật khẩu mới + nhập lại; (3) xong → "Vào app".
Câu báo ở bước 2 giống hệt dù email có tài khoản hay không. Ô mật khẩu không có nút "Hiện".

| Ảnh | Màn | Chữ chính trên màn |
| --- | --- | --- |
| `01-forgot-390.png` | Bước 1 | "Quên mật khẩu" · "Nhập email đăng ký. Chúng tôi gửi mã 6 số để đặt mật khẩu mới." · nút "Gửi mã" |
| `02-code-390.png` | Bước 2, mới vào | "Nhập mã" · "Nếu email này có tài khoản, chúng tôi đã gửi mã 6 số tới … Mã dùng được trong 10 phút." · "Mã 6 số", "Mật khẩu mới", "Nhập lại mật khẩu mới" · "Lưu mật khẩu" · "Xem thư mẫu" · "Gửi lại mã sau 48 giây" (đếm ngược từ 60) |
| `03-wrong-code-390.png` | Mã sai | "Mã chưa đúng. Còn 3 lần thử." |
| `04-expired-390.png` | Mã hết hạn (10 phút) | "Mã đã hết hạn. Bấm "Gửi lại mã" để nhận mã mới." · nút lưu bị khoá |
| `05-locked-390.png` | Sai quá nhiều lần | "Bạn đã nhập sai quá nhiều lần. Hãy gửi lại mã để nhận mã mới." · nút lưu bị khoá |
| `06-offline-390.png` | Mất mạng | "Không có mạng. Kiểm tra kết nối rồi thử lại." · nút "Thử lại" |
| `07-short-password-390.png` | Mật khẩu ngắn | "Mật khẩu phải có ít nhất 8 ký tự" |
| `08-done-390.png` | Bước 3 | "Đã đổi mật khẩu" · "Bạn đã đăng nhập. Vào học thôi." · nút "Vào app" |
| `09-sample-mail-390.png` | Thư mẫu (bấm "Xem thư mẫu") | Tiêu đề "Mã đặt lại mật khẩu Exam Prep" · "Mã của bạn: 482 917" · "Mã dùng được trong 10 phút, chỉ 1 lần…" · "Không phải bạn yêu cầu thì bỏ qua thư này. Mật khẩu hiện tại của bạn không đổi." Không có mật khẩu, không có link. |

Đã đổi trong demo: `js/screens/s1-account.js` (quên mật khẩu, nhập mã, thư mẫu, danh sách màn), `css/s1-account.css` (+3 dòng). Màn "Kiểm tra email" chỉ còn cho đăng ký.
