# Từ vựng F9: viết nội dung đợt 1 phần `b1b` (50 nhóm B1 phần b)

Phụ thuộc: 2026-11-19-vocab-format-v2.md

## Input
Owner (2026-11-19): "tự bổ sung đầy đủ dữ liệu full… muốn sớm có sản phẩm nhất".

## Context
- Định dạng v2: [word-groups-format.md](../content/seed/vocab/word-groups-format.md). Danh sách nhóm: [plan-v2.md](../content/vocab/batches/plan-v2.md), phần `b1b` của **đợt 1**. Chỉ viết nhóm thuộc phần này; 3 worker khác viết các phần còn lại cùng lúc.
- Mẫu chất lượng: 10 nhóm lô thử (`content/seed/vocab/*/pilot-*.jsonl`) và dữ liệu trong mockup `docs/specs/design/demo/js/screens/s3-vocab.js`.
- Owner muốn giải thích rõ như Oxford (nghĩa, cách dùng, ví dụ, vì sao ra nghĩa), không học "từ : nghĩa". Tự viết, không chép/diễn lại sát từ điển có bản quyền.
- Chỉ tạo/sửa file của phần mình: `content/seed/vocab/{entries,groups,roots}/b1b-*.jsonl`, `content/vocab/batches/b1b-*.md`. Không sửa script, định dạng, plan-v2 (thấy lỗi → ghi vào Kết quả).

## Plan
- [x] Đọc định dạng v2, phần `b1b` trong plan-v2, lô thử. Kết quả: phần `b1b` = 50 nhóm, 377 từ → chia 8 lô (≤ 50 từ): 01 = nhóm 1–6, 02 = 7–12, 03 = 13–18, 04 = 19–24, 05 = 25–30, 06 = 31–36 (gốc từ struct/vis/ject/tend/form/press; dòng gốc đã có ở `roots/plan-v2.jsonl`, không thêm file roots), 07 = 37–43, 08 = 44–50. Đã chạy `plan-batch` cho 8 lô (brief `content/vocab/batches/b1b-NN.md`, IPA UK).
- [x] Lô 01 (48 từ, 6 nhóm, validate xanh) · [x] 02 (48 từ, 6 nhóm, validate xanh) · [x] 03 (48 từ, 6 nhóm; sửa 19 note_vi synonym giữ chỗ, validate xanh) · [ ] 04 · [ ] 05 · [ ] 06 · [ ] 07 · [ ] 08 — viết theo lô ≤ 50 từ (`plan-batch.mjs --batch b1b-01 --words …` để lấy IPA UK), mỗi lô chạy `validate.mjs` xanh rồi commit ngay (dừng giữa chừng không mất việc)
- [ ] Tự đọc lại ngẫu nhiên 10% mục từ: ví dụ tự nhiên, nghĩa Việt đúng, đáp án bài luyện đúng; sửa
- [ ] `validate.mjs` (không đối số, kiểm tra trùng giữa các lô) xanh; ghi số nhóm/số từ vào Kết quả

## Kết quả
