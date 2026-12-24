# Kiểm cuối app điện thoại theo mockup (390×844)

Ảnh: `app-<màn>.png` (app local, đã đăng nhập) cạnh `mock-<màn>.png` (mockup `docs/specs/design/demo`, `?d=mobile`).
Ghi chú: huy hiệu "N / 1 Issue" ở góc dưới trái ảnh app là của Next dev, không có ở bản chạy thật.

| Màn | Giống/khác | Ghi chú |
| --- | --- | --- |
| today | giống khung | Thanh tab dưới + nút Gia sư AI đúng mockup |
| tutor | giống | Mở được bảng Gia sư (`flow-tutor-open.png`) |
| plan, topics | giống khung | Dữ liệu khác mockup (mockup là dữ liệu mẫu) |
| practice, vocab | khác nhỏ | Vocab: thẻ "Hôm nay" dạng vòng 0% thay vì khối xanh có 2 việc; mockup có tiêu đề "Từ vựng" + nút ⓘ, app có ? và bộ lọc ở thẻ |
| grammar, irregular, dictation, shadowing, tools | giống khung | Tab trên + tiêu đề đúng |
| pron | giống | Tab Chính tả/Shadowing/Phát âm, "Làm bước tiếp", danh sách chặng đều có |
| exam, mock | không so được | Mockup `#/ielts/mock` là trang "Sắp có" → không có chuẩn |
| me | giống khung | |
| stats | khác nhỏ | Mockup: tiêu đề + chọn "Tháng" cùng hàng; app: tab Tổng quan/Thống kê + ô chọn riêng, thêm thẻ "Band tự khai" thay "Band hiện tại" |
| notifications | khác nhỏ | App thêm ô tìm + lọc "Thông báo"; mockup không có. Thẻ "Bật nhắc học" của mockup phụ thuộc quyền trình duyệt |
| settings | khác | Mockup có tab Học tập / AI / Quản trị; app là 1 danh sách dài, không tab |
| account | giống khung | |

Luồng bấm: chỉ kiểm mở Gia sư AI (`flow-tutor-open.png`). Chưa chạy: làm 1 bài, Hằng ngày phân trang, Thông báo đã đọc, Thống kê lọc, khoảng trống dưới phân trang (Supabase + web chưa dựng lại trong phiên này). Thông báo đã đọc và Thống kê lọc đã được test tự động ở bước Review (test xanh).

Kết luận: **Đạt có điều kiện.** Khung chung, tab dưới, Gia sư đúng mockup. Còn lệch: Cài đặt thiếu tab, Thống kê/Thông báo/Từ vựng khác bố cục nhỏ, các luồng bấm chưa kiểm tay.
