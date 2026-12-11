# Mở đăng ký + hiện mật khẩu + đăng nhập Google

## Handoff
- 2026-12-11: web (63ff7f2d) + migration đã lên PROD; PROD đã mở đăng ký + tự xác nhận email; thử đăng ký thật trên PROD có phiên đăng nhập ngay (đã xoá user tạm). Google đã bật PROD, app Google "En production". Còn: owner thử đăng nhập Google; nên đổi Client Secret (đã dán trong chat); mobile tạm dừng.
- Mobile tạm dừng theo owner ("chưa cần làm mobile"): code đã viết nằm trong `git stash` "mobile: show-password + Google sign-in (paused, owner 2026-12-08)".
- Bước kế: owner duyệt quyền → PATCH auth PROD (`disable_signup=false`, `mailer_autoconfirm=true`) → `npx supabase db push` → deploy web trong worktree sạch (docs/release.md).
- Google: chờ owner tạo OAuth Client trong Google Cloud, rồi bật provider Google ở Supabase (nút tự hiện).
- Ý mới của owner (việc sau): mobile thiết kế lại icon, font giống web responsive.

### Input
Owner 2026-12-08: "cho phép đăng kí tài khoản. cho phép xem mật khẩu đã nhập. cho đăng nhập bằng gg account. ngoài ra fix các lỗi giao diện."

### Context
- PROD Supabase đang `disable_signup = true` (quyết định 2026-11-04 "Tắt tự đăng ký"), `mailer_autoconfirm = false`, Google tắt.
- Màn đăng ký web/mobile đã có sẵn; chỉ bị chặn ở Supabase.
- Email miễn phí của Supabase gửi rất ít thư/giờ → bật tự xác nhận email để người mới vào ngay.
- Google cần Client ID/Secret tạo trong Google Cloud của owner (Claude không tạo được).
- Đăng ký Google không mang metadata đồng ý → trigger DB coi đăng nhập Google là đồng ý Điều khoản (có dòng chữ báo dưới nút).

### Output
Người lạ tự tạo tài khoản; ô mật khẩu có nút con mắt; nút "Tiếp tục với Google" tự hiện khi owner bật Google.

### Plan
- [x] Web: ô mật khẩu có nút con mắt (đăng nhập, đăng ký; đổi mật khẩu đã có ô "Hiện mật khẩu")
- [x] Web: nút Google (`signInWithGoogle` + `/auth/callback`), tự hiện khi Supabase bật Google (`lib/auth/google-enabled.ts`); 16 test auth qua
- [x] Migration `20261208100001_oauth_signup_consent.sql`: Google → ghi đồng ý Điều khoản + tên hiển thị từ Google; thử local OK
- [-] Mobile: tạm dừng theo owner; code trong `git stash`
- [x] PROD: `disable_signup=false`, `mailer_autoconfirm=true` → API trả đúng; thử đăng ký PROD có phiên ngay. Bỏ `examprep://**` vì mobile tạm dừng
- [x] Cập nhật docs/decisions.md (dòng 2026-12-11)
- [x] Test + deploy web + migration: verify xanh (web 192, core 557, api 97), deploy PROD READY, `/signup` 200, migration `oauth_signup_consent` đã có trên PROD (deploy.sh kiểm)
- [ ] Lỗi giao diện: chờ owner nói rõ màn/lỗi
- [x] Google: owner tạo OAuth Client (dự án Google Cloud `exam-prep-517413`, client `exam-prep-web`) → bật provider Google ở Supabase PROD; `/login` PROD hiện "Tiếp tục với Google", authorize chuyển 302 sang accounts.google.com
- [x] Google Auth Platform: Branding có trang chủ, `/privacy`, `/terms`; Audience → Publish → "En production", Google không đòi xác minh

### Kết quả
