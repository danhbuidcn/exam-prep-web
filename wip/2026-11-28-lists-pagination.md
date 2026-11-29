# Phân trang/tìm/lọc cho mọi danh sách dài (mockup → code)

Nhánh: main.
Phụ thuộc: việc trước trong docs/queue.md

### Input
Theo spec Q21: danh sách dài hiện hết một lượt (ví dụ Gốc từ ~120 thẻ) gây chậm và khó tìm.

### Output
- Component dùng chung (phân trang hoặc Tải thêm, ô tìm, lọc) theo mockup Q21, áp cho mọi danh sách dài đã liệt kê.
- Phân trang phía server (API nhận `page/limit/q`, trả `total`), giữ trạng thái trong URL; không còn trang nào dựng >30 thẻ một lượt.
- Test + e2e; ảnh 390/1440; deploy PROD.

### Context
- Owner (2026-11-29, nhắc lại): UI thật PHẢI khớp mockup Q21 (không tự làm khác). Mỗi danh sách dài có đủ **lọc + tìm kiếm + phân trang**. Chưa có mockup của màn nào thì dừng, quay lại sửa mockup trước.
- Dùng mockup và danh sách ở `docs/specs/completeness.md`, `docs/specs/design/`.
- Giữ `export const dynamic`/cache hiện có; không làm chậm trang (đo TTFB trước/sau, ghi vào Kết quả). Được deploy PROD (owner đã cho phép); nếu có migration thì sao lưu DB trước.

### Plan
- [ ] Đọc spec Q21; thêm tham số `page/limit/q` cho các endpoint danh sách (core + API + test)
- [ ] Component danh sách dùng chung; áp dụng lần lượt từng màn (mỗi màn một commit)
- [ ] e2e + ảnh trước/sau; `npm test`, `tsc`, `lint` xanh
- [ ] Deploy PROD, kiểm `/login` 200; ghi số đo; push
## Kết quả
