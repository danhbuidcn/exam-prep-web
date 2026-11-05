# F5 — Kết quả + xem lại

Thuộc: [Sprint 2](index.md). Route: `/ielts/{listening|reading}/[id]/result?attempt=`.

## Mục tiêu

- Biết điểm, biết sai ở đâu, vì sao, và luyện lại phần yếu ngay.

## Logic

- Gợi ý luyện lại (chỉ cả đề): phần điểm thấp nhất (bằng nhau → phần sau).
- Bài làm không phải của mình hoặc không có → 404 "Không tìm thấy bài làm".

## Luồng

```mermaid
flowchart TD
  A(["Kết quả"]) --> B["Lọc câu sai"] --> C["Vì sao"] --> D["Chỉ chỗ đáp án"]
  D --> E["Luyện lại Part N"]
  D --> F["Làm lại"]
  D --> G["Hỏi Gia sư AI · S6"]
```

## Mô tả

Trên → dưới:

- **Thẻ điểm:** band (hoặc "—" + "band đang chờ") · x/40 · CEFR + mô tả (vd "A2 · Rất hạn chế") · "+40 XP" · điểm từng phần ("PART 1 · x/10").
- Luyện phần: "x/N" + "Luyện phần · không tính band" + thời gian. Reading thêm "mục tiêu 20:00 × số passage", "nhanh hơn / chậm hơn mm:ss".
- **Dạng yếu:** "Sai N/M câu <dạng>" + **Hỏi Gia sư AI** (trước S6: "Sắp có").
- Nút **Làm lại**.
- **Xem lại câu hỏi:** lọc Tất cả / Sai; tab từng phần.
  - Ô điền: đáp án mình (đỏ) cạnh đáp án đúng (xanh); "+k" = có k cách viết khác được chấp nhận.
  - Trắc nghiệm: chọn sai viền đỏ, đúng viền xanh.
  - Ghép nối: "✗ Bạn chọn: X · Đáp án: Y".
  - Mỗi câu: **Vì sao** + **Chỉ chỗ đáp án** (mở bài, cuộn tới, tô xanh đoạn chứa đáp án).
- **"Làm lại phần này ngay"** (chỉ cả đề): "~10 phút (L) / ~20 phút (R), không tính điểm" → **Làm ngay** / **Để mai** (từ S5).
