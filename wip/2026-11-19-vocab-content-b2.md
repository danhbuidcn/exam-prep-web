# Từ vựng F9: viết nội dung đợt 1 phần `b2` (50 nhóm B2)

Phụ thuộc: 2026-11-19-vocab-format-v2.md

## Input
Owner (2026-11-19): "tự bổ sung đầy đủ dữ liệu full… muốn sớm có sản phẩm nhất".

## Context
- Định dạng v2: [word-groups-format.md](../content/seed/vocab/word-groups-format.md). Danh sách nhóm: [plan-v2.md](../content/vocab/batches/plan-v2.md), phần `b2` của **đợt 1**. Chỉ viết nhóm thuộc phần này; 3 worker khác viết các phần còn lại cùng lúc.
- Mẫu chất lượng: 10 nhóm lô thử (`content/seed/vocab/*/pilot-*.jsonl`) và dữ liệu trong mockup `docs/specs/design/demo/js/screens/s3-vocab.js`.
- Owner muốn giải thích rõ như Oxford (nghĩa, cách dùng, ví dụ, vì sao ra nghĩa), không học "từ : nghĩa". Tự viết, không chép/diễn lại sát từ điển có bản quyền.
- Chỉ tạo/sửa file của phần mình: `content/seed/vocab/{entries,groups,roots}/b2-*.jsonl`, `content/vocab/batches/b2-*.md`. Không sửa script, định dạng, plan-v2 (thấy lỗi → ghi vào Kết quả).

## Plan
- [x] Đọc định dạng v2, phần `b2` trong plan-v2, lô thử. Kết quả: phần `b2` = 50 nhóm, 374 từ → chia 8 lô (`b2-01`…`b2-08`: nhóm 1–6, 7–12, 13–18, 19–24, 25–30, 31–36, 37–42, 43–50). Gốc từ đã có dòng gốc trong `roots/plan-v2.jsonl` nên không cần `roots/b2-*.jsonl`. IPA tự viết (brief của plan-batch có nhiều chỗ sai).
- [x] Viết theo lô ≤ 50 từ (`plan-batch.mjs --batch b2-01 --words …` để lấy IPA UK), mỗi lô chạy `validate.mjs` xanh rồi commit ngay (dừng giữa chừng không mất việc)
  - [x] b2-01 (6 nhóm, 48 từ) · [x] b2-02 (6 nhóm, 44 từ) · [x] b2-03 (6 nhóm, 43 từ) · [x] b2-04 (6 nhóm, 48 từ) · [x] b2-05 (6 nhóm, 48 từ) · [x] b2-06 (6 nhóm, 48 từ) · [x] b2-07 (6 nhóm, 46 từ) · [x] b2-08 (8 nhóm, 49 từ; đã có từ phiên trước, sửa IPA US `barrier` → `/ˈberiər/` và hook nhóm `synonym-show` cho có từ của nhóm; `validate.mjs b2-08` 0 lỗi 0 cảnh báo)
- [ ] Tự đọc lại ngẫu nhiên 10% mục từ: ví dụ tự nhiên, nghĩa Việt đúng, đáp án bài luyện đúng; sửa
- [ ] `validate.mjs` (không đối số, kiểm tra trùng giữa các lô) xanh; ghi số nhóm/số từ vào Kết quả

## Kết quả
