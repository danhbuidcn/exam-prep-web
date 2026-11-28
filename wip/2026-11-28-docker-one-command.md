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
- [ ] Chọn cách dựng Supabase trong compose (gọi `supabase start` qua service hay compose riêng); ghi lý do vào Kết quả
- [ ] Gộp vào `docker-compose.yml`; `docker compose up -d` từ máy sạch lên được web 3002 + Supabase 54421, migration + seed chạy
- [ ] Service `tools` (hoặc `docker compose run`) chạy `npm test`, `content:seed`, `word-groups/seed.mjs` không cần Node host
- [ ] Đo: thời gian khởi động, RAM; ghi vào Kết quả
- [ ] Cập nhật README Quick start + 1 dòng `docs/decisions.md`; commit nhỏ, push
## Kết quả
