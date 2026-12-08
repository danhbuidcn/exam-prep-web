# Làm sai thì làm lại rồi nộp lại

Trạng thái: ✅ xong (chưa deploy)

### Input
Owner 2026-12-08: "khi làm sai có thể làm lại để submit".

### Context
- Đã có làm lại: Bài học (`lessons/exercise-block`), Chính tả (sửa ô sai), nghe-gõ nhóm từ (Q36c), Phát âm (câu sai xếp lại cuối lượt).
- Không áp dụng cho bài đo: Thi vượt chặng, Tìm lỗ hổng, đề thi thử, ôn SRS (làm lại làm sai lịch ôn).
- Luật (như Q36c): sai lần 1 → chưa lộ đáp án, nút "Làm lại" + "Xem đáp án"; sai lần 2 → lộ đáp án; điểm/XP tính lần đầu.

### Plan
- [x] Phần dùng chung `components/take/retry.tsx` (`useRetry`, `RetryBox`, `sameAnswer`) + `retry.test.tsx`.
- [x] Ngữ pháp luyện tập: sai lần 1 ẩn đáp án → Làm lại (chấm lại ở máy, không gọi server) / Xem đáp án; danh sách xem lại tách ra `practice-review.tsx`; `practice-runner.test.tsx`.
- [x] Câu chọn nhóm từ: chuyển sang `vocab/mcq-step.tsx`, giữ trạng thái qua tải lại; `mcq-step.test.tsx`.
- [x] Thẻ Ngữ pháp câu chọn: **không làm** — chỉ 2 lựa chọn, sai lần 1 thì "làm lại" chỉ còn 1 đáp án, không có gì để luyện.
- [x] Test web 189/189, kiểm kích thước file ok; commit.

### Kết quả
