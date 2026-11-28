# Ẩn chương trình/mục chưa làm, bỏ trang ComingSoon

Nhánh: main.
Phụ thuộc: việc trước trong docs/queue.md

### Input
`app/(app)/[program]/[[...slug]]/page.tsx` dùng `ComingSoon`; `NAV_DEFS` có mục của TOEIC/chương trình khác chưa có trang.

### Output
- Menu, tab, đường dẫn chỉ hiện những gì đã làm xong; vào đường dẫn chưa có trả 404 gọn (không có trang "Sắp có"); chọn chương trình trong khảo sát/Cài đặt chỉ liệt kê chương trình có đủ trang.
- Test điều hướng.

### Context
- Quyết định (Q21): phạm vi bản này là IELTS. Nếu mục TOEIC đã có trang đầy đủ thì giữ, chưa có thì ẩn. Ghi `docs/decisions.md`.
- Không xoá code TOEIC, chỉ ẩn khỏi điều hướng bằng cờ trong `packages/shared`.

### Plan
- [ ] Kê mục nav/chương trình theo trang thực có
- [ ] Thêm cờ `available`, lọc menu + chọn chương trình; thay `ComingSoon` bằng 404
- [ ] Test điều hướng; push
## Kết quả
