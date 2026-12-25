# Gửi thư của app qua Brevo

Nhánh: wip/brevo-smtp

## Input
Owner (2026-12-25): "lấy account danhpoutch@gmail.com đã đănh nhập bravo để gửi thông tin tài khoản về. lưu ý làm sao để không lộ thông tin. có thể mở playwright để thao tác …"; "hoặc là chép từ Văn Thượng sang".

## Context
- "bravo" = Brevo (https://app.brevo.com). Owner cho phép dùng bản chép profile Chrome "Văn Thượng" = `Profile 6`, cách C trong `/home/thuongbv/Documents/AI_coordinator/playbook/tools.md` dòng 37–44 (đọc trước; bắt buộc bỏ 2 cờ, KHÔNG mở `~/.config/google-chrome`). Chạy ẩn.
- **Cập nhật 10:26:** owner đã tự đăng nhập Brevo trong Chrome "Văn Thượng" → chép lại profile là có phiên, KHÔNG cần bấm Google nữa. `bin/pw-profile-copy` treo khi Chrome đang mở → dùng `rsync` (bỏ cache, Extensions; quyền 700) như lần 1. Không vào được → dùng phiên dự phòng `/home/thuongbv/Documents/AI_coordinator/state/pw/brevo.json` (`storageState`). Cả hai không được → dừng, báo, không thử đăng nhập Google. Đúng tài khoản `danhpoutch@gmail.com` mới làm tiếp. Không đóng/đụng Chrome owner đang mở. Token Supabase: `ENV/Exam Prep Web/web/.env.local`.
- (Lần 1) Profile chưa có phiên Brevo nhưng có tài khoản Google `danhpoutch@gmail.com` (profile có 3 tài khoản: chọn ĐÚNG cái này) → "Sign in with Google" ở Brevo.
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
- [ ] Đóng trình duyệt; xoá bản chép profile mình vừa tạo; ghi Kết quả

### Kết quả
- Chép profile "Văn Thượng" (Profile 6) bằng `bin/pw-profile-copy` bị treo ở file SQLite `Account Web Data` khi Chrome đang chạy. Tôi chép bằng `rsync` (bỏ cache, Extensions) vào `state/pw/profile-van-thuong`. Cookie hợp lệ, nhưng Brevo chưa có phiên → hiện trang đăng nhập.
- "Se connecter avec Google" → chọn đúng `danhpoutch@gmail.com` → Google đòi xác minh điện thoại → dừng.
- Kinh nghiệm: `pw-profile-copy` có thể treo vì `sqlite3.backup` khi Chrome mở; dùng `rsync` thay thế.
- Đã dọn: xoá `state/pw/profile-van-thuong`, `/tmp/ep-brevo-smtp-noi-brevo`; không còn tiến trình trình duyệt.

### Handoff
Lần chạy lại (2026-12-25): chép lại Profile 6 bằng `rsync` (xong, 243 MB) và mở Brevo ẩn → vẫn về `login.brevo.com` (chưa có phiên). Thử tiếp `state/pw/brevo.json` → cũng về trang đăng nhập (phiên hết hạn). Theo plan: dừng, không đăng nhập Google. Chưa làm bước 1–4; chưa đụng Supabase.
- Cần owner: chạy `bin/pw-login brevo https://app.brevo.com`, đăng nhập `danhpoutch@gmail.com`, đóng cửa sổ (ghi đè `state/pw/brevo.json`). Nếu đã đăng nhập trong Chrome "Văn Thượng" nhưng vẫn không thấy phiên: có thể cookie Brevo chưa ghi xuống đĩa — đóng hẳn tab Brevo rồi chạy lại.
- Bước tiếp: chạy lại worker này; bước 1 làm từ `brevo.json` mới.
- Đã dọn: xoá bản chép profile và `/tmp/ep-brevo-smtp-noi-brevo`; không còn tiến trình.

## Mục: Rà bảo mật
Vai: security
Phụ thuộc cứng: Nối Brevo
- [ ] Khoá không có trong git, wip, log worker, ảnh, /tmp; `brevo.env` quyền 600; bản chép profile đã xoá
- [ ] Soát thiết kế "mã 1 lần": độ dài mã, hạn 10 phút, giới hạn số lần nhập/gửi, câu báo không để lộ email có tài khoản, đổi mật khẩu xong đăng xuất phiên cũ; ghi yêu cầu cho plan code

### Kết quả

### MR
