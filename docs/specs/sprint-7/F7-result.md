# F7 — Kết quả /990 + xem lại

Thuộc: [Sprint 7](index.md). Route: `/toeic/exam/<attemptId>/result`.

## Mục tiêu

- Biết điểm, Part mất điểm, và việc nên làm tiếp.

## Logic

- Chỉ làm 1 phần → "Điểm 10–990 chỉ hiện khi làm đủ cả hai phần.", phần kia "Chưa tính điểm". Luyện Part → chỉ "x/y câu đúng".
- **Chẩn đoán** (luật):

| Sai nhiều nhất ở | Gợi ý |
| --- | --- |
| Part 1–4 | "Chép chính tả · Part N — sai k câu — nghe lại từng chữ" → đúng đoạn chính tả |
| Part 5–6 | Chủ đề ngữ pháp sai nhiều nhất → "Luyện nhanh Part 5 & 6" của chủ đề |
| Part 7 | "Ôn từ vựng từ câu sai" |

- "AI phân tích các câu sai": mỗi câu 1 job `toeic_explain`, tối đa 5 câu / lần.
- **Sau khi nộp:** câu sai → Nhật ký lỗi; từ khoá câu sai → Từ của tôi (nguồn `misses`) + thẻ ôn; cập nhật điểm dự đoán; kế hoạch hôm nay đánh dấu thi thử xong ("Đã hoàn thành 520/990") và thêm BỔ TRỢ.

## Luồng

```mermaid
flowchart TD
  A(["Nộp"]) --> B["Kết quả"] --> C["Part mất điểm"] --> D["Chẩn đoán"]
  D --> E["Bấm gợi ý"]
  D --> F["Xem lại bài làm"]
```

## Mô tả

- "KẾT QUẢ BÀI THI — Nghe & Đọc — Đề 01 · <ngày>".
- "TỔNG ĐIỂM x /990 (ước lượng)"; Nghe x/495, Đọc x/495.
- "Part mất điểm nhiều nhất": "Part N — a/b câu sai" + bẫy hay gặp + AI phân tích.
- "Chẩn đoán từ bài này" + "Lộ trình của bạn cũng đọc những lỗi này."
- "Câu sai cần ôn"; "Phân tích theo Part" P1–P7 (đúng/tổng, %, thanh); "Ôn tập từ vựng": Từ vựng Nghe / Đọc.
- "Tổng quan đáp án": lọc Chỉ câu sai / Tất cả; lưới số câu tô màu Đúng / Sai / Bỏ trống.
- **Xem lại 1 câu:** "Câu x / 200", đáp án bạn chọn + đúng, audio (Nghe), Giải thích, Hỏi AI, Transcript — Hiện, Câu trước / Câu tiếp.
