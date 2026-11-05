# Code: 2 project Supabase (Cá nhân + Nội dung)

Trạng thái: ⏳ chờ owner duyệt · Tạo: 2026-11-05

## Plan

### Input

- Thiết kế đã duyệt: [two-projects.md](../docs/specs/architecture/two-projects.md), [database.md](../docs/specs/architecture/database.md).

### Output

- App đọc nội dung từ project Nội dung, dữ liệu người dùng vẫn ở project Cá nhân (đang chạy).
- Local: 2 stack Supabase. Cloud: project `exam-prep-content` mới, biến môi trường trên Vercel.

### Context

- S1 hiện chưa có bảng Nội dung nào → chưa phải chuyển dữ liệu. Việc này dựng nền trước S3 (sprint đầu có nội dung).
- `content_reports.ref` → `content_ref` (đổi tên cột, migration nhỏ).
- Tên trong code viết đủ chữ (decision 2026-11-05).

### Plan

- [ ] 0. Task 9c trước (decision 2026-11-05, cách a): monorepo `apps/web` + `apps/api` (Hono, `/api/v1`) + `packages/core` + `packages/shared`; API gắn vào route Next.js; giao diện chuyển sang gọi `/api/v1`. Đường dẫn ở các bước dưới đổi `web/` → `apps/web/` hoặc `apps/api/`.
- [ ] 1. `web/supabase-content/`: `supabase init`, cổng 5443x, chỉ bật db, rest, storage, kong; migration đầu: hàm/RLS "mọi người `select`, không ai ghi qua anon".
- [ ] 2. `package.json`: `db:content:start`, `db:content:reset`, `db:content:types` (sinh `web/src/lib/content/types.ts`).
- [ ] 3. `web/src/lib/content/client.ts`: `contentDb()` (anon, chỉ đọc) + cache server; test.
- [ ] 4. `web/src/lib/content/ensure-content-exists.ts` + lệnh `npm run check:content-refs`; test.
- [ ] 5. Migration Cá nhân: đổi `content_reports.ref` → `content_ref`; sửa code + test liên quan.
- [ ] 5b. Cache trình duyệt: `web/src/lib/content/browser-cache.ts` (IndexedDB, giới hạn 200 MB), service worker cache audio/ảnh, route đọc nội dung trả `Cache-Control: immutable`, `content-manifest`; test Playwright: mở lại đề = 0 request.
- [ ] 6. `.env.example`: thêm `CONTENT_SUPABASE_URL`, `CONTENT_SUPABASE_ANON_KEY`, `CONTENT_SUPABASE_SERVICE_ROLE_KEY`.
- [ ] 7. Cloud: tạo project `exam-prep-content` (Free, Singapore) bằng `supabase` CLI; đẩy migration; thêm 2 biến vào Vercel; deploy.
- [ ] 8. Kiểm: `npm test`, test tích hợp 2 DB, đăng nhập trên bản Vercel vẫn chạy.

## Kết quả

(chưa làm)
