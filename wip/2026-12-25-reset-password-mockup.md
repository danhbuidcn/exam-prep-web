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
- [x] Vẽ 3 màn + các trạng thái lỗi trong mockup; mẫu thư
- [x] Ảnh 390×844 vào `docs/reviews/2026-12-25-reset-password/` + `README.md` ghi từng ảnh là gì, chữ trên màn
- [x] Tự kiểm: chữ không tràn, nút ≥ 44px, bàn phím không che nút chính

### Kết quả
- 3 bước + 6 trạng thái (mã sai, hết hạn, khoá, mất mạng, mật khẩu ngắn, gửi lại có đếm ngược) + thư mẫu, trong demo `s1-account.js`; ảnh + README ở `docs/reviews/2026-12-25-reset-password/`.
- Đo ở 390×844: nút/ô cao 48px (≥44), không tràn ngang trong khung thẻ. Bàn phím: chưa kiểm trên máy thật (khung cuộn được; chưa kiểm). Tay kiểm: mở trên điện thoại, bấm ô "Mật khẩu mới", xem nút "Lưu mật khẩu" có cuộn lên được.
- Quyết định tự chọn: bỏ nút "Hiện" ở ô mã/mật khẩu (taste.md); bỏ link trong thư; màn "Kiểm tra email (đặt lại)" bỏ vì dead code; mã mẫu cố định 482917.
- Nguồn tham khảo web: không dùng. Kinh nghiệm: không có gì mới. Đã dọn: tắt server http, đóng trình duyệt, xoá thư mục .playwright-mcp.
- Chưa làm (ngoài phạm vi, chờ owner duyệt): sửa `apps/`, gửi mã thật.

### MR
Title: docs(design): mockup of reset password by 6-digit email code

#### Summary
- Demo mockup (`docs/specs/design/demo`): forgot password now sends a one-time 6-digit code instead of a link; new "enter code + new password" screen, sample mail, states (wrong code, expired, locked, offline, short password, resend countdown 60s), done screen.
- 9 screenshots at 390x844 + README in `docs/reviews/2026-12-25-reset-password/`.

#### Impact
- Only the design demo and docs. No change in `apps/`, `packages/`, DB. Product UI untouched until the owner approves.

#### Note
- Tested in a browser at 390x844: all states render, buttons are 48px high, no horizontal overflow. Keyboard overlap not checked on a real phone.

