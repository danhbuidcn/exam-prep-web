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
- [ ] ui-gaps C3–C5: nút mượt (prefetch, trạng thái chờ, transition), đo trước/sau
- [ ] `npm test`, `tsc`, `e2e-s2`, `e2e-s3` xanh; tự review diff
- [ ] Đánh dấu file ui-gaps-and-cache và dòng của nó trong `wip/index.md` là ✅ (trỏ sang file này)
- [ ] Không deploy (release gộp ở việc release sau)

## Kết quả
