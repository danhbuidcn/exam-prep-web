# Nhật ký lỗi Viết/Nói (thay "Sắp có — lỗi lặp trong bài Viết/Nói")

Nhánh: main.
Phụ thuộc: việc trước trong docs/queue.md

### Input
`errWsSoon`: tab lỗi Viết/Nói chưa làm.

### Output
- Nhật ký lỗi hiện lỗi lặp từ bài Viết/Nói đã chấm (loại lỗi, ví dụ, số lần, cách sửa, nút luyện lại), có phân trang theo component chung.
- Mockup trước, rồi code khớp mockup; test + e2e.

### Context
- Dữ liệu từ kết quả chấm AI của S4 (`wip/2026-11-10-s4-docs-mockup.md`, code S4); nhật ký lỗi hiện có cho Đọc/Nghe (`ielts/error-log`) là mẫu.
- Cần migration thì thêm migration (local), chưa đẩy PROD (Q29 làm).

### Plan
- [ ] Đọc code chấm S4 và nhật ký lỗi hiện có; chốt mô hình dữ liệu
- [ ] Mockup tab lỗi Viết/Nói (3 cỡ × sáng/tối) cập nhật `s4-write-speak.md`
- [ ] Core + API + web, test; e2e + ảnh
- [ ] push
## Kết quả
