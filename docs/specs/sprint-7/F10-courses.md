# F10 — Khoá học TOEIC

Thuộc: [Sprint 7](index.md). Route: `/toeic/courses`, `/toeic/courses/<slug>`. Dùng module Bài học S6 (`program = 'toeic'`).

## Mục tiêu

- Học chiến lược từng Part / dạng câu và luyện theo 3 tầng.

## Logic

- **Chiến lược:** 1 bài tổng quan ("Cách phần X được chấm") + 1 bài / Part hoặc dạng câu:

| Kỹ năng | Số bài | Gồm |
| --- | --- | --- |
| Nghe | 5 | tổng quan, Part 1–4 |
| Đọc | 4 | tổng quan, Part 5–7 |
| Viết | 4 | tổng quan, Q1–5, Q6–7, Q8 |
| Nói | 6 | tổng quan, Q1–2, Q3–4, Q5–7, Q8–10, Q11 |

- **Luyện tập:** 3 tầng Sơ cấp / Trung cấp / Nâng cao (Viết, Nói ghi mốc 100+ / 140+ / 170+). Mã bài: L-B1, R-B1, W-B1, S-B1…
- Các bước trong bài:

| Kỹ năng | Bước |
| --- | --- |
| Nghe | Nghe → Trắc nghiệm → AI phân tích câu sai |
| Đọc | Chiến lược → Đọc & trả lời → AI phân tích câu sai |
| Viết | Bài giảng → Bài tập → Viết → AI chấm |
| Nói | Bài giảng → Bài tập → Ghi âm → AI chấm |

- AI phân tích chỉ gọi khi bấm. Mọi bài mở, không giới hạn số bài; chỉ giới hạn lượt AI.

## Luồng

```mermaid
flowchart TD
  A(["Tab kỹ năng"]) --> B{"Chiến lược / Luyện tập"} --> C["Bài"] --> D["Từng bước · thanh tiến độ"] --> E(["Xong"])
```

## Mô tả

- Tab Nghe · Đọc · Viết · Nói (có số bài); tab con Chiến lược · Luyện tập.
- Rỗng: "Chưa có bài cho kỹ năng này."
