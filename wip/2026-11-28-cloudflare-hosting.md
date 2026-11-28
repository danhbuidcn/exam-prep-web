# Chuyển hosting web từ Vercel sang Cloudflare (gói free)

Nhánh: main.
Phụ thuộc: 2026-11-28-docker-one-command.md

## Handoff
Trạng thái: blocked (chờ owner). Build OpenNext (`apps/web/wrangler.jsonc`, `open-next.config.ts`, `scripts/deploy-cloudflare.sh`) chạy tốt; gzip 3137 KiB vượt trần free 3072 KiB ~65 KiB. Việc tiếp: owner chọn (a) giữ Vercel, (b) cắt bundle (~2%; thử bỏ code không dùng ở route nặng), (c) gói Workers $5 (Claude không mua). Rồi mới `wrangler deploy` preview + chụp ảnh đăng nhập. Lệnh trong brief cấm deploy nên bước deploy chưa chạy.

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
- [x] Đọc `docs/release.md` + `apps/web/scripts/deploy.sh`; liệt kê env cần cho Workers
- [x] Thử build bằng OpenNext/vinext; đo kích thước gzip so với giới hạn gói free; ghi số
- [x] Kiểm route chạy lâu (chấm AI, STT), server action upload 4 MB, middleware, ảnh
- [ ] Nếu khả thi: `wrangler deploy` bản preview, đăng nhập + 1 luồng chính chạy được trên URL preview; ảnh bằng chứng vào `docs/reviews/2026-11-28-cloudflare/`
- [x] Viết `deploy-cloudflare.sh` + cập nhật `docs/release.md` (phần Cloudflare, ghi rõ chưa cắt PROD) + `docs/decisions.md`; commit nhỏ, push
## Kết quả
- Env: `NEXT_PUBLIC_SUPABASE_URL/ANON_KEY` (build), service role, khoá Gemini, `CRON_TOKEN`. Xem docs/release.md.
- Build `npx opennextjs-cloudflare build` OK (2 phút). Worker 16,3 MB, **gzip 3137 KiB / trần free 3072 KiB → vượt ~65 KiB**. Middleware 668 KB riêng, bundle nhận được.
- Route dài: không có `maxDuration`/`runtime` nào; không dùng `next/image`; server action 4 MB OK (trần body Workers 100 MB). Rủi ro còn lại: gói free 10 ms CPU/request.
- Deploy preview + ảnh bằng chứng: chưa làm (blocked, brief cấm deploy, bundle quá trần free).
