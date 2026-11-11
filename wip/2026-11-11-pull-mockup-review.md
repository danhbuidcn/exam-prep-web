# Dọn máy, pull code mới, vẽ lại mockup, đánh giá code

Tạo: 2026-11-11 · Trạng thái: 🔄 bước 6 chờ bạn `ok` kế hoạch con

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
- [x] 5. Chụp app hiện tại (`ui-shots.mjs`), so với mockup S1–S4 và ảnh tham khảo → bảng màn nào lệch / thiếu.
- [ ] 6. Vẽ lại **tất cả màn** thành 1 mockup chung (kế hoạch con 6a–6h bên dưới), chụp ảnh máy tính/điện thoại, sáng/tối.

#### Kế hoạch con bước 6 (chờ `ok`)
Phương án: gộp 4 demo S1–S4 (197 màn, ~12,5k dòng, CSS/JS chép lặp) thành **1 demo** `docs/specs/design/demo/` dùng chung 1 bộ CSS/khung; demo cũ giữ nguyên tới khi bản mới đủ màn rồi xoá. Mỗi phần = 1 phiên, có ảnh chụp + so với ảnh tham khảo.
- [ ] 6a. Nền: khung app (sidebar, thanh trên XP/chuỗi ngày, điện thoại: tab dưới), **khung màn làm bài chung** (thanh trên 1 hàng + hàng chuyển câu), bộ component (thẻ, chip, nút, hộp thoại, trống/lỗi/tải). Rút bài học từ các wip giao diện đã làm.
- [ ] 6b. S1: đăng nhập/đăng ký/quên mật khẩu, khảo sát 10 bước, Cài đặt, Tài khoản.
- [ ] 6c. **Mới:** Tổng quan (XP, chuỗi ngày, band ước tính/mục tiêu, kế hoạch hôm nay, tiến độ 4 kỹ năng) + Lộ trình (tuần, từng ngày) + Thống kê — tham khảo `reference/shots/dashboard.png`, `acc2-5/toeic-plan*.png`.
- [ ] 6d. S2: Đề thi thử (danh sách, chủ đề, dạng, lịch sử), làm Nghe/Đọc, kết quả (vòng band, "việc nên làm tiếp"), Chế độ thi, Nhật ký lỗi, Công cụ.
- [ ] 6e. S3: Từ vựng (5 tab + hộp thoại), Ôn từ (4 dạng), Ngữ pháp (chủ đề/bài/luyện/kiểm tra/lỗi sai), Chính tả.
- [ ] 6f. S4: Viết (soạn, nộp, nhận xét 4 tiêu chí), Nói (Part 1–3, ghi âm, nhận xét), Impromptu, Nhận xét & lỗi.
- [ ] 6g. TOEIC: các màn tương ứng (tham khảo `acc2-5/`).
- [ ] 6h. Chụp toàn bộ 3 cỡ × sáng/tối, kiểm tràn ngang, cập nhật `screens.md` + link demo mới trong spec; xoá 4 demo cũ.
- [x] 7. Review code mới nhất (`apps/`, `packages/`): đúng/sai, bảo mật, hiệu năng, trùng lặp, test thiếu → báo cáo `docs/reviews/2026-11-11-code-review.md`, xếp Critical / Important / Minor.
- [ ] 8. Commit + push mockup và báo cáo; cập nhật `wip/index.md`.

### Kết quả
- 2026-11-11 — Bước 1: 125 ảnh → `reference/shots/` + [README](../reference/README.md) (gitignore).
- 2026-11-11 — Bước 2: đã xoá 2 hồ sơ trình duyệt, `tools/browser/`, wip vocab cũ. Còn `web/` cũ (1,8 GB, gitignore: node_modules, .next, .env.local) — lệnh xoá bị chặn, chờ bạn. `.env.local` đã chép sang `apps/web/`. Chưa chép `web/supabase/.temp` (liên kết Supabase Cloud) sang `supabase/`.
- 2026-11-11 — Bước 3: pull 81 commit (fast-forward). `npm ci` ok, `npm run build` ok. Test: unit 100% đạt; 50 test tích hợp lỗi vì DB local còn cấu trúc cũ (`migration up` lỗi ở `20261031000006`, lịch sử migration lệch) → cần `npm run db:reset` (xoá dữ liệu local).
- 2026-11-11 — Bước 4: commit `.gitignore` + file này.
- 2026-11-11 — Bước 2 (tiếp): `web/` cũ chỉ còn `web/.next` (root tạo bởi container cũ `web-web-1`); lệnh dừng container bị chặn → container đã không còn, app mới chạy `exam-prep-web-web-1` (cổng 3002). Chưa xoá được `web/` (cần quyền root).
- 2026-11-11 — Bước 3 (tiếp): `db:reset` + `db:content:start` + seed đề IELTS và S3 → test **346/346 đạt**.
- 2026-11-11 — Bước 5: chụp 41 route × 2 cỡ (app) + 197 màn mockup; ghép 27 cặp so sánh (ở scratchpad, không commit).

| Màn | App so với mockup |
| --- | --- |
| Đăng nhập, Cài đặt, Tài khoản, Đề thi thử, Nhật ký lỗi, Công cụ, Chế độ thi, Từ vựng, Ngữ pháp | Khớp bố cục; app thiếu thanh trên XP/chuỗi ngày (mockup có ở góc phải); Công cụ app còn thẻ "Sắp có" thừa |
| Làm bài Nghe/Đọc | Khớp ý; thanh câu ở dưới khác mockup, Part tab khác kiểu |
| Ôn từ, Luyện ngữ pháp, Chính tả | Thiếu hàng chuyển câu `Câu x/N ‹ 1…N ›` và thanh tiến độ như mockup; nút gợi ý/chấm khác vị trí |
| Tổng quan, Lộ trình | **Cả mockup và app đều "Sắp có"** — app khác coi đây là màn chính |
| Viết, Nói, Impromptu, Nhận xét | Chỉ có mockup S4; app 404 / "Sắp có" |
| TOEIC | Mockup S1/S3 chỉ có vài màn; app "Sắp có" |
| Cài đặt (dev) | Next báo "1 Issue" (lỗi chạy trên trình duyệt) — cần xem |

- 2026-11-11 — Bước 7: [docs/reviews/2026-11-11-code-review.md](../docs/reviews/2026-11-11-code-review.md): 0 Critical · 4 Important · 6 Minor.

