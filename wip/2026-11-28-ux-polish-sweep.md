# Rà UX toàn bộ màn (mockup → code): khoảng trống, độ rộng, trạng thái, điện thoại

Nhánh: main.
Phụ thuộc: việc trước trong docs/queue.md

### Input
Owner: UI còn khoảng trống lớn, chưa mượt, input có scroll, chat lệch mockup (xử lý ở Q20).

### Output
- Mỗi màn chính ở 390/768/1440 sáng/tối: không vùng trống bất hợp lý, độ rộng nội dung hợp lý, trạng thái rỗng/lỗi/đang tải đủ, nút bấm có phản hồi, không tràn ngang; chuẩn hoá bằng token chung.
- Báo cáo `docs/reviews/2026-11-28-ux-sweep/` có ảnh trước/sau; sửa mockup rồi code; `check-shell.mjs`, `check-tokens.sh` xanh.

### Context
- Dùng ảnh từ `tools/mockup-shots.mjs` + e2e; ưu tiên màn nhiều người dùng: Hôm nay, Lộ trình, Từ vựng, Phát âm, Đề thi, Viết/Nói, Tài khoản.
- Không đổi chức năng; chỉ bố cục, khoảng cách, trạng thái.

### Plan
- [ ] Chụp mọi màn chính 3 cỡ × 2 chủ đề; liệt kê lỗi bố cục theo mức độ
- [ ] Sửa mockup trước, rồi code, từng màn một commit
- [ ] Chạy lại ảnh + kiểm tra; ghi báo cáo
- [ ] push
## Kết quả
