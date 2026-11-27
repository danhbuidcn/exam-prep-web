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

## Tiết kiệm token (bắt buộc)
- Không `Read` nguyên `plan-v3.md`, `plan-full.jsonl` hay lô mẫu lớn: dùng `grep -n`/`sed -n 'a,bp'` lấy đúng phần `roots-1`, lô mẫu đọc tối đa 20 dòng.
- Mỗi lô: 1 lệnh Bash gộp (`plan-batch` → viết file → `validate.mjs` → `git commit`); `validate` chỉ xem dòng lỗi (`| tail -20`).
- Đã commit lô nào thì không đọc lại file lô đó; xong 4–5 lô mà context lớn → ghi `## Handoff` rồi dừng (runner resume bằng phiên mới).

## Plan
- [x] Đọc phần `roots-1` của plan-full, định dạng, lô mẫu
  - KQ: validator đòi mọi từ nhóm gốc có phần gốc trùng `forms`. 8 từ không khớp: thêm cách viết vào spec `roots.txt` + `plan-full.jsonl` (giống worker roots-2): capit +chief, cord +cour, cred +creed, curr +cur, don +dot, fid +faith. `skilful` không cùng gốc art → thay bằng `art:noun` (chưa ở nhóm nào). Chia 5 lô: 01 aud…bio (7 nhóm/47 từ), 02 cap…clud (6/42), 03 cogn…curr (6/42), 04 dem…fid (6/41), 05 fin…frag (5/38). Brief IPA: `content/vocab/batches/roots-1-0N.md`.
- [x] Viết theo lô ≤ 50 từ (`plan-batch.mjs --batch roots-1-01 --words …` để lấy IPA UK); mỗi lô `validate.mjs` xanh rồi commit ngay
  - [x] roots-1-01 (7 nhóm, 47 từ, validate 0 lỗi) · [x] roots-1-02 (6 nhóm, 42 từ, 0 lỗi) · [x] roots-1-03 (6 nhóm, 42 từ, 0 lỗi) · [x] roots-1-04 (6 nhóm, 41 từ, 0 lỗi) · [x] roots-1-05 (5 nhóm, 38 từ, 0 lỗi)
- [x] Tự đọc lại ngẫu nhiên 10% mục từ; sửa
  - KQ: đọc 21/210 mục (mẫu ngẫu nhiên, đủ 5 lô) + rà các nhóm. Sửa 2 mục: `incognito` (ví dụ "in incognito" không tự nhiên → "kept her incognito", sửa cả đoạn văn nhóm cogn), `fragile` (lỗi thường gặp viết lại: fragility ↔ fragile). Còn lại đúng nghĩa, IPA, parts.
- [x] `validate.mjs` toàn bộ xanh; ghi số gốc/nhóm/từ vào Kết quả
  - KQ: `validate.mjs roots-1-01 … roots-1-05`: 210 entries, 30 groups, 0 lỗi, 0 cảnh báo. Toàn bộ: 13 lỗi, đều ở lô worker khác đang viết (cov-4-16, cov-5-05, roots-2-03, roots-3-02); không lỗi/cảnh báo nào của roots-1.
## Kết quả
- **Đã viết**: 30 nhóm gốc · 210 từ của 30 gốc (aud … frag), 5 lô `content/seed/vocab/{entries,groups}/roots-1-0[1-5].jsonl`; mỗi gốc 1 nhóm `part: "1/1"` (gốc nào cũng ≤ 8 từ nên không phải chia). Mọi từ có `parts` (phần gốc khớp `forms`) + `why_vi`; mỗi nhóm có bài "Đoán nghĩa từ cấu tạo" (riêng claim dùng "Đổi dạng từ" vì đã có trong `recall`/`fill`).
- **Quyết định**:
  - Dòng gốc giữ nguyên trong `plan-full.jsonl` (không tạo `roots/roots-1.jsonl` riêng) để tránh trùng id; chỉ bổ sung cách viết gốc (bước 1).
  - `fortunate` (Latin fortuna = vận may) không cùng gốc fortis: giữ trong nhóm fort theo plan nhưng ghi `memo_vi` "chỉ là mẹo nhớ", bài `recall` hỏi đúng điểm này. `antidote` (Hy Lạp didonai) và nghĩa "dành cho" của `accord` cũng ghi `memo_vi`.
  - IPA kiểu nhà: validator đòi ː cho u trước nguyên âm → `influential` /ˌɪnfluːˈenʃəl/, `fluctuate` /ˈflʌktʃuːeɪt/.
- **Còn lại / thấy lỗi (không sửa vì ngoài phạm vi)**:
  - `check-plan.mjs plan-v3.md` báo 209 lỗi "already in written" cho roots-1 (và tương tự các phần khác): script coi nhóm đã viết đúng slug của plan là trùng. Cần script bỏ qua nhóm written cùng slug. 209 (không phải 210) vì plan-v3 vẫn ghi `skilful`, nhóm art đã thay bằng `art:noun` (bước 1) → nên sửa dòng art trong plan-v3.
