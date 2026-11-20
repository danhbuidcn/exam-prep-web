# Từ vựng F9: viết nội dung đợt 1 phần `a2` (50 nhóm A2)

Phụ thuộc: 2026-11-19-vocab-format-v2.md

## Input
Owner (2026-11-19): "tự bổ sung đầy đủ dữ liệu full… muốn sớm có sản phẩm nhất".

## Context
- Định dạng v2: [word-groups-format.md](../content/seed/vocab/word-groups-format.md). Danh sách nhóm: [plan-v2.md](../content/vocab/batches/plan-v2.md), phần `a2` của **đợt 1**. Chỉ viết nhóm thuộc phần này; 3 worker khác viết các phần còn lại cùng lúc.
- Mẫu chất lượng: 10 nhóm lô thử (`content/seed/vocab/*/pilot-*.jsonl`) và dữ liệu trong mockup `docs/specs/design/demo/js/screens/s3-vocab.js`.
- Owner muốn giải thích rõ như Oxford (nghĩa, cách dùng, ví dụ, vì sao ra nghĩa), không học "từ : nghĩa". Tự viết, không chép/diễn lại sát từ điển có bản quyền.
- Chỉ tạo/sửa file của phần mình: `content/seed/vocab/{entries,groups,roots}/a2-*.jsonl`, `content/vocab/batches/a2-*.md`. Không sửa script, định dạng, plan-v2 (thấy lỗi → ghi vào Kết quả).

## Plan
- [x] Đọc định dạng v2, phần `a2` trong plan-v2, lô thử
- [x] Viết theo lô ≤ 50 từ (`plan-batch.mjs --batch a2-01 --words …` để lấy IPA UK), mỗi lô chạy `validate.mjs` xanh rồi commit ngay (dừng giữa chừng không mất việc)
  - [x] a2-01 (nhóm 1–6, 47 từ) · [x] a2-02 (7–12, 48) · [x] a2-03 (13–18, 48)
  - [x] a2-04 (19–24) · [x] a2-05 (25–30) · [x] a2-06 (31–36) · [x] a2-07 (37–42) · [x] a2-08 (43–49) · [x] a2-09 (50)
- [x] Tự đọc lại ngẫu nhiên 10% mục từ: ví dụ tự nhiên, nghĩa Việt đúng, đáp án bài luyện đúng; sửa
- [x] `validate.mjs` (không đối số, kiểm tra trùng giữa các lô) xanh; ghi số nhóm/số từ vào Kết quả

## Kết quả
- 50 nhóm A2, 391 mục từ, 9 lô (`a2-01` … `a2-09`); `validate.mjs` (không đối số): 0 lỗi; 0 cảnh báo ở file `a2-*` (46 cảnh báo còn lại thuộc `pilot-v2`, không phải của phần này). `check-plan.mjs` 0 lỗi.
- Số từ: a2-01 47 · a2-02 48 · a2-03 48 · a2-04 48 · a2-05 48 · a2-06 48 · a2-07 48 · a2-08 50 (7 nhóm, 43–49) · a2-09 6 (nhóm 50). Đúng từng từ trong plan-v2, không thêm/bớt/đổi.
- Cách làm: lô 01–04 viết trực tiếp; 05–09 giao 4 fork chạy song song (mỗi fork 1 lô, validate xanh rồi commit riêng).
- Tự đọc lại ngẫu nhiên ~28 mục từ (cả 9 lô): ví dụ tự nhiên, nghĩa Việt đúng, đáp án bài luyện đúng; không phải sửa.
- Quyết định: IPA viết theo văn phong nhà (`/ˈbʊkeɪs/` thay `kk`; US có `ː`, `ɚ`); với `drive` phải khai `forms: ["drives", …]` vì validator không tự nhận dạng đuôi `-ves`; nhóm collocation/synonym dùng diagram `verbs`/`scale`.
- Lỗi plan-v2: không thấy. Còn lại: chưa seed vào DB (`seed.mjs`), việc của bước sau.
