# Đường học: mỗi ngày 1 bước, xong 1 mục là đạt + gom repo

## Input
Owner 2026-11-18: "mỗi ngày 1 step. 1 step sẽ có nhiều mục, VD Duolingo. mỗi ngày tôi chỉ cần hoàn thành 1 mục là được. … 2 repo exam-prep-web, exam-prep-wt, gom hết vào 1 repo và làm mock up trên đó."

## Output
- Chỉ còn 1 thư mục `exam-prep-web`; mockup làm thẳng trên `main`.
- F11 + mockup đổi sang: 1 nút trên đường = 1 ngày; bấm → danh sách mục của ngày; xong 1 mục = đạt ngày (chuỗi ngày +1); làm thêm → thêm sao.

## Context
- `exam-prep-wt` không phải repo: là thư mục chứa git worktree của `exam-prep-web`.
- S5 đã review (0 Critical, 2 Important đã sửa) → merge được vào main; S4, F9 chưa review → giữ worktree.

## Plan
- [x] Merge nhánh S5 (code S5 + mockup F11) vào main; test 302 xanh
- [x] Xoá 3 worktree đã merge; chuyển S4, F9 vào `.worktrees/` (bỏ qua git); xoá thư mục `exam-prep-wt`
- [x] Owner bổ sung giữa chừng: "không ghi ngày cho step. phải hoàn thành step hiện tại mới làm step tiếp theo được" → bỏ mô hình nút ngày
- [x] Spec F11: Bước không gắn ngày, xong hết mục mới mở Bước sau, mục tiêu ngày = 1 mục; bỏ sao, bù, bỏ qua bài
- [x] Mockup `road.js` viết lại + css + menu màn (`data.js`) + `screens.md`
- [x] Ảnh 17 màn × 3 cỡ × sáng/tối = 102 ảnh, không lỗi trang
- [x] Commit + push; báo owner xem
- [x] Owner góp ý vòng 2 (cùng ngày): máy tính hiện chi tiết bước ở cột phải; đường thẳng; không trống; xem tất cả chặng; nhiều bước mỗi chặng; tham khảo Duolingo trên tablet; chỉ hiện bước của chặng chọn; cột phải gọn; dải chặng 90%; bỏ hình minh hoạ → mockup v4 (108 ảnh)
- [x] Owner "review lại mockup, nhiều lỗi" → v4.2 sửa 15 lỗi: dải chặng hở khe/lộ nút phía sau (bọc dính nền đặc, đo chiều cao thanh trên), thanh trên trong suốt, bong bóng "Tiếp tục" đè nút trên, vòng tiến độ có chấm thừa, viền chọn chồng vòng, ô chi tiết đè vòng, danh sách chặng trượt dưới dải + cuộn tới chặng đang chọn, cột phải bị cắt (gọn lại, cao vừa khung), màu đỏ Tiền IELTS trông như lỗi → xanh dương, chặng chưa mở dải xám, icon mục trong ô chi tiết sai màu, mục xong màu lệch, chuỗi ngày ở thanh trái lệch thanh trên, % mốc ở Dạng danh sách lệch, câu hỏi Nghe là câu Đọc, dòng kết quả xuống hàng xấu, nút "Xem lại bài" trông bấm được. 108 ảnh chụp lại, 0 lỗi trang, 0 cuộn ngang
- [ ] Owner chốt mockup v4 → worker code F11 (core + API + web) theo spec mới

## Kết quả
- Repo duy nhất: `exam-prep-web`; worktree S4, F9 ở `.worktrees/`.
- Mockup: `docs/specs/sprint-5/design/demo/index.html#/ielts/plan?s=mid`; ảnh `docs/specs/sprint-5/design/screenshots/road-*`.
