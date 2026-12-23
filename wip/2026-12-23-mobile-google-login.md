# APK: đăng nhập Google chọn được tài khoản có sẵn trên điện thoại

## Input
Owner (2026-12-23), ảnh màn "Đăng nhập bằng Google" trong APK: "khi đăng nhập bằng gg thì bắt nhập tài khoản gg thay vì chọn tài khoản có sẵn ở máy mobile". Chọn **A**: đưa vào release v0.7.0.

## Context
- Nguyên nhân: APK là WebView; `apps/mobile/src/features/web/navigation.ts:1-9` giữ `accounts.google.com` + `*.supabase.co` trong WebView (giả UA Chrome) → WebView không thấy tài khoản Google của máy.
- Hướng PM/đội chọn: bấm Google trong APK → mở trang đăng nhập Google bằng Chrome của máy (Custom Tab, `expo-web-browser` `openAuthSessionAsync`) → Chrome hiện tài khoản có sẵn → quay về app bằng deep link (scheme `examprep`, `apps/mobile/app.config.ts:7`) → WebView mở `/auth/callback?code=…` để đổi code lấy phiên (mã PKCE nằm trong cookie của WebView, nên bước đổi code phải chạy trong WebView). Mobile-dev được đổi chi tiết nếu có cách gọn hơn, ghi lý do.
- KHÔNG dùng Google Sign-In native (cần SHA-1 của khoá ký thật, owner chưa có khoá).
- Web trên trình duyệt: hành vi giữ nguyên. Đăng nhập email/mật khẩu trong APK: giữ nguyên.
- Supabase PROD: nếu cần thêm URL chuyển hướng (vd `examprep://auth/callback`) vào Auth › Redirect URLs → làm qua Management API bằng `SUPABASE_ACCESS_TOKEN` trong `apps/web/.env.local`, chỉ THÊM, không xoá/sửa URL cũ; ghi URL đã thêm vào `### Kết quả`. Không in token.
- Không deploy, không build APK ở đây — release v0.7.0 làm ([release-v0.7.0](2026-12-23-release-v0.7.0.md)).
- Cỡ: M.

Lịch: mobile-dev → tech-lead → qa

## Mục: Làm
Vai: mobile-dev
- [ ] APK: nút Google mở Chrome Custom Tab, quay lại app bằng deep link, WebView hoàn tất đăng nhập; huỷ giữa chừng → về màn đăng nhập, không treo
- [ ] Thêm redirect URL trên Supabase PROD nếu cần (chỉ thêm) + `supabase/config.toml` cho local
- [ ] Test đơn vị (chặn URL Google, xử lý deep link, huỷ) + tsc + lint xanh; ghi quyết định vào `docs/decisions.md`

## Mục: Duyệt kỹ thuật
Vai: tech-lead
Phụ thuộc: Làm
- [ ] Rà diff: không lộ code/token ra log, deep link chỉ nhận đúng đường `auth/callback` của app, web không đổi hành vi, Supabase chỉ thêm URL
- [ ] Ghi lỗi tìm được + đã sửa vào `### Kết quả`

## Mục: Kiểm thử
Vai: qa
Phụ thuộc: Duyệt kỹ thuật
- [ ] Build APK debug ở máy, chạy trên máy ảo Android (có tài khoản Google nếu được) hoặc kiểm bằng test: luồng mở Chrome → quay lại → vào app; huỷ; đăng nhập email vẫn chạy; web trên trình duyệt vẫn đăng nhập Google được
- [ ] Ghi kết quả + ảnh vào `### Kết quả`; phần không kiểm được trên máy ảo → ghi rõ để owner thử trên điện thoại sau release
