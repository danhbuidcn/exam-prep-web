# Từ vựng đầy đủ (gốc từ phần 2/4)

Nhánh: content/vocab-full
Phụ thuộc: 2026-11-23-vocab-full-scope.md

## Input
Owner (2026-11-23): "gốc từ quá ít, tôi muốn dữ liệu đầy đủ để đạt 7.0". Plan này viết nội dung cho **phần `roots-2`** trong `content/seed/vocab/roots/plan-full.jsonl` (do worker scope tạo).

## Phạm vi đã chốt (từ worker scope)
- **30 nhóm gốc · 208 từ**, của 47 gốc trong `plan-full.jsonl` (các dòng có `"part": "roots-2"`); danh sách nhóm: phần `roots-2` của [plan-v3](../content/vocab/batches/plan-v3.md). Ước lượng ≈ 5 lô × 50 từ.
- Dòng gốc đã viết sẵn trong `plan-full.jsonl` (nghĩa, từ nguyên, bảng từ, tiền tố/hậu tố): **không viết lại dòng gốc**; chỉ viết nhóm + mục từ. 15 dòng `kind: prefix` và 13 dòng `kind: suffix` của phần này là bảng tham khảo (không có nhóm), không cần viết gì.
- `check-plan.mjs content/vocab/batches/plan-v3.md` xanh; không từ nào trùng nhóm khác.

## Context
- Đọc [word-groups-format.md](../content/seed/vocab/word-groups-format.md) và 10 nhóm mẫu `content/seed/vocab/*/pilot-*.jsonl` (mẫu -pend-/-pens-). Mỗi gốc: dòng trong `roots/roots-2.jsonl` (nghĩa gốc, dạng đổi, từ nguyên ghi rõ phần chỉ là mẹo nhớ, bảng tiền tố/hậu tố đi kèm) + các nhóm `type: root` (6–8 từ/nhóm; gốc > 8 từ chia nhiều nhóm) trong `groups/roots-2-NN.jsonl`, `entries/roots-2-NN.jsonl`.
- Mọi từ trong nhóm gốc: `parts` + `why_vi` đủ, phần gốc trùng 1 trong `forms` của gốc; bài luyện có "đoán nghĩa từ cấu tạo".
- Chỉ tạo/sửa file có tiền tố `roots-2`; không sửa script/định dạng/plan (thấy lỗi → ghi Kết quả). Từ đã có ở nhóm khác thì không viết lại (`validate.mjs` bắt trùng).
- Tự viết, không chép/diễn lại sát từ điển có bản quyền. Người học IELTS 5.5–7.0, ví dụ tự nhiên, nghĩa Việt đúng.

## Plan
- [ ] Đọc phần `roots-2` của plan-full, định dạng, lô mẫu
- [ ] Viết theo lô ≤ 50 từ (`plan-batch.mjs --batch roots-2-01 --words …` để lấy IPA UK); mỗi lô `validate.mjs` xanh rồi commit ngay
- [ ] Tự đọc lại ngẫu nhiên 10% mục từ; sửa
- [ ] `validate.mjs` toàn bộ xanh; ghi số gốc/nhóm/từ vào Kết quả
## Kết quả
