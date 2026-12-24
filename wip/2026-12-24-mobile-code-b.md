# Code app theo mockup — Nhóm B — Lộ trình, Hằng ngày

## Input
Owner (2026-12-24): "chạy song song nhiều worker cho nhanh. chỉ sửa mock up. tôi ok mock up mới sửa giao diện mobile" → owner: "khoảng trống nhiều, fix . ok tất cả mock up"

## Context
- Owner (2026-12-24) duyệt mockup: "ok tất cả mock up" → giờ sửa **code app** cho giống mockup điện thoại. Owner: "tắt web, không hỗ trợ web nữa, chỉ tập trung vào mobile" → chỉ làm khổ < 768px (APK 390×844); khổ máy tính không cần đẹp, chỉ không lỗi build. Quyết định ghi `docs/decisions.md` (2026-12-24).
- Chuẩn: mockup `docs/specs/design/demo/index.html#/<route>?d=mobile` (mở `file://`) + bảng thay đổi của nhóm `docs/reviews/2026-12-24-mockup-mobile/<nhóm>.md` (mỗi dòng = 1 việc phải làm trong code). Ảnh app cũ: `docs/reviews/2026-12-24-mobile/`. Góp ý owner gốc: `docs/reviews/2026-12-24-owner-mobile/`, chi tiết `wip/2026-12-24-owner-mobile-feedback.md` mục Context (gồm câu loa: giọng có sẵn của máy, kiểm trong WebView). 6 lỗi đã rà: `wip/2026-12-24-mobile-ui-fixes-2.md` mục "Rà lỗi".
- 5 nhóm chạy song song **chung 1 nhánh/worktree**: chỉ sửa file thuộc màn của nhóm mình; commit chỉ file của mình (`git commit -- <file>`), không commit file của nhóm khác. File khung chung (`apps/web/src/_app/shell/*`, layout `(app)`, `globals.css`, `features/tutor/*`) chỉ nhóm A sửa; nhóm khác cần → ghi `Cần nhóm A:` trong `### MR`.
- Kiểm của nhóm: tsc + lint + test của phần mình xanh; test hành vi mới nếu rẻ. KHÔNG chạy docker/dev server (RAM ít) — QA cuối chụp so mockup.
- Không đổi chức năng/nghiệp vụ ngoài mockup. Không deploy (release sau). Không sửa mockup (trừ chỗ ghi rõ dưới).
- Cỡ: M.
- Bảng của nhóm: `docs/reviews/2026-12-24-mockup-mobile/b-road-topics.md` (+ ảnh thư mục `b-road-topics/`).
- File của nhóm: màn Lộ trình (`/ielts/plan`, bản đồ bước), Hằng ngày (`/ielts/topics` + chi tiết chủ đề).

Lịch: dev

## Mục: Làm
Vai: dev
- [x] Lộ trình: như mockup; nút ngôi sao căn giữa vòng tiến độ
- [x] Hằng ngày: như mockup (bỏ phần đầu/tóm tắt, chủ đề "sắp có" xuống cuối, 10 chủ đề/trang, nút Trước/Sau + "Trang x/y"); chip lọc như app
- [x] Sửa khoảng trống thừa dưới thanh phân trang (ảnh owner `docs/reviews/2026-12-24-owner-mobile/6-topics-gap.png`) ở cả code và mockup (`docs/specs/design/demo/js/screens/topics.js`/`topics.css`)
- [x] tsc + lint + test xanh (test phân trang)

### Kết quả
- Lộ trình: kiểm bằng số trong `road.css`: tâm vòng (50%, 38px) = tâm mặt nút sao (cao 76px) → đã căn giữa. Ảnh owner là bản build cũ (vòng 98px, code giờ 116px). Xoá luật `.lit .rn-ring` thừa (bị luật sau ghi đè). Không chạy được màn hình thật (không bật dev server) → QA cuối chụp lại.
- Hằng ngày: bỏ thẻ "Tiếp tục hôm nay" (+ 2 chuỗi i18n `resume`, `resumeGo`); 10 chủ đề/trang, nút ‹ › + "Trang x/y", trang nhớ trên URL `?page=`, đổi lọc/tìm → về trang 1. Chip lọc giữ nguyên.
- Khoảng trống: thanh phân trang mới nằm ngay dưới danh sách (không dính đáy). Mockup: `.tp-page .ls-pager` bỏ sticky; xoá khối `hero`/`nDone`/`nSoon` chết trong `topics.js`.
- Test: `topic-list.test.tsx` (2 test: 10/trang + chuyển trang + URL; đổi lọc về trang 1). vitest topics + road/map: 14 xanh; eslint + prettier xanh. `tsc` còn lỗi cũ ở file nhóm khác (`me-hub.test.tsx`, `api/account.routes.ts`), không thuộc phần này.

**Quyết định tự chọn**
- Không làm chủ đề "Sắp có" xuống cuối: API `/ielts/topics` chỉ trả chủ đề đã có bài (`lessons is not null`) nên app không có thẻ "sắp có".
- Phân trang tự viết gọn trong `topic-list.tsx` (không dùng `Pager` dính đáy của list-frame).
- Còn lại: phần đệm đáy 88px của `main` (khung chung, nhóm A) vẫn chừa chỗ cho thanh tab. `Cần nhóm A:` nếu QA thấy vẫn còn khoảng trống, giảm `pb-[88px]` ở `app/(app)/layout.tsx`.
- Kinh nghiệm: không có gì mới. Đã dọn: không bật tiến trình nào.

### MR
Title: feat(web): paged daily topics list (10 per page), drop resume card

Summary
- `/ielts/topics`: 10 topics per page, `‹ Trang x/y ›` bar right under the list, page kept in `?page=`, filter/search resets to page 1; removed the "Tiếp tục hôm nay" card.
- Road map: removed a dead `.lit .rn-ring` CSS rule (the star ring is centered on the node face).
- Mockup: `topics.css` pager is not sticky (no gap under it); removed dead hero code in `topics.js`.

Impact
- `topic-list.tsx`, `road.css`, i18n `topics.resume*` removed, mockup topics files. No API change.

Note
- Tested: new `topic-list.test.tsx` (2 tests), vitest topics + road/map pass, eslint and prettier pass. Not checked on a real screen; final QA must compare with the mockup. Needs group A: if a gap remains, lower the `pb-[88px]` of `main` in `app/(app)/layout.tsx`.
