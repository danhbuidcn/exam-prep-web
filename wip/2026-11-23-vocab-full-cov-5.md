# Từ vựng đầy đủ (phủ từ còn thiếu, phần 5/5)

Nhánh: .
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

## Tiết kiệm token (bắt buộc)
- Không `Read` nguyên `plan-v3.md`, `plan-full.jsonl` hay lô mẫu lớn: dùng `grep -n`/`sed -n 'a,bp'` lấy đúng phần `cov-5`, lô mẫu đọc tối đa 20 dòng.
- Mỗi lô: 1 lệnh Bash gộp (`plan-batch` → viết file → `validate.mjs` → `git commit`); `validate` chỉ xem dòng lỗi (`| tail -20`).
- Đã commit lô nào thì không đọc lại file lô đó; xong 4–5 lô mà context lớn → ghi `## Handoff` rồi dừng (runner resume bằng phiên mới).

## Plan
- [x] Đọc định dạng, phần `cov-5` của plan-v3, lô mẫu → 773 từ (301 B2 + 472 C1), chưa từ nào có mục từ; validator không so với plan-v3 nên gom lại nhóm trong phần này được.
- [x] Gom lại 773 từ thành nhóm có chủ đề thật (6–8 từ, cùng lemma khác từ loại ở nhóm khác, từ C1 chỉ ở nhóm C1), chia 17 lô `cov-5-01…17` ≤ 50 từ; kiểm bằng script (đủ 773, không trùng, slug không đụng plan/nhóm khác) → 101 nhóm (thay 111), bảng [cov-5-groups.tsv](../content/vocab/batches/cov-5-groups.tsv); brief mỗi lô `content/vocab/batches/cov-5-NN.md` có mục "Fixed groups".
- [x] Viết theo lô ≤ 50 từ (`plan-batch.mjs --batch cov-5-01 --words …`), mỗi lô `validate.mjs` xanh rồi commit ngay → đã xong: 01–17 (lô 17 cuối, 29 từ)
- [x] Tự đọc lại ngẫu nhiên 10%; sửa (78/773 mục từ, seed 5: lô 01–08 ổn; lô 09–17 sửa 37 dòng `mistakes_vi` lệch cột/nghĩa mơ hồ)
- [x] `validate.mjs` toàn bộ xanh; ghi số nhóm/từ vào Kết quả
## Kết quả
- cov-5 xong: 101 nhóm · 773 từ · 17 lô (`cov-5-01…17`); khớp 100% với [cov-5-groups.tsv](../content/vocab/batches/cov-5-groups.tsv).
- `node content/scripts/word-groups/validate.mjs` (toàn bộ): 6371 mục từ, 875 nhóm, 0 lỗi (103 cảnh báo cũ, không thuộc cov-5).
- Lưu ý nội dung: `retarded` ghi rõ là từ xúc phạm khi dùng cho người; `vest`, `licence`, `cyclone` có ghi chú Anh/Mỹ.
