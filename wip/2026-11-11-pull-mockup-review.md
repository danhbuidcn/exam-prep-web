# Dọn máy, pull code mới, vẽ lại mockup, đánh giá code

Tạo: 2026-11-11 · Trạng thái: 🔄 đang làm

### Input
- Bạn (2026-11-11): "commit và pull code mới nhất về, sau đó vẽ lại mock up, đưa ra đánh giá cải thiện code mới nhất. Ảnh chụp màn hình có giá trị, điều tra tiếp."

### Output
- Máy = `origin/main` mới nhất, không còn rác.
- Ảnh tham khảo giữ lại ở chỗ an toàn.
- Mockup vẽ lại theo code mới + ảnh tham khảo.
- Báo cáo đánh giá code kèm danh sách việc cần cải thiện (xếp theo mức độ).

### Context
- Máy đang chậm 81 commit so với `origin/main` (S3 đã xong; `web/` đã chuyển sang `apps/web`, `packages/`). Máy không có commit riêng → pull không bị xung đột.
- File chưa commit:
  - `wip/2026-11-04-vocab-srs.md`: kế hoạch S3 cũ, trên remote S3 đã làm xong → bỏ.
  - `.browser-profile-acc1/` (210 MB), `.browser-profile-acc2/` (386 MB): hồ sơ trình duyệt, có cookie đăng nhập → xoá, không commit (theo decisions.md).
  - `tools/browser/node_modules` (14 MB): Playwright → xoá.
  - `tools/browser/shots/` (125 ảnh, 30 MB): ảnh chụp app khác (Writing, Speaking, Listening, Reading, chấm điểm, cài đặt, phát âm…). Đây là phần có giá trị để tham khảo giao diện.
- Quyết định 2026-11-02: repo không chứa tên/ảnh app khác → ảnh không nên commit lên GitHub.
- Bạn (2026-11-11): ảnh chỉ giữ trên máy; vẽ lại **tất cả màn**, dựa trên bài học + tham khảo app khác.
- Mockup hiện có: `docs/specs/sprint-1..4/design/demo/` (HTML bấm được); ảnh app thật chụp bằng `apps/web/scripts/ui-shots.mjs`.

### Plan
- [x] 1. Chuyển `tools/browser/shots/` → `reference/shots/` (chỉ lưu trên máy), thêm `reference/`, `.browser-profile-*/`, `tools/browser/` vào `.gitignore`; viết `reference/README.md` liệt kê nhóm ảnh theo màn hình.
- [x] 2. Xoá `.browser-profile-acc1/`, `.browser-profile-acc2/`, `tools/browser/`, `wip/2026-11-04-vocab-srs.md`.
- [x] 3. `git pull --ff-only`; cài lại thư viện (`npm ci`), chạy build + test để biết trạng thái gốc.
- [x] 4. Commit + push: `.gitignore` + file wip này.
- [ ] 5. Chụp app hiện tại (`ui-shots.mjs`), so với mockup S1–S4 và ảnh tham khảo → bảng màn nào lệch / thiếu.
- [ ] 6. Vẽ lại mockup cho các màn lệch (phạm vi ở mục **Cần bạn**), chụp ảnh máy tính/điện thoại, sáng/tối.
- [ ] 7. Review code mới nhất (`apps/`, `packages/`): đúng/sai, bảo mật, hiệu năng, trùng lặp, test thiếu → báo cáo `docs/reviews/2026-11-11-code-review.md`, xếp Critical / Important / Minor.
- [ ] 8. Commit + push mockup và báo cáo; cập nhật `wip/index.md`.

### Kết quả
- 2026-11-11 — Bước 1: 125 ảnh → `reference/shots/` + [README](../reference/README.md) (gitignore).
- 2026-11-11 — Bước 2: đã xoá 2 hồ sơ trình duyệt, `tools/browser/`, wip vocab cũ. Còn `web/` cũ (1,8 GB, gitignore: node_modules, .next, .env.local) — lệnh xoá bị chặn, chờ bạn. `.env.local` đã chép sang `apps/web/`, liên kết Supabase sang `supabase/.temp`.
- 2026-11-11 — Bước 3: pull 81 commit (fast-forward). `npm ci` ok, `npm run build` ok. Test: unit 100% đạt; 50 test tích hợp lỗi vì DB local còn cấu trúc cũ (`migration up` lỗi ở `20261031000006`, lịch sử migration lệch) → cần `npm run db:reset` (xoá dữ liệu local).
- 2026-11-11 — Bước 4: commit `.gitignore` + file này.

