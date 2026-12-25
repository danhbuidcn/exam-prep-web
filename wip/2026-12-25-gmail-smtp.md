# Gửi thư mã thẳng từ Gmail thay Brevo

Nhánh: wip/gmail-smtp

## Input
Owner (2026-12-25): "thư mã vào Promotions => tìm cách cho nó vào thư chính", rồi chọn: "gửi thẳng từ Gmail danhpoutch đi".

## Context
- Lý do: Brevo thay địa chỉ gửi gmail.com bằng địa chỉ của họ. Gmail tự xếp tab, không cam kết 100% vào Primary.
- Mã: `/home/thuongbv/Documents/Projects/laboratory/ENV/Exam Prep Web/gmail.env` (`GMAIL_SMTP_HOST/PORT/LOGIN`, `GMAIL_APP_PASSWORD`; bỏ dấu cách trong mã khi đọc). Đọc bằng script; KHÔNG in mã ra chat, log, wip, git, /tmp, tham số lệnh. Mã này mở được cả hộp thư: chỉ dùng để gửi thư, KHÔNG đọc hộp thư (IMAP/POP).
- Supabase PROD (`lhgpruivqpxfnmqixtoc`): chỉ PATCH 6 trường `smtp_host, smtp_port, smtp_user, smtp_pass, smtp_admin_email, smtp_sender_name` (`danhpoutch@gmail.com`, tên "Exam Prep"). Không đổi mẫu thư, hạn mã, giới hạn, trường khác. Token quản trị lấy như plan `2026-12-25-brevo-smtp.md`.
- Lùi lại = đặt lại SMTP Brevo từ `brevo.env` cùng thư mục. Giữ nguyên `brevo.env` và khoá Brevo.
- Thư thử chỉ gửi tới `danhpoutch@gmail.com` (tự gửi cho mình → KHÔNG kết luận được về tab Primary; ghi rõ). Không tạo tài khoản, không đổi mật khẩu ai.
- Lỗi đăng nhập 535 → DỪNG, chưa đổi Supabase, ghi Handoff nguyên câu lỗi (che mã).
- Không sửa code, giao diện. Không deploy web. Cỡ: S.

Lịch: devops → security

## Mục: Đổi SMTP
Vai: devops
Deploy: có — owner (2026-12-25): "gửi thẳng từ Gmail danhpoutch đi": 6 trường SMTP của Supabase PROD.
- [x] Đăng nhập SMTP Gmail + gửi 1 thư thử, máy chủ nhận (250)
- [x] Đổi 6 trường SMTP Supabase PROD, đọc lại để kiểm (che mã); hỏng → trả về Brevo
- [x] Ghi vào `docs/decisions.md`: gửi thư từ Gmail, lý do, hạn mức, cách lùi; ghi Kết quả

### Kết quả
- Đăng nhập `smtp.gmail.com:587` STARTTLS: 235 OK. Thư thử gửi tới `danhpoutch@gmail.com`: máy chủ nhận (không lỗi). Tự gửi cho mình → chưa biết thư vào tab Primary hay không; owner cần xem hộp thư.
- Supabase PROD đã PATCH 6 trường. Cũ: `smtp-relay.brevo.com:587`, user Brevo. Đọc lại: `smtp.gmail.com`, 587, user và admin email `danhpoutch@gmail.com`, tên "Exam Prep", `smtp_pass` có giá trị (che). `mailer_otp_exp=3600`, `smtp_max_frequency=60`, `rate_limit_email_sent=2` không đổi.
- Lùi lại: đặt 6 trường từ `brevo.env`. Mã không in ra đâu cả, không ghi file tạm.
- Ghi vào `docs/decisions.md`.
- Quyết định tự chọn: không đọc hộp thư (theo plan). Không push (quy tắc "không push" của plan đặt sau); runner hoàn tất nhánh.
- Kinh nghiệm: không có gì mới. Đã dọn: không có process, file tạm.

## Mục: Rà bảo mật
Vai: security
Phụ thuộc cứng: Đổi SMTP
- [x] Mã không có trong git, wip, log worker, /tmp; `gmail.env` quyền 600; chỉ 6 trường SMTP đổi

### Kết quả
- Quét mã ứng dụng (script đọc `gmail.env`, không in mã; thử cả dạng có và không có dấu cách): 0 file trong git (`git ls-files`), 0 trong `wip/ docs/ .superpowers/ ai_logs/`, 0 trong `/tmp`, 0 trong lịch sử git (`git log --all -S`).
- `gmail.env`: quyền 600, chủ `thuongbv`.
- Nhánh so với `main` chỉ đổi `docs/decisions.md` (+1 dòng) và 2 file `wip/`; không sửa code. Dòng decisions không chứa mã.
- Chỉ 6 trường SMTP đổi: dựa vào Kết quả của mục Đổi SMTP (đọc lại trường khác `mailer_otp_exp=3600`, `smtp_max_frequency=60`, `rate_limit_email_sent=2` không đổi). Chưa tự đọc lại Supabase (cần token quản trị; ngoài phạm vi rà này).
- Lưu ý: mã này mở được cả hộp thư; owner nên thu hồi khi không dùng nữa.
- Kinh nghiệm: không có gì mới. Đã dọn: không có process, file tạm.

### MR
Title: docs: send auth mail from Gmail SMTP instead of Brevo

Summary
- Supabase PROD SMTP đổi từ Brevo sang `smtp.gmail.com:587` (6 trường SMTP); thư mã gửi từ chính Gmail để tăng khả năng vào tab Primary.
- Ghi quyết định, hạn mức (~500 thư/ngày) và cách lùi vào `docs/decisions.md`.

Impact
- Chỉ docs/wip đổi trong git; không đổi code, giao diện, deploy web.
- Cấu hình Supabase PROD đã đổi ngoài git; lùi lại bằng cách đặt 6 trường từ `brevo.env`.

Note
- Test: gửi 1 thư thử, máy chủ nhận. Chưa biết tab Primary (tự gửi cho mình): owner xem hộp thư.
- Rà bảo mật: mã không có trong git, wip, /tmp, lịch sử; `gmail.env` quyền 600.
