# F4 — Chấm + đổi band

Thuộc: [Sprint 2](index.md). Code: `lib/scoring` (không có màn riêng).

## Mục tiêu

- Chấm đúng như IELTS thật. Hàm dùng chung cho mọi sprint.

## Logic

### Chấm từng câu

- Chuẩn hoá: bỏ khoảng trắng thừa, chữ thường, bỏ dấu câu ở 2 đầu.
- Đúng nếu khớp 1 đáp án trong `answers` (có cả cách viết khác: "3" / "three", "colour" / "color").
- Quá giới hạn từ → sai (số "25" tính 1 từ).
- Chọn 2 đáp án: mỗi chữ đúng 1 điểm, không xét thứ tự.
- Bỏ trống → sai.

### Đổi điểm ra band

Chỉ cả đề 40 câu mới có band. Luyện phần: chỉ x/N. Dòng thấp nhất là **sàn**: hiện "≤ 3.5" (L) hoặc "≤ 3.0" (R).

| Listening | Band | Reading Academic | Band | Reading General | Band |
| --- | --- | --- | --- | --- | --- |
| 39–40 | 9.0 | 39–40 | 9.0 | 40 | 9.0 |
| 37–38 | 8.5 | 37–38 | 8.5 | 39 | 8.5 |
| 35–36 | 8.0 | 35–36 | 8.0 | 37–38 | 8.0 |
| 32–34 | 7.5 | 33–34 | 7.5 | 36 | 7.5 |
| 30–31 | 7.0 | 30–32 | 7.0 | 34–35 | 7.0 |
| 26–29 | 6.5 | 27–29 | 6.5 | 32–33 | 6.5 |
| 23–25 | 6.0 | 23–26 | 6.0 | 30–31 | 6.0 |
| 18–22 | 5.5 | 19–22 | 5.5 | 27–29 | 5.5 |
| 16–17 | 5.0 | 15–18 | 5.0 | 23–26 | 5.0 |
| 13–15 | 4.5 | 13–14 | 4.5 | 19–22 | 4.5 |
| 10–12 | 4.0 | 10–12 | 4.0 | 15–18 | 4.0 |
| 0–9 (sàn) | 3.5 | 8–9 | 3.5 | 12–14 | 3.5 |
| | | 0–7 (sàn) | 3.0 | 0–11 (sàn) | 3.0 |

### Làm tròn

- `roundBand(x) = floor(x × 2 + 0.5) / 2`.
- Tổng = làm tròn trung bình L, R, W, S; chỉ khi đủ 4. Vd 6.5, 6.5, 5.5, 6.5 → 6.25 → **6.5**.
- Writing = làm tròn `(T1 + 2 × T2) / 3`. Vd 6, 7 → **6.5**.
- Speaking = làm tròn trung bình 4 tiêu chí.

### CEFR

| Band | CEFR |
| --- | --- |
| ≥ 8.5 | C2 |
| 7.0–8.0 | C1 |
| 5.5–6.5 | B2 |
| 4.0–5.0 | B1 |
| 3.0–3.5 | A2 |
| < 3.0 | A1 |

Mô tả theo band làm tròn xuống: 9 Thành thạo · 8 Rất tốt · 7 Tốt · 6 Khá · 5 Trung bình · 4 Hạn chế · 3 Rất hạn chế · ≤ 2 Gián đoạn.

### Chống xem trước đáp án

- Đã xem đáp án đề này trong 24 giờ trước khi bắt đầu → không band, không XP, vẫn có điểm thô.
- Hiện: "Bạn đã xem đáp án đề này trong 24 giờ qua — chỉ có điểm thô, không tính band, không cộng XP."

### XP

- 1 lần / lượt: luyện L 10 · luyện R 15 · cả đề L 40 · cả đề R 55. Lượt cả đề đầu tiên → huy hiệu `first_test`.

## Luồng

```mermaid
flowchart TD
  A(["Nộp"]) --> B["Chấm từng câu"] --> C["Điểm thô"] --> D{"Cả đề?"}
  D -->|Có| E["Đổi band"] --> F["CEFR"] --> G["XP"]
  D -->|Không| G
  G --> H["Ghi câu sai · F7"]
```
