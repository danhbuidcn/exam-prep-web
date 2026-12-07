# Rà UI/UX (Q36b): một lối vào cho mỗi chức năng

Góp ý owner 2026-12-07 trên PROD. Bản rà: [reviews/2026-12-07-ui-ux-pass](../../reviews/2026-12-07-ui-ux-pass/index.md).

## 1. Sidebar, Tôi, Gia sư AI

| Chức năng | Lối vào duy nhất |
| --- | --- |
| Hướng dẫn · Thông báo · Tài khoản · Cài đặt · Đăng xuất | Trang **Tôi** (`/ielts/me`) |
| Gia sư AI | Máy tính: dòng "Gia sư AI" trên khối dưới sidebar. Dưới 1024px: nút ✨ ở thanh trên |
| Chấm đỏ thông báo | Máy tính: trên ảnh đại diện ở sidebar (ẩn khi đang ở Tôi). Điện thoại: trên tab Tôi. Trong Tôi: chỉ ở dòng Thông báo |

- Khối tài khoản ở chân sidebar là **một liên kết** tới Tôi (không còn menu nổi, không còn hộp thông báo nổi).
- Không còn nút ✨ tròn nổi góc phải.
- Mockup: [demo `#/ielts/dashboard`](demo/index.html#/ielts/dashboard) (chân sidebar).

## 2. Ngữ pháp (Luyện tập)

- Chủ đề nhóm theo cấp, đúng thứ tự lộ trình: A1–A2 → Nền tảng → Phát triển → Nâng cao. Mỗi nhóm có tiêu đề (tên cấp · band · số chủ đề) và lưới thẻ; **không phân trang** (40 chủ đề, mỗi cấp ≤ 21).
- Còn ô tìm và bộ lọc kỹ năng; bộ lọc cấp bỏ vì đã có nhóm.
- Mọi bài và mọi bộ tổng hợp mở được ngay (bỏ khoá "mở khi xong hết bài nguồn"). Tiến độ lộ trình tính như cũ.
- Phát âm: mọi bước mở được; lộ trình vẫn tính "qua bước" ở ≥ 80%.
- Luật chung [lists.md](lists.md): danh sách ≤ 21 mục mỗi nhóm không phân trang; nhóm dài hơn dùng "Xem thêm" theo bội số cột.

## 3. Nói ngay

- ≥ 1024px: 2 cột. Trái: Part, chủ đề, thẻ quay chủ đề (cao ≥ 384px). Phải (20rem): "Gần đây" = 5 lượt mới nhất (chủ đề, ngày, Part, band hoặc trạng thái) + liên kết "Lịch sử".
- < 1024px: một cột, "Gần đây" nằm dưới thẻ quay.
