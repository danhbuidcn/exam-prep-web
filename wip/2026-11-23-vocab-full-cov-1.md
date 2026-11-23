# Từ vựng đầy đủ (phủ từ còn thiếu, phần 1/4)

Nhánh: content/vocab-full
Phụ thuộc: 2026-11-23-vocab-full-scope.md

## Input
Owner (2026-11-23): "dữ liệu đầy đủ để đạt 7.0". Plan này viết nội dung cho **phần `cov-1`** trong `content/vocab/batches/plan-v3.md` (do worker scope tạo): các nhóm còn thiếu để mọi từ cần cho band 7.0 đều có mục từ đầy đủ.

## Context
- Định dạng v2: [word-groups-format.md](../content/seed/vocab/word-groups-format.md); mẫu chất lượng: lô thử `content/seed/vocab/*/pilot-*.jsonl` + đợt 1. Giải thích kiểu learner's dictionary (nghĩa, cách dùng, ví dụ, vì sao ra nghĩa), học theo nhóm 6–8 từ có đoạn ngữ cảnh, ôn bằng câu ngữ cảnh.
- Chỉ viết đúng các nhóm của phần `cov-1`: không thêm, bớt, đổi từ; cần đổi → ghi Kết quả. File: `content/seed/vocab/{entries,groups}/cov-1-NN.jsonl`, `content/vocab/batches/cov-1-*.md`.
- Tự viết, không chép/diễn lại sát từ điển có bản quyền. Ví dụ ở mức người học IELTS 6.0–7.5, tự nhiên.

## Plan
- [ ] Đọc định dạng, phần `cov-1` của plan-v3, lô mẫu
- [ ] Viết theo lô ≤ 50 từ (`plan-batch.mjs --batch cov-1-01 --words …`), mỗi lô `validate.mjs` xanh rồi commit ngay
- [ ] Tự đọc lại ngẫu nhiên 10%; sửa
- [ ] `validate.mjs` toàn bộ xanh; ghi số nhóm/từ vào Kết quả
## Kết quả
