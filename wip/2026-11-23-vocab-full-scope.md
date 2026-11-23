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
- [ ] Kiểm kê hiện trạng: số nhóm/từ/gốc đã viết (đếm `content/seed/vocab/*`), phần `b2` làm tới đâu; từ nào của bảng từ + AWL + từ trong đề thật chưa nằm trong nhóm nào (liệt kê vào `content/vocab/batches/coverage-gap.tsv`)
- [ ] Viết `content/seed/vocab/roots/plan-full.jsonl`: bảng gốc đầy đủ (≥150 gốc, 60 tiền tố, 50 hậu tố) theo định dạng dòng gốc của `plan-v2.jsonl`, mỗi gốc có bảng từ (≥6 từ có trong bảng từ); nhóm lại thành **4 phần đều nhau** `roots-1`…`roots-4` (đánh dấu `part` trong từng dòng)
- [ ] Viết `content/vocab/batches/plan-v3.md`: các nhóm còn thiếu để phủ 100% phạm vi (loại nhóm: topic · root · family · collocation · synonym · phrasal · linking), chia **4 phần** `cov-1`…`cov-4` (khoảng bằng nhau về số từ, mỗi phần ≤ 120 nhóm); `check-plan.mjs` mở rộng nhận `plan-v3` + `plan-full` và xanh (không từ nào trùng nhóm trước)
- [ ] Sửa/ghi file `wip/2026-11-23-vocab-full-roots-N.md` và `wip/2026-11-23-vocab-full-cov-N.md` (đã tạo sẵn khung): điền đúng phần, số nhóm/gốc, ước lượng; thêm file nếu cần > 4 phần (cùng khuôn, `Phụ thuộc: 2026-11-23-vocab-full-scope.md`)
- [ ] Số liệu đầy đủ vào Kết quả: tổng nhóm, tổng từ, số gốc, % phủ bảng từ + AWL + từ trong đề thật; commit
## Kết quả
