# Bổ sung kiểu dữ liệu đầy đủ cho DB design

### Input
- Bạn (2026-11-03): liệt kê đầy đủ bảng và kiểu dữ liệu tương ứng trong DB design.

### Output
- `docs/specs/architecture/database.md` có danh mục bảng, cột, kiểu PostgreSQL, khóa/ràng buộc chính; phân biệt migration đã có và thiết kế chưa migrate.

### Context
- Spec kiến trúc hiện liệt kê 60 bảng, nhưng nhiều cột chưa có kiểu dữ liệu.
- Migration hiện mới tạo 9 bảng nền S1; S2–S7 vẫn là thiết kế.

### Plan
- [x] Đối chiếu danh sách bảng với migration và sprint specs: 60 bảng trong spec, 9 bảng có migration hiện tại.
- [x] Bổ sung schema cột/kiểu dữ liệu cho toàn bộ bảng trong `docs/specs/architecture/database.md`.
- [x] Kiểm tra đủ số bảng: 60 hàng schema; đã phân biệt schema thực tế với thiết kế chưa migrate.

### Kết quả
- 2026-11-03 · Thêm kiểu PostgreSQL, cột, khóa/ghi chú cho 60 bảng theo sprint vào `docs/specs/architecture/database.md`; các kiểu chưa được chỉ rõ trong sprint spec được đánh dấu là đề xuất thiết kế.