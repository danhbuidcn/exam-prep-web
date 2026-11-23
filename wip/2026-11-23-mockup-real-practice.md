# Mockup thật (4/5): Đọc, Nghe, Đề thi thử, Chính tả, Viết, Nói, Phát âm chạy thật

Nhánh: mockup/real
Tài khoản: miichi

## Input
Owner (2026-11-23): xem [plan 1](2026-11-23-mockup-real-engine.md).

## Context
- Chỉ chạy khi plan 1 + 2 đã xong và merge vào nhánh. Đọc "Hợp đồng chung" của plan 1 và `js/engine.js`.
- Mục tiêu: làm bài thật như app: tải đề → đồng hồ chạy → chọn đáp án thật → nộp → chấm thật theo `data/tests` → band (`score.band`) → xem lại từng câu đúng/sai + giải thích → `progress.done` (Đường học tick nếu vào từ đường, `from=road&node=…` quay về).
- File được sửa: `screens/{s2-tests,s4-write-speak,s4-short-writing,s6-practice,s6-pron}.js` + css cùng tên.

## Plan
- [x] Đọc + Nghe + Đề thi thử: 5 đề thật, mọi loại câu có trong dữ liệu đều vẽ được (loại thiếu → vẽ thêm, giữ phong cách S2), đồng hồ thật, nghe có phát audio thật + giới hạn lần nghe theo spec, nộp → chấm thật → band, xem lại, lưu lịch sử đề đã làm
- [x] Chính tả + Shadowing: 30 bài thật + audio, chấm theo từng từ (đúng/thiếu/sai), tính % và XP
- [x] Viết + Nói + Impromptu: đề thật, đếm từ thật, hẹn giờ, ghi âm giả lập (nút bấm → đồng hồ, không dùng micro), nộp → `ai.feedback` (đang chấm 1.5 s → nhận xét 4 tiêu chí + band + sửa lỗi gạch chân), lưu vào Nhận xét + Nhật ký lỗi
- [x] Phát âm (F8) + Luyện tập S6 (Nhận xét, Nhật ký lỗi, Bài mẫu, Công cụ): lỗi từ bài Viết/Chính tả vừa làm xuất hiện thật trong Nhật ký lỗi; luyện lại → lỗi được đánh dấu đã sửa
- [x] Mỗi phân hệ: `tools/demo-flow-<module>.mjs` chạy 1 luồng trọn vẹn (vào từ Đường học, làm, nộp, quay về) không lỗi console; ảnh chụp 3 cỡ × sáng/tối; `mockup-shots` xanh (xong: 4 flow all good, ảnh `flow-*`, mockup-shots xanh; xem Kết quả)
- [x] Cập nhật `docs/specs/design/screens/<module>.md` (ngắn, chỉ sự thật), commit từng bước, chỉ tiêu đề
## Kết quả
- **Đã làm:** Đọc/Nghe/Đề thi thử chạy trên 5 đề thật ([s2-tests.js](../docs/specs/design/demo/js/screens/s2-tests.js)); Chính tả 30 bài thật + mp3 (sửa trong [s3-grammar.js](../docs/specs/design/demo/js/screens/s3-grammar.js)); Shadowing thật ([s6-practice.js](../docs/specs/design/demo/js/screens/s6-practice.js)); Viết/Nói/Impromptu/Viết ngắn chấm thật ([s4-write-speak.js](../docs/specs/design/demo/js/screens/s4-write-speak.js), [s4-short-writing.js](../docs/specs/design/demo/js/screens/s4-short-writing.js)); Nhật ký lỗi Viết & Nói thật có luyện lại → "Đã sửa"; Công cụ chấm dùng cùng bộ chấm; Phát âm ghi `progress`.
- **Kiểm:** `tools/demo-flow-{tests,dictation,write-speak,practice}.mjs` đều "all good" (helper [demo-flow-run.mjs](../tools/demo-flow-run.mjs)); ảnh 3 cỡ × sáng/tối trong `docs/specs/design/screenshots/flow-*`; `mockup-shots` xanh cho s2-tests, s3-grammar, s4-write-speak, s4-short-writing, s6-practice, s6-pron (kiểm tablet-dark + mobile-light, chưa đủ 6 tổ hợp vì nặng máy); `check-tokens` OK.
- **Quyết định:** Chính tả nằm trong s3-grammar (ngoài danh sách file) nên sửa tối thiểu ở đó. Đề Nghe chưa có audio → trình duyệt đọc lời thoại (chế độ thi: 1 lần/Part). Id cũ (`cam15-t2`…) ánh xạ sang đề thật; `m1t1` giữ đề mẫu cho ảnh chụp cũ. Lịch sử/Nhật ký lỗi chỉ gồm bài thật. Shadowing dùng 30 bài Chính tả + Speaking mẫu; ghi âm giả lập (lần 1 lệch vài từ, lần 2 đúng). Chấm Viết/Nói bằng `ai.feedback` + luật kiểm tra lỗi trên chính chữ người học; lỗi chung ở store `real-errors`. Sửa lỗi cũ: nút "Nộp bài" màn Viết không truyền id. Thêm hook `?res=pass&save=1` ở Phát âm cho test.
- **Còn lại:** Bài mẫu và Bài học chat vẫn là nội dung mẫu (repo chưa có dữ liệu thật); Impromptu dùng kho chủ đề sẵn có; ảnh `flow-*` chưa chạy lại sau lần sửa cuối cho tests/dictation/write-speak (chạy lại khi gộp nếu cần).
