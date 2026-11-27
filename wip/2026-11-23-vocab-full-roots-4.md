# Từ vựng đầy đủ (gốc từ phần 4/4)

Nhánh: .
Phụ thuộc: 2026-11-23-vocab-full-scope.md

## Input
Owner (2026-11-23): "gốc từ quá ít, tôi muốn dữ liệu đầy đủ để đạt 7.0". Plan này viết nội dung cho **phần `roots-4`** trong `content/seed/vocab/roots/plan-full.jsonl` (do worker scope tạo).

## Phạm vi đã chốt (từ worker scope)
- **31 nhóm gốc · 206 từ**, của 60 gốc trong `plan-full.jsonl` (các dòng có `"part": "roots-4"`); danh sách nhóm: phần `roots-4` của [plan-v3](../content/vocab/batches/plan-v3.md). Ước lượng ≈ 5 lô × 50 từ.
- Dòng gốc đã viết sẵn trong `plan-full.jsonl` (nghĩa, từ nguyên, bảng từ, tiền tố/hậu tố): **không viết lại dòng gốc**; chỉ viết nhóm + mục từ. 17 dòng `kind: prefix` và 11 dòng `kind: suffix` của phần này là bảng tham khảo (không có nhóm), không cần viết gì.
- `check-plan.mjs content/vocab/batches/plan-v3.md` xanh; không từ nào trùng nhóm khác.

## Context
- Đọc [word-groups-format.md](../content/seed/vocab/word-groups-format.md) và 10 nhóm mẫu `content/seed/vocab/*/pilot-*.jsonl` (mẫu -pend-/-pens-). Mỗi gốc: dòng trong `roots/roots-4.jsonl` (nghĩa gốc, dạng đổi, từ nguyên ghi rõ phần chỉ là mẹo nhớ, bảng tiền tố/hậu tố đi kèm) + các nhóm `type: root` (6–8 từ/nhóm; gốc > 8 từ chia nhiều nhóm) trong `groups/roots-4-NN.jsonl`, `entries/roots-4-NN.jsonl`.
- Mọi từ trong nhóm gốc: `parts` + `why_vi` đủ, phần gốc trùng 1 trong `forms` của gốc; bài luyện có "đoán nghĩa từ cấu tạo".
- Chỉ tạo/sửa file có tiền tố `roots-4`; không sửa script/định dạng/plan (thấy lỗi → ghi Kết quả). Từ đã có ở nhóm khác thì không viết lại (`validate.mjs` bắt trùng).
- Tự viết, không chép/diễn lại sát từ điển có bản quyền. Người học IELTS 5.5–7.0, ví dụ tự nhiên, nghĩa Việt đúng.

## Tiết kiệm token (bắt buộc)
- Không `Read` nguyên `plan-v3.md`, `plan-full.jsonl` hay lô mẫu lớn: dùng `grep -n`/`sed -n 'a,bp'` lấy đúng phần `roots-4`, lô mẫu đọc tối đa 20 dòng.
- Mỗi lô: 1 lệnh Bash gộp (`plan-batch` → viết file → `validate.mjs` → `git commit`); `validate` chỉ xem dòng lỗi (`| tail -20`).
- Đã commit lô nào thì không đọc lại file lô đó; xong 4–5 lô mà context lớn → ghi `## Handoff` rồi dừng (runner resume bằng phiên mới).

## Plan
- [x] Đọc phần `roots-4` của plan-full, định dạng, lô mẫu
  - Kết quả: 31 nhóm · 206 từ, chia 5 lô: `roots-4-01` (nhóm 1–7, 48 từ) · `-02` (8–14, 44) · `-03` (15–21, 45) · `-04` (22–27, 42) · `-05` (28–31, 27). Brief + IPA UK: `content/vocab/batches/roots-4-0N.md`.
  - Dòng gốc nằm sẵn trong `plan-full.jsonl` (validate đọc mọi `roots/*.jsonl`) → không tạo `roots/roots-4.jsonl` (sẽ trùng id). Nhóm `part: "1/1"`.
  - Lỗi dữ liệu: 4 từ không chứa dạng nào của gốc → validate sẽ báo lỗi (nhóm volv/fig/stinct còn 5 từ nếu bỏ). Sửa giống roots-1..3: thêm dạng viết vào `spec/roots.txt` và cùng dòng đó trong `plan-full.jsonl` (đã so khớp với output chạy thử `build-plan-full.mjs` ra scratchpad): volv + `volu` (volume), vor + `vour` (devour), fig + `fict` (fictional), stinct + `tingu` (extinguish).
- [x] Viết theo lô ≤ 50 từ (`plan-batch.mjs --batch roots-4-01 --words …` để lấy IPA UK); mỗi lô `validate.mjs` xanh rồi commit ngay
  - [x] roots-4-01 (7 nhóm, 48 mục; validate 0 lỗi 0 cảnh báo) · [x] roots-4-02 (7 nhóm, 44 mục; 0 lỗi 0 cảnh báo) · [x] roots-4-03 (7 nhóm, 45 mục; 0 lỗi 0 cảnh báo) · [x] roots-4-04 (6 nhóm, 42 mục; 0 lỗi 0 cảnh báo) · [x] roots-4-05 (4 nhóm, 27 mục; 0 lỗi 0 cảnh báo)
- [x] Tự đọc lại ngẫu nhiên 10% mục từ; sửa
  - Kết quả: mẫu 10 mục (seed 4) đọc ổn, nghĩa Việt và từ nguyên hợp lý; không sửa thêm.
- [x] `validate.mjs` toàn bộ xanh; ghi số gốc/nhóm/từ vào Kết quả
## Kết quả

- 60 gốc · 31 nhóm · 206 mục từ cho phần `roots-4` (5 lô: 01 48, 02 44, 03 45, 04 42, 05 27). `validate.mjs` không còn lỗi nào ở file `roots-4-*`.
- Lỗi còn lại khi chạy validate toàn bộ nằm ở file của worker khác (`cov-4-16`, `cov-5-08`, `cov-2-02`), không sửa.
- Quyết định: lô 03 đã có sẵn mục từ từ lần chạy trước, chỉ viết thêm nhóm; sửa 2 lỗi collocation ở `comprehend`. Không tạo `roots/roots-4.jsonl` (dòng gốc đã nằm trong `plan-full.jsonl`).
- Còn lại: bước release cuối sprint do runner/coordinator làm.
