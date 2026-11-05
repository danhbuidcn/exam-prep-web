# F4 — Band dự đoán

Thuộc: [Sprint 5](index.md). Code: `lib/plan/band.ts`.

## Mục tiêu

- 1 hàm tính band hiện tại từng kỹ năng, dùng cho Dashboard, Lộ trình, Mastery.

## Logic

`predictBands(userId)` → `{ r, l, w, s, overall, source }`. Mỗi kỹ năng lấy nguồn đầu tiên có dữ liệu:

| # | Nguồn |
| --- | --- |
| 1 | Trung bình 5 bài chấm gần nhất (không tính đầu vào), làm tròn 0.5 |
| 2 | Band đầu vào gần nhất (F2, F3) |
| 3 | `ielts_profiles.current_band` |
| 4 | 3.0 |

- Bài chấm: lượt R/L trọn phần hoặc Chế độ thi có band; bài Viết/Nói đã chấm.
- `overall` = trung bình 4 kỹ năng, làm tròn kiểu IELTS. Dùng nguồn 2–4 → ghi "ước tính".

**Tầng** (`tierOf(overall)`):

| Band | Tầng |
| --- | --- |
| < 3.5 | Tiền IELTS |
| 3.5–4.0 | Nền tảng |
| 4.5–5.5 | Định dạng |
| ≥ 6.0 | Chính xác |
