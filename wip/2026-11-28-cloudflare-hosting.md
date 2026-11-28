# Chuyển hosting web từ Vercel sang Cloudflare (gói free)

Nhánh: main.
Phụ thuộc: 2026-11-28-docker-one-command.md

### Input
Owner (2026-11-28): cân nhắc chuyển sang Cloudflare gói free. Đã chốt hướng: giữ Supabase (Postgres, auth, RLS), chỉ chuyển web hosting Vercel → Cloudflare Workers. Tài khoản Cloudflare: wrangler đã đăng nhập (`npx wrangler whoami`); đã có Pages `tri-an-hocba`.

### Output
- Báo cáo khả thi: kích thước bundle so với giới hạn Worker free, CPU time, route chấm AI chạy lâu, upload audio 4 MB, `next/image`, middleware.
- Nếu khả thi: web chạy trên Workers (bản preview, URL `*.workers.dev`), trỏ DB Supabase hiện hành; script `apps/web/scripts/deploy-cloudflare.sh`.
- Nếu không khả thi: ghi lý do + phương án thay (Pages/Vercel giữ nguyên) và dừng.

### Context
- Next.js 15.5, `apps/web` mounts API `/api/v1` (Hono). Cách làm: `@opennextjs/cloudflare` hoặc vinext (xem skill cloudflare:nextjs-on-cloudflare).
- KHÔNG đổi DNS, KHÔNG cắt PROD, KHÔNG xoá Vercel: release và cắt chuyển do Q12 sau khi owner `ok`. Chỉ tạo bản preview.
- Không đổi DB sang D1.

### Plan
- [ ] Đọc `docs/release.md` + `apps/web/scripts/deploy.sh`; liệt kê env cần cho Workers
- [ ] Thử build bằng OpenNext/vinext; đo kích thước gzip so với giới hạn gói free; ghi số
- [ ] Kiểm route chạy lâu (chấm AI, STT), server action upload 4 MB, middleware, ảnh
- [ ] Nếu khả thi: `wrangler deploy` bản preview, đăng nhập + 1 luồng chính chạy được trên URL preview; ảnh bằng chứng vào `docs/reviews/2026-11-28-cloudflare/`
- [ ] Viết `deploy-cloudflare.sh` + cập nhật `docs/release.md` (phần Cloudflare, ghi rõ chưa cắt PROD) + `docs/decisions.md`; commit nhỏ, push
## Kết quả
