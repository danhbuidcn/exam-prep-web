# Chấm điểm giao diện hiện tại (Q39a, bước 1)

Mục tiêu owner: từ 6/10 lên ≥ 8/10 mỗi màn. Đo trên bản chạy thật (docker dev, tài khoản mới) bằng `node tools/ui-ux-pass.mjs`, ảnh ở thư mục này: máy tính 1440 sáng, điện thoại 390 tối. Màn Học thẻ và Kết quả bài chấm theo ảnh mockup `cards-*` + code (`lesson-cards.tsx`), vì cần dữ liệu bài thật để chụp.

## Thang chấm (mỗi tiêu chí 0–10, điểm màn = trung bình làm tròn 0,5)

| Mã | Tiêu chí | Đạt 8 khi |
| --- | --- | --- |
| H | Một việc chính | Nhìn 2 giây biết bấm gì; một nút nhấn nổi nhất |
| V | Sinh động | Màu theo kỹ năng, hình/icon có nghĩa, không phẳng toàn trắng-xám |
| L | Bố cục | Lấp bề rộng hợp lý, cùng khung với màn khác, không trống nửa trang |
| T | Chữ và chạm | Tương phản ≥ 4,5:1, vùng bấm ≥ 44 px, chữ phụ không lặp ý |
| S | Trạng thái | Trống / đang tải / lỗi đều có thiết kế, nói cách xử lý |
| M | Phản hồi chuyển động | Xong mục, mở khoá, chuỗi có hiệu ứng nhỏ; tắt khi giảm chuyển động |

## Bảng điểm trước

| Màn | H | V | L | T | S | M | **Điểm** | Lỗi chính (ảnh) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Lộ trình (bản đồ) · [1440](road-1440-light.png) · [390](road-390-dark.png) | 7 | 6 | 6 | 6 | 5 | 6 | **6** | Thanh trên 390 px xếp 3 hàng chip trước khi thấy bản đồ; nút bước nhạt, 3 cột phải rộng nhưng bản đồ để trống hai bên; "Thi vượt chặng" và chú thích xếp rời |
| Hôm nay · [1440](today-1440-light.png) · [390](today-390-dark.png) | 7 | 5 | 5 | 6 | 5 | 4 | **5,5** | Hộp "Hôm nay: Bước 1" lặp 3 lần thông tin (tiêu đề, chip, ngày dự kiến); mọi việc cùng một màu xám, không phân biệt kỹ năng; nửa dưới 1440 trống; không có hiệu ứng khi tick |
| Học thẻ (bài ngữ pháp) | 8 | 6 | 7 | 7 | 6 | 6 | **7** | Thẻ sạch nhưng phẳng; câu hỏi đúng/sai chưa có hoạt ảnh phản hồi |
| Kết quả bài | 6 | 5 | 6 | 7 | 5 | 4 | **5,5** | Danh sách số liệu, không có "khoảnh khắc xong"; nút đi tiếp ngang hàng nút phụ |
| Từ vựng · [1440](vocab-1440-light.png) · [390](vocab-390-dark.png) | 5 | 5 | 6 | 6 | 6 | 4 | **5,5** | Đầu trang có quá nhiều: Hôm nay + 3 bộ lọc + ô tìm + công tắc nhóm + 12 thẻ/trang; mỗi thẻ lặp nhãn "Chủ đề"; ba cột chọn trông như form, không như thẻ học |
| Đề thi thử · [1440](exam-1440-light.png) | 6 | 5 | 5 | 6 | 6 | 4 | **5,5** | Chỉ khung trắng; nút "Bắt đầu thi" nhỏ (chip) so với tầm quan trọng; nửa trang dưới trống |
| Luyện tập (hub) · [1440](practice-1440-light.png) | 5 | 5 | 4 | 7 | 6 | 5 | **5,5** | 12 ô cùng dạng, không nhóm; cột giữa 768 px, hai bên trống ở 1440 |
| Tôi · [1440](me-1440-light.png) | 7 | 5 | 4 | 7 | 6 | 5 | **5,5** | Cột hẹp giữa màn, khác Tài khoản căn trái; khối danh tính là một hàng phẳng |
| Tài khoản · [1440](account-1440-light.png) | 7 | 5 | 6 | 7 | 6 | 5 | **6** | Form rộng căn trái nhưng ô nhập chỉ 250 px; viền xanh nhạt khó thấy |
| Điều hướng điện thoại (tab dưới) · [390](today-390-dark.png) | 7 | 6 | 7 | 6 | n/a | 5 | **6,5** | Tab đang chọn chỉ đổi màu chữ, nút Next.js dev che tab; nhãn 11 px |
| Trạng thái trống/tải/lỗi chung | 6 | 4 | 6 | 6 | 5 | 4 | **5** | Mỗi nơi tự làm: chữ trơn, không hình, không nút chính |
| **Trung bình** | | | | | | | **5,9** | khớp cảm nhận 6/10 của owner |

## Nguyên nhân chung (đúng với nhiều màn)

1. **Phẳng, một sắc**: nền kem + thẻ trắng + chữ xám; màu kỹ năng (nghe/nói/đọc/viết) chỉ có ở vài chip, không dùng cho ô icon hay dải nhấn.
2. **Thiếu "khoảnh khắc"**: xong mục, mở bước, xong bài không có phản hồi nhìn thấy (hoặc chỉ toast).
3. **Khung không thống nhất**: Tôi, Luyện tập cột 768 px giữa màn; Hôm nay, Từ vựng, Tài khoản căn trái hết rộng (đã ghi ở [rà UI/UX](../2026-12-07-ui-ux-pass/index.md)).
4. **Thừa điều khiển ở đầu trang**: Từ vựng, Lộ trình xếp nhiều chip/bộ lọc trước nội dung.
5. **Trạng thái phụ chưa có thiết kế chung**: trống/tải/lỗi mỗi nơi một kiểu.

## Hướng mới → điểm dự kiến sau khi code

Mockup: demo `#/redesign/*` (xem [screens/redesign.md](../../specs/design/screens/redesign.md)). Điểm ở đây là mục tiêu để Q39b–e chấm lại (bước 4 của kế hoạch), không phải kết quả đã đo.

| Màn | Mục tiêu | Thay đổi chính |
| --- | --- | --- |
| Hôm nay | ≥ 8,5 | Hero có vòng tiến độ + chuỗi + một nút Bắt đầu; việc có ô icon màu kỹ năng; tick có hiệu ứng "pop"; xong hết có màn chúc mừng |
| Lộ trình | ≥ 8 | Nút to (76/88 px) có đáy 3D, nút đang học có vòng nhịp; mở khoá có hiệu ứng; banner chặng màu sky |
| Luyện tập | ≥ 8 | Nhóm theo kỹ năng (Nghe · Nói · Đọc-Viết · Thi), ô màu, 2 cột nhóm ở ≥ 1024 px, gợi ý hôm nay ở đầu |
| Từ vựng | ≥ 8 | Hero "Học nhóm mới" thay khối Hôm nay; thẻ có dải màu cấp, bỏ nhãn "Chủ đề"; công tắc nhóm thành viên thuốc |
| Đề thi thử | ≥ 8 | Mỗi bộ đề một thẻ có nút chính to, tiến độ, loại đề |
| Tôi + Tài khoản | ≥ 8 | Cùng cột `--page-narrow` căn trái, khối danh tính có avatar + band mục tiêu |
| Kết quả bài | ≥ 8,5 | Hình mầm cây, vòng điểm lớn, 3 số (XP · chuỗi · thời gian), pháo giấy nhỏ khi đạt |
| Điều hướng điện thoại | ≥ 8 | Tab đang chọn có viên thuốc nền, nhãn 12 px |
| Trống/tải/lỗi | ≥ 8 | Một thẻ chung: hình + 1 câu + 1 nút; khung chờ có hiệu ứng lướt |
