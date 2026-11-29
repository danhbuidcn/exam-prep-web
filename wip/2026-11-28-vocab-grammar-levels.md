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
- [x] Sao lưu + seed PROD (gốc từ Q23, phát âm Q24, phần này), deploy, kiểm PROD, đếm khớp; push
## Kết quả
- Ngữ pháp: 16 chủ đề (developing 11, advanced 5) chưa có bài → viết mỗi chủ đề 1 bài (27 câu + 1 câu kiểm tra, song ngữ) trong `content/seed/grammar/`; `tiers.json` lessons=1; test `grammar content` xanh (41), core 451 test xanh. Từ nay bài ghép (mixed sets) tạo cho cả tier developing (5) + advanced (2): local 71 bài + 18 bộ = 89 hàng, 2008 câu.
- Từ vựng: cấp nào cũng có bộ từ; `vocab.levelSoon` là khoá i18n chết → xoá. UI: bỏ nhánh "Sắp có" ở trang chủ đề và lưới chủ đề ngữ pháp; xoá `grammar.soon`.
- Test: `apps/web/scripts/e2e-grammar-topics.mjs` (mới) xanh trên local: 40 chủ đề, 71 bài, không còn "Sắp có". `e2e-s3.mjs` đã sửa số bài 55→71 nhưng đoạn từ vựng của nó vốn hỏng từ Q22 (không đụng).
- PROD: sao lưu `~/backups/exam-prep-web/prod-public-2026-11-29-q25.dump` (5,3 MB, 603 mục). Nạp `seed-s3 --only grammar`, `word-groups/seed.mjs`, `seed-pronunciation.mjs` (sửa `--cloud` dùng khoá project duy nhất; 590 audio). Số đếm PROD = local: grammar_lessons 89, exercises 2008, pronunciation 8/60/498, word_roots 332, word_groups 1032. Không có migration; `deploy.sh` (dry-run xanh) → READY, `/login` 200, `/api/v1/app-version` 200, `/ielts/grammar` 307→login. Chưa bấm thử sau đăng nhập trên PROD (không có tài khoản thử).
- Quyết định: 1 bài/chủ đề (đủ để học, tránh viết 40+ bài); chưa dùng `explanation_en` dài.
- Còn lại: chủ đề developing/advanced mới chỉ 1 bài, có thể mở rộng sau.

