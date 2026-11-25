# Từ vựng đầy đủ (phủ từ còn thiếu, phần 5/5)

Nhánh: content/vocab-full
Phụ thuộc: 2026-11-23-vocab-full-scope.md

## Input
Owner (2026-11-23): "dữ liệu đầy đủ để đạt 7.0". Plan này viết nội dung cho **phần `cov-5`** trong `content/vocab/batches/plan-v3.md` (do worker scope tạo): các nhóm còn thiếu để mọi từ cần cho band 7.0 đều có mục từ đầy đủ.

## Phạm vi đã chốt (từ worker scope)
- Có **5 phần** `cov-1`…`cov-5` (4 phần sẽ vượt giới hạn 120 nhóm/phần). Phần này: **111 nhóm · 773 từ** (loại `topic`). Ước lượng ≈ 16 lô × 50 từ.
- Nhóm xếp theo cấp rồi theo chữ cái, nên tên nhóm dạng `<cấp>-general-<từ đầu>-to-<từ cuối>`: mỗi nhóm là các từ liền kề, nhiều nhóm sẽ không có chủ đề chung. Cho phép **gom lại trong phạm vi phần này** (đổi nhóm giữa các nhóm của chính phần này, mỗi từ vẫn đúng 1 nhóm, 6–8 từ/nhóm, không từ nào ra ngoài hay thêm vào, đổi tên slug theo chủ đề mới) để nhóm có chủ đề/họ từ thật; ghi các thay đổi vào Kết quả. Từ cùng lemma khác từ loại nằm ở nhóm khác nhau.

## Context
- Định dạng v2: [word-groups-format.md](../content/seed/vocab/word-groups-format.md); mẫu chất lượng: lô thử `content/seed/vocab/*/pilot-*.jsonl` + đợt 1. Giải thích kiểu learner's dictionary (nghĩa, cách dùng, ví dụ, vì sao ra nghĩa), học theo nhóm 6–8 từ có đoạn ngữ cảnh, ôn bằng câu ngữ cảnh.
- Chỉ viết các nhóm của phần `cov-5`: file `content/seed/vocab/{entries,groups}/cov-5-NN.jsonl`, `content/vocab/batches/cov-5-*.md`.
- Tự viết, không chép/diễn lại sát từ điển có bản quyền. Ví dụ ở mức người học IELTS 6.0–7.5, tự nhiên.

## Plan
- [ ] Đọc định dạng, phần `cov-5` của plan-v3, lô mẫu
- [ ] Viết theo lô ≤ 50 từ (`plan-batch.mjs --batch cov-5-01 --words …`), mỗi lô `validate.mjs` xanh rồi commit ngay
- [ ] Tự đọc lại ngẫu nhiên 10%; sửa
- [ ] `validate.mjs` toàn bộ xanh; ghi số nhóm/từ vào Kết quả
## Kết quả
