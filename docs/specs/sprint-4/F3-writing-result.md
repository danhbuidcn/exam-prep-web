# F3 — Chấm Viết + kết quả

Thuộc: [Sprint 4](index.md). Route: `/ielts/feedback/writing/[submissionId]`. JSON: [ai-result.md](../design/ai-result.md).

## Mục tiêu

- Biết band từng tiêu chí, lỗi ở câu nào, sửa thế nào.

## Logic

- Mỗi task 1 job `grade_writing` (cả đề = 2 job).
- Server tự đếm lại số từ, tự tính band tổng = trung bình 4 tiêu chí, làm tròn 0.5.
- Band Viết cả đề = làm tròn `(T1 + 2 × T2) / 3`; thiếu 1 task → chỉ có band từng task.
- Chip bài ngữ pháp: bảng cố định `lib/ws/grammar-map.ts` đổi loại lỗi → bài ngữ pháp S3. Không khớp → không hiện.

| Trạng thái job | Trang hiện |
| --- | --- |
| Đang chờ, còn lượt | "Đang chấm…"; hỏi lại mỗi 15 giây |
| Đang chờ, hết lượt / chưa có khoá | "Hết lượt AI hôm nay — bài sẽ được chấm vào ngày mai" / "Chưa cấu hình AI"; vẫn xem được bài |
| Lỗi | "Chấm lỗi: <lý do>" + **Chấm lại** |
| Xong | Đủ các khối dưới |

## Luồng

```mermaid
flowchart TD
  A(["Nộp"]) --> B["Job chờ"] --> C["AI chấm"] --> D["Server tính lại band"] --> E["Trang kết quả"]
```

## Mô tả

Trên → dưới:

1. **Thẻ band:** band task, CEFR, số từ, phạm vi, 4 ô Task · Coherence · Lexical · Grammar.
2. **Mạnh nhất** và **Tập trung tiếp theo**.
3. **4 tiêu chí** (mở/đóng): band, nhận xét, 13 điểm thành phần ("chỉ để tham khảo").
4. **Hướng tới Band X** (X = band + 0.5): 3 việc, việc ưu tiên đứng đầu.
5. **Phản hồi chi tiết**, tab Task · Coherence · Vocabulary · Grammar:
   - Trái, 5 chế độ: Bản gốc · Nhận xét (tô lỗi, đánh số) · Viết lại band +1 · Dàn ý của tôi · Bài mẫu band 9 (S4 chưa có nội dung: luôn hiện "Đề này chưa có bài mẫu"; S6 đổ bài mẫu vào).
   - Phải: band + nhận xét + lỗi (câu sai gạch đỏ → sửa xanh, vì sao).
   - Vocabulary: phân bố A1–C2; cụm dùng lặp + 2 cách thay (bấm → lưu vào Từ của tôi).
   - Grammar: chip bài ngữ pháp liên quan.
6. **Nâng cấp cách diễn đạt** ([F6](F6-rewrite.md)).
7. Mẹo: "Tiêu chí kéo band xuống nhiều nhất: <tiêu chí>" + **Đến lộ trình**.
