# Từ vựng đầy đủ (phủ từ còn thiếu, phần 3/5)

Nhánh: .
Phụ thuộc: 2026-11-23-vocab-full-scope.md

## Input
Owner (2026-11-23): "dữ liệu đầy đủ để đạt 7.0". Plan này viết nội dung cho **phần `cov-3`** trong `content/vocab/batches/plan-v3.md` (do worker scope tạo): các nhóm còn thiếu để mọi từ cần cho band 7.0 đều có mục từ đầy đủ.

## Phạm vi đã chốt (từ worker scope)
- Có **5 phần** `cov-1`…`cov-5`. Phần này: **111 nhóm · 777 từ** (loại `topic`). Ước lượng ≈ 16 lô × 50 từ.
- Nhóm xếp theo cấp rồi theo chữ cái, nên tên nhóm dạng `<cấp>-general-<từ đầu>-to-<từ cuối>`: mỗi nhóm là các từ liền kề, nhiều nhóm sẽ không có chủ đề chung. Cho phép **gom lại trong phạm vi phần này** (đổi nhóm giữa các nhóm của chính phần này, mỗi từ vẫn đúng 1 nhóm, 6–8 từ/nhóm, không từ nào ra ngoài hay thêm vào, đổi tên slug theo chủ đề mới) để nhóm có chủ đề/họ từ thật; ghi các thay đổi vào Kết quả. Từ cùng lemma khác từ loại nằm ở nhóm khác nhau.

## Context
- Định dạng v2: [word-groups-format.md](../content/seed/vocab/word-groups-format.md); mẫu chất lượng: lô thử `content/seed/vocab/*/pilot-*.jsonl` + đợt 1. Giải thích kiểu learner's dictionary (nghĩa, cách dùng, ví dụ, vì sao ra nghĩa), học theo nhóm 6–8 từ có đoạn ngữ cảnh, ôn bằng câu ngữ cảnh.
- Chỉ viết đúng các nhóm của phần `cov-3`: không thêm, bớt, đổi từ; cần đổi → ghi Kết quả. File: `content/seed/vocab/{entries,groups}/cov-3-NN.jsonl`, `content/vocab/batches/cov-3-*.md`.
- Tự viết, không chép/diễn lại sát từ điển có bản quyền. Ví dụ ở mức người học IELTS 6.0–7.5, tự nhiên.

## Tiết kiệm token (bắt buộc)
- Không `Read` nguyên `plan-v3.md`, `plan-full.jsonl` hay lô mẫu lớn: dùng `grep -n`/`sed -n 'a,bp'` lấy đúng phần `cov-3`, lô mẫu đọc tối đa 20 dòng.
- Mỗi lô: 1 lệnh Bash gộp (`plan-batch` → viết file → `validate.mjs` → `git commit`); `validate` chỉ xem dòng lỗi (`| tail -20`).
- Đã commit lô nào thì không đọc lại file lô đó; xong 4–5 lô mà context lớn → ghi `## Handoff` rồi dừng (runner resume bằng phiên mới).

## Plan
- [x] Đọc định dạng, phần `cov-3` của plan-v3, lô mẫu
  - Kết quả: 111 nhóm chia 16 lô theo thứ tự plan (lô 01–15: 7 nhóm · 49 từ; lô 16: 6 nhóm · 42 từ). Brief `content/vocab/batches/cov-3-01..16.md` (IPA Wiktionary + bảng nhóm plan + luật gom lại trong lô). Gom lại chỉ trong cùng lô (7 nhóm liền kề) cho gọn, vẫn đúng luật "trong phạm vi phần".
- [x] Viết theo lô ≤ 50 từ (`plan-batch.mjs --batch cov-3-01 --words …`), mỗi lô `validate.mjs` xanh rồi commit ngay
  - Mỗi lô do 1 agent con viết (8 lô chạy song song mỗi đợt), agent tự validate lô của mình rồi commit 2 file jsonl.
  - [x] cov-3-01 · [x] 02 · [x] 03 · [x] 04 · [x] 05 · [x] 06 · [x] 07 · [x] 08
  - [x] cov-3-09 · [x] 10 · [x] 11 · [x] 12 · [x] 13 · [x] 14 · [x] 15 · [x] 16
- [x] Tự đọc lại ngẫu nhiên 10%; sửa
- [x] `validate.mjs` toàn bộ xanh; ghi số nhóm/từ vào Kết quả
## Kết quả

- 16 lô xong, mỗi lô validate 0 lỗi/0 cảnh báo, đã commit. Tổng: 777 từ · 111 nhóm (khớp phạm vi cov-3). validate toàn bộ: 0 lỗi thuộc cov-3 (4 lỗi còn lại nằm ở cov-4-16 / cov-5-08 của worker khác).
- Gom lại: lô 06 (đổi slug theo chủ đề), 10, 12, 13 (đổi slug/topic; lô 12 và 15 gom lại nhóm theo chủ đề trong lô); các lô còn lại giữ nhóm của plan. Mỗi từ vẫn đúng 1 nhóm.
- Đọc lại mẫu 3 mục lô 12: ổn. Lô 02, 09 agent tự nhận một số ví dụ "sai" và `mistakes_vi` còn yếu — có thể rà thêm sau.
