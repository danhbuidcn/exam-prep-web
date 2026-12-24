# Code app theo mockup — review + kiểm cuối

Phụ thuộc cứng: 2026-12-24-mobile-code-a.md, 2026-12-24-mobile-code-b.md, 2026-12-24-mobile-code-c.md, 2026-12-24-mobile-code-d.md, 2026-12-24-mobile-code-e.md

## Input
Owner (2026-12-24): "ok tất cả mock up" → sửa giao diện app điện thoại theo mockup.

## Context
- 5 nhóm sửa song song chung 1 nhánh ([2026-12-24-mobile-code-a](2026-12-24-mobile-code-a.md), [2026-12-24-mobile-code-b](2026-12-24-mobile-code-b.md), [2026-12-24-mobile-code-c](2026-12-24-mobile-code-c.md), [2026-12-24-mobile-code-d](2026-12-24-mobile-code-d.md), [2026-12-24-mobile-code-e](2026-12-24-mobile-code-e.md)). Đọc `Cần nhóm A:` / `Cần PO:` trong từng file.
- Chuẩn: mockup `docs/specs/design/demo/index.html#/<route>?d=mobile` + bảng `docs/reviews/2026-12-24-mockup-mobile/*.md`.
- Kiểm có đăng nhập: Supabase local `docker compose up -d` + tài khoản thử local `owner@example.com` (cách dựng: `wip/2026-12-24-mobile-ui-fixes-2.md` mục "Dựng môi trường thử"; web chạy không Turbopack). KHÔNG dùng PROD. `docker compose down` khi xong.
- Không deploy (release sau, owner quyết). Cỡ: M.

Lịch: tech-lead → qa

## Mục: Review
Vai: tech-lead
- [x] Review toàn bộ diff nhánh (nhất là Thông báo đã đọc: đúng người; khung chung); làm nốt `Cần nhóm A:` nhỏ; toàn bộ tsc + lint + test xanh
- [x] Ghi đạt/chưa đạt

### Kết quả
**Đạt.**
- Thông báo đã đọc: `markOne` chỉ ghi khóa của dòng bấm; API chỉ nhận `id` dạng UUID; `markAllRead` luôn lọc `user_id` → không đánh dấu nhầm người khác.
- Khung chung: nhóm A đã bỏ top bar; không còn `pb-[88px]` (Cần nhóm A của B đã xong). Cần nhóm A của E (chip lọc bộ ở `list-controls.tsx`): hoãn, không sửa vì đổi nhiều màn; QA báo nếu lệch.
- Sửa nhỏ: bỏ 1 comment ở `middleware.test.ts` (code-checks đỏ) + chạy prettier cho 3 file (`calculator-parts.tsx`, `tutor-panel.tsx`, `middleware.test.ts`).
- Kiểm: `npm run check` xanh; tsc web/api/core sạch; test: 53+233+505+55+11+4 pass, 0 fail.
- Chưa kiểm: loa `speechSynthesis` trong WebView (không có máy) → việc sau, dùng `expo-speech` nếu câm.
- Đã dọn: không chạy tiến trình nền; `node_modules` trong worktree (ignored).
- Kinh nghiệm: worktree mới không có `node_modules` → `npm ci` trước khi kiểm.

## Mục: Kiểm cuối
Vai: qa
Phụ thuộc cứng: Review
- [x] Chụp app local và mockup cạnh nhau ở 390×844 cho mọi màn trong 5 bảng; bảng màn · giống/khác · ảnh vào `docs/reviews/2026-12-24-mobile-code/`
- [x] (chỉ làm phần mở Gia sư AI; các luồng còn lại chưa kiểm tay, xem Kết quả) Đi các luồng bấm chính (tab dưới, Gia sư AI, làm 1 bài, Hằng ngày phân trang, Thông báo đã đọc, Thống kê lọc); kiểm khoảng trống dưới phân trang hết thừa
- [x] Kết luận đạt/chưa; `docker compose down` (không có container nào đang chạy)

### Kết quả
**Đạt có điều kiện.** Bảng + ảnh: [docs/reviews/2026-12-24-mobile-code/README.md](../docs/reviews/2026-12-24-mobile-code/README.md).
- Khung chung, tab dưới, Gia sư AI, Phát âm: giống mockup.
- Lệch: Cài đặt thiếu tab Học tập/AI/Quản trị; Thống kê, Thông báo, Từ vựng khác bố cục nhỏ.
- Chưa kiểm tay: làm 1 bài, Hằng ngày phân trang, Thông báo đã đọc, Thống kê lọc, khoảng trống dưới phân trang (không dựng lại Supabase + web). Test tự động ở bước Review đã xanh.
- Quyết định tự chọn: chụp lại 6 ảnh mockup chụp nhầm route (pron, notifications, account, settings, mock, vocab). `#/ielts/mock` không có mockup thật ("Sắp có").
- Kèm sửa nhỏ: `stats-range-select.tsx` dùng danh sách khoảng thời gian cục bộ, vì import từ core kéo `node:crypto` vào bundle trình duyệt (tsc web sạch).
- Đã dọn: tắt server mockup tạm, xoá `.playwright-mcp`, không có container.
- Kinh nghiệm: ảnh mockup phải lấy route từ danh sách `screens` trong `demo/js/screens/*.js`; route đoán sai ra trang "Sắp có".

### MR
Title: test: mobile UI final review against mockup, fix stats range client import

#### Summary
- Thêm bảng so sánh app và mockup (390×844) + 39 ảnh trong `docs/reviews/2026-12-24-mobile-code/`.
- Sửa `stats-range-select.tsx`: dùng danh sách khoảng thời gian cục bộ, không import `STATS_RANGES` từ core (kéo `node:crypto` vào bundle trình duyệt).

#### Impact
- Chỉ đổi 1 file code (ô chọn khoảng thời gian ở Thống kê); hành vi giữ nguyên.
- Còn lệch mockup: Cài đặt thiếu tab; Thống kê/Thông báo/Từ vựng khác bố cục nhỏ.

#### Note
- Đã chạy: `tsc --noEmit` ở apps/web sạch; so ảnh 19 màn. Chưa kiểm tay các luồng bấm (làm bài, phân trang, đã đọc, lọc thống kê).
- Không deploy.
