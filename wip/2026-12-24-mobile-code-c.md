# Code app theo mockup — Nhóm C — Tôi, Thống kê, Thông báo, Tài khoản, Cài đặt

## Input
Owner (2026-12-24): "chạy song song nhiều worker cho nhanh. chỉ sửa mock up. tôi ok mock up mới sửa giao diện mobile" → owner: "khoảng trống nhiều, fix . ok tất cả mock up"

## Context
- Owner (2026-12-24) duyệt mockup: "ok tất cả mock up" → giờ sửa **code app** cho giống mockup điện thoại. Owner: "tắt web, không hỗ trợ web nữa, chỉ tập trung vào mobile" → chỉ làm khổ < 768px (APK 390×844); khổ máy tính không cần đẹp, chỉ không lỗi build. Quyết định ghi `docs/decisions.md` (2026-12-24).
- Chuẩn: mockup `docs/specs/design/demo/index.html#/<route>?d=mobile` (mở `file://`) + bảng thay đổi của nhóm `docs/reviews/2026-12-24-mockup-mobile/<nhóm>.md` (mỗi dòng = 1 việc phải làm trong code). Ảnh app cũ: `docs/reviews/2026-12-24-mobile/`. Góp ý owner gốc: `docs/reviews/2026-12-24-owner-mobile/`, chi tiết `wip/2026-12-24-owner-mobile-feedback.md` mục Context (gồm câu loa: giọng có sẵn của máy, kiểm trong WebView). 6 lỗi đã rà: `wip/2026-12-24-mobile-ui-fixes-2.md` mục "Rà lỗi".
- 5 nhóm chạy song song **chung 1 nhánh/worktree**: chỉ sửa file thuộc màn của nhóm mình; commit chỉ file của mình (`git commit -- <file>`), không commit file của nhóm khác. File khung chung (`apps/web/src/_app/shell/*`, layout `(app)`, `globals.css`, `features/tutor/*`) chỉ nhóm A sửa; nhóm khác cần → ghi `Cần nhóm A:` trong `### MR`.
- Kiểm của nhóm: tsc + lint + test của phần mình xanh; test hành vi mới nếu rẻ. KHÔNG chạy docker/dev server (RAM ít) — QA cuối chụp so mockup.
- Không đổi chức năng/nghiệp vụ ngoài mockup. Không deploy (release sau). Không sửa mockup (trừ chỗ ghi rõ dưới).
- Cỡ: M.
- Bảng của nhóm: `docs/reviews/2026-12-24-mockup-mobile/c-me-stats.md` (+ ảnh thư mục `c-me-stats/`).
- File của nhóm: màn Tôi (`apps/web/src/_pages/account/me/`), Thống kê, Thông báo, Tài khoản, Cài đặt (+ API key), Tổng quan, Hướng dẫn.

Lịch: dev

## Mục: Làm
Vai: dev
- [x] Tôi: bỏ tiêu đề "Tôi", dòng phiên bản ở đầu màn (1 chỗ); còn lại như mockup
- [x] Thống kê: tab cuộn ngang → ô lọc thả xuống như mockup
- [x] Thông báo: bấm → đánh dấu đã đọc (lưu DB đúng người), kiểu chữ "đã đọc", số đỏ ở Tôi giảm; test
- [x] Tài khoản/Cài đặt/Tổng quan/Hướng dẫn như mockup; tsc + lint + test xanh

### Kết quả
- Tôi: bỏ tiêu đề; dòng phiên bản lên đầu (`me-hub.tsx`), test cập nhật.
- Thống kê: tab cuộn ngang → ô chọn thả xuống (`stats-range-select.tsx` + test).
- Thông báo: bấm dòng → đánh dấu đã đọc (localStorage + DB theo `id`, đúng người vì có `user_id`); chữ đã đọc nhạt, không đậm; số đỏ giảm. API: `POST /me/notifications/read?id=<uuid>` (không có id = đọc hết như cũ). Test: core + màn Thông báo.
- Tài khoản/Cài đặt/Tổng quan/Hướng dẫn: đã khớp mockup (avatar giữa, nút xoá viền đỏ, dòng "Tốc độ học", không có tab API key) → không sửa.
- Kiểm: tsc (web, core, api) sạch, eslint web sạch, vitest web account+notifications 47 pass, core progress pass.
- Quyết định tự chọn: dùng `<select>` gốc cho ô lọc Thống kê (đơn giản nhất); đánh dấu từng dòng qua query `?id=`.
- Kinh nghiệm: không có gì mới. Cần nhóm A: không.

### MR
Title: feat(mobile): per-row notification read, stats range dropdown, tidy Me screen

#### Summary
- Me screen: remove "Tôi" title, show app version first.
- Stats: replace horizontal range tabs with a dropdown (`stats-range-select.tsx`).
- Notifications: clicking a row marks it read (local + DB), read rows use normal weight, unread count drops. `POST /me/notifications/read?id=<uuid>` marks one stored row of the caller; without `id` it marks all as before.

#### Impact
- Web: Me, Stats, Notifications screens. API: `account.routes.ts`; core: `markNotificationsRead(ctx, id?)`. No schema change.

#### Note
- Tested: tsc (web/core/api), eslint web, vitest (me, stats select, notifications click, core progress single-note read). Not run: docker/dev server.
