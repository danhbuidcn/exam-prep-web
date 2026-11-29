# UI mượt như mockup: bấm là phản hồi ngay

Nhánh: main.
Phụ thuộc: 2026-11-28-lists-pagination.md (Q22)

### Input
Owner (2026-11-29): "cải thiện tốc độ trên UI, muốn mượt như click vào mockup". Mockup đổi màn tức thì (dữ liệu có sẵn ở máy); web thật còn trễ do mỗi lần bấm là 1 request server (Q19 đã giảm, chưa đủ).

### Output
- Mục tiêu đo được (bản build production local + DB trễ giả lập 25 ms, và PROD): bấm nav/tab/lọc/trang kế → thay đổi nhìn thấy < 100 ms; trang đã xem hoặc đã prefetch → hiện dữ liệu < 150 ms; hành động ghi (tick mục, trả lời) cập nhật UI ngay (optimistic), server xác nhận sau.
- Không dữ liệu cũ sau khi ghi (ràng buộc Q19): cache phía client có vô hiệu hoá theo từng loại dữ liệu.

### Context
- Làm trên nền Q19 (`wip/2026-11-28-nav-latency.md`) và danh sách phân trang Q22; không làm lại phần đã sửa. Các danh sách Q22 phải lọc/tìm/chuyển trang không nhấp nháy (giữ kết quả cũ trong lúc nạp, `useTransition`/`keepPreviousData`).
- Hướng cân nhắc, chọn theo số đo: prefetch link khi hover/viewport; khung loading đúng bố cục mockup; cache client ngắn hạn (SWR/React Query) cho đọc + `revalidate` khi ghi; optimistic update cho tick/đáp án; gom truy vấn của layout; `staleTimes` chỉ khi có vô hiệu hoá chắc chắn; tránh re-render cả cây.
- Phần Q32 (ngân sách bundle, ảnh/audio) vẫn giữ nguyên, không trùng.

### Plan
- [ ] Đo baseline "thời gian tới phản hồi nhìn thấy" các thao tác chính (nav, tab, lọc, tìm, trang kế, tick mục, nộp đáp án) bằng headless browser; ghi bảng
- [ ] Sửa theo tác động lớn nhất, mỗi sửa một commit kèm số đo; không đổi hành vi
- [ ] Thêm kiểm vào `tools/` (script đo, ngưỡng 100/150 ms); test + e2e xanh
- [ ] Deploy PROD, đo lại trên PROD, ghi số trước/sau; push
## Kết quả
