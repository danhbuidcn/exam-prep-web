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
- [x] Liệt kê cấp từ vựng (vocab: chỉ còn khoá i18n chết `vocab.levelSoon`; ngữ pháp: 16 chủ đề developing/advanced chưa có bài) + chủ đề ngữ pháp chưa có nội dung
- [x] Viết nội dung (16 bài × 27 câu, 1 bài/chủ đề), validate, seed local
- [x] Bỏ nhánh "Sắp có" trong UI; test + e2e xanh
- [ ] Sao lưu + seed PROD (gốc từ Q23, phát âm Q24, phần này), deploy, kiểm PROD, đếm khớp; push
## Kết quả
