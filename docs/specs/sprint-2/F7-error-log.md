# F7 — Nhật ký lỗi

Thuộc: [Sprint 2](index.md). Route: `/ielts/error-log`, `?tab=map`, `?tab=ws`.

## Mục tiêu

- Biết vì sao mất điểm. Sửa nguyên nhân, không chỉ sửa câu.

## Logic

- Nộp bài → câu sai hoặc trống tính từ `attempts.answers` + đề (không có bảng riêng, xem [db-personal.md](../architecture/db-personal.md)).
- Tự gán lý do (theo luật, không AI), xét lần lượt:

| # | Điều kiện | Lý do |
| --- | --- | --- |
| 1 | Bỏ trống | Hết giờ |
| 2 | Có từ khoá chưa thuộc (chưa ôn xong ở S3, hoặc cao hơn cấp hiện tại) | Không biết từ |
| 3 | Câu chọn, phương án đã chọn có từ trùng với đoạn chứa đáp án | Dính bẫy |
| 4 | Câu có cặp paraphrase (cùng ý, khác chữ) | Không nhận ra paraphrase |
| 5 | Còn lại (mặc định) | Dính bẫy |

- Người học đổi lý do → bỏ nhãn "tự động".

## Luồng

```mermaid
flowchart TD
  A(["Nộp bài"]) --> B["Ghi câu sai + lý do"] --> C["Nhật ký lỗi"]
  C --> D["Đổi lý do"]
  C --> E["Xem bài làm"]
  C --> F["Luyện lại phần"]
  C --> G["Bản đồ paraphrase"] --> H["Lưu vào ôn từ vựng · S3"]
```

## Mô tả

- Tab kỹ năng: Tất cả · Reading · Listening · Writing · Speaking.
- **Điểm mất ở đâu (30 ngày):** mỗi kỹ năng 1 thanh màu theo lý do + câu nhận xét ("9/10 câu do Hết giờ").
- 3 tab: **Câu sai** · **Bản đồ paraphrase** · **Viết & Nói**.
- **Câu sai:** lọc lý do, đề, nguồn; phân trang (xem dưới). Thẻ: dạng câu · đề · câu hỏi · **Bạn trả lời** (đỏ) · **Đáp án** (xanh) · lý do + **Đổi** · Vì sao · **Chỉ chỗ đáp án** · **Xem bài làm** · **Mở đề**.
- **Bản đồ paraphrase:** "cụm trong câu hỏi ↔ cụm trong bài", bỏ trùng; **Lưu vào ôn từ vựng** (đã lưu → "Đã lưu").
- **Viết & Nói:** từ S4 ([F8](../sprint-4/F8-feedback-list.md)): lỗi lặp, tìm, lọc kỹ năng, phân trang.
- Rỗng: "Chưa có lỗi nào trong 30 ngày. Làm một đề để bắt đầu." + **Đề thi thử**.
- **Phân trang:** dùng thành phần chung, xem [components.md](../design/components.md#phân-trang).
