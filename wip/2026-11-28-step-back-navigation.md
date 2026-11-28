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
- [ ] Kê mọi luồng nhiều bước và cách chúng giữ trạng thái; chọn 1 cơ chế chung (hook/component) thay vì sửa lẻ từng màn
- [ ] Mockup: nút Quay lại, xem lại bước đã chấm, toast hoàn tác, thanh tiến độ bấm được (390/1440 sáng/tối); cập nhật spec các màn liên quan
- [ ] Cài cơ chế chung (lịch sử bước + đáp án) và áp dụng từng luồng, mỗi luồng một commit
- [ ] Test đơn vị cơ chế + e2e (back/forward, không tính XP đôi, F5 giữ bước); ảnh; `npm test`, `tsc`, `lint` xanh
- [ ] push
## Kết quả
