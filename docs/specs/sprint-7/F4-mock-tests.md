# F4 — Danh sách đề TOEIC + lịch sử

Thuộc: [Sprint 7](index.md). Route: `/toeic/mock-tests?skill=`, `/toeic/mock-tests/history`.

## Mục tiêu

- Chọn đề theo kỹ năng; xem lại mọi lượt đã nộp.

## Logic

- Đề ngẫu nhiên: ưu tiên đề chưa làm, rồi đề làm lâu nhất.

| Kỹ năng | Câu · phút |
| --- | --- |
| Nghe | 100 câu · 45 phút |
| Đọc | 100 câu · 75 phút |
| Viết | 8 câu · 60 phút |
| Nói | 11 câu · 20 phút |

## Luồng

```mermaid
flowchart TD
  A(["Tab kỹ năng"]) --> B["Chọn đề"] --> C["Bắt đầu"] --> D{"Kỹ năng"}
  D -->|Nghe / Đọc| E["Chế độ thi · F6, đề chọn sẵn"]
  D -->|Viết / Nói| F{"Chọn"}
  F --> G["Thi cả bài"]
  F --> H["Luyện theo dạng câu"]
```

## Mô tả

- "Đề thi thử TOEIC" + Chế độ thi → · Lịch sử.
- 4 tab có số đề. "Tiếp tục bài đang làm" hoặc "Chưa có bài đang làm dở".
- Thẻ "Đề ngẫu nhiên — Ưu tiên đề chưa làm, rồi đến đề làm lâu nhất".
- Thẻ đề: "Đề 01", kỹ năng, số câu, thời gian, "Chưa làm" / điểm gần nhất, Bắt đầu. Viết/Nói lọc: Tất cả · Đã làm · Chưa làm.
- Rỗng: "Chưa có đề. Chạy seed nội dung TOEIC."
- **Lịch sử:** lọc Tất cả · Nghe & Đọc · Nói & Viết · Nghe · Đọc · Nói · Viết · Luyện tập. Dòng: loại, ngày, "Nghe 250 · Đọc 300", tổng /990 hoặc x/30, thời gian. Bấm → [F7](F7-result.md).
