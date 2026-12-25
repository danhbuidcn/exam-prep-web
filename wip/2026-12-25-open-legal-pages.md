# Mở trang Điều khoản, Chính sách cho trình duyệt khi đang bật chặn

Nhánh: wip/open-legal-pages

## Input
Owner (2026-12-25): "2. A" = mở `/terms`, `/privacy` cho mọi người xem; phần còn lại vẫn chặn.

## Context
- PROD đang `APP_ONLY=1`. Sửa `isOpenToBrowser` trong `apps/web/middleware.ts`: thêm đúng 2 đường `/terms`, `/privacy` (khớp chính xác). Test ở `apps/web/src/middleware.test.ts`.
- Không đổi giao diện 2 trang, không đổi trang chặn. Link trong 2 trang dẫn về màn khác vẫn ra trang chặn: đúng ý.
- `git merge origin/main` trước khi làm. Deploy web bằng `apps/web/scripts/deploy.sh` từ worktree sạch; `apps/web/.env.local` chép từ thư mục chính, xoá khi xong. Giữ `APP_ONLY=1`.
- Lùi lại: Vercel rollback về bản trước nếu app (`ExamPrepApp` trong user agent) không vào được `/login`.
- Cỡ: S.

Lịch: dev → devops

## Mục: Sửa
Vai: dev
- [x] Mở 2 đường; test: trình duyệt xem được 2 trang, `/login` và `/terms-x` vẫn bị chặn, app như cũ
- [x] tsc, lint, test web xanh

### Kết quả
- `apps/web/middleware.ts`: `isOpenToBrowser` thêm `/terms`, `/privacy` (khớp chính xác).
- `apps/web/src/middleware.test.ts`: test mới — trình duyệt `/terms`, `/privacy` = 200; `/login`, `/terms-x`, `/terms/x` = 403; app (UA `ExamPrepApp`) vào `/login` = 200.
- vitest web 238/238 xanh, `tsc --noEmit` sạch, eslint sạch.
- Quyết định tự chọn: chạy `npm ci` trong worktree (chưa có node_modules; thư mục chính cũng không có). Làm trong worktree và không push (quy tắc "runner merge/push" của task); runner lo merge.
- Đã dọn: không có tiến trình nền.
- Kinh nghiệm: không có gì mới.

## Mục: Đưa lên PROD
Vai: devops
Phụ thuộc cứng: Sửa
Deploy: có — owner (2026-12-25): "2. A" (mở 2 trang trên web thật).
- [ ] Deploy web; kiểm bằng curl: trình duyệt `/terms`, `/privacy` 200, `/login` 403; có dấu app `/login` 200; `/api/v1/app-version` 200
- [ ] Ghi link deploy + kết quả

### Kết quả

### MR
