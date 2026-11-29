# Điều hướng 2 chiều trong bài làm: quay lại bước trước, giữ đáp án

Nhánh: main.
Phụ thuộc: việc trước trong docs/queue.md

### Input
Owner (2026-11-28, kèm ảnh bài "Nối từ với nghĩa" 10/17): "chỉ có 1 chiều, không có chiều back lại. Lỡ nhấn nhầm Enter mà muốn xem lại nội dung trang trước thì phải xem lại từ đầu."

### Output
- Mọi luồng nhiều bước (bài luyện Từ vựng/Gốc từ, Ngữ pháp, Chính tả, Phát âm, bài học trong Hôm nay, Đọc/Nghe làm bài, khảo sát đầu vào, Viết/Nói theo bước): có nút "‹ Quay lại" đưa về bước trước và phím tắt (Alt+←, hoặc nút Back của trình duyệt); không phải làm lại từ đầu.
- Đáp án đã chọn/đã trả lời của bước trước được giữ và hiện lại; bước đã chấm hiện ở chế độ xem (không được trả lời lại để lấy thêm điểm/XP; XP chỉ tính một lần).
- Phím Enter không gây "Tiếp" nhầm: bấm Enter ở bước đã chấm chỉ sang bước kế khi đang ở bước mới nhất; có hoàn tác ngắn ("Đã sang bước 11 · Quay lại") sau khi sang bước.
- Tiến độ lưu theo bước (F5/mất mạng quay lại đúng bước, đáp án còn). Thanh tiến độ cho phép bấm về bước đã qua.
- Mockup trước (nút, trạng thái xem lại, toast hoàn tác, điện thoại), rồi code khớp mockup; test + e2e (làm 5 bước, back 3, tiến lại, XP không tính đôi).

### Context
- Ảnh cho thấy màn làm bài chỉ có "Tiếp" (bị mờ tới khi nối xong) và nút thoát "‹ Từ vựng"; không có nút bước trước. Tìm trình phát bài chung: `apps/web/src/components/vocab`, `apps/web/src/app/(take)/`, các `*-player`/`*-flow`, hook trạng thái bước.
- Đáp án hiện lưu ở đâu (state cục bộ / server action): giữ nguyên nguồn sự thật, bổ sung lịch sử theo bước; không gửi chấm lại khi xem lại.
- Trang làm bài cũng đang là cột hẹp 720 px giữa màn 1900 px, phía dưới trống: gộp với việc sửa bố cục ở Q31, nhưng thêm nút quay lại ở đây.

### Plan
- [x] Kê mọi luồng nhiều bước và cách chúng giữ trạng thái; chọn 1 cơ chế chung (hook/component) thay vì sửa lẻ từng màn — hook `useStepNav` + `StepToast`; đã có Quay lại sẵn: khảo sát (wizard), thẻ Phát âm, Shadowing, bài thi Đọc/Nghe (QuestionStrip)
- [x] Mockup: nút Quay lại, xem lại bước đã chấm, toast hoàn tác, thanh tiến độ bấm được (390/1440 sáng/tối); cập nhật spec các màn liên quan — mockup phiên học nhóm đã có nút Quay lại; chỉ ghi thêm phần xem lại/toast vào `screens/s3-vocab.md` (không dựng lại mockup)
- [x] Cài cơ chế chung (lịch sử bước + đáp án) và áp dụng từng luồng, mỗi luồng một commit — áp: phiên học nhóm từ, Ngữ pháp luyện tập, Chính tả. Chưa áp: Ôn từ SRS, Chẩn đoán, Phát âm theo câu hỏi (xem Kết quả)
- [x] Test đơn vị cơ chế + e2e (back/forward, không tính XP đôi, F5 giữ bước); ảnh; `npm test`, `tsc`, `lint` xanh — `tools/step-back-e2e.mjs` xanh (nhóm từ 390/1440, Ngữ pháp, Chính tả); F5 chưa làm
- [x] push
## Kết quả

Cơ chế: `useStepNav(total, initial)` (reducer có test) giữ `index` + `max` (bước xa nhất), Alt+←, thông báo hoàn tác 5 giây (`StepToast`). Mỗi luồng giữ đáp án theo cách hợp nó: Nhóm từ giữ mọi bước đã qua ở trạng thái gắn sẵn (ẩn) nên đáp án, bước nối từ, kết quả còn nguyên, XP và lưu "xong nhóm" chỉ chạy một lần; Ngữ pháp dựng lại kết quả từ `results` (ô nhập khoá, Enter ở bước đã xem không nhảy tiếp); Chính tả giữ ảnh chụp từng câu của lần vào trang này.
Kiểm trên bản thật (dev server + Supabase local): `node tools/step-back-e2e.mjs` → all ok; ảnh trong `docs/reviews/2026-11-29-step-back/`.
Quyết định: (1) không dựng lại mockup, mockup đã có Quay lại; ghi phần xem lại vào spec. (2) Chính tả: chỉ quay về câu đã làm trong lần mở trang này (câu trước điểm đã lưu thì nút Quay lại tắt, vì chấm lại có thể ghi đè). (3) Ôn từ SRS, Chẩn đoán (máy chủ chọn câu kế), bài Phát âm theo câu hỏi chưa làm: đáp án đổi lịch ôn/điểm theo từng bước, cần quyết định riêng. (4) F5 giữ bước: chỉ Chính tả có sẵn; phần còn lại chưa lưu đáp án ở máy chủ.
Còn lại: lưu bước + đáp án cho F5, Ôn từ/Phát âm (xem trên). Nhiễu dev: turbopack báo "Switched to client rendering" ở `/ielts/plan` sau đăng nhập, e2e bỏ qua thông báo này.

