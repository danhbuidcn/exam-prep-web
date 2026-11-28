# Docker một lệnh cho môi trường local

Nhánh: main.

### Input
Owner (2026-11-28): "mọi thứ chạy bằng docker; local gọi trực tiếp DB Supabase". Hiện web chạy bằng `docker-compose.yml`, Supabase local do `supabase start` (CLI tự dựng container) → hai nơi, nhiều bước.

### Output
- `docker compose up` (hoặc 1 script `npm run up`) dựng cả Supabase local + web; `docker compose down` tắt hết.
- Test, seed, kiểm nội dung chạy trong container; không cần Node trên máy host.
- `.env.local` trỏ DB local; đổi sang DB cloud chỉ bằng biến môi trường.
- README mục Quick start còn ≤ 5 dòng lệnh.

### Context
- `docker-compose.yml` (web, host network, Turbopack, đã tối ưu 2026-11-28); Supabase project_id `web`, cổng 54421/54422. Nhóm `exam-prep-content` cũ đã tắt, không dùng.
- Không đụng DB cloud/PROD.

### Plan
- [x] Chọn cách dựng Supabase trong compose (gọi `supabase start` qua service hay compose riêng); ghi lý do vào Kết quả
- [x] Gộp vào `docker-compose.yml`; `docker compose up -d` từ máy sạch lên được web 3002 + Supabase 54421, migration + seed chạy
- [x] Service `tools` (hoặc `docker compose run`) chạy `npm test`, `content:seed`, `word-groups/seed.mjs` không cần Node host
- [x] Đo: thời gian khởi động, RAM; ghi vào Kết quả
- [x] Cập nhật README Quick start + 1 dòng `docs/decisions.md`; commit nhỏ, push
## Kết quả

- Cách dựng: service `supabase` (image Node + docker client, [Dockerfile](../docker/supabase-cli.Dockerfile)) chạy `supabase start` qua `/var/run/docker.sock`; CLI tự tạo container anh em và áp migration + seed. Lý do: giữ nguyên `config.toml`/cổng 5442x, không phải viết lại stack Supabase bằng tay. `web` chờ `supabase` xong (`service_completed_successfully`); chạy lại là idempotent.
- Đo (máy này): từ khi dừng hết → web + API trả lời 31s; RAM: web 413 MiB, db 107, kong 95, storage 188, auth 24, rest 14 (~0,85 GiB).
- `docker compose run --rm tools npm test` → 45 test xanh (44s lần đầu); `tools npm run content:seed` seed được vào DB local.
- README Quick start còn 4 lệnh; `.env.local` thành tuỳ chọn (`required: false`).
