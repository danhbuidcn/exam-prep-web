# Mockup thật (3/5): Đường học, Tổng quan, Từ vựng, Ngữ pháp, Tài khoản chạy thật

Nhánh: mockup/real
Tài khoản: personal

## Input
Owner (2026-11-23): xem [plan 1](2026-11-23-mockup-real-engine.md).

## Context
- Chỉ chạy khi plan 1 + 2 đã xong và merge vào nhánh. Đọc "Hợp đồng chung" của plan 1 và `js/engine.js`.
- Mục tiêu: người bấm thử trải qua đúng vòng học thật: mở app → Đường học (nút sáng) → làm mục → điểm/XP → quay về, mục tick, mở mục/Bước tiếp, chuỗi ngày đổi; sang ngày mai → từ tới hạn ôn xuất hiện.
- File được sửa: `screens/{road,s5-plan-stats,s5-tiers,s3-vocab,s3-grammar,s1-account}.js` + css cùng tên + `data/` nếu cần thêm trường (báo plan 2).

## Plan
- [ ] Đường học: dựng đường từ kết quả khảo sát đầu vào thật của người dùng (tầng + band dự đoán) theo [F11](../docs/specs/sprint-5/F11-road.md); mục mở/khoá theo `progress`; xong mục từ màn bất kỳ → quay về đường, tick, mở tiếp; xong hết mục → mở Bước sau; mục tiêu ngày = xong 1 mục
- [ ] Từ vựng: danh sách nhóm thật (cả số lượng thật của a2→b2), học nhóm 6–8 từ có đoạn ngữ cảnh, ôn bằng câu ngữ cảnh theo `srs.due`, trả lời đúng/sai đổi hộp, kết quả phiên cộng XP; tìm từ trong toàn bộ từ điển
- [ ] Ngữ pháp: bài học + luyện + kiểm tra thật theo chủ điểm; chấm thật, giải thích sau mỗi câu, kết quả đẩy vào `progress`
- [ ] Tổng quan + Thống kê + Lộ trình: số liệu tính từ `progress` (XP, chuỗi, từ đã thuộc theo hộp, band đã làm), không còn số cứng; biểu đồ vẽ từ chính dữ liệu đó
- [ ] Khảo sát đầu vào + Cài đặt + Tài khoản: câu trả lời khảo sát thật sự quyết định tầng bắt đầu của Đường học; đổi mục tiêu/phút mỗi ngày ở Cài đặt đổi mục tiêu ngày
- [ ] Mỗi phân hệ: `tools/demo-flow-<module>.mjs` (playwright) chạy 1 luồng trọn vẹn không lỗi console, ảnh chụp 390/768/1440 × sáng/tối vào `docs/specs/design/screenshots/`; `mockup-shots` xanh
- [ ] Cập nhật `docs/specs/design/screens/<module>.md` (ngắn, chỉ sự thật), commit từng bước, chỉ tiêu đề
## Kết quả
