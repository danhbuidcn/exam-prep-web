# Gửi thư của app qua Brevo

Nhánh: wip/brevo-smtp

## Input
Owner (2026-12-25): "lấy account danhpoutch@gmail.com đã đănh nhập bravo để gửi thông tin tài khoản về. lưu ý làm sao để không lộ thông tin. có thể mở playwright để thao tác …"; "hoặc là chép từ Văn Thượng sang".

## Context
- "bravo" = Brevo (https://app.brevo.com). Owner cho phép dùng bản chép profile Chrome "Văn Thượng" = `Profile 6`, cách C trong `/home/thuongbv/Documents/AI_coordinator/playbook/tools.md` dòng 37–44 (đọc trước; bắt buộc bỏ 2 cờ, KHÔNG mở `~/.config/google-chrome`). Chạy ẩn.
- Profile chưa có phiên Brevo nhưng có tài khoản Google `danhpoutch@gmail.com` (profile có 3 tài khoản: chọn ĐÚNG cái này) → "Sign in with Google" ở Brevo.
- Chỉ vào `app.brevo.com` / `login.brevo.com` và màn chọn tài khoản Google. Không mở Gmail hay trang khác, không xem danh bạ/chiến dịch.
- Dừng và ghi `Cần PO:` nếu: Google đòi mật khẩu/xác minh 2 bước; Brevo báo chưa có tài khoản (KHÔNG tự đăng ký); captcha; đòi trả tiền/số điện thoại; Brevo chưa cho gửi thư. Đường thay thế: owner chạy `bin/pw-login brevo https://app.brevo.com`.
- Tạo 1 khoá SMTP MỚI riêng tên `exam-prep-supabase`; không xoá/đổi khoá, người gửi, cài đặt có sẵn. Người gửi: `danhpoutch@gmail.com`, tên "Exam Prep" (đã xác minh thì dùng lại).
- Khoá chỉ nằm ở 2 nơi: Supabase PROD (project `exam-prep`) và `/home/thuongbv/Documents/Projects/laboratory/ENV/Exam Prep Web/brevo.env` (quyền 600). KHÔNG ghi vào repo, wip, log, ảnh chụp, tham số dòng lệnh (dùng file/stdin). Không chụp màn lúc khoá đang hiện.
- Supabase PROD › Auth › SMTP qua Management API (cách lấy token: `docs/release.md`). Ghi lại cấu hình cũ trước khi đổi (che khoá) + lệnh lùi lại. CHỈ đổi các trường SMTP; KHÔNG đổi mẫu thư, thời hạn mã, giới hạn đăng nhập (chờ owner duyệt mockup, plan `reset-password-mockup`).
- Gửi thử: chỉ tới `danhpoutch@gmail.com`. Không tạo người dùng, không gửi cho ai khác.
- Đọc giới hạn gói Brevo (số thư/ngày) và cảnh báo khi người gửi là địa chỉ gmail.com (dễ vào Spam) → ghi vào Kết quả.
- Cỡ: M.

Lịch: devops → security

## Mục: Nối Brevo
Vai: devops
Deploy: có — owner (2026-12-25) cho dùng tài khoản Brevo để gửi thư: chỉ các trường SMTP của Supabase PROD.
- [ ] Chép profile, đăng nhập Brevo, tạo khoá SMTP, lưu vào `brevo.env` (600)
- [ ] Gửi 1 thư thử thẳng qua SMTP tới `danhpoutch@gmail.com`; Brevo ghi trạng thái đã giao
- [ ] Ghi cấu hình cũ, đặt SMTP cho Supabase PROD, đọc lại để kiểm (che khoá); hỏng → trả cấu hình cũ
- [x] Đóng trình duyệt; xoá bản chép profile mình vừa tạo; ghi Kết quả (đã xoá; các bước 1–3 chưa làm, xem Handoff)

### Handoff
Cần PO: Google đòi xác minh `danhpoutch@gmail.com` trên điện thoại ("Verify it's you", bấm Yes trên Galaxy A55 5G rồi chọn số). Worker không làm được → dừng, đúng luật plan. Brevo chưa có phiên đăng nhập sẵn trong profile.
- Bước tiếp: owner chạy `bin/pw-login brevo https://app.brevo.com` (đăng nhập Google, xác minh điện thoại, đóng cửa sổ) rồi chạy lại mục này với `Đăng nhập: brevo`.
- Chưa làm: tạo khoá SMTP, `brevo.env`, thư thử, đổi SMTP Supabase PROD. Supabase PROD chưa bị đổi gì.
- Token Supabase (`SUPABASE_ACCESS_TOKEN`) nằm trong `ENV/Exam Prep Web/web/.env.local`; project ref `lhgpruivqpxfnmqixtoc`.

### Kết quả
- Chép profile "Văn Thượng" (Profile 6) bằng `bin/pw-profile-copy` bị treo ở file SQLite `Account Web Data` khi Chrome đang chạy. Tôi chép bằng `rsync` (bỏ cache, Extensions) vào `state/pw/profile-van-thuong`. Cookie hợp lệ, nhưng Brevo chưa có phiên → hiện trang đăng nhập.
- "Se connecter avec Google" → chọn đúng `danhpoutch@gmail.com` → Google đòi xác minh điện thoại → dừng.
- Kinh nghiệm: `pw-profile-copy` có thể treo vì `sqlite3.backup` khi Chrome mở; dùng `rsync` thay thế.
- Đã dọn: xoá `state/pw/profile-van-thuong`, `/tmp/ep-brevo-smtp-noi-brevo`; không còn tiến trình trình duyệt.

## Mục: Rà bảo mật
Vai: security
Phụ thuộc cứng: Nối Brevo
- [ ] Khoá không có trong git, wip, log worker, ảnh, /tmp; `brevo.env` quyền 600; bản chép profile đã xoá
- [ ] Soát thiết kế "mã 1 lần": độ dài mã, hạn 10 phút, giới hạn số lần nhập/gửi, câu báo không để lộ email có tài khoản, đổi mật khẩu xong đăng xuất phiên cũ; ghi yêu cầu cho plan code

### Kết quả

### MR
