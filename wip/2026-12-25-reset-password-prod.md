# Đưa quên mật khẩu lên web thật

Phụ thuộc cứng: 2026-12-25-reset-password-code.md, 2026-12-25-brevo-smtp.md

Nhánh: wip/reset-password-prod

## Input
Owner (2026-12-25): "duyệt mẫu … làm luôn đi" (đã được báo: duyệt xong thì đưa lên web thật, không cần cài lại app).

Owner duyệt: 2026-12-25 10:15 "duyệt mẫu, rút gọn chữ báo sai mã, làm luôn đi" — gồm mẫu thư ở ảnh 09.

## Context
- `git merge origin/main` trước. Chỉ làm khi 2 plan phụ thuộc đã gộp và QA local kết luận đạt.
- Thứ tự: sao lưu cấu hình Auth hiện tại (che khoá) → `db push` nếu có migration (`docs/release.md` bước 2; chỉ migration của plan này, có cái khác → DỪNG) → deploy web (`apps/web/scripts/deploy.sh`, worktree sạch) → đổi mẫu thư "Reset password" trên Supabase PROD. Không đổi mẫu thư khác. Giữ `APP_ONLY=1`.
- Lỗi → trả mẫu thư cũ + Vercel rollback; ghi rõ.
- Thử thư thật: chỉ gửi tới `danhpoutch@gmail.com`, và chỉ khi địa chỉ đó đã có tài khoản trong app; không tạo tài khoản, KHÔNG đổi mật khẩu của tài khoản thật. Chưa có → ghi "chưa kiểm" + bước owner thử.
- Không build APK. Cỡ: S.

Lịch: devops → qa

## Mục: Đưa lên
Vai: devops
Deploy: có — owner (2026-12-25): "làm luôn đi": migration của plan, web PROD, mẫu thư "Reset password".
- [x] Sao lưu cấu hình, `db push` (nếu có), deploy web, đổi mẫu thư
- [x] Kiểm: có dấu app `/forgot` 200, `/login` 200; trình duyệt `/login` 403, `/terms` 200; đọc lại mẫu thư và SMTP (che khoá)
- [x] Ghi link deploy + lệnh lùi lại

### Kết quả
- Đã lên PROD 2026-12-25: `db push` đúng 1 migration `20261225100001_reset_password_code.sql` (dry-run sau đó: không còn migration chờ); web deploy từ commit `1ea187d3` (= `origin/main` + docs wip): https://exam-prep-one-phi.vercel.app (deployment `exam-prep-1gx20sp3u-exam-prep11`); mẫu thư "Reset password" đổi theo `supabase/templates/recovery.html`, tiêu đề "Mã đặt lại mật khẩu Exam Prep".
- Kiểm: có dấu app `/forgot` 200 (có chữ "Gửi mã"), `/login` 200, `/terms` 200; trình duyệt thường `/login` 403, `/forgot` 403, `/terms` 200. Đọc lại Supabase: mẫu thư khớp file, có `.Token`, không có `ConfirmationURL`; SMTP vẫn Brevo, người gửi `danhpoutch@gmail.com`, `smtp_pass` có giá trị (che). Chỉ 2 trường recovery đổi (cờ `*_custom_contents` tự lật theo). Mẫu thư khác không đổi. `APP_ONLY=1` giữ.
- Lùi lại: (1) mẫu thư: PATCH `/v1/projects/lhgpruivqpxfnmqixtoc/config/auth` với `mailer_subjects_recovery`="Reset your password" và `mailer_templates_recovery_content` = bản cũ (có link `{{ .ConfirmationURL }}`: `<h2>Reset your password</h2><p>We received a request to reset your password. Follow the link below to choose a new one.</p><p><a href="{{ .ConfirmationURL }}">Reset password</a></p><p>If you didn't request this, you can safely ignore this email.</p>`); (2) web: Vercel › Deployments › Instant Rollback về bản trước (hoặc `vercel rollback`). Migration thêm bảng/hàm mới, code cũ không dùng, không cần lùi.
- Chưa kiểm: gửi thư thật (việc của mục Kiểm PROD).
- Quyết định tự chọn: dùng `origin/main` đã gộp 2 plan phụ thuộc (QA local ĐẠT); không bump version, không build APK (theo plan).
- Kinh nghiệm: không có gì mới.
- Đã dọn: xoá `apps/web/.env.local` chép vào worktree và `/tmp/ep-prod` (sau commit).

## Mục: Kiểm PROD
Vai: qa
Phụ thuộc cứng: Đưa lên
- [ ] Bấm "Gửi mã" với email không có tài khoản và (nếu có) `danhpoutch@gmail.com`: câu báo giống nhau; Brevo ghi đã giao thư, thư chỉ có mã, không link
- [ ] Mã sai → "Mã chưa đúng."; phần chỉ owner thử được → ghi "chưa kiểm" + các bước. Kết luận

### Kết quả

### MR
