# Từ vựng đầy đủ để đạt IELTS 7.0 (0/N): chốt phạm vi + danh sách gốc từ đầy đủ

Nhánh: content/vocab-full
Model: opus — thiết kế phạm vi và bảng gốc từ, các worker nội dung sau làm theo kết quả này

## Input
Owner (2026-11-23): "gốc từ quá ít. tôi muốn dữ liệu đầy đủ, đầy đủ để tôi đạt 7.0".

## Context
- Hiện có: bảng từ 7.800 từ (`content/vocab/a1-b1.jsonl` 5.021 + `b2.jsonl` 2.778 + `extra.jsonl`), [plan-v2](../content/vocab/batches/plan-v2.md) mới phủ 357 nhóm / 2.757 từ và **chỉ 29 gốc** (`content/seed/vocab/roots/plan-v2.jsonl`, `pilot-v2.jsonl`). Đợt 1 (200 nhóm) đã viết phần lớn; phần `b2` bị lỗi giữa chừng ([b2](2026-11-19-vocab-content-b2.md), `ep-vocab-content-b2` error — xem xong gì, đừng viết lại).
- Mục tiêu owner: người học đạt band 7.0 chỉ cần học trong app, không cần tài liệu ngoài. "Đầy đủ" ở đây Claude định nghĩa (đề xuất, ghi lý do trong Kết quả): (a) **mọi từ** cần cho 7.0 nằm trong ít nhất 1 nhóm có đủ mục từ (nghĩa, vì sao ra nghĩa, ví dụ, bài luyện) — cơ sở từ: bảng từ hiện có + toàn bộ Academic Word List (570 họ từ, danh sách mở của Coxhead) + từ chủ đề thường gặp trong đề IELTS thật đã có trong `content/seed/ielts-tests`, `writing`, `speaking`; thêm từ C1 còn thiếu cho band 7 (collocation học thuật, từ nối, phrasal verbs, idioms phổ biến); (b) **bảng gốc từ phủ hết họ từ có thể phân tích**: tối thiểu 150 gốc Latin/Hy Lạp/Anh cổ cho từ học thuật + ~60 tiền tố + ~50 hậu tố (có nghĩa, dạng đổi như pend→pens, ví dụ); mỗi gốc có ≥ 6 từ trong bảng từ. Tự viết, không chép từ điển/danh sách có bản quyền; AWL, từ nguyên Latin/Hy Lạp là kiến thức công khai.
- Quy tắc nội dung/định dạng: [word-groups-format.md](../content/seed/vocab/word-groups-format.md), quyết định [decisions.md](../docs/decisions.md) (giải thích *vì sao* từ có nghĩa đó; nhóm theo gốc là kiểu chính). Công cụ: `content/scripts/word-groups/{check-plan,plan-batch,validate,seed}.mjs`.
- Việc này CHỈ điều tra + lập danh sách + viết plan cho worker nội dung; không viết mục từ.

## Plan
- [x] Kiểm kê hiện trạng: số nhóm/từ/gốc đã viết (đếm `content/seed/vocab/*`), phần `b2` làm tới đâu; từ nào của bảng từ + AWL + từ trong đề thật chưa nằm trong nhóm nào (liệt kê vào `content/vocab/batches/coverage-gap.tsv`)
  - Kết quả: đã viết 165 nhóm / 1.277 từ / 1.277 mục từ (150 nhóm plan-v2 phần a2·b1a·b1b + 15 nhóm pilot). **`b2` chưa có file nào** (0/50 nhóm; lỗi trước khi commit gì). Chưa viết: b2 50 · p2-a2 20 · p2-b1 59 · p2-b2 78 nhóm (đã nằm trong plan-v2). Gốc: 29 dòng gốc, 0 nhóm gốc viết xong ngoài pilot -pend-.
  - Bảng từ 7.807 từ (A1 1.164 · A2 1.411 · B1 2.446 · B2 2.779 · C1 7). Ngoài phạm vi (1.301): 307 từ chức năng (be/do/have, determiner, giới từ, đại từ, liên từ, modal, số, thán từ) + A1 cơ bản ≈ 994. Trong phạm vi 6.506: đã viết 1.256 · đã có trong plan-v2 1.583 · **còn thiếu 3.667** (A2 651 · B1 1.092 · B2 1.924). Trong số thiếu: 554 từ thuộc họ AWL, 629 từ có trong đề thật.
  - AWL: 569 gốc họ (10 sublist, `content/vocab/batches/awl-headwords.txt`); 116 chưa có trong bảng từ (đa số cách viết Anh/Mỹ: analyse/analyze… hoặc từ học thuật như hypothesis, paradigm) → thêm vào `extra.jsonl`.
  - Công cụ: `content/scripts/word-groups/coverage-gap.mjs` (tạo lại `coverage-gap.tsv`: word, pos, cefr, status, group, awl, tests, scope).
- [x] Viết `content/seed/vocab/roots/plan-full.jsonl`: bảng gốc đầy đủ (≥150 gốc, 60 tiền tố, 50 hậu tố) theo định dạng dòng gốc của `plan-v2.jsonl`, mỗi gốc có bảng từ (≥6 từ có trong bảng từ); nhóm lại thành **4 phần đều nhau** `roots-1`…`roots-4` (đánh dấu `part` trong từng dòng)
  - Kết quả: 191 gốc + 60 tiền tố + 52 hậu tố = 303 dòng, `validate.mjs` 0 lỗi. Sinh bằng `build-plan-full.mjs` từ `content/vocab/batches/spec/{roots,affixes,extra-words}.txt`.
- [x] Viết `content/vocab/batches/plan-v3.md`: các nhóm còn thiếu để phủ 100% phạm vi (loại nhóm: topic · root · family · collocation · synonym · phrasal · linking), chia **4 phần** `cov-1`…`cov-4` (khoảng bằng nhau về số từ, mỗi phần ≤ 120 nhóm); `check-plan.mjs` mở rộng nhận `plan-v3` + `plan-full` và xanh (không từ nào trùng nhóm trước)
  - Kết quả: 677 nhóm / 4.720 từ, `check-plan.mjs content/vocab/batches/plan-v3.md` 0 lỗi (kể cả trùng với plan-v2 và nhóm đã viết). 4 phần cov sẽ vượt 120 nhóm → chia **5 phần** `cov-1`…`cov-5`.
- [x] Sửa/ghi file `wip/2026-11-23-vocab-full-roots-N.md` và `wip/2026-11-23-vocab-full-cov-N.md` (đã tạo sẵn khung): điền đúng phần, số nhóm/gốc, ước lượng; thêm file nếu cần > 4 phần (cùng khuôn, `Phụ thuộc: 2026-11-23-vocab-full-scope.md`)
  - Kết quả: 4 file roots + 4 file cov cập nhật, thêm `cov-5`, `verify` phụ thuộc thêm cov-5.
- [x] Số liệu đầy đủ vào Kết quả: tổng nhóm, tổng từ, số gốc, % phủ bảng từ + AWL + từ trong đề thật; commit

## Kết quả

### Đã làm
- Thêm **1.041 từ** vào `content/vocab/extra.jsonl` (8.848 từ trong bảng, trước 7.807): 116 từ AWL còn thiếu (cả cách viết Anh), từ học thuật/C1 của các gốc và tiền tố/hậu tố, 80 cụm động từ của `phrasal-verbs.json`. Danh sách: [extra-words.txt](../content/vocab/batches/spec/extra-words.txt). Cấp đặt C1 (AWL sublist 1–3 và `analyse`… đặt B2); từ loại do quy tắc đuôi từ + bảng sửa tay, chưa có IPA/nghĩa (bước viết mục từ sẽ lấy IPA bằng `plan-batch.mjs`).
- Bảng gốc [plan-full.jsonl](../content/seed/vocab/roots/plan-full.jsonl): **191 gốc** Latin/Hy Lạp/Anh cổ (mỗi gốc ≥ 6 từ trong bảng từ, có nghĩa, từ nguyên, dạng đổi, tiền tố/hậu tố đi kèm), **60 tiền tố**, **52 hậu tố** (`kind: prefix|suffix`, bảng tham khảo, không có nhóm). Chia 4 phần `roots-1`…`roots-4` (mỗi phần 30–31 nhóm, 206–210 từ).
- [plan-v3.md](../content/vocab/batches/plan-v3.md): **677 nhóm · 4.720 từ** = 121 nhóm gốc (834 từ; 121 trong 191 gốc có nhóm, gốc còn lại chỉ là bảng tham khảo vì từ của nó đã nằm ở nhóm khác) trong `roots-1..4` + 556 nhóm phủ phần còn lại trong `cov-1..5` (3.886 từ; 14 nhóm `phrasal`/`linking`).
- Công cụ: [build-plan-full.mjs](../content/scripts/word-groups/build-plan-full.mjs) (sinh lại cả hai file từ spec, chạy lại an toàn, có test); `check-plan.mjs` thêm kiểm trùng với plan-v2 + nhóm đã viết khi kiểm plan khác; `validate.mjs` nhận dòng `kind: prefix|suffix`; `coverage-gap.mjs` thêm `LINKERS` (từ nối là conjunction/adverb nay thuộc phạm vi) và tham số `plans`. `node --test content/scripts/word-groups/*.test.mjs` 30/30 xanh.

### Số liệu phủ (`coverage-gap.tsv`)
| | Số từ | Có trong nhóm (đã viết hoặc plan) |
| --- | --- | --- |
| Bảng từ | 8.848 | trong phạm vi 7.559 = **100%** (đã viết 1.256 · plan-v2 2.757 · plan-v3 4.720 − trùng 0; 1.289 từ ngoài phạm vi: 303 từ chức năng + 986 từ A1 cơ bản) |
| AWL (570 họ từ, 1.248 từ theo họ) | 1.248 | 1.199 trong nhóm (96%); 49 còn lại là từ A1 cơ bản/từ chức năng (area, use…) đã coi là biết |
| Từ có trong đề thật `ielts-tests`/`writing`/`speaking` | 1.882 | 1.135 trong phạm vi = **100%** trong nhóm; còn lại là từ A1/từ chức năng |
Tổng toàn bộ sau khi viết xong: 1.256 đã viết + 6.303 trong plan = **7.559 từ / 1.049 nhóm** (15 nhóm thử + 357 nhóm plan-v2 + 677 nhóm plan-v3).

### Quyết định tự chọn
- "Đầy đủ" = mọi từ trong phạm vi (B1 trở lên + A2 không cơ bản) có mục từ; từ A1 cơ bản và từ chức năng (be/do, giới từ, đại từ…) không cần nhóm riêng (giữ phạm vi đã kiểm kê), trừ các từ nối quan trọng cho Writing (`LINKERS` trong `coverage-gap.mjs`).
- Chỉ 5 loại nhóm hợp lệ (`root|topic|family|collocation|synonym`); `phrasal` và `linking` dùng `collocation` (thêm loại mới cần đổi định dạng + giao diện, ngoài phạm vi).
- Chia **5 phần cov** thay vì 4 (556 nhóm > 4 × 120). Phần cov gom từ liền kề theo cấp và chữ cái (không có dữ liệu chủ đề cho 3.800 từ mới): các worker cov được phép gom lại trong phần của mình (xem wip từng phần).
- Ứng viên gốc/tiền tố/hậu tố có < 6 từ trong bảng bị loại (ví dụ gốc `aqu`, `somn`, `neo`; tiền tố `semi-`, `vice-`): từ quá hiếm cho band 7 (kiểu `somnambulist`, `obdurate`) không thêm vào bảng từ. Spec gốc: [roots.txt](../content/vocab/batches/spec/roots.txt), [affixes.txt](../content/vocab/batches/spec/affixes.txt).
- Từ nguyên chỉ ghi gốc ngôn ngữ + nghĩa gốc (kiến thức công khai), không chép từ điển. Từ loại và CEFR của từ mới là ước lượng, worker viết mục từ sẽ chỉnh nếu sai (không đổi key trong plan: nếu một từ cần đổi từ loại thì ghi vào Kết quả của worker).

### Còn lại
- Idioms phổ biến và collocation học thuật chưa thành mục từ riêng (vẫn nằm trong `collocations` của từng mục từ và `seed/vocab/collocations.json`); nếu muốn nhóm riêng cần thêm loại nhóm.
- Các worker `roots-1..4` (4 × 30 nhóm), `cov-1..5` (5 × 111 nhóm) viết mục từ; sau đó `verify`. Cuối sprint: release theo `docs/release.md` (việc của coordinator, plan này chỉ lập danh sách).
