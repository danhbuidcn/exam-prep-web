# Đổi profiles: id int tăng dần + cột user_id

Ngày: 2026-11-05 · Trạng thái: 🔄 xong bước 1–6, chờ duyệt bước 7

## Input

Tài liệu [db-personal.md](../docs/specs/architecture/db-personal.md) đã sửa: `profiles`, `user_settings`, `ielts_profiles`, `toeic_profiles`, `streaks` có `id int` tăng dần + `user_id uuid` unique (1-1 `auth.users.id`). Bảng khác: `user_id` trỏ `profiles.user_id`. Migration và code còn bản cũ (`profiles.id uuid` PK = `auth.users.id`).

## Context

- Migration mới `web/supabase/migrations/20261105000002_profiles_user_id.sql`; không sửa migration cũ.
- Postgres đổi tên cột thì policy RLS tự theo → `profiles_select/update` không cần viết lại.
- Chạm tới: `profiles` + 8 bảng có FK `references profiles(id)` (`xp_events`, `streaks`, `badges`, `notifications`, `ai_jobs`, `content_reports`, `user_settings`, `ielts_profiles`, `toeic_profiles`).
- Code dùng `profiles.id`: `src/lib/profile/repo.ts` (dòng 22, 60), `src/lib/ai/store.ts` (172), `supabase/seed.sql` (20), test `schema.int.test.ts`, `rls.int.test.ts`, kiểu `src/lib/db/types.ts`.
- DB Cloud đang có dữ liệu thật (tài khoản owner) và đã bỏ chức năng sao lưu → làm local trước.

## Plan

- [x] 1. Viết migration: trên `profiles` thêm `unique(user_id)` sau khi đổi tên `id` → `user_id`; bỏ PK cũ `cascade` (gỡ 9 FK); thêm `id int generated always as identity` làm PK; nối lại 9 FK sang `profiles(user_id)`.
- [x] 2. Cùng migration: 4 bảng `user_settings`, `ielts_profiles`, `toeic_profiles`, `streaks` thêm `id int identity` PK, `user_id` thành unique.
- [x] 3. Sửa trigger `handle_new_user` chèn `profiles (user_id, display_name)`.
- [x] 4. Sửa code: `repo.ts`, `store.ts`, `seed.sql`; tạo lại `types.ts`.
- [x] 5. Sửa test: user mới có đủ 4 dòng hồ sơ; user A không đọc/ghi dòng user B; `id` tăng dần.
- [x] 6. Chạy local: `npm run db:reset`, test tích hợp, `npm test`, `npm run build`.
- [ ] 7. (Chờ bạn duyệt riêng) áp migration lên Supabase Cloud + deploy.

## Cần bạn quyết

1. Bước 7: áp lên Cloud ngay sau khi local xanh, hay chỉ làm local, dừng ở bước 6?

## Kết quả

- Migration [20261105000002_profiles_user_id.sql](../web/supabase/migrations/20261105000002_profiles_user_id.sql): `db:reset` chạy sạch.
- Code: `repo.ts`, `store.ts`, `seed.sql`, 2 file test; `types.ts` tạo lại (`supabase gen types --db-url`, vì `npm run db:types` lỗi mật khẩu).
- Thêm `onConflict: "user_id"` cho upsert `streaks` ([service.ts](../web/src/lib/progress/service.ts)): khoá chính giờ là `id`, test bắt được lỗi này.
- Test: vitest 17 file / 86 test xanh (chạy với env trỏ cổng 54421); `tsc` sạch; `npm run build` thành công.
- Lưu ý: `web/.env.local` trỏ `127.0.0.1:54321`, sai cổng local của repo (54421). Test tích hợp bị bỏ qua hoặc lỗi nếu không đặt env. Chưa sửa.
