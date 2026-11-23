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
- [ ] `build-demo-data.mjs tests`: 5 đề → cấu trúc `{id, kind, sections[], passages[], questions[{id,type,prompt,options,answer,explainVi}], audio}`; kiểm: mọi câu có đáp án, loại câu (trắc nghiệm, nối, điền chỗ trống, T/F/NG…) đều có trong mockup S2 hiện có (liệt kê loại nào mockup chưa vẽ vào Kết quả cho plan 4)
- [ ] `dictation` (30 bài + audio, thời lượng, bản gốc từng câu) và `writing` / `speaking` (đề Task 1/2, Part 1–3, Impromptu + bài mẫu + nhận xét mẫu theo 4 tiêu chí)
- [ ] `grammar`: chủ điểm theo tầng, bài học, câu hỏi luyện, đáp án + giải thích VI; kiểm số liệu không rỗng cho mọi chủ điểm trong `tiers.json`
- [ ] Viết `tools/demo-data-check.mjs`: mọi `data/*.js` nạp được trong trình duyệt không lỗi, kích thước ≤ 3 MB, không trường rỗng bắt buộc; chạy xanh
- [ ] Commit từng bước, chỉ tiêu đề
## Kết quả
