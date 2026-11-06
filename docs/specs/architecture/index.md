# Kiến trúc

| File | Nội dung |
| --- | --- |
| [two-projects.md](two-projects.md) | 2 project Supabase (Cá nhân + Nội dung), tốc độ làm bài |
| [db-personal.md](db-personal.md) | Schema cuối mọi bảng project Cá nhân |
| [db-content.md](db-content.md) | Schema cuối mọi bảng project Nội dung (đề, bài, từ…) |
| [ai.md](ai.md) | Lớp AI: provider, hàng chờ, hạn mức, cache, schema kết quả |
| [speech.md](speech.md) | Nhận giọng nói, chấm Nói |
| [content.md](content.md) | Nguồn nội dung, giấy phép, cách nạp |
| [exam-prep.html](exam-prep.html) | Sơ đồ bản chạy thật: HTTPS → Vercel → 2 project Supabase Cloud |

## Code hiện tại

Monorepo npm workspaces (decision 2026-11-05, cách a; xong 2026-11-06). Chạy trên Vercel, hàm server ở Singapore.

| Phần | Chỗ | Việc |
| --- | --- | --- |
| Web | `apps/web` (Next.js) | Chỉ giao diện; lấy dữ liệu qua `/api/v1` |
| API | `apps/api` (Hono) | REST `/api/v1/*`; `Authorization: Bearer <token Supabase>` (web dùng cookie phiên) |
| Logic | `packages/core` | Chấm điểm, XP, AI jobs… không phụ thuộc Next.js |
| Kiểu dữ liệu | `packages/shared` | Schema zod + kiểu chung cho web, API, mobile app / tablet |

- API gắn vào route `apps/web/src/app/api/v1/[[...route]]` → chung 1 project Vercel, 1 lần deploy, không cần CORS.
- Mobile app / tablet (sau này) gọi `https://<domain>/api/v1`.

| Phần | Chỗ |
| --- | --- |
| Giao diện | `apps/web/src/app/`, `apps/web/src/components/` |
| Kiểm phiên | `apps/web/src/middleware.ts` (chưa đăng nhập → `/login`; `/api/v1/*` đi qua, API tự kiểm token) |
| Web gọi API | `apps/web/src/lib/api.ts` — gọi `/api/v1` trong tiến trình với token của phiên |
| Truy cập DB | `userDb()` theo phiên (RLS) trong `apps/web/src/lib/db/`; `db()` service key chỉ cho worker (`packages/core`) |
| DB, Auth | `supabase/migrations/` |
| AI | Gemini, gọi từ server; worker `/api/ai/run` (cron, `x-cron-token`) |

```text
Trình duyệt → middleware → page / server action → lib/api.ts → apps/api (/api/v1) → packages/core → Supabase (Auth, Postgres, Storage)
```

- Trình duyệt không nhận Gemini key, service key.
- Chưa có: khảo sát đầu vào, màn học, nhận giọng nói, pipeline nạp nội dung.
