# Sửa lỗi Important từ review + cache localStorage + nút mượt

## Input
Owner (2026-11-11): chạy tự động, dùng hết token 2 account để làm xong app. Toàn quyền theo `docs/decisions.md` (không chờ `ok` từng bước).
Gộp phần còn dở của: [ui-gaps-and-cache](2026-11-11-ui-gaps-and-cache.md) (A3, B, C3–C5, D1) và 4 lỗi Important ở [code-review](../docs/reviews/2026-11-11-code-review.md).

## Plan
- [x] Đọc code liên quan, review report, wip ui-gaps-and-cache; chi tiết hoá các bước dưới nếu cần (worktree cần `npm ci` + copy `apps/web/.env.local` từ thư mục chính)
- [x] Sửa 4 lỗi Important trong `docs/reviews/2026-11-11-code-review.md` (có test)
  - [x] #1 route PUT/DELETE + [test](../apps/web/src/app/api/v1/route.test.ts)
  - [x] #2 `requireAuth` dùng `getClaims`; `DELETE /me` thêm `requireFreshAuth` (hỏi Auth)
  - [x] #3 migration `20261111100001_award_xp.sql` (RPC `award_xp`: XP + streak 1 giao dịch) + `awardXp` dùng RPC; 7 lượt → 1 RPC (+2 chỉ khi có huy hiệu mới); test streak/huy hiệu/lặp
  - [x] #4 `components/take/take-header.tsx` + `question-strip.tsx`; 5 màn dùng chung; Ngữ pháp/Chính tả có hàng `Câu x/N`
- [x] ui-gaps A3: chạy `e2e-s2` — xanh (57 kiểm tra)
- [x] ui-gaps B2–B6: cache localStorage nội dung đề/bài
  - [x] B2 `lib/content-cache.ts` (+ test): khoá `cc:<loại>:<id>:<phiên bản>`, tối đa 20 mục, bỏ mục cũ nhất khi đầy/quota, lỗi thì bỏ qua
  - [x] B3 `cached-taker.tsx`: trang làm bài chỉ gọi `startIeltsAttempt` + `getProfile` song song; đề lấy từ cache, thiếu thì gọi server action `getAttemptTestAction` rồi lưu. Chế độ "Kiểm tra khi làm" (API trả kèm đáp án) không đọc/ghi cache. Áp dụng cả `exam/run`. Có test
  - [x] B4 BỎ QUA có chủ đích: API ngữ pháp trộn tiến độ người dùng + đáp án đã mở vào cùng phản hồi (`grammarExercises`, `grammarLesson`), phiên từ vựng tạo theo SRS của người dùng → cache nguyên phản hồi sẽ lưu đáp án/sai trạng thái. Cần tách API trước (việc sau)
  - [x] B5 đăng xuất + xoá tài khoản gọi `clearContentCache()` (+ test)
  - [x] B6 đo: mở lần 2/3 → 0 lần gọi lấy đề (lần đầu 1); thời gian dev local ~650 ms không đổi (local DB quá nhanh để thấy khác; lợi ở PROD ~0.3 s/cuộc gọi)
- [x] ui-gaps C3–C5: nút mượt (prefetch, trạng thái chờ, transition), đo trước/sau
  - [x] C3 `components/shell/link-pending.tsx` (`useLinkStatus`): chấm nhấp nháy ngay khi bấm, đặt trong link sidebar, tab dưới (điện thoại), tab nhóm, nút Bắt đầu/Tiếp tục ở thẻ đề (+ test). Nút "Học 10 từ" ở bộ từ giữ trạng thái chờ tới khi trang ôn mở xong (`useTransition`). Đã có từ trước: `router.prefetch` ở Ngữ pháp, `loading.tsx` cho `(app)` và `(take)`
  - [x] C4 đã có trong `globals.css` (commit WIP trước): `transition` 150 ms + `active` dịch 1px cho mọi nút/link/tab (tôn trọng `prefers-reduced-motion`), không đổi layout → không thêm
  - [x] C5 đo bằng `apps/web/scripts/perf-buttons.mjs` (dev local, máy tải ~20 nên số dao động)
- [x] `npm test`, `tsc`, `e2e-s2`, `e2e-s3` xanh; tự review diff
  - `npm test` (root): web 83, api 26, shared 45, core 245 — xanh (1 lần `delete-account` quá 5 s khi máy tải 20, chạy riêng xanh)
  - `tsc` web, shared, api sạch. `packages/core` có 1 lỗi cũ `plan/data.ts:209` (`SkillCode` vs `"l"|"r"`) từ commit WIP S5 (3d90986), không thuộc việc này → việc S5 sửa
  - `e2e-s2` ALL OK 57; `e2e-s3` ALL OK 139 (chạy 2 lần liên tiếp)
  - Sửa `e2e-s3.mjs`: vòng kiểm tra Ngữ pháp dùng `<p>` đầu trang (nay là nhãn cố định sau khi thêm hàng `Câu x/N`) nên mỗi câu chờ hết timeout → đổi sang đọc bộ đếm `n/N`; đổi ngôn ngữ bài học chờ server action xong rồi mới reload (trước đó chạy đua); `E2E_TIMEOUT` chỉnh được; báo rõ câu nào không hiện
  - Tự review diff: không có lỗi Critical/Important
- [x] Đánh dấu file ui-gaps-and-cache và dòng của nó trong `wip/index.md` là ✅ (trỏ sang file này)
- [x] Không deploy (release gộp ở việc release sau)

## Kết quả

### C5 — đo nút (dev local; thời gian từ bấm tới thay đổi giao diện đầu tiên → khi xong)
Trước = chỉ có loading.tsx + CSS transition; sau = thêm chấm chờ `LinkPending`.
| Nút | Phản hồi đầu: trước → sau | Xong: trước → sau |
|---|---|---|
| Menu Kế hoạch (lần đầu) | 985 → 90 ms | 985 → 850 |
| Menu Từ vựng | 946 → 118 ms | 946 → (6817 do biên dịch dev) |
| Menu Ngữ pháp | 1012 → 70 ms | 1012 → 730 |
| Menu Đề thi thử | 1198 → 74 ms | 1198 → (5066 do biên dịch dev) |
| Menu Chính tả | 1015 → 108 ms | 1015 → 910 |
| Menu Thống kê | 853 → 45 ms | 853 → 399 |
| Menu lần 2 (warm), 9 mục | 500–826 ms → 40–82 ms | — |
| Mở thẻ đề (hộp thoại) | 250 → 62 ms | 394 → 258 |
| Bắt đầu làm bài | 834 → 68 ms | 2544 → 2647 |
Kết luận: thời gian chờ server không đổi (dev, Next không prefetch) nhưng người dùng thấy phản hồi trong < 120 ms thay vì 0,5–1,2 s. Số "xong" lần sau lệch do máy đang tải ~20 (3 worker + e2e). Bảng gốc: `scratchpad/after1.tsv` (trước), `after3.tsv` (sau).
Quyết định: không thêm `useOptimistic` — các nút server action trong app (exam-select, reason-picker, form) đã dùng `useTransition` + `pending`, không có trạng thái nào đoán trước được để cập nhật lạc quan.
