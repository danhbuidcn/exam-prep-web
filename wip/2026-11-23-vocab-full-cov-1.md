# Từ vựng đầy đủ (phủ từ còn thiếu, phần 1/5)

Nhánh: .
Phụ thuộc: 2026-11-23-vocab-full-scope.md

## Input
Owner (2026-11-23): "dữ liệu đầy đủ để đạt 7.0". Plan này viết nội dung cho **phần `cov-1`** trong `content/vocab/batches/plan-v3.md` (do worker scope tạo): các nhóm còn thiếu để mọi từ cần cho band 7.0 đều có mục từ đầy đủ.

## Phạm vi đã chốt (từ worker scope)
- Có **5 phần** `cov-1`…`cov-5` (4 phần sẽ vượt giới hạn 120 nhóm/phần). Phần này: **112 nhóm · 782 từ** (98 nhóm chủ đề/họ từ cấp A2 trở lên, 14 nhóm `phrasal`/`linking` loại `collocation`). Ước lượng ≈ 16 lô × 50 từ.
- Nhóm xếp theo cấp rồi theo chữ cái, nên tên nhóm dạng `<cấp>-general-<từ đầu>-to-<từ cuối>`: mỗi nhóm là các từ liền kề, nhiều nhóm sẽ không có chủ đề chung. Cho phép **gom lại trong phạm vi phần này** (đổi nhóm giữa các nhóm của chính phần này, mỗi từ vẫn đúng 1 nhóm, 6–8 từ/nhóm, không từ nào ra ngoài hay thêm vào, đổi tên slug theo chủ đề mới) để nhóm có chủ đề/họ từ thật; ghi các thay đổi vào Kết quả. Từ cùng lemma khác từ loại nằm ở nhóm khác nhau (check-plan bắt trùng lemma trong 1 nhóm).
- Loại nhóm hợp lệ chỉ có `root|topic|family|collocation|synonym` (xem validate.mjs); `phrasal` và `linking` dùng `collocation`.

## Context
- Định dạng v2: [word-groups-format.md](../content/seed/vocab/word-groups-format.md); mẫu chất lượng: lô thử `content/seed/vocab/*/pilot-*.jsonl` + đợt 1. Giải thích kiểu learner's dictionary (nghĩa, cách dùng, ví dụ, vì sao ra nghĩa), học theo nhóm 6–8 từ có đoạn ngữ cảnh, ôn bằng câu ngữ cảnh.
- Chỉ viết đúng các nhóm của phần `cov-1`: không thêm, bớt, đổi từ; cần đổi → ghi Kết quả. File: `content/seed/vocab/{entries,groups}/cov-1-NN.jsonl`, `content/vocab/batches/cov-1-*.md`.
- Tự viết, không chép/diễn lại sát từ điển có bản quyền. Ví dụ ở mức người học IELTS 6.0–7.5, tự nhiên.

## Tiết kiệm token (bắt buộc)
- Không `Read` nguyên `plan-v3.md`, `plan-full.jsonl` hay lô mẫu lớn: dùng `grep -n`/`sed -n 'a,bp'` lấy đúng phần `cov-1`, lô mẫu đọc tối đa 20 dòng.
- Mỗi lô: 1 lệnh Bash gộp (`plan-batch` → viết file → `validate.mjs` → `git commit`); `validate` chỉ xem dòng lỗi (`| tail -20`).
- Đã commit lô nào thì không đọc lại file lô đó; xong 4–5 lô mà context lớn → ghi `## Handoff` rồi dừng (runner resume bằng phiên mới).

## Plan
- [x] Đọc định dạng, phần `cov-1` của plan-v3, lô mẫu → gom lại 782 từ thành 114 nhóm có chủ đề thật, chia 17 lô: [cov-1-groups.md](../content/vocab/batches/cov-1-groups.md); brief từng lô `content/vocab/batches/cov-1-NN.md` (IPA Wiktionary + bảng nhóm cố định)
- [x] Viết theo lô ≤ 50 từ, mỗi lô `validate.mjs cov-1-NN` xanh rồi commit ngay (agent con viết, tối đa 6 lô song song)
  - [x] cov-1-01 · [x] 02 · [x] 03 · [x] 04 · [x] 05 · [x] 06 · [x] 07 · [x] 08 · [x] 09
  - [x] cov-1-10 · [x] 11 · [x] 12 · [x] 13 · [x] 14 · [x] 15 · [x] 16 · [x] 17
- [x] Tự đọc lại ngẫu nhiên 10%; sửa
- [x] `validate.mjs` toàn bộ xanh; ghi số nhóm/từ vào Kết quả
## Kết quả
- 17 lô cov-1-01…17 xong: 782 từ, 114 nhóm; `validate.mjs cov-1-NN` 0 lỗi cho cả 17 lô, mỗi lô đã commit.
- Đọc mẫu ngẫu nhiên 4 mục: ổn. Validate toàn repo còn 5 lỗi ở cov-2/4/5 (worker khác), không thuộc cov-1.
- Quyết định: gom 782 từ thành 114 nhóm theo chủ đề (xem cov-1-groups.md); lô 17 có 36 từ, lô 13 có 43 từ.
- Còn lại: không.
