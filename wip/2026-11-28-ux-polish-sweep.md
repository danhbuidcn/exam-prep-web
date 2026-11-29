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
- [x] Chụp mọi màn chính 3 cỡ × 2 chủ đề; liệt kê lỗi bố cục theo mức độ (535 màn đo bằng `check-shell` + `tools/ux-audit.mjs` mới; 2 lỗi thật)
- [x] Sửa mockup trước, rồi code, từng màn một commit (ô nhập tự giãn, nhãn công tắc)
- [x] Chạy lại ảnh + kiểm tra; ghi báo cáo ([báo cáo](../docs/reviews/2026-11-29-ux-sweep.md))
- [x] push
## Kết quả
Xong 2026-11-29. Rà 535 màn × 3 cỡ × sáng/tối: chỉ 2 lỗi thật (ô nhập có thanh cuộn trong; công tắc thiếu nhãn), đã sửa ở mockup và web; check-shell, ux-audit, check-tokens xanh. Chi tiết: [docs/reviews/2026-11-29-ux-sweep.md](../docs/reviews/2026-11-29-ux-sweep.md). Chưa làm: ảnh web thật (cần Supabase).
