# Gọn container Docker + đưa web lên mạng miễn phí

Tạo: 2026-11-04 · Trạng thái: ✅ xong

### Input
- Bạn (2026-11-04): quá nhiều container; gom lại được không? Có web free nào cho upload code để vào UI không?

### Context
- 12 container đang chạy là của project khác (`supabase_*_daynest`), không phải repo này. 4 container `invescope-*` đã dừng 3 tháng.
- Supabase local của repo này (`project_id = "web"`) bật 12 dịch vụ, mỗi dịch vụ 1 container. Không gộp thành 1 container được (Supabase thiết kế tách dịch vụ), nhưng tắt được dịch vụ chưa dùng.
- Hosting free hợp Next.js nhất: Vercel Hobby (nối GitHub, tự deploy khi push) + Supabase Cloud Free (đúng quyết định 2026-10-31). Giới hạn: Supabase Free tạm dừng sau 7 ngày không dùng; Vercel cron Hobby 1 lần/ngày; sao lưu ra file máy và Whisper local không chạy trên Vercel.

### Plan
- [x] 1b. (Bạn chọn 2026-11-04) Đổi cổng Supabase 5432x → 5442x để chạy song song `daynest`: `config.toml`, `.env.example`, `.env.local`, backup/restore, README, docker-compose.
- [x] 1c. `web/env.local` (bạn tạo, thiếu dấu chấm) → thành `web/.env.local` (bản cũ cất ở scratchpad), để Docker đọc được và git không đẩy key lên.
- [x] 1. `web/supabase/config.toml`: tắt `studio`, `local_smtp` (inbucket), `analytics` (+ vector), `edge_runtime`, `realtime` → còn db, kong, auth, rest, storage + `web` = 6 container.
- [x] 2. Kiểm tra `npm run db:start` + `docker compose up -d`, `/login` trả 200, test chạy.
- [x] 3. Không dừng `daynest` (đã đổi cổng). Chờ bạn quyết: xoá 4 container `invescope-*` đã dừng.
- [x] 4. Deploy (tài khoản gmail, không nối GitHub vì `daynest` đã dùng): Supabase Cloud Free `exam-prep` (Singapore) → đẩy migration; Vercel deploy bằng CLI, thư mục gốc `web/`, khai báo biến môi trường; tắt tự đăng ký tài khoản (chỉ bạn đăng nhập).
- [x] 5. Ghi cách deploy vào README + `docs/decisions.md`.

### Kết quả
- 2026-11-04: Supabase repo chạy cổng 54421/54422 song song `daynest`; 6 container `*_web`; `/login` (cổng 3002) = 200; key trong `.env.local` khớp Supabase local.
- Test: 86/88 đạt trong container app; 2 test `backup.sh` cần `docker`/`pg_dump` nên chạy trên máy → 6/6 đạt.
- Web: https://exam-prep-one-phi.vercel.app (`/login` 200). Supabase: project `lhgpruivqpxfnmqixtoc`, 5 migration đã đẩy, không seed.
- Tài khoản chủ `thuongvip99nd@gmail.com` tạo bằng admin API, đăng nhập thử OK; đăng ký tự do bị chặn (`signup_disabled`).
- 8 biến môi trường production trên Vercel; không có `WHISPER_URL`, `BACKUP_DIR` (chỉ chạy ở máy). Token Supabase/Vercel + mật khẩu DB nằm trong `web/.env.local`.
- Còn: bạn quyết xoá 4 container `invescope-*`.
