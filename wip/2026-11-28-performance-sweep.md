# Tối ưu hiệu năng toàn app: ngân sách, cache nội dung, bundle, ảnh/audio

Nhánh: main.
Phụ thuộc: việc trước trong docs/queue.md

### Input
Owner: muốn cải thiện performance (sidebar ~1s đã có ở Q19).

### Output
- Số đo trước/sau (TTFB các trang chính, kích thước JS mỗi route, LCP/CLS bằng Lighthouse local); ngân sách: trang chính TTFB p50 < 400 ms (build production + DB giả lập trễ), JS mỗi route < 250 KB gzip.
- Cache nội dung tĩnh (nhóm từ, gốc, curriculum, phát âm) theo phiên bản; lazy-load thành phần nặng; ảnh/audio nạp lười; bỏ phụ thuộc không dùng.

### Context
- Làm trên nền kết quả Q19 (`wip/2026-11-28-nav-latency.md`); không làm lại phần đã sửa.
- Đo trước khi sửa, mỗi sửa một commit kèm số đo.

### Plan
- [ ] Đo baseline toàn bộ route chính, ghi bảng
- [ ] Sửa theo thứ tự tác động lớn nhất; đo lại
- [ ] Thêm kiểm ngân sách vào `tools/` (script chạy được, ghi hướng dẫn)
- [ ] push
## Kết quả
