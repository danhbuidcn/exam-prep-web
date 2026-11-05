# Kiến trúc

| File | Nội dung |
| --- | --- |
| [database.md](database.md) | Danh sách bảng theo sprint |
| [ai.md](ai.md) | Lớp AI: provider, hàng chờ, hạn mức, cache, schema kết quả |
| [speech.md](speech.md) | Nhận giọng nói, chấm Nói |
| [content.md](content.md) | Nguồn nội dung, giấy phép, cách nạp |
| [exam-prep.html](exam-prep.html) | Sơ đồ bản chạy thật: HTTPS → Vercel → Supabase Cloud |

## Code hiện tại

1 app Next.js trong `web/` (FE + BE chung). Đích sau: `apps/web` + `apps/api` (Hono) + `packages/core` + `packages/shared`.

| Phần | Chỗ |
| --- | --- |
| Giao diện | `web/src/app/`, `web/src/components/` |
| Kiểm phiên | `web/src/middleware.ts` (chưa đăng nhập → `/login`) |
| Logic, truy cập DB | `web/src/lib/` — `userDb()` theo phiên (RLS), `db()` service key chỉ cho worker |
| DB, Auth | `web/supabase/migrations/` |
| AI | Gemini, gọi từ server; worker `/api/ai/run` |

```text
Trình duyệt → middleware → page / server action / route → src/lib → Supabase (Auth, Postgres, Storage)
```

- Trình duyệt không nhận Gemini key, service key.
- Chưa có: khảo sát đầu vào, màn học, nhận giọng nói, pipeline nạp nội dung.
