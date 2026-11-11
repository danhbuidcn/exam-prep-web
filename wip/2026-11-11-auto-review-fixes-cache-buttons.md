# Sửa lỗi Important từ review + cache localStorage + nút mượt

## Input
Owner (2026-11-11): chạy tự động, dùng hết token 2 account để làm xong app. Toàn quyền theo `docs/decisions.md` (không chờ `ok` từng bước).
Gộp phần còn dở của: [ui-gaps-and-cache](2026-11-11-ui-gaps-and-cache.md) (A3, B, C3–C5, D1) và 4 lỗi Important ở [code-review](../docs/reviews/2026-11-11-code-review.md).

## Plan
- [ ] Đọc code liên quan, review report, wip ui-gaps-and-cache; chi tiết hoá các bước dưới nếu cần
- [ ] Sửa 4 lỗi Important trong `docs/reviews/2026-11-11-code-review.md` (có test)
- [ ] ui-gaps A3: chạy `e2e-s2`
- [ ] ui-gaps B2–B6: cache localStorage nội dung đề/bài (theo plan trong file cũ)
- [ ] ui-gaps C3–C5: nút mượt (prefetch, trạng thái chờ, transition), đo trước/sau
- [ ] `npm test`, `tsc`, `e2e-s2`, `e2e-s3` xanh; tự review diff
- [ ] Đánh dấu file ui-gaps-and-cache và dòng của nó trong `wip/index.md` là ✅ (trỏ sang file này)
- [ ] Không deploy (release gộp ở việc release sau)

## Kết quả
