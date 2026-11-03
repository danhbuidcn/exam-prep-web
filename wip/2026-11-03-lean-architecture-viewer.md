# Bỏ mục thừa khỏi sơ đồ kiến trúc

### Input
- Bạn (2026-11-03): bỏ các mục không có giá trị như upstream/downstream khỏi viewer.

### Output
- Viewer gọn gồm sơ đồ và panel chi tiết component được chọn; không có passport, reachability, legend hay toolbar phụ.

### Context
- Archify passport luôn hiển thị upstream/downstream, không có tùy chọn schema để ẩn.
- Sơ đồ là kiến trúc đích public: domain HTTPS, Vercel, API, Supabase Cloud, Gemini.
- User yêu cầu sửa skill vì mặc định tạo quá nhiều thông tin và controls thừa.

### Plan
- [x] Cập nhật skill: sơ đồ gọn mặc định; full Archify viewer chỉ khi được yêu cầu.
- [x] Tạo viewer HTML gọn, giữ click component để xem thông tin hữu ích.
- [x] Trỏ tài liệu kiến trúc tới viewer gọn.
- [x] Thêm chọn nền/màu nhấn; giữ nền navy có lưới làm mặc định và lưu lựa chọn.
- [x] Kiểm tra nội dung, tương tác bàn phím và responsive.

### Kết quả
- Viewer có ba nền: Navy (mặc định), Graphite, Sáng; bốn màu nhấn: Cyan (mặc định), Blue, Mint, Amber.
- Lựa chọn được lưu trong trình duyệt và còn nguyên sau reload.
- Browser kiểm tra: đổi Graphite/Blue rồi reload vẫn giữ lựa chọn; đổi lại Navy/Cyan thành công.
- Desktop 1440×900 không tràn; mobile 390px không tràn ngang, các nút chọn còn hiển thị.
- Skill Archify quy định chỉ thêm swatch gọn khi người dùng yêu cầu chọn giao diện.