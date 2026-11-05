# Bảng lịch chọn ngày tự viết (demo)

Trạng thái: ✅ xong (chờ owner bấm thử) · Tạo: 2026-11-05

## Plan

### Input
- Owner: bảng lịch của trình duyệt (tháng, ô 31 xanh, "Clear/Today") chưa đẹp, muốn tự viết.

### Output
- Ô chọn ngày hiện dạng nút `dd/mm/yyyy` + icon lịch. Bấm → bảng lịch nổi: đổi tháng ◀ ▶, chọn nhanh tháng/năm, thứ bắt đầu từ T2, hôm nay có viền, ngày đã chọn tô màu chính, ngày trước hôm nay mờ (không chọn được, như `min` hiện tại), nút "Hôm nay" và "Xoá". Sáng/Tối, VI/EN. Phím: ←→↑↓, Enter, Esc. Điện thoại: hiện dạng cửa sổ dưới màn hình, nút ≥ 44px.

### Context
- 4 chỗ dùng ô ngày: Cài đặt máy tính (Ngày thi IELTS, Ngày thi TOEIC) [app.js:294,298](../docs/specs/sprint-1/design/demo/js/app.js#L294), hộp sửa trên điện thoại (dòng 377-403), Khảo sát bước 7 (dòng 557). Lọc ngày tối thiểu bằng `min` như cũ.
- Không dùng thư viện. Giá trị vẫn là chuỗi `yyyy-mm-dd`, nên code lưu/kiểm lỗi không đổi.
- Chỉ là demo; app thật (web/) dùng lại cách này ở sprint sau.

### Plan
- [x] 1. `app.js`: hàm `dateInput(attrs, value, min, bad)` + hàm vẽ lịch (1 bảng nổi dùng chung cho cả 4 chỗ), xử lý bấm/phím.
- [x] 2. `app.css`: kiểu bảng lịch (Sáng/Tối, điện thoại), bỏ kiểu `input[type=date]` cũ.
- [x] 3. `data.js`: chữ VI/EN (tên tháng, thứ, "Hôm nay", "Xoá").
- [x] 4. Thay 4 chỗ dùng ô ngày cũ.
- [x] 5. Chụp thử: máy tính + điện thoại, Sáng/Tối; kiểm tra phím, lỗi ngày quá khứ.

## Kết quả (2026-11-05)
- Chạy thật bằng Chrome: mở/đóng, chọn ngày, đổi tháng/năm, phím mũi tên + Esc, 3 nơi dùng (Cài đặt máy tính, hộp sửa điện thoại, Khảo sát bước 7), Sáng/Tối. Không lỗi JS. Chưa chụp lại bộ ảnh `screenshots/`.
