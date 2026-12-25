# Gửi thư của app qua Brevo

Nhánh: wip/brevo-smtp

## Input
Owner (2026-12-25): "lấy account danhpoutch@gmail.com đã đănh nhập bravo để gửi thông tin tài khoản về. lưu ý làm sao để không lộ thông tin. có thể mở playwright để thao tác …"; "hoặc là chép từ Văn Thượng sang".

## Context
- "bravo" = Brevo (https://app.brevo.com). Owner cho phép dùng bản chép profile Chrome "Văn Thượng" = `Profile 6`, cách C trong `/home/thuongbv/Documents/AI_coordinator/playbook/tools.md` dòng 37–44 (đọc trước; bắt buộc bỏ 2 cờ, KHÔNG mở `~/.config/google-chrome`). Chạy ẩn.
- **Tài khoản + khoá (owner, 2026-12-25), thắng mọi dòng dưới:** tài khoản Brevo dùng chung với dự án khác (login SMTP chung của tài khoản). Owner: "đây là key của dự án khác, bạn cần thay đổi để phù hợp với dự án này" → dự án này dùng KHOÁ RIÊNG tên `exam-prep-supabase`. Khoá trong `brevo.env` có đuôi `ZYwY` = khoá dự án khác → DỪNG, không dùng, không đổi, không xoá khoá đó.
  - Tên người gửi của dự án này: "Exam Prep" (đặt ở Supabase, không sửa người gửi trong Brevo). Hạn mức thư/ngày chung 2 dự án → ghi vào Kết quả.
- **CÁCH LÀM MỚI (2026-12-25 11h), thắng mọi dòng dưới về trình duyệt:** Google từ chối trình duyệt điều khiển tự động → KHÔNG mở trình duyệt, KHÔNG chép profile. Owner tự tạo khoá SMTP và tự xác minh người gửi, dán vào `/home/thuongbv/Documents/Projects/laboratory/ENV/Exam Prep Web/brevo.env` (`BREVO_SMTP_HOST/PORT/LOGIN/KEY`, `BREVO_SENDER`). Đọc file bằng script, không in giá trị khoá.
  - Thư thử lỗi "sender not valid"/"account not activated" → dừng, ghi `Cần PO:` đúng câu lỗi (đã che khoá). Trạng thái giao: dựa vào trả lời SMTP; không vào hộp thư.
- **Cập nhật mới nhất (owner, 2026-12-25), thắng mọi dòng cũ về tài khoản:** "đăng nhập bằng thuongbui99nd@gmail.com. nhưng mail gửi thư thì lấy danhpoutch@gmail.com".
  - Tài khoản Brevo = `thuongbui99nd@gmail.com`, owner vừa đăng nhập trong Chrome "Văn Thượng", đang ở `app.brevo.com/onboarding/goal` (tài khoản mới). Chép lại profile bằng `rsync`; vào được trang đó = có phiên.
  - Màn khởi tạo: mục tiêu chọn "Send emails from my app or website"; nền tảng cũ chọn mục "không có"; gói chọn Free. Hỏi số điện thoại, địa chỉ, thẻ, đồng ý điều khoản mới → KHÔNG điền, dừng, ghi `Cần PO:` đúng từng ô đang hỏi.
  - Người gửi = `danhpoutch@gmail.com`, tên "Exam Prep". Brevo gửi mã xác minh tới hộp thư đó: KHÔNG mở Gmail. Ghi dòng `CHỜ MÃ NGƯỜI GỬI` vào `/tmp/ep-brevo-need-code`, rồi chờ tối đa 20 phút file `/tmp/ep-brevo-sender-code` (coordinator ghi mã owner đưa); đọc xong xoá cả 2 file. Hết giờ → dừng, ghi `Cần PO:`.
  - Thư thử gửi tới `danhpoutch@gmail.com`. Ghi rõ người nhận thấy địa chỉ gửi nào (Brevo hay đổi địa chỉ gmail.com thành tên miền của họ).
- **Cập nhật 10:26 (cũ):** owner đã tự đăng nhập Brevo trong Chrome "Văn Thượng" → chép lại profile là có phiên, KHÔNG cần bấm Google nữa. `bin/pw-profile-copy` treo khi Chrome đang mở → dùng `rsync` (bỏ cache, Extensions; quyền 700) như lần 1. Không vào được → dùng phiên dự phòng `/home/thuongbv/Documents/AI_coordinator/state/pw/brevo.json` (`storageState`). Cả hai không được → dừng, báo, không thử đăng nhập Google. Không đóng/đụng Chrome owner đang mở. Token Supabase: `ENV/Exam Prep Web/web/.env.local`.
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
- [x] Đọc `brevo.env`: đủ 5 giá trị, quyền 600, đăng nhập SMTP được (host smtp-relay.brevo.com:587, STARTTLS, login ok; khoá dài 90, đuôi khác `ZYwY` = không phải khoá dự án khác)
- [x] Gửi 1 thư thử thẳng qua SMTP tới `danhpoutch@gmail.com`; máy chủ Brevo nhận thư (250) — `send_message` trả không lỗi
- [x] Ghi cấu hình cũ, đặt SMTP cho Supabase PROD, đọc lại để kiểm (che khoá); hỏng → trả cấu hình cũ
- [x] Kiểm không còn bản chép profile, file tạm; ghi Kết quả

### Kết quả (Nối Brevo, 2026-12-25)
- Làm theo "CÁCH LÀM MỚI": không mở trình duyệt, đọc `brevo.env` bằng script, không in khoá.
- Thư thử → `danhpoutch@gmail.com`: SMTP nhận (250). Người gửi `danhpoutch@gmail.com`, tên "Exam Prep". Chưa kiểm hộp thư (theo plan): chưa biết người nhận thấy địa chỉ nào và thư có vào Spam không.
- Supabase PROD (`exam-prep`): đã đặt `smtp_host`, `smtp_port=587`, `smtp_user`, `smtp_pass`, `smtp_admin_email`, `smtp_sender_name="Exam Prep"`. Đọc lại bằng Management API: khớp, `smtp_pass` có giá trị (che). Không đổi mẫu thư, hạn mã, giới hạn đăng nhập; `smtp_max_frequency` giữ 60.
- Cấu hình cũ: toàn bộ trường SMTP rỗng (dùng SMTP mặc định của Supabase). Lùi lại: `PATCH /v1/projects/lhgpruivqpxfnmqixtoc/config/auth` với 6 trường `smtp_host, smtp_port, smtp_user, smtp_pass, smtp_admin_email, smtp_sender_name` = `null`.
- Cảnh báo: người gửi là địa chỉ gmail.com → dễ vào Spam, Gmail/Yahoo có thể từ chối vì DMARC. Nên dùng tên miền riêng có SPF/DKIM. Hạn mức gói Free Brevo (khoảng 300 thư/ngày) dùng chung với dự án khác; chưa đọc con số thật trong Brevo (không mở trình duyệt).
- Đã dọn: xoá `/tmp/ep-smtp-old.json`, `/tmp/ep-brevo-*`; không còn bản chép profile, không có tiến trình nền. Khoá chỉ nằm trong `brevo.env` và Supabase.
- Kinh nghiệm: không có gì mới.

#### Lịch sử các lần trước (đã bỏ cách trình duyệt)
- Chép profile "Văn Thượng" (Profile 6) bằng `bin/pw-profile-copy` bị treo ở file SQLite `Account Web Data` khi Chrome đang chạy. Tôi chép bằng `rsync` (bỏ cache, Extensions) vào `state/pw/profile-van-thuong`. Cookie hợp lệ, nhưng Brevo chưa có phiên → hiện trang đăng nhập.
- "Se connecter avec Google" → chọn đúng `danhpoutch@gmail.com` → Google đòi xác minh điện thoại → dừng.
- Kinh nghiệm: `pw-profile-copy` có thể treo vì `sqlite3.backup` khi Chrome mở; dùng `rsync` thay thế.
- Đã dọn: xoá `state/pw/profile-van-thuong`, `/tmp/ep-brevo-smtp-noi-brevo`; không còn tiến trình trình duyệt.
- Lần 3 (2026-12-25): chép lại Profile 6 bằng `rsync`, mở `app.brevo.com` ẩn → vẫn về `login.brevo.com` (form email/mật khẩu). Chrome đang mở của owner chưa ghi phiên Brevo xuống đĩa, hoặc phiên chưa lưu. Không có `state/pw/brevo.json`. Không thử đăng nhập Google/mật khẩu (theo plan). Đã dọn bản chép và file tạm.

## Mục: Rà bảo mật
Vai: security
Phụ thuộc cứng: Nối Brevo
- [ ] Khoá không có trong git, wip, log worker, ảnh, /tmp; `brevo.env` quyền 600; bản chép profile đã xoá
- [ ] Soát thiết kế "mã 1 lần": độ dài mã, hạn 10 phút, giới hạn số lần nhập/gửi, câu báo không để lộ email có tài khoản, đổi mật khẩu xong đăng xuất phiên cũ; ghi yêu cầu cho plan code

### Kết quả

### MR
