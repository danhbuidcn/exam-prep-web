# Sửa lỗi trang /toeic/dashboard trên bản chạy thật (2026-11-10)

## Input

- Bạn báo: https://exam-prep-one-phi.vercel.app/toeic/dashboard → "Application error: a server-side exception" (Digest 4133443145).

## Investigation

### Finding
- DB cloud (Supabase `lhgpruivqpxfnmqixtoc`) chỉ chạy 5/11 migration (tới `20261031000006`). Thiếu 6 migration từ `20261105000001` trở đi.
- Code đang deploy (từ 2026-11-06) đọc bảng `ielts_profiles`, `toeic_profiles`, `user_settings`, `consents` và cột `profiles.user_id` → cloud chưa có → `/api/v1/me` lỗi → layout `(app)` ném lỗi → mọi trang sau đăng nhập đều hỏng.

### Evidence
- `supabase_migrations.schema_migrations` trên cloud: 20261031000001, 02, 04, 05, 06.
- Bảng public trên cloud: ai_cache, ai_jobs, ai_usage, app_config, badges, content_reports, notifications, profiles, streaks, xp_events (không có 4 bảng trên).
- `app_config` đã có trên cloud (tạo tay, giống hệt migration `20261106000001`) nhưng chưa ghi vào lịch sử migration.
- Cloud có 1 user, 1 dòng profiles (của bạn) → migration tách bảng phải giữ dữ liệu này.

### Conclusion
Gốc lỗi: deploy code mới nhưng quên đẩy migration lên DB cloud. Không phải lỗi code.

## Plan

- [x] 1. Sao lưu dòng `profiles`, `streaks` trên cloud → `~/backups/exam-prep-cloud-2026-11-10.json` (765 byte).
- [x] 2. Đánh dấu `20261106000001` (app_config) là đã chạy: `supabase migration repair --status applied 20261106000001`.
- [x] 3. Đẩy 5 migration còn lại: `supabase db push` (project đã link `lhgpruivqpxfnmqixtoc`).
- [x] 4. Kiểm tra: 11/11 migration, có 4 bảng mới, dòng profile của bạn còn nguyên (đã chuyển sang bảng mới).
- [x] 5. Kiểm tra `/api/v1/me` trên cloud không lỗi (gọi bằng token đăng nhập), nhờ bạn tải lại trang.
- [x] 6. Ghi thêm bước "đẩy migration lên cloud" vào `docs/release.md` để không quên lần sau.

## Kết quả

- 2026-11-10 · Bước 2: `migration repair` → `20261106000001` = applied.
- 2026-11-10 · Bước 3: `supabase db push --remote --include-all` (cần `--include-all` vì 2 file 20261105 nằm trước file đã đánh dấu) → chạy xong 5 migration.
- 2026-11-10 · Bước 4: cloud có 11/11 migration, 14 bảng (thêm consents, ielts_profiles, toeic_profiles, user_settings). Profile giữ nguyên: program=toeic, onboarded, vi, light, target_overall 7.0 (khớp bản sao lưu).
- 2026-11-10 · Bước 5: chạy câu truy vấn của `/me` dưới quyền user (RLS) → mỗi bảng đọc được 1 dòng. Chưa mở trang thật vì cần đăng nhập → nhờ bạn tải lại.
- 2026-11-10 · Bước 6: thêm ghi chú vào bước 2 của [release.md](../docs/release.md).

