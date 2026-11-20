# Từ vựng F9: viết nội dung đợt 1 phần `b1a` (50 nhóm B1 phần a)

Phụ thuộc: 2026-11-19-vocab-format-v2.md

## Input
Owner (2026-11-19): "tự bổ sung đầy đủ dữ liệu full… muốn sớm có sản phẩm nhất".

## Context
- Định dạng v2: [word-groups-format.md](../content/seed/vocab/word-groups-format.md). Danh sách nhóm: [plan-v2.md](../content/vocab/batches/plan-v2.md), phần `b1a` của **đợt 1**. Chỉ viết nhóm thuộc phần này; 3 worker khác viết các phần còn lại cùng lúc.
- Mẫu chất lượng: 10 nhóm lô thử (`content/seed/vocab/*/pilot-*.jsonl`) và dữ liệu trong mockup `docs/specs/design/demo/js/screens/s3-vocab.js`.
- Owner muốn giải thích rõ như Oxford (nghĩa, cách dùng, ví dụ, vì sao ra nghĩa), không học "từ : nghĩa". Tự viết, không chép/diễn lại sát từ điển có bản quyền.
- Chỉ tạo/sửa file của phần mình: `content/seed/vocab/{entries,groups,roots}/b1a-*.jsonl`, `content/vocab/batches/b1a-*.md`. Không sửa script, định dạng, plan-v2 (thấy lỗi → ghi vào Kết quả).

## Plan
- [x] Đọc định dạng v2, phần `b1a` trong plan-v2, lô thử
- [x] Viết theo lô ≤ 50 từ (`plan-batch.mjs --batch b1a-01 --words …` để lấy IPA UK), mỗi lô chạy `validate.mjs` xanh rồi commit ngay (dừng giữa chừng không mất việc)
- [x] Tự đọc lại ngẫu nhiên 10% mục từ: ví dụ tự nhiên, nghĩa Việt đúng, đáp án bài luyện đúng; sửa
- [x] `validate.mjs` (không đối số, kiểm tra trùng giữa các lô) xanh; ghi số nhóm/số từ vào Kết quả

## Tiến độ lô
- [x] b1a-01 (nhóm 1–6) · [x] b1a-02 (7–12) · [x] b1a-03 (13–18)
- [x] b1a-04 (19–24) · [x] b1a-05 (25–30) · [x] b1a-06 (31–36) · [x] b1a-07 (37–42) · [x] b1a-08 (43–48) · [x] b1a-09 (49–50)

## Kết quả
- Xong 50/50 nhóm, **398 từ** (9 lô: 47+48+48+48+48+48+47+48+16). `validate.mjs` không đối số: 0 lỗi (46 cảnh báo đều ở lô `pilot-*`, không thuộc phần này). Mọi slug khớp plan-v2 phần `b1a`.
- Lô 04–09 do 3 agent phụ viết song song (cùng định dạng/mẫu lô 03); tự đọc lại ngẫu nhiên 10 mục từ + 6 nhóm bài luyện: nghĩa Việt, ví dụ, đáp án đều đúng.
- Quyết định: viết lại IPA theo house style khi brief sai (refuse danh từ `/ˈrefjuːs/`, tracksuit, reclaim, aerobics UK `/eəˈrəʊbɪks/`); bỏ nghĩa động từ của `cure` vì entry là `cure:noun`; sửa định nghĩa `dioxide` (≤ 20 từ).
- Ghi chú: brief b1a-09 ghi 18 dòng nhưng thực tế 16 từ (2 nhóm). Không lỗi script/plan.
- Còn lại: không. Seed vào DB (`seed.mjs`) do runner/coordinator.
