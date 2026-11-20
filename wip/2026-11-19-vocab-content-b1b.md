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
- [x] Lô 01 (48 từ, 6 nhóm, validate xanh) · [x] 02 (48 từ, 6 nhóm, validate xanh) · [x] 03 (48 từ, 6 nhóm; sửa 19 note_vi synonym giữ chỗ, validate xanh) · [x] 04 (48 từ, 6 nhóm) · [x] 05 (48 từ, 6 nhóm) · [x] 06 (46 từ, 6 nhóm gốc) · [x] 07 (48 từ, 7 nhóm) · [x] 08 (43 từ, 7 nhóm); validate xanh từng lô — viết theo lô ≤ 50 từ (`plan-batch.mjs --batch b1b-01 --words …` để lấy IPA UK), mỗi lô chạy `validate.mjs` xanh rồi commit ngay (dừng giữa chừng không mất việc)
- [x] Tự đọc lại ngẫu nhiên 10% mục từ: ví dụ tự nhiên, nghĩa Việt đúng, đáp án bài luyện đúng; sửa. Kết quả: quét toàn bộ 377 mục tìm chữ giữ chỗ → tìm thấy 38 `note_vi` synonym = "note_vi" ở b1b-01/02 và 19 ở b1b-03, đã viết lại hết (commit riêng); đọc mẫu ngẫu nhiên: ví dụ tự nhiên, nghĩa đúng, không còn câu `take_vi`/`ielts_tip` lặp.
- [x] `validate.mjs` (không đối số, kiểm tra trùng giữa các lô) xanh. Kết quả: 488 entries, 65 groups, 29 roots, 0 errors; không có cảnh báo nào thuộc b1b (37 cảnh báo đều của pilot).

## Kết quả
- Phần `b1b`: **50 nhóm, 377 từ**, 8 lô (b1b-01…08) trong `content/seed/vocab/{entries,groups}/`, mỗi lô validate xanh, đã commit.
- Lô 03 từ lần chạy trước chưa commit: sửa lỗi (19 note giữ chỗ, 1 `take_vi` sai, 1 đoạn văn thiếu từ) rồi commit. Lô 04–08 do 5 sub-agent viết song song theo brief của mình; mình kiểm lại bằng validate toàn bộ.
- Quyết định: nhóm gốc `part` = "1/1" cho struct (plan chỉ có 1 nhóm), "1/2" cho 5 gốc còn lại (nhóm thứ 2 theo `roots/plan-v2.jsonl`, chưa viết); 4 mục gốc từ có `memo_vi` vì chỉ là mẹo nhớ. IPA trong brief Wiktionary nhiều chỗ sai kiểu nhà → đã viết lại cho đúng.
- Còn lại / cần coordinator biết: (1) validator cho `honeymoon` chỉ qua với `/ˈhʌni muːn/` (có dấu cách, workaround; validator đòi `ː` sau `i`) — nên sửa luật IPA hoặc đổi IPA sau; (2) liên kết `groups` trong roots của 5 gốc trỏ tới nhóm thứ 2 chưa viết nên còn cảnh báo "unknown slug" cho tới khi phần khác viết xong; (3) lô 08 có 43 từ vì nhóm 44–50 của plan có 43 từ (đúng plan, không đổi).
