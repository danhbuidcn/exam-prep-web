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
- [x] Tự đọc lại ngẫu nhiên 10% mục từ: ví dụ tự nhiên, nghĩa Việt đúng, đáp án bài luyện đúng; sửa. Kết quả: đọc 38/374 mục từ (mẫu ngẫu nhiên) + bài luyện fill/coll/form/recall/listen của cả 50 nhóm. Sửa 9 chỗ: 5 câu luyện có hơn 1 đáp án đúng (`duc-lead` fill: introduce taxes cũng đúng → thêm "from 20% to 15%"; `form-shape-2` fill: informal talk cũng đúng → thêm ngữ cảnh; `grad-step` fill: progressively cũng đúng → đổi thành progressive; `sports-competitions` coll: "does the marathon" là tiếng Anh tự nhiên → đổi thành makes; `synonym-show` fill: reveals cũng đúng → câu mới "illustrate her point"); `barrier` ví dụ dùng "barrier for" trái với ghi chú lỗi sai → câu mới với "barrier to"; 3 ghi chú lỗi sai chưa chuẩn (`salary` big salary vẫn dùng được → expensive salary; `therapy` "a therapy" có lúc đúng → "go to a therapy"; `rush hour` "at rush hour" thật ra đúng → rush time).
- [x] `validate.mjs` (không đối số, kiểm tra trùng giữa các lô) xanh; ghi số nhóm/số từ vào Kết quả. Kết quả: không có lỗi/cảnh báo nào ở file `b2-*`, không trùng từ với lô khác. Toàn bộ còn 9 lỗi nhưng thuộc file phần khác (`cov-4-16`, `roots-2-03`, `roots-3-02`), xem Kết quả.

## Kết quả
- Phần `b2` xong: **50 nhóm, 374 mục từ** trong 8 lô `content/seed/vocab/{entries,groups}/b2-01…08.jsonl` + brief `content/vocab/batches/b2-*.md`. Đủ đúng 374 từ của 50 nhóm trong plan-v2, mỗi từ trong nhóm đều có mục từ, không trùng.
- `node content/scripts/word-groups/validate.mjs b2-0X`: 8/8 lô 0 lỗi 0 cảnh báo.
- Quyết định: không tạo `roots/b2-*.jsonl` (gốc đã có trong `roots/plan-v2.jsonl`); IPA tự viết theo house style (US dùng `iər` thay `iɚ` cho đúng luật nguyên âm dài của validator); lô b2-08 có 8 nhóm vì nhóm 43–50 nhỏ (49 từ, vẫn ≤ 50).
- Không phải việc của phần này, ghi lại cho coordinator: `validate.mjs` không đối số còn 9 lỗi ở `entries/cov-4-16.jsonl` (shower thiếu pattern, picture thiếu note_vi), `entries/roots-2-03.jsonl` (major thiếu ielts_tip), `entries/roots-3-02.jsonl` + `groups/roots-3-02.jsonl` (thiếu take_vi/note_vi/why_vi). Cảnh báo `plan-v2.jsonl:28 log` là nhóm `b2-general-root-log-word` của đợt 2 (`p2-b2`), chưa viết.
- Còn lại: không.
