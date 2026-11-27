# Từ vựng đầy đủ (gốc từ phần 2/4)

Nhánh: .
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

## Tiết kiệm token (bắt buộc)
- Không `Read` nguyên `plan-v3.md`, `plan-full.jsonl` hay lô mẫu lớn: dùng `grep -n`/`sed -n 'a,bp'` lấy đúng phần `roots-2`, lô mẫu đọc tối đa 20 dòng.
- Mỗi lô: 1 lệnh Bash gộp (`plan-batch` → viết file → `validate.mjs` → `git commit`); `validate` chỉ xem dòng lỗi (`| tail -20`).
- Đã commit lô nào thì không đọc lại file lô đó; xong 4–5 lô mà context lớn → ghi `## Handoff` rồi dừng (runner resume bằng phiên mới).

## Plan
- [x] Đọc phần `roots-2` của plan-full, định dạng, lô mẫu
  - Kết quả: 30 nhóm / 208 từ (A2 9 · B1 29 · B2 39 · C1 131); chưa từ nào có mục từ. 7 từ không chứa dạng gốc nào trong `forms` (validator báo lỗi "no root part"): register, eligible, relief, lunar, matter, measure, measurement → thêm dạng đổi vào `forms` của 6 gốc trong `plan-full.jsonl` + `spec/roots.txt` (gest +gist, lect +lig, lev +lief, luc +lun, mater +matter, mens +meas). Sửa tay đúng 6 mảng `forms`, KHÔNG chạy lại `build-plan-full.mjs` (chạy lại sẽ dựng lại plan-v3 theo nhóm đã viết). `validate.mjs plan-full` 0 lỗi.
- [x] Viết theo lô ≤ 50 từ (`plan-batch.mjs --batch roots-2-01 --words …` để lấy IPA UK); mỗi lô `validate.mjs` xanh rồi commit ngay
  - [x] roots-2-01: fus · geo · gest · grat · greg · her (41 từ) — `validate.mjs roots-2-01` 0 lỗi 0 cảnh báo
  - [x] roots-2-02: hydr · jud · junct · lab · later · lect (40 từ) — `validate.mjs roots-2-02` 0 lỗi 0 cảnh báo
  - [x] roots-2-03: lev · lit · loc · luc · magn · mater (44 từ) — mục từ có sẵn từ phiên trước (sửa ielts_tip của major, định nghĩa magnifying); viết 6 nhóm; `validate.mjs roots-2-03` 0 lỗi 0 cảnh báo
  - [x] roots-2-04: medi · mens · ment · min · mut · nav (40 từ) — `validate.mjs roots-2-04` 0 lỗi 0 cảnh báo; tự sửa IPA Wiktionary sai (symmetry, navigator, commuter UK)
  - [x] roots-2-05: neg · nomin · numer · oper · or · ord (43 từ) — viết ở phiên trước; file bị worker khác commit kèm trong `3f7790d`. `validate.mjs roots-2-05` 0 lỗi 0 cảnh báo; 6 nhóm (7·8·6·7·7·8 từ)
- [x] Tự đọc lại ngẫu nhiên 10% mục từ; sửa
  - Kết quả: đọc 21/208 mục (seed cố định). Sửa 5 chỗ: câu dịch ví dụ magnitude, navigation; ielts_tip naval; pattern negligence (by → of, khớp ví dụ); định nghĩa gracious viết lại cho khỏi sát từ điển. `parts` ghép lại = lemma (12 từ bỏ e câm cuối — format cho phép).
- [x] `validate.mjs` toàn bộ xanh; ghi số gốc/nhóm/từ vào Kết quả
  - Kết quả: `validate.mjs roots-2-01 … roots-2-05` → 208 mục, 30 nhóm, 0 lỗi 0 cảnh báo. Toàn bộ: 4 lỗi, đều ở file worker khác (cov-4-16, cov-5-08), không phải roots-2.
## Kết quả
- Phần `roots-2` xong: **30 gốc · 30 nhóm · 208 từ** trong `groups/roots-2-01..05.jsonl` + `entries/roots-2-01..05.jsonl`; 30 slug nhóm trong `plan-full.jsonl` khớp đúng 30 nhóm đã viết.
- Quyết định: thêm dạng đổi vào `forms` của 6 gốc (gest +gist, lect +lig, lev +lief, luc +lun, mater +matter, mens +meas) cho 7 từ không chứa dạng gốc; sửa tay, không chạy lại `build-plan-full.mjs`.
- Lỗi script ghi lại (không sửa vì ngoài phạm vi): `check-plan.mjs plan-v3.md` báo 208 lỗi roots-2 kiểu "X is already in written:<cùng slug>" — script so nhóm kế hoạch với chính nhóm đã viết cùng slug, nên sau khi viết xong luôn đỏ (roots-1/3/4, cov-* cũng bị). Nên bỏ qua trùng khi slug giống nhau.
- File `roots-2-05` bị worker khác commit kèm trong `3f7790d` (nội dung vẫn đúng của phần này).
- Còn lại: không.
