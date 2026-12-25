# Tài liệu Exam Prep

| Đường dẫn | Nội dung |
| --- | --- |
| [specs/index.md](specs/index.md) | Spec tổng — đọc đầu tiên |
| [specs/design-system.md](specs/design-system.md) | Màu, chữ, thành phần dùng chung |
| [specs/architecture/](specs/architecture/index.md) | Kiến trúc: DB, AI, giọng nói, nội dung |
| [specs/sprint-N/](specs/sprint-1/index.md) | Mỗi sprint: `index.md` + `F<n>-*.md` (từng chức năng) + `design/` (DB, màn hình) |
| [decisions.md](decisions.md) | Quyết định của owner |
| [index.html](index.html) | Mục lục tra cứu mọi tài liệu (mở bằng cách bấm đúp) |

- Tên file: tiếng Anh kebab-case; nội dung: tiếng Việt.
- 1 thông tin chỉ ở 1 file, chỗ khác dẫn link.

## Tạo lại mục lục `index.html`

Sau khi thêm, đổi tên hoặc xoá tài liệu, chạy ở thư mục gốc repo:

```
node tools/build-doc-index.mjs
```

Danh sách lấy từ `git ls-files`: file chưa `git add` hoặc bị git bỏ qua không hiện. Mẫu trang nằm ở `tools/doc-index-template.html`.
