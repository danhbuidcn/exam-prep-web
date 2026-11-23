# Quy đổi điểm TOEIC

Thuộc: [Sprint 7](../sprint-7/index.md). Code: `web/src/lib/scoring/toeic.ts`. Mọi điểm quy đổi đều ghi "ước lượng".

| Hàm | Công thức |
| --- | --- |
| `toeicSectionScore(correct, total)` | `5 + round(correct / total × 490 / 5) × 5`, trong 5–495, bước 5 |
| `toeicTotal(l, r)` | `l + r` (10–990); chỉ khi làm đủ Nghe và Đọc |
| `toeicSwScore(raw, rawMax)` | `round(raw / rawMax × 200 / 10) × 10`, 0–200; chỉ khi đủ mọi câu |

| Kỹ năng | Điểm thô tối đa |
| --- | --- |
| Viết | Q1–5 mỗi câu 0–3 · Q6–7 mỗi câu 0–4 · Q8 0–5 → 28 |
| Nói | Q1–10 mỗi câu 0–3 · Q11 0–5 → 35 |

- Ví dụ: 0/100 → 5 · 3/100 → 20 · 50/100 → 250 · 100/100 → 495 · Viết 14/28 → 100.

## Điểm dự đoán

- Nghe = trung bình điểm Nghe của 3 lượt thi gần nhất (chế độ thi thật, kể cả thi lẻ). Đọc tương tự. Tổng = Nghe + Đọc.
- Chưa thi → điểm bài đánh giá đầu vào. Chưa có cả hai → "Chưa đo".
- Lượt ôn lại không tính.
