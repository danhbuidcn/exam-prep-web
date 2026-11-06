# S1 phần 1: monorepo + API `/api/v1`

Trạng thái: ✅ xong phần 1 (chờ bạn thử đăng nhập bản chạy thật) · Tạo: 2026-11-06 · Thay plan đã bỏ plan đã bỏ

## Plan

### Input
- Bạn: làm S1 cho web + mobile (mobile theo công nghệ Daynest: Expo, React Native, TanStack Query, i18next, Jest). Mobile gọi qua `/api/v1`. Chia 2 phần, làm phần 1 trước.
- Cấu trúc đã duyệt (2026-11-06) theo [decisions.md](../docs/decisions.md) 2026-11-05.

### Output
```
apps/web      Next.js, chỉ giao diện (chuyển từ web/)
apps/api      Hono, REST /api/v1 (gắn vào route Next.js)
apps/mobile   Expo — để phần 2
packages/core    logic: XP, chuỗi, AI, hồ sơ
packages/shared  kiểu + zod
supabase/     migrations, seed (chuyển từ web/supabase/)
```
- Web chạy như cũ, nhưng lấy dữ liệu qua `/api/v1`. Mọi test hiện có vẫn xanh.

### Context
- Web hiện gọi thẳng Supabase qua `web/src/lib/{db,profile,progress,ai}` và server action (`(auth)/actions.ts`, `shell/actions.ts`, `api/ai/run/route.ts`).
- Dùng npm workspaces ở gốc repo. Không thêm công cụ mới (không Turborepo).
- Đăng ký / đăng nhập / đổi mật khẩu: client gọi thẳng Supabase Auth. API chỉ đọc `Authorization: Bearer <token>`; web gửi cookie phiên, API đổi thành token. RLS vẫn là lớp chặn dữ liệu.
- Cổng Supabase local giữ 5442x. Cổng web 3002.
- Chưa làm: tách 2 project Supabase (plan riêng [two-projects-code](2026-11-05-two-projects-code.md)), mobile.
- Mỗi bước nhỏ: chạy test sau khi xong, commit 1 dòng.

### Plan
- [x] 1. Gốc repo: `package.json` workspaces (`apps/*`, `packages/*`), `tsconfig.base.json`, cập nhật `.gitignore`
- [x] 2. `git mv web apps/web` và `git mv apps/web/supabase supabase`; sửa đường dẫn (`db:*` scripts, docker-compose, `deploy.sh`, `vercel.json`). Kiểm: `npm test` + `npm run build` ở `apps/web` xanh như trước
- [x] 3. `packages/shared`: zod + kiểu (hồ sơ, cài đặt, khảo sát, tiến độ, lỗi chuẩn) lấy từ `profile/schema.ts`, `db/types.ts`. Test
- [x] 4. `packages/core`: chuyển `progress/` (xp, streak, badges, service), `ai/`, `profile/repo.ts`; nhận client DB từ ngoài vào (không import Next.js). Chuyển cả test. Kiểm xanh
- [x] 5. `apps/api`: Hono + middleware kiểm token + lỗi chuẩn (`{error:{code,message}}`) + `/api/v1/health`. Test: thiếu token → 401
- [x] 6. Endpoint: `GET/PATCH /me` (hồ sơ + cài đặt), `POST /me/onboarding`, `GET /me/progress`, `POST /ai/run`. Test từng endpoint + user A không đọc dữ liệu user B
- [x] 7. Gắn API vào `apps/web/src/app/api/[...route]/route.ts` (Hono adapter cho Next.js); dev chạy `curl` thử
- [x] 8. `apps/web` đổi sang gọi `/api/v1` (trang Cài đặt, khảo sát, Dashboard, chuyển chương trình, `/api/ai/run`); xoá code logic cũ trong web. Giữ giao diện. Auth vẫn gọi Supabase
- [x] 9. Cập nhật docs: [architecture/index.md](../docs/specs/architecture/index.md) ("Code hiện tại" thành cấu trúc mới), README, `CLAUDE.md` (đường dẫn), [two-projects-code](2026-11-05-two-projects-code.md) bước 0 tick
- [x] 10. Kiểm cuối: DoD S1 ([index](../docs/specs/sprint-1/index.md)) xanh, `npm test` ở gốc, `npm run build`, bấm thử web (đăng ký → khảo sát → dashboard → Cài đặt lưu 90 phút) bằng Docker
- [x] 11. Deploy Vercel: root directory `apps/web`, kiểm bản chạy thật đăng nhập được. **Cần bạn đồng ý trước khi deploy**
- [x] 12. Cập nhật `wip/index.md`, báo xong. Sau đó brainstorm phần 2 (mobile)

## Kết quả
- 2026-11-06 08:55 · Bước 1–2 xong, nhánh `s1-monorepo`: workspaces ở gốc, `web/`→`apps/web`, `web/supabase/`→`supabase/`, docker-compose ở gốc. `npm test` 86/86 xanh, `npm run build` qua.
- Lưu ý: `apps/web/.env.local` trỏ cổng 54321 (cũ), Supabase chạy 54421 → test tích hợp cần `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54421`. Chưa sửa file env (chứa khoá).
- 2026-11-06 09:20 · Bước 3 xong: `packages/shared` (`db-types`, `constants`, `profile` + test); web import từ `@exam-prep/shared`; `db:types` ghi vào shared. 86/86 xanh, tsc sạch. Sửa `.env.local` cổng 54421 (code vốn đã đọc từ env, không fix cứng).
- 2026-11-06 09:50 · Bước 4 xong: `packages/core` (ai, progress, profile, db/admin, test tích hợp). Hàm nhận `UserContext {db, userId}` thay vì đọc session Next.js; web giữ 2 lớp mỏng `lib/profile/repo.ts`, `lib/progress/service.ts` (sẽ bỏ ở bước 8). 86/86 test xanh (web 32, core 47, shared 7), tsc sạch.
- Việc nợ cho bước 11: `deploy.sh` đang tar riêng `apps/web`, sẽ thiếu `packages/*` → sửa khi deploy.
- 2026-11-06 10:40 · Bước 5–6 xong: `apps/api` (Hono, `basePath /api/v1`). Middleware `requireAuth` hỏi Supabase Auth theo token rồi tạo client riêng cho user (RLS). Lỗi chuẩn `{error:{code,message}}` (401/400/404/500). Endpoint: `GET /health`, `GET/PATCH /me`, `POST /me/onboarding` (lưu đáp án + `onboarded_at`), `GET /me/progress`, `POST /ai/run`. 15 test xanh (thiếu token → 401, token sai, 400, user A/B tách nhau). Test tích hợp đọc khoá từ `apps/web/.env.local`.
- 2026-11-06 11:00 · Bước 7 xong: `apps/web/src/app/api/v1/[[...route]]/route.ts` (adapter `hono/vercel`). `middleware.ts` cho `/api/v1/*` đi qua (API tự kiểm bearer token; mobile không có cookie). `curl` thật qua cổng 3002: health 200, không token 401, token thật `/me/progress` 200, PATCH `/me` lưu được, `minutes_per_day:5` → 400. 101 test xanh, `npm run build` qua.
- 2026-11-06 11:20 · Bước 8 xong: thêm `apps/web/src/lib/api.ts` (gọi `/api/v1` trong cùng tiến trình bằng Bearer token của phiên: `getProfile`, `updateProfile`, `getProgressSummary`). Layout, Cài đặt, trang chủ, chuyển chương trình/giao diện/ngôn ngữ dùng nó. Xoá `lib/profile/repo.ts`, `lib/progress/service.ts`. Web 32, core 47, shared 7 test xanh; tsc sạch; `npm run build` qua.
- Ruling bước 8: web chưa có trang khảo sát, Dashboard, ô 90 phút → chưa có gì để đổi; API đã sẵn. `/api/ai/run` giữ nguyên (cron dùng `x-cron-token`, không có token người dùng nên không đi qua `/api/v1/ai/run`). Chưa bấm thử bằng trình duyệt (để bước 10).
- 2026-11-06 11:40 · Bước 9 xong (trừ `CLAUDE.md`): sửa [README](../README.md), [architecture/index.md](../docs/specs/architecture/index.md), tick bước 0 ở two-projects-code. `CLAUDE.md` chờ duyệt: [đề xuất](2026-11-06-claude-md-paths.md).
- 2026-11-06 11:50 · `CLAUDE.md` đã sửa theo đề xuất. Bước 9 trọn vẹn.
- 2026-11-06 12:10 · Bước 10 xong (kiểm bằng Docker + curl, chưa bấm bằng trình duyệt thật): `npm test` ở gốc 101 xanh (api 15, web 32, core 47, shared 7); `npm run build` qua. Docker `:3002`: chưa đăng nhập → `/login`; có cookie phiên thật → `/`→`/ielts/dashboard`, `/settings` 200, `/toeic/dashboard` 200 (đi qua `lib/api.ts`). `PATCH /me` đổi sang TOEIC + 90 phút → `/` chuyển `/toeic/dashboard`, đọc lại 90; `minutes_per_day:300` → 400. Đã trả hồ sơ seed về ielts/120 (mặc định).
- Chưa kiểm được (web chưa có UI): đăng ký → mail Mailpit → `/onboarding`, form khảo sát, ô 90 phút trên trang Cài đặt, ô nhập band/ngày thi. API phía sau đã có test.
- 2026-11-06 13:30 · Bước 11 xong: đặt root directory dự án Vercel `exam-prep` = `apps/web` (API Vercel); sửa `apps/web/scripts/deploy.sh` (đóng gói cả repo, trừ `.git`, `node_modules`, `content`, `ai_logs`, env; ghim org/project id). Deploy `exam-prep-one-phi.vercel.app`: `/api/v1/health` 200, `/api/v1/me` không token 401, `/` → `/login`, `/login` 200. Chưa thử đăng nhập thật (cần mật khẩu chủ) → bạn thử.
- Ghi chú bước 12: UI còn thiếu (khảo sát `/onboarding`, Dashboard thật, ô 90 phút ở Cài đặt, form band/ngày thi) thuộc DoD S1 → làm tiếp ở S1 phần 2 (web), mobile để sau. Brainstorm phần 2 khi bạn gõ `ok`.
