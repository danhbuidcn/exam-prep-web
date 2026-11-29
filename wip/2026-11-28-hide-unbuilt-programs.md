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
- [x] Kê mục nav/chương trình theo trang thực có — IELTS: 16/16 mục có trang; TOEIC: chỉ `shadowing`, `tutor` → ẩn cả chương trình
- [x] Thêm cờ `available`, lọc menu + chọn chương trình; thay `ComingSoon` bằng 404 — cờ = `PROGRAMS` (shared)
- [x] Test điều hướng; push
## Kết quả
`PROGRAMS = ["ielts"]` (shared) là cờ: `isProgram("toeic")` false, `toProgram("toeic")` → ielts. Xoá catch-all `[program]/[[...slug]]` + `ComingSoon` + 2 khoá i18n → đường dẫn không có trang là 404. `toeic/layout.tsx` trả 404 khi TOEIC chưa bật (code TOEIC giữ). Cài đặt (web, bản điện thoại + máy tính) ẩn ô chọn chương trình và khối TOEIC; trang chủ dùng `toProgram`. Test: nav.test (+1), settings-form.test (thay test chọn TOEIC bằng "không có TOEIC"); vitest web (34), shared (56), mobile jest (41) xanh. Chưa kiểm 404 trên server thật vì cần đăng nhập (dev trả 307 → /login). Mobile giữ nguyên (còn màn Soon riêng, ngoài phạm vi). Quyết định ghi `docs/decisions.md`.
