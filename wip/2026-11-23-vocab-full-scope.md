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
- [ ] Viết `content/seed/vocab/roots/plan-full.jsonl`: bảng gốc đầy đủ (≥150 gốc, 60 tiền tố, 50 hậu tố) theo định dạng dòng gốc của `plan-v2.jsonl`, mỗi gốc có bảng từ (≥6 từ có trong bảng từ); nhóm lại thành **4 phần đều nhau** `roots-1`…`roots-4` (đánh dấu `part` trong từng dòng)
- [ ] Viết `content/vocab/batches/plan-v3.md`: các nhóm còn thiếu để phủ 100% phạm vi (loại nhóm: topic · root · family · collocation · synonym · phrasal · linking), chia **4 phần** `cov-1`…`cov-4` (khoảng bằng nhau về số từ, mỗi phần ≤ 120 nhóm); `check-plan.mjs` mở rộng nhận `plan-v3` + `plan-full` và xanh (không từ nào trùng nhóm trước)
- [ ] Sửa/ghi file `wip/2026-11-23-vocab-full-roots-N.md` và `wip/2026-11-23-vocab-full-cov-N.md` (đã tạo sẵn khung): điền đúng phần, số nhóm/gốc, ước lượng; thêm file nếu cần > 4 phần (cùng khuôn, `Phụ thuộc: 2026-11-23-vocab-full-scope.md`)
- [ ] Số liệu đầy đủ vào Kết quả: tổng nhóm, tổng từ, số gốc, % phủ bảng từ + AWL + từ trong đề thật; commit
## Kết quả
