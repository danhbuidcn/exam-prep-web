# Mockup quên mật khẩu ngay trong app (mã gửi qua email)

Nhánh: wip/reset-password-mockup

## Input
Owner (2026-12-25): "có thể làm trang quên mật khẩu ở mobile để gửi mật khẩu mới về mail … lưu ý làm sao để không lộ thông tin".

## Context
- Đội đề xuất thay "gửi mật khẩu mới" bằng "gửi mã dùng 1 lần": mật khẩu nằm trong email là lộ nếu ai đọc được hộp thư; và ai gõ email của người khác cũng làm mất mật khẩu của họ. Mã hết hạn thì vô hại, mật khẩu cũ vẫn dùng được tới khi nhập đúng mã. **Chờ owner duyệt.**
- Luật owner 2026-12-25: không đổi thứ người dùng thấy khi chưa duyệt → plan này CHỈ mockup, không sửa `apps/`, `packages/`.
- Màn hiện có: `/forgot` (`apps/web/src/_pages/account/auth/ui/forgot-password-page.tsx`, `auth-form.tsx`), mockup `docs/specs/design/demo/js/screens/s1-account.js` (route `forgot`, `check-email`, `reset`). Dùng lại thành phần có sẵn, đúng phong cách màn đăng nhập, khổ 390×844.
- Các bước: (1) nhập email → "Gửi mã"; (2) nhập mã + mật khẩu mới + nhập lại (không có nút "Hiện", `taste.md`); (3) xong → vào app.
- Trạng thái: mã sai, mã hết hạn (10 phút), nhập sai quá nhiều lần, gửi lại sau 60 giây (đếm ngược), mất mạng. Câu báo giống hệt nhau dù email có tài khoản hay không.
- Kèm nội dung thư (tiêu đề + thân, vi): có mã, hạn dùng, câu "Không phải bạn yêu cầu thì bỏ qua thư này"; không có mật khẩu, không có link.
- Không deploy. Cỡ: S.

Lịch: designer

## Mục: Mockup
Vai: designer
- [ ] Vẽ 3 màn + các trạng thái lỗi trong mockup; mẫu thư
- [ ] Ảnh 390×844 vào `docs/reviews/2026-12-25-reset-password/` + `README.md` ghi từng ảnh là gì, chữ trên màn
- [ ] Tự kiểm: chữ không tràn, nút ≥ 44px, bàn phím không che nút chính

### Kết quả

### MR
