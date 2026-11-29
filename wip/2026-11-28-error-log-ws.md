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
- [x] Đọc code chấm S4 và nhật ký lỗi hiện có; chốt mô hình dữ liệu — bảng `writing_speaking_mistakes` + tab `?tab=ws` đã có từ S4; chỉ thiếu tìm/lọc/phân trang
- [x] Mockup tab lỗi Viết/Nói (3 cỡ × sáng/tối) cập nhật `s4-write-speak.md` — màn `#/ielts/mistakes` dùng `EP.list`; `mockup-shots --module s4-write-speak` OK
- [x] Core + API + web, test; e2e + ảnh — `listWsMistakes` dùng `listOf`; int test + e2e-s4 pass
- [x] push
## Kết quả

Đã làm: `listWsMistakes(ctx, raw)` nay trả danh sách chung (`items`, `total`, `facets`, `page`) cộng `types`/`fixes` (số liệu tổng, không đổi theo bộ lọc); API `/ielts/feedback/mistakes` nhận `q|skill|page|size`; tab Viết & Nói bọc bằng `ListFrame` (tìm loại lỗi, lọc Viết/Nói, 10 thẻ/trang). Xoá khoá chết `errWsSoon`. Mockup `s4-write-speak.js` dùng `EP.list`.
Kiểm: `ws.int.test.ts` 6/6 (DB local thật); `e2e-s4.mjs` 53 kiểm (1440px, thêm kiểm tìm ở tab `ws`; sửa 3 dòng cũ hỏng từ L15: bộ lọc Nói đã thành nút pill); `mockup-shots` OK; `check-doc-links` OK.
Quyết định: không cần migration (bảng đã có). Bộ lọc giá trị không có dòng nào (vd. `skill=speaking` khi chưa có lỗi Nói) bị bỏ qua theo quy tắc `listOf`. Chưa chạy e2e 390px/tối; mockup đã chụp đủ 3 cỡ.

