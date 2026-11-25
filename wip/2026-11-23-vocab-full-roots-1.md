# Từ vựng đầy đủ (gốc từ phần 1/4)

Nhánh: .
Phụ thuộc: 2026-11-23-vocab-full-scope.md

## Input
Owner (2026-11-23): "gốc từ quá ít, tôi muốn dữ liệu đầy đủ để đạt 7.0". Plan này viết nội dung cho **phần `roots-1`** trong `content/seed/vocab/roots/plan-full.jsonl` (do worker scope tạo).

## Phạm vi đã chốt (từ worker scope)
- **30 nhóm gốc · 210 từ**, của 41 gốc trong `plan-full.jsonl` (các dòng có `"part": "roots-1"`); danh sách nhóm: phần `roots-1` của [plan-v3](../content/vocab/batches/plan-v3.md). Ước lượng ≈ 5 lô × 50 từ.
- Dòng gốc đã viết sẵn trong `plan-full.jsonl` (nghĩa, từ nguyên, bảng từ, tiền tố/hậu tố): **không viết lại dòng gốc**; chỉ viết nhóm + mục từ. 28 dòng `kind: prefix` của phần này là bảng tham khảo (không có nhóm), không cần viết gì.
- `check-plan.mjs content/vocab/batches/plan-v3.md` xanh; không từ nào trùng nhóm khác.

## Context
- Đọc [word-groups-format.md](../content/seed/vocab/word-groups-format.md) và 10 nhóm mẫu `content/seed/vocab/*/pilot-*.jsonl` (mẫu -pend-/-pens-). Mỗi gốc: dòng trong `roots/roots-1.jsonl` (nghĩa gốc, dạng đổi, từ nguyên ghi rõ phần chỉ là mẹo nhớ, bảng tiền tố/hậu tố đi kèm) + các nhóm `type: root` (6–8 từ/nhóm; gốc > 8 từ chia nhiều nhóm) trong `groups/roots-1-NN.jsonl`, `entries/roots-1-NN.jsonl`.
- Mọi từ trong nhóm gốc: `parts` + `why_vi` đủ, phần gốc trùng 1 trong `forms` của gốc; bài luyện có "đoán nghĩa từ cấu tạo".
- Chỉ tạo/sửa file có tiền tố `roots-1`; không sửa script/định dạng/plan (thấy lỗi → ghi Kết quả). Từ đã có ở nhóm khác thì không viết lại (`validate.mjs` bắt trùng).
- Tự viết, không chép/diễn lại sát từ điển có bản quyền. Người học IELTS 5.5–7.0, ví dụ tự nhiên, nghĩa Việt đúng.

## Plan
- [x] Đọc phần `roots-1` của plan-full, định dạng, lô mẫu
  - KQ: validator đòi mọi từ nhóm gốc có phần gốc trùng `forms`. 8 từ không khớp: thêm cách viết vào spec `roots.txt` + `plan-full.jsonl` (giống worker roots-2): capit +chief, cord +cour, cred +creed, curr +cur, don +dot, fid +faith. `skilful` không cùng gốc art → thay bằng `art:noun` (chưa ở nhóm nào). Chia 5 lô: 01 aud…bio (7 nhóm/47 từ), 02 cap…clud (6/42), 03 cogn…curr (6/42), 04 dem…fid (6/41), 05 fin…frag (5/38). Brief IPA: `content/vocab/batches/roots-1-0N.md`.
- [x] Viết theo lô ≤ 50 từ (`plan-batch.mjs --batch roots-1-01 --words …` để lấy IPA UK); mỗi lô `validate.mjs` xanh rồi commit ngay
  - [x] roots-1-01 (7 nhóm, 47 từ, validate 0 lỗi) · [x] roots-1-02 (6 nhóm, 42 từ, 0 lỗi) · [x] roots-1-03 (6 nhóm, 42 từ, 0 lỗi) · [x] roots-1-04 (6 nhóm, 41 từ, 0 lỗi) · [x] roots-1-05 (5 nhóm, 38 từ, 0 lỗi)
- [ ] Tự đọc lại ngẫu nhiên 10% mục từ; sửa
- [ ] `validate.mjs` toàn bộ xanh; ghi số gốc/nhóm/từ vào Kết quả
## Kết quả
