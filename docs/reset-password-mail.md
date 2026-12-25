# Thư mã đặt lại mật khẩu

Thư chứa mã 6 số, không có link. Mẫu: [recovery.html](../supabase/templates/recovery.html) (đúng ảnh 09 trong `docs/reviews/2026-12-25-reset-password/`).

- Local: `supabase/config.toml` đã trỏ tới mẫu; thư giả xem ở cổng `54424` (`[local_smtp]`).
- PROD: gọi Management API `PATCH /v1/projects/<ref>/config/auth` với `mailer_subjects_recovery` = "Mã đặt lại mật khẩu Exam Prep" và `mailer_templates_recovery_content` = nội dung file mẫu.
- `otp_expiry` giữ 3600 (dùng chung với thư đăng ký). Hạn 10 phút do máy chủ app ép (hàm SQL `reset_attempt`).
