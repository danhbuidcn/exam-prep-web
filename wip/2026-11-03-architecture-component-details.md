# Làm rõ chi tiết component sơ đồ

### Input
- Bạn (2026-11-03): khi chọn component cần thấy thông tin hữu ích, nhất là URL truy cập và phương thức đăng nhập.

### Output
- Sơ đồ đích production gọn; passport component có URL truy cập và chi tiết Auth, DB, API có ích.

### Context
- Sơ đồ mô tả publish qua domain HTTPS, Vercel và Supabase Cloud.
- Archify passport lấy thông tin từ label, sublabel, tag và các kết nối của component.

### Plan
- [x] Bổ sung chi tiết browser, UI, server, Supabase Auth và DB trong sơ đồ nguồn.
- [x] Tinh gọn sơ đồ còn các thành phần/luồng public cốt lõi.
- [x] Validate, xuất lại HTML và kiểm tra click component trong browser.

### Kết quả
- Sơ đồ chỉ giữ 5 thành phần và 4 luồng chính: người học, Web, REST API, Supabase Cloud, Gemini.
- Chi tiết domain/login và phương thức email/mật khẩu, Google nằm ở component; bỏ mobile và thẻ tổng kết.
- Tài liệu phân biệt sơ đồ production với Docker/Supabase local dùng khi phát triển.
- `validate`/`deliver`: 9/9 checks, 0 lỗi/cảnh báo. `visual-check`: pass tại 1440×900, 1600×1000, 1920×1080 và 2048×1320.