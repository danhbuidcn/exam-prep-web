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
- [ ] Chụp app local và mockup cạnh nhau ở 390×844 cho mọi màn trong 5 bảng; bảng màn · giống/khác · ảnh vào `docs/reviews/2026-12-24-mobile-code/`
- [ ] Đi các luồng bấm chính (tab dưới, Gia sư AI, làm 1 bài, Hằng ngày phân trang, Thông báo đã đọc, Thống kê lọc); kiểm khoảng trống dưới phân trang hết thừa
- [ ] Kết luận đạt/chưa; `docker compose down`

### MR
