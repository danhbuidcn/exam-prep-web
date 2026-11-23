# Mockup thật (3/5): Đường học, Tổng quan, Từ vựng, Ngữ pháp, Tài khoản chạy thật

Nhánh: mockup/real
Tài khoản: personal

## Input
Owner (2026-11-23): xem [plan 1](2026-11-23-mockup-real-engine.md).

## Context
- Chỉ chạy khi plan 1 + 2 đã xong và merge vào nhánh. Đọc "Hợp đồng chung" của plan 1 và `js/engine.js`.
- Mục tiêu: người bấm thử trải qua đúng vòng học thật: mở app → Đường học (nút sáng) → làm mục → điểm/XP → quay về, mục tick, mở mục/Bước tiếp, chuỗi ngày đổi; sang ngày mai → từ tới hạn ôn xuất hiện.
- File được sửa: `screens/{road,s5-plan-stats,s5-tiers,s3-vocab,s3-grammar,s1-account}.js` + css cùng tên + `data/` nếu cần thêm trường (báo plan 2).

### Thiết kế đã chốt (worker, sau khi đọc code)
- Đường học thêm kịch bản `live` (mặc định khi URL không có `s=`); các kịch bản `s=new|mid|…` giữ nguyên để chụp ảnh. `live`: mục xong = `A.engine.progress.isDone('road', <id mục>)`; chặng hiện tại = chặng đầu tiên còn mục chưa xong, tính từ chặng bắt đầu (suy ra từ band tự khai trong khảo sát `s1-account:survey.current`); chuỗi/hôm nay đọc từ engine.
- `r:finish` ghi `progress.done('road', node)` rồi về đường (`just=node`). Phân hệ nào đã tự cộng XP (từ vựng, ngữ pháp) thì node không cộng thêm; mục chưa thật (Đọc/Nghe/Viết… của plan 4/5) cộng XP mặc định theo loại.
- Móc nối: `EP.real = { <kind>: function(A) → path }` để phân hệ đăng ký đường dẫn bài thật cho 1 loại mục (vocab_new, vocab_review, grammar, grammar_check).
- Từ vựng thật: nhóm từ `data/vocab.js` (165 nhóm) học qua `/ielts/vocab/g/<slug>`; ôn qua `/ielts/vocab/review` theo `srs.due`. Ngữ pháp thật: `/ielts/grammar/real/<tầng>/<chủ điểm>/<bài>` (bài học → luyện → kết quả) từ `data/grammar.js`.
- Tổng quan/Thống kê/Lộ trình đọc `engine` + `EP.road.live()`; Cài đặt phút/ngày → `engine.DAILY_XP_GOAL`.

## Plan
- [x] Đường học (xong, [road.js](../docs/specs/design/demo/js/screens/road.js), kịch bản `live`; kiểm bằng playwright: mở → vào mục → xong → về đường, tick, chuỗi/XP đổi): dựng đường từ kết quả khảo sát đầu vào thật của người dùng (tầng + band dự đoán) theo [F11](../docs/specs/sprint-5/F11-road.md); mục mở/khoá theo `progress`; xong mục từ màn bất kỳ → quay về đường, tick, mở tiếp; xong hết mục → mở Bước sau; mục tiêu ngày = xong 1 mục
- [x] Từ vựng (xong, 165 nhóm A2 50 · B1 ~100 · B2 3, 1277 mục từ; học nhóm → +25 XP → từ vào `srs`; ôn theo `srs.due`; thư viện tìm toàn bộ): danh sách nhóm thật (cả số lượng thật của a2→b2), học nhóm 6–8 từ có đoạn ngữ cảnh, ôn bằng câu ngữ cảnh theo `srs.due`, trả lời đúng/sai đổi hộp, kết quả phiên cộng XP; tìm từ trong toàn bộ từ điển
- [x] Ngữ pháp (xong, 4 tầng, 55 bài có nội dung, luyện 20–27 câu chấm thật + giải thích, Tìm lỗ hổng 12 câu): bài học + luyện + kiểm tra thật theo chủ điểm; chấm thật, giải thích sau mỗi câu, kết quả đẩy vào `progress`
- [ ] Tổng quan + Thống kê + Lộ trình: số liệu tính từ `progress` (XP, chuỗi, từ đã thuộc theo hộp, band đã làm), không còn số cứng; biểu đồ vẽ từ chính dữ liệu đó
- [ ] Khảo sát đầu vào + Cài đặt + Tài khoản: câu trả lời khảo sát thật sự quyết định tầng bắt đầu của Đường học; đổi mục tiêu/phút mỗi ngày ở Cài đặt đổi mục tiêu ngày
- [ ] Mỗi phân hệ: `tools/demo-flow-<module>.mjs` (playwright) chạy 1 luồng trọn vẹn không lỗi console, ảnh chụp 390/768/1440 × sáng/tối vào `docs/specs/design/screenshots/`; `mockup-shots` xanh
- [ ] Cập nhật `docs/specs/design/screens/<module>.md` (ngắn, chỉ sự thật), commit từng bước, chỉ tiêu đề
## Kết quả
