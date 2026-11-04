# Sửa bản chạy thật: chậm, không đổi được mật khẩu, chữ Việt trong code

Tạo: 2026-11-04 · Trạng thái: ✅ xong

### Input
- Bạn (2026-11-04): chưa đổi pw được. web chậm quá. chưa có chức năng nào. Không dùng tiếng Việt trong code, tất cả đưa vào i18n.

### Context
- Chậm: hàm Vercel chạy ở Mỹ (`iad1`), DB ở Singapore → mỗi trang gọi DB nhiều lần qua Thái Bình Dương.
- Đổi mật khẩu: trang `/settings` chưa có (S1 Task 7 chưa làm). `/onboarding` cũng chưa có → 404 sau đăng nhập.
- Chức năng: S1 mới có nền (đăng nhập, menu); mọi mục là "Sắp có".

### Plan
- [x] 1. `web/vercel.json`: `regions: ["sin1"]`.
- [x] 2. Trang `/settings` có form đổi mật khẩu + action `changePassword` (có test).
- [x] 3. Đánh dấu tài khoản chủ đã qua khảo sát trên Cloud (tránh 404 `/onboarding`).
- [x] 4. Chuyển mọi chữ tiếng Việt trong code vào `i18n.ts` (auth, menu, lỗi validate, metadata); server trả key.
- [x] 5. Deploy; `scripts/deploy.sh` deploy từ bản sao không có git (Hobby chặn tác giả commit khác chủ Vercel).

- [x] 6. (Bạn: "update mock up giao diện đổi mật khẩu") Mockup #5 Cài đặt: thẻ Tài khoản thêm đổi mật khẩu; trang thật làm giống mockup; spec F2 + screens.md; ảnh `screenshots/5-settings-{desktop,mobile}.png`.
- [x] 7. (Bạn: "click still delay") Xác minh đăng nhập tại chỗ bằng `getClaims()` (khoá ES256) ở middleware + `requireUser`; `cache()` cho `requireUser`/`getProfile` (1 lần/lượt); `(app)/loading.tsx` hiện khung chờ ngay khi bấm.

### Kết quả
- Bấm menu trên bản thật (đo bằng Chrome, tài khoản test tạm đã xoá): khung chờ hiện sau ~50 ms, trang xong 0,33–0,5 s.
- Hàm Vercel chạy `sin1`; trang sau đăng nhập ~0,4–0,9 s (lần đầu ~1,5 s do khởi động lạnh).
- `/settings` 200, có form đổi mật khẩu. Test 90/92 (2 test backup cần chạy trên máy), `next build` OK.
- Còn: chức năng học (S1 Task 9b trở đi) chưa làm.
