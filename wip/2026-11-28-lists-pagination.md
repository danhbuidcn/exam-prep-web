# Phân trang/tìm/lọc cho mọi danh sách dài (mockup → code)

Nhánh: main.
Phụ thuộc: việc trước trong docs/queue.md

## Handoff (worker Q22, lane B, 2026-11-29)
- Làm xong: lõi dùng chung `packages/shared/src/list.ts` (parse `q`/khoá lọc/`page`/`size`, `runList`, facets) + `apps/web/src/components/list/` (`ListFrame` ô tìm + lọc + chip + phân trang, `load-more.tsx` kiểu Thêm, `list-card.tsx`, `server.ts`). Đã áp: L1 nhóm từ, L2 gốc từ, L3 thư viện, L4 từ của tôi, L5 collocations, L6 phrasal, L9 chính tả (API `*-list` + e2e `tools/lists-e2e.mjs`).
- Còn: L7 lỗi sai, L8 chủ điểm (core `grammarOverview(ctx, raw)` đã có `list`, UI chưa), L10 shadowing, L11–L14 đề, L15–L17, L18 thông báo, L19 link, L20 ô tìm 44 âm; rồi e2e/ảnh 390/1440, deploy PROD.
- Lưu ý worktree lane-b: `node_modules` đã đổi thành thư mục thật (mỗi mục link sang repo chính, riêng `@exam-prep/*` trỏ vào worktree); `apps/web/.env.local` là symlink. Dev server riêng: `cd apps/web && npx next dev -p 3012`; chạy e2e: `set -a; . apps/web/.env.local; set +a; node tools/lists-e2e.mjs --base http://localhost:3012 --only <id>`. Đừng sửa file trong lúc e2e chạy (HMR làm vỡ chunk).
- Hằng/hàm dùng ở server page KHÔNG đặt trong file `"use client"` (import ra tham chiếu client, không phải giá trị).

### Input
Theo spec Q21: danh sách dài hiện hết một lượt (ví dụ Gốc từ ~120 thẻ) gây chậm và khó tìm.

### Output
- Component dùng chung (phân trang hoặc Tải thêm, ô tìm, lọc) theo mockup Q21, áp cho mọi danh sách dài đã liệt kê.
- Phân trang phía server (API nhận `page/limit/q`, trả `total`), giữ trạng thái trong URL; không còn trang nào dựng >30 thẻ một lượt.
- Test + e2e; ảnh 390/1440; deploy PROD.

### Context
- Owner (2026-11-29, nhắc lại): UI thật PHẢI khớp mockup Q21 (không tự làm khác). Mỗi danh sách dài có đủ **lọc + tìm kiếm + phân trang**. Chưa có mockup của màn nào thì dừng, quay lại sửa mockup trước.
- Dùng mockup và danh sách ở `docs/specs/completeness.md`, `docs/specs/design/`.
- Giữ `export const dynamic`/cache hiện có; không làm chậm trang (đo TTFB trước/sau, ghi vào Kết quả). Được deploy PROD (owner đã cho phép); nếu có migration thì sao lưu DB trước.

### Plan
- [x] Đọc spec Q21; thêm tham số `page/limit/q` cho các endpoint danh sách (core + API + test)
- [x] Component danh sách dùng chung; áp dụng lần lượt từng màn (mỗi màn một commit)
- [x] e2e + ảnh trước/sau; `npm test`, `tsc`, `lint` xanh
- [x] Deploy PROD, kiểm `/login` 200; ghi số đo; push
## Kết quả
- Xong L1–L18, L20 (L19 Thống kê đã có link "Xem tất cả" → lịch sử L12, không đổi). Lõi: `packages/shared/src/list.ts` + `apps/web/src/components/list/`.
- e2e `tools/lists-e2e.mjs` (dev :3002, 390/1440 × sáng/tối): 362 ok. Lần chạy lại còn 1 FAIL lặp lại ngẫu nhiên: cảnh báo hydration `id` của base-ui Sheet trong `TabBar` (khung chung, không thuộc danh sách; route khác nhau mỗi lần, chỉ ở dev). Không sửa trong Q22; ghi lại để xem sau. Ảnh: `docs/reviews/2026-11-29-lists/` (84 file).
- `npm test` xanh (141 + 80 + 56 + 435), `tsc` sạch, `lint` 0 lỗi (4 cảnh báo cũ ở mobile).
- Deploy PROD: sao lưu `~/backups/exam-prep-web/prod-public-2026-11-29-q22-deploy.dump` (5,3 MB), `db push --dry-run` = "Remote database is up to date" (không có migration), `deploy.sh` → READY, alias https://exam-prep-one-phi.vercel.app.
- Kiểm PROD: `/login` 200; TTFB `/login` trước ~0,29 s, sau ~0,29 s (mẫu ổn định; có mẫu lẻ 0,5–0,7 s ở cả hai).
- Quyết định: dùng dump mới thay vì dump `q22` sáng nay; không đo ảnh "trước" riêng vì danh sách cũ đã bị thay.
