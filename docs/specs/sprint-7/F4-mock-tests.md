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

```text
Tab kỹ năng → đề → Bắt đầu
  ├─ Nghe/Đọc → Chế độ thi (F6) với đề chọn sẵn
  └─ Viết/Nói → "Thi cả bài" / "Luyện theo dạng câu"
```

## Mô tả

- "Đề thi thử TOEIC" + Chế độ thi → · Lịch sử.
- 4 tab có số đề. "Tiếp tục bài đang làm" hoặc "Chưa có bài đang làm dở".
- Thẻ "Đề ngẫu nhiên — Ưu tiên đề chưa làm, rồi đến đề làm lâu nhất".
- Thẻ đề: "Đề 01", kỹ năng, số câu, thời gian, "Chưa làm" / điểm gần nhất, Bắt đầu. Viết/Nói lọc: Tất cả · Đã làm · Chưa làm.
- Rỗng: "Chưa có đề. Chạy seed nội dung TOEIC."
- **Lịch sử:** lọc Tất cả · Nghe & Đọc · Nói & Viết · Nghe · Đọc · Nói · Viết · Luyện tập. Dòng: loại, ngày, "Nghe 250 · Đọc 300", tổng /990 hoặc x/30, thời gian. Bấm → [F7](F7-result.md).
