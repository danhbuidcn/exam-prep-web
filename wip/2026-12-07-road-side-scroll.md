# Lộ trình: bỏ cuộn lồng ở cột phải, banner không che nút (Q36d)

Trạng thái: ⏳ trong hàng đợi (Q36d)

### Input
Owner 2026-12-07 (`/ielts/plan`, 1920 px, ảnh: cuộn bị nhảy):
- Cột phải (`.road .rside`, `road.css:191`: `max-height: calc(100vh - 96px); overflow: auto; overscroll-behavior: contain`) có thanh cuộn riêng bên trong trang cũng có thanh cuộn → hai thanh cuộn; chuột đặt trên cột phải thì trang không cuộn, cột phải tự cuộn → cảm giác "nhảy"/kẹt. Thẻ cuối bị cắt ("Chưa có band · làm khảo sát" vỡ thành "làm / khảo sát").
- Banner chặng xanh dính trên cùng che nửa nút đầu tiên của bản đồ.
- Thanh trên: chip "Hôm nay: xong 1 bước là đạt" + "Đúng tiến độ" + "Hôm nay" + "Chưa có band · làm khảo sát" chen nhau; kiểm lại không trùng thông tin với cột phải (chuỗi ngày, band tự khai).

### Output
- Một thanh cuộn duy nhất (trang). Cột phải dính (sticky) khi đủ chỗ; cao hơn màn hình thì cuộn theo trang (không `overflow:auto` lồng). Không cắt chữ, chip band không vỡ dòng giữa cụm từ.
- Banner chặng không che nút (khoảng đệm trên đầu bản đồ = chiều cao banner).
- Không trùng thông tin giữa thanh trên và cột phải.
- e2e: cuộn bằng con lăn trên cột phải → `scrollY` của trang tăng; không có phần tử nào có thanh cuộn dọc riêng trong `(app)` trừ khung chat/danh sách chọn; 390/768/1440/1920 × sáng/tối.

### Context
- Theo mockup [road.md](../docs/specs/design/screens/road.md); mockup cũng sai thì sửa mockup trước. Chữ chỉ trong i18n. Không sửa màn học (Q36c), Luyện tập/Từ vựng/Nói/Gia sư (Q36b).

### Plan
- [x] Sửa mockup (nếu cần) + code cột phải, banner, thanh trên; quét cả `(app)` tìm cuộn lồng khác và sửa.
- [ ] e2e + ảnh 4 cỡ × sáng/tối; ghi Kết quả; deploy PROD.

### Kết quả
- (chưa có)
