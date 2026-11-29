# F8 — Danh sách Nhận xét + lỗi lặp

Thuộc: [Sprint 4](index.md). Route: `/ielts/feedback` · tab "Viết & Nói" ở Nhật ký lỗi (S2).

## Mục tiêu

- Xem lại mọi bài đã chấm; biết lỗi nào mình hay lặp.

## Logic

- Chấm xong → mỗi loại lỗi trong bài cộng 1 vào `writing_speaking_mistakes` (theo người, kỹ năng, loại lỗi). 1 bài nhiều lỗi cùng loại chỉ +1.
- Chưa có bài → hiện 2 bài mẫu (1 Viết + 1 Nói; nhãn "Mẫu", đọc từ `content/seed/feedback-samples.json`). Bấm mẫu → mở trang kết quả [F3](F3-writing-result.md) / [F5](F5-speaking-result.md), chỉ đọc. Có bài thật → ẩn mẫu.

## Luồng

```mermaid
flowchart TD
  A(["/ielts/feedback"]) --> B["Lọc"] --> C["Bấm thẻ"] --> D["Trang kết quả · F3 / F5"]
  E(["Nhật ký lỗi"]) --> F["Viết & Nói"] --> G["Lỗi lặp"] --> H["Luyện ngay"]
```

## Mô tả

- **Nhận xét:** lọc Tất cả · Viết · Nói. Thẻ: kỹ năng, task/part, phạm vi, ngày, band hoặc trạng thái (Đang chấm · Chờ lượt AI · Chờ nhận giọng · Lỗi — Chấm lại). Mới nhất trước, 20 thẻ/trang. Rỗng: bài mẫu + **Làm một đề**.
- **Viết & Nói:** "N lỗi lặp từ M chỗ sửa". Thẻ: kỹ năng, loại lỗi, số lần, lần gần nhất, câu gốc → sửa, chip bài ngữ pháp, **Luyện ngay**. Nhiều lần nhất trước; tìm loại lỗi, lọc Viết/Nói, 10 thẻ/trang (danh sách chung). Rỗng: "Chưa có lỗi Viết/Nói nào được ghi".
