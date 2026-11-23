# Mockup thật (2/5): dữ liệu thật Đề thi thử, Chính tả, Viết, Nói, Ngữ pháp

Nhánh: mockup/real
Tài khoản: miichi

## Input
Owner (2026-11-23): xem [plan 1](2026-11-23-mockup-real-engine.md) — cùng yêu cầu.

## Context
- Đọc "Hợp đồng chung" của [plan 1](2026-11-23-mockup-real-engine.md#hợp-đồng-chung-mọi-plan-đợt-này-bám-theo) trước (đường dẫn `data/<tên>.js`, `window.REAL`, ≤ 3 MB/file, sinh bằng `tools/build-demo-data.mjs`). Plan này **không** sửa `engine.js`/`app.js`; chỉ thêm file dữ liệu + script sinh. Chạy song song plan 1 (không đụng file).
- Nguồn: `content/seed/ielts-tests/*.json` (5 đề Đọc/Nghe), `content/seed/dictation` + `dictation-audio` (30 bài), `content/seed/writing/tests.json`, `content/seed/speaking/*.json`, `content/seed/grammar/**`.
- Audio: demo mở bằng `file://` → sao audio cần dùng vào `docs/specs/design/demo/data/audio/` (đủ nhỏ; nếu tổng > 25 MB, chỉ lấy 10 bài chính tả + 2 đề Nghe, ghi rõ trong Kết quả).

## Plan
- [x] `build-demo-data.mjs tests`: 5 đề → cấu trúc `{id, kind, sections[], passages[], questions[{id,type,prompt,options,answer,explainVi}], audio}`; kiểm: mọi câu có đáp án, loại câu (trắc nghiệm, nối, điền chỗ trống, T/F/NG…) đều có trong mockup S2 hiện có (liệt kê loại nào mockup chưa vẽ vào Kết quả cho plan 4)
- [x] `dictation` (30 bài + audio, thời lượng, bản gốc từng câu) và `writing` / `speaking` (đề Task 1/2, Part 1–3, Impromptu + bài mẫu + nhận xét mẫu theo 4 tiêu chí)
- [x] `grammar`: chủ điểm theo tầng, bài học, câu hỏi luyện, đáp án + giải thích VI; kiểm số liệu không rỗng cho mọi chủ điểm trong `tiers.json`
- [x] Viết `tools/demo-data-check.mjs`: mọi `data/*.js` nạp được trong trình duyệt không lỗi, kích thước ≤ 3 MB, không trường rỗng bắt buộc; chạy xanh
- [x] Commit từng bước, chỉ tiêu đề
## Kết quả

**Đã làm**
- [tools/build-demo-data-exam.mjs](../tools/build-demo-data-exam.mjs) sinh `data/{tests,dictation,writing,speaking,grammar}.js` (tổng ~0,6 MB + 4,9 MB audio, file lớn nhất grammar 428 KB). Chạy: `node tools/build-demo-data-exam.mjs all`.
- [tools/demo-data-check.mjs](../tools/demo-data-check.mjs): nạp từng file trong VM như thẻ `<script>`, kiểm ≤ 3 MB, trường bắt buộc, file audio có thật. Kết quả: xanh.
- 30 bài chính tả + 240 file audio chép vào `data/audio/dictation/` (4,9 MB < 25 MB nên lấy đủ), có thời lượng từng câu (đọc từ header mp3).
- Grammar: 4 tầng; a1a2 28 bài, foundation 25 bài đủ; developing và advanced mới có 1 bài (11 + 5 chủ điểm "Sắp có", `lessons: []`, đúng `tiers.json`).

**Quyết định**
- Dùng file riêng `build-demo-data-exam.mjs` thay vì `build-demo-data.mjs` (plan 1 tạo file đó cho `vocab`) để hai worker không đụng file; plan 4/5 có thể gộp sau.
- Seed **không có bài mẫu và nhận xét mẫu** cho Viết/Nói: chỉ có đề. Nên `writing.samples` và `speaking.samples` = `null`; chỉ có 4 tiêu chí (tên + mô tả VI). Engine `ai.feedback` cần tự sinh nhận xét, hoặc cần viết thêm nội dung mẫu (việc nội dung, ngoài plan này).
- Seed **không có audio** cho Nghe: `tests[].audio = null`, chỉ có `transcript` theo từng part. Mockup nên đọc transcript bằng TTS của trình duyệt hoặc để plan sau quyết định.
- `reading-*`/`listening-*`: câu hỏi giữ nguyên `type` của seed.

**Lưu ý dữ liệu seed**
- `listening-1`: part 3 chỉ có 9 câu (số 21–30), tổng 39 chứ không phải 40 như `question_count`. Checker chỉ cảnh báo. Nên sửa ở `content/seed/ielts-tests/listening-1.json` (ngoài phạm vi plan này).

**Loại câu trong seed (cho plan 4)**: multiple_choice, true_false_not_given, yes_no_not_given, matching_headings, matching_information, matching (nối với danh sách lựa chọn), sentence_completion, note_completion, summary_completion, short_answer. Mockup S2 hiện chỉ có kiểu `tfng` và `match` (headings) vẽ sẵn, chưa chắc có: yes_no_not_given (Y/N/NG), note/summary/sentence completion (điền chỗ trống, đáp án nhiều biến thể), short_answer, matching_information, và `matching` của Nghe. Chưa kiểm bằng chạy trình duyệt.

**Còn lại**: không đụng `engine.js`/`app.js` nên chưa có `A.loadData` nối vào màn hình (việc của plan 3/4).
