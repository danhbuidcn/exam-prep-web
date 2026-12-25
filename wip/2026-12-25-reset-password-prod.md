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
- [x] Bấm "Gửi mã" với email không có tài khoản và (nếu có) `danhpoutch@gmail.com`: câu báo giống nhau; Brevo ghi đã giao thư, thư chỉ có mã, không link
- [x] Mã sai → "Mã chưa đúng."; phần chỉ owner thử được → ghi "chưa kiểm" + các bước. Kết luận

### Kết quả
- Kiểm trên PROD (https://exam-prep-one-phi.vercel.app, trình duyệt headless có dấu app, 2026-12-25), đi đúng màn `/forgot`:
  - Email không có tài khoản (`qa-nobody-7431@example.com`) → bấm "Gửi mã" → sang màn "Nhập mã", câu báo: "Nếu email này có tài khoản, chúng tôi đã gửi mã 6 số tới … Mã dùng được trong 10 phút." Mất 1,9 giây (cố định ~1,5 giây cho mọi email, nên không lộ email có tài khoản hay không). ĐẠT.
  - Mã sai `123456` + mật khẩu mới hợp lệ → "Mã chưa đúng." (một dòng, theo yêu cầu rút gọn). ĐẠT.
  - Mẫu thư trong repo (`supabase/templates/recovery.html`): có `{{ .Token }}`, không có `ConfirmationURL` hay `href` → thư chỉ có mã, không link. Mẫu trên Supabase PROD khớp file (mục Đưa lên đã đọc lại).
- Chưa kiểm (cần owner), vì `danhpoutch@gmail.com` chưa có tài khoản trên PROD (đếm bằng truy vấn chỉ đọc: 4 tài khoản, 0 khớp) và plan cấm tạo tài khoản; tôi cũng không đăng nhập được Brevo:
  1. Thư thật tới hộp thư: câu báo giống nhau cho email có tài khoản, thư chỉ có mã 6 số, không link, người gửi đúng.
  2. Brevo ghi "đã giao" (Brevo › Transactional › Logs).
  3. Mã đúng → đổi mật khẩu → đăng nhập bằng mật khẩu mới; phiên cũ trên máy khác bị thoát.
  Bước thử: trong app đăng ký 1 tài khoản bằng email của owner → Đăng nhập → Quên mật khẩu → nhập email đó → "Gửi mã" → đọc mã trong thư → nhập mã + mật khẩu mới → đăng nhập lại. Ngoài ra: nhập sai mã 5 lần → báo khoá; bấm "Gửi lại mã" sau 60 giây.
- Kết luận: phần web/API trên PROD ĐẠT; đường thư thật CHƯA KIỂM, chưa được coi là đạt. Không có lỗi để báo DEV.
- Khách (customer-feedback): dòng khớp `exam-prep-web`/QA là yêu cầu "đường chính chưa chạy thật = KHÔNG ĐẠT": đáp ứng bằng cách ghi rõ đường thư thật chưa chạy, không báo đạt toàn bộ.
- Quyết định tự chọn: dùng trình duyệt headless + `playwright-core` cài tạm (không dùng MCP vì không kết nối); không gọi trực tiếp Supabase `/recover` (sẽ bỏ qua giới hạn của app).
- Kinh nghiệm: gọi server action bằng curl khó (mã hoá body của React); dùng trình duyệt headless thật nhanh hơn.
- Đã dọn: xoá `/tmp/qa-pw`, các file tạm trong `/tmp`; không còn tiến trình trình duyệt.

### MR
Title: docs(wip): record PROD check of reset password code
Summary
- Records the QA result on PROD for the "forgot password by 6-digit code" flow: unknown email gets the neutral message ("Nếu email này có tài khoản…") after ~1.9 s; wrong code shows "Mã chưa đúng."; the mail template has only `{{ .Token }}`, no link.
Impact
- Docs only (`wip/` plan and index row). No code, migration or PROD setting changed.
Note
- Tested with a headless browser against the PROD web. Real mail delivery, Brevo log and the successful reset were not tested: the only allowed test address has no account and creating accounts is out of scope. Hand-test steps are in the plan.
