# F8 — Máy tính band

Thuộc: [Sprint 2](index.md). Route: `/ielts/tools` (khối "Máy tính band").

## Mục tiêu

- Tự tính band nhanh. Dùng đúng hàm của [F4](F4-scoring.md); không lưu DB, không dùng AI.

## Logic

| Máy tính | Nhập | Kết quả |
| --- | --- | --- |
| Tổng | L / R / W / S (1.0–9.0, bước 0.5) | "Trung bình 6.25 → Band 6.5" |
| Listening | Số câu đúng 0–40 | "30/40 → Band 7.0" |
| Reading | Academic / General + số câu 0–40 | 30/40: Academic 7.0 · General 6.0 |
| Writing | Band Task 1, Task 2 | `(T1 + 2·T2) / 3`, làm tròn |
| Speaking | 4 tiêu chí | Trung bình, làm tròn |

- Hiện kết quả ngay khi nhập đủ, không có nút Tính.
- Thiếu ô → "Band sẽ hiện ở đây (k/4 đã nhập)". Ngoài 0–40 → "Nhập số từ 0 đến 40".

## Mô tả

- 5 thẻ, mỗi thẻ có nút **↻ Đặt lại**. Cách tính và hỏi đáp để trong hướng dẫn sử dụng (làm sau).
- Các khối khác trong `/ielts/tools`: "Sắp có" tới S6.
