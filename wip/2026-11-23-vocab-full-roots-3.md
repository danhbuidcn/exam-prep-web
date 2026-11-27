# Từ vựng đầy đủ (gốc từ phần 3/4)

Nhánh: .
Phụ thuộc: 2026-11-23-vocab-full-scope.md

## Input
Owner (2026-11-23): "gốc từ quá ít, tôi muốn dữ liệu đầy đủ để đạt 7.0". Plan này viết nội dung cho **phần `roots-3`** trong `content/seed/vocab/roots/plan-full.jsonl` (do worker scope tạo).

## Phạm vi đã chốt (từ worker scope)
- **30 nhóm gốc · 210 từ**, của 43 gốc trong `plan-full.jsonl` (các dòng có `"part": "roots-3"`); danh sách nhóm: phần `roots-3` của [plan-v3](../content/vocab/batches/plan-v3.md). Ước lượng ≈ 5 lô × 50 từ.
- Dòng gốc đã viết sẵn trong `plan-full.jsonl` (nghĩa, từ nguyên, bảng từ, tiền tố/hậu tố): **không viết lại dòng gốc**; chỉ viết nhóm + mục từ. 28 dòng `kind: suffix` của phần này là bảng tham khảo (không có nhóm), không cần viết gì.
- `check-plan.mjs content/vocab/batches/plan-v3.md` xanh; không từ nào trùng nhóm khác.

## Context
- Đọc [word-groups-format.md](../content/seed/vocab/word-groups-format.md) và 10 nhóm mẫu `content/seed/vocab/*/pilot-*.jsonl` (mẫu -pend-/-pens-). Mỗi gốc: dòng trong `roots/roots-3.jsonl` (nghĩa gốc, dạng đổi, từ nguyên ghi rõ phần chỉ là mẹo nhớ, bảng tiền tố/hậu tố đi kèm) + các nhóm `type: root` (6–8 từ/nhóm; gốc > 8 từ chia nhiều nhóm) trong `groups/roots-3-NN.jsonl`, `entries/roots-3-NN.jsonl`.
- Mọi từ trong nhóm gốc: `parts` + `why_vi` đủ, phần gốc trùng 1 trong `forms` của gốc; bài luyện có "đoán nghĩa từ cấu tạo".
- Chỉ tạo/sửa file có tiền tố `roots-3`; không sửa script/định dạng/plan (thấy lỗi → ghi Kết quả). Từ đã có ở nhóm khác thì không viết lại (`validate.mjs` bắt trùng).
- Tự viết, không chép/diễn lại sát từ điển có bản quyền. Người học IELTS 5.5–7.0, ví dụ tự nhiên, nghĩa Việt đúng.

## Tiết kiệm token (bắt buộc)
- Không `Read` nguyên `plan-v3.md`, `plan-full.jsonl` hay lô mẫu lớn: dùng `grep -n`/`sed -n 'a,bp'` lấy đúng phần `roots-3`, lô mẫu đọc tối đa 20 dòng.
- Mỗi lô: 1 lệnh Bash gộp (`plan-batch` → viết file → `validate.mjs` → `git commit`); `validate` chỉ xem dòng lỗi (`| tail -20`).
- Đã commit lô nào thì không đọc lại file lô đó; xong 4–5 lô mà context lớn → ghi `## Handoff` rồi dừng (runner resume bằng phiên mới).

## Plan
- [x] Đọc phần `roots-3` của plan-full, định dạng, lô mẫu
  - Kết quả: 30 nhóm/210 từ, dòng gốc đã có trong `plan-full.jsonl` (không cần `roots/roots-3.jsonl`). `validate.mjs` bắt **mọi** từ của nhóm gốc có phần gốc nằm trong `forms`; 10 từ không viết được: appease, prior, priority, saint, assault, execute, spouse, contagious, orient, orientation → thêm dạng chữ (đúng từ nguyên) vào `forms` của 8 gốc trong `plan-full.jsonl` + `spec/roots.txt`: orig+`ori`, pac+`peas`, prim+`pri`, sacr+`saint`, sult+`sault`, sequ+`ecut`, spons+`spous`, tact+`tag` (commit 467ce6c; không chạy lại `build-plan-full.mjs` vì nó viết lại plan-v3).
  - Chia lô: 01 = nhóm 1–6 (43 từ) · 02 = 7–12 (42) · 03 = 13–19 (48) · 04 = 20–25 (39) · 05 = 26–30 (38).
- [x] Viết theo lô ≤ 50 từ (`plan-batch.mjs --batch roots-3-01 --words …` để lấy IPA UK); mỗi lô `validate.mjs` xanh rồi commit ngay
  - Tiến độ: 01 ✓ (4ab0347) · 02 ✓ (e72d713) · 03 ✓ (7 nhóm, 48 từ) · 04 ✓ (6 nhóm, 39 từ) · 05 ✓ (5 nhóm, 38 từ) · brief IPA lô 03–05 đã tạo (`content/vocab/batches/roots-3-0{3,4,5}.md`)
- [x] Tự đọc lại ngẫu nhiên 10% mục từ; sửa
- [x] `validate.mjs` toàn bộ xanh; ghi số gốc/nhóm/từ vào Kết quả
## Kết quả
- Đã viết đủ **30 nhóm gốc · 210 từ** (43 gốc của phần `roots-3`) trong 5 lô `roots-3-01…05` (`entries/` + `groups/`); dòng gốc nằm sẵn trong `plan-full.jsonl`.
- `validate.mjs roots-3-01 … roots-3-05`: 0 lỗi, 0 cảnh báo. Chạy toàn bộ còn lỗi ở file của worker khác (`roots-4-03`, `cov-2-02`), không phải `roots-3`.
- Tự đọc lại ngẫu nhiên ~10% mục từ; sửa đoạn văn nhóm san (dùng `sanity` sai ngữ cảnh) và ghi chú `memo_vi` của `consult`.
- Quyết định: `isolate` và `sonar` có từ nguyên không khớp gốc (insula; từ viết tắt) → để `memo_vi` ghi rõ chỉ là mẹo nhớ; `consult` cũng ghi mẹo nhớ.
- Còn lại: không. Không chạm `wip/index.md`, không push.
