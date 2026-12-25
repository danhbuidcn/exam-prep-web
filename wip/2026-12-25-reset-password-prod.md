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
- [ ] Sao lưu cấu hình, `db push` (nếu có), deploy web, đổi mẫu thư
- [ ] Kiểm: có dấu app `/forgot` 200, `/login` 200; trình duyệt `/login` 403, `/terms` 200; đọc lại mẫu thư và SMTP (che khoá)
- [ ] Ghi link deploy + lệnh lùi lại

### Kết quả

## Mục: Kiểm PROD
Vai: qa
Phụ thuộc cứng: Đưa lên
- [ ] Bấm "Gửi mã" với email không có tài khoản và (nếu có) `danhpoutch@gmail.com`: câu báo giống nhau; Brevo ghi đã giao thư, thư chỉ có mã, không link
- [ ] Mã sai → "Mã chưa đúng."; phần chỉ owner thử được → ghi "chưa kiểm" + các bước. Kết luận

### Kết quả

### MR
