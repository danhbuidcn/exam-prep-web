# Từ vựng cấp còn "Sắp có", Ngữ pháp chủ đề "Sắp có" + nạp nội dung Q23–Q25 lên PROD

Nhánh: main.
Phụ thuộc: việc trước trong docs/queue.md

### Input
`vocab.levelSoon` (cấp từ vựng chưa có), `grammar.soon` (chủ đề ngữ pháp chưa có).

### Output
- Mọi cấp từ vựng và chủ đề ngữ pháp đang liệt kê đều có nội dung đủ để học; không còn chip "Sắp có".
- Nội dung từ Q23, Q24 và task này được nạp lên PROD (số đếm khớp) và deploy.

### Context
- Xác định cấp/chủ đề nào đang "Sắp có" bằng DB + i18n; viết nội dung theo định dạng hiện có (validate xanh).
- Nạp PROD: sao lưu DB trước, `seed.mjs` các phần mới, `db push --dry-run` nếu có migration, `deploy.sh`; kiểm PROD. Được deploy (owner đã cho phép).

### Plan
- [ ] Liệt kê cấp từ vựng + chủ đề ngữ pháp chưa có nội dung
- [ ] Viết nội dung, validate, seed local
- [ ] Bỏ nhánh "Sắp có" trong UI; test + e2e xanh
- [ ] Sao lưu + seed PROD (gốc từ Q23, phát âm Q24, phần này), deploy, kiểm PROD, đếm khớp; push
## Kết quả
