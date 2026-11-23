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
- [ ] Viết + Nói + Impromptu: đề thật, đếm từ thật, hẹn giờ, ghi âm giả lập (nút bấm → đồng hồ, không dùng micro), nộp → `ai.feedback` (đang chấm 1.5 s → nhận xét 4 tiêu chí + band + sửa lỗi gạch chân), lưu vào Nhận xét + Nhật ký lỗi
- [ ] Phát âm (F8) + Luyện tập S6 (Nhận xét, Nhật ký lỗi, Bài mẫu, Công cụ): lỗi từ bài Viết/Chính tả vừa làm xuất hiện thật trong Nhật ký lỗi; luyện lại → lỗi được đánh dấu đã sửa
- [ ] Mỗi phân hệ: `tools/demo-flow-<module>.mjs` chạy 1 luồng trọn vẹn (vào từ Đường học, làm, nộp, quay về) không lỗi console; ảnh chụp 3 cỡ × sáng/tối; `mockup-shots` xanh
- [ ] Cập nhật `docs/specs/design/screens/<module>.md` (ngắn, chỉ sự thật), commit từng bước, chỉ tiêu đề
## Kết quả
