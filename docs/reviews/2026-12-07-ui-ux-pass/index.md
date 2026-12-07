# Rà UI/UX một lượt (Q36b)

Cách rà: `node tools/ui-ux-pass.mjs <thư mục>` quét 33 màn (thuộc `(app)` + Nói ngay) bằng trình duyệt thật với tài khoản mới, ở 390 / 768 / 1440 / 1920 (sáng) và 390 / 1440 (tối). Mỗi màn kiểm: mã HTTP, lỗi trang, tràn ngang, chữ "Sắp có", chữ `undefined`/`NaN`, nội dung hẹp hơn nửa khung (≥ 1024), trang gần như trống. Thêm xem ảnh các màn chính ở 1440/1920. Lỗi cũ: [ui-bugs](../2026-12-03-ui-bugs/index.md).

Lưu ý khi quét: máy dùng chung nên server dev nhiều lần quá hạn 60 giây (`load-failed`); các màn đó chạy lại riêng từng cái ở 390/1440/1920 và đều sạch. Không phải lỗi giao diện.

## 🔴/🟠 Đã sửa trong việc này

| # | Lỗi | Sửa |
| --- | --- | --- |
| 1 | 🔴 Trùng chức năng: Tôi và menu ở chân sidebar cùng liệt kê Hướng dẫn · Thông báo · Tài khoản · Cài đặt · Đăng xuất | Chân sidebar chỉ còn một liên kết tới Tôi; xoá menu nổi và hộp thông báo nổi (`NotificationPopover`) |
| 2 | 🔴 Chấm đỏ thông báo lặp 3 chỗ (ảnh đại diện, dòng Thông báo trong Tôi, dòng trong menu) | 1 chỗ mỗi ngữ cảnh: ảnh đại diện ở sidebar (ẩn khi đang ở Tôi), dòng Thông báo trong Tôi; điện thoại: tab Tôi |
| 3 | 🟠 Nút ✨ nổi che trang, trùng Gia sư AI | Xoá; máy tính có dòng "Gia sư AI" ở chân sidebar, điện thoại giữ nút ở thanh trên |
| 4 | 🟠 Ngữ pháp: 12/trang trên lưới 5 cột, hàng cuối lẻ, 40 chủ đề chia 4 trang | Nhóm theo cấp, mỗi cấp một lưới, không phân trang (cấp lớn nhất 12 chủ đề) |
| 5 | 🟠 Khoá "mở khi xong hết bài nguồn" ở bộ tổng hợp Ngữ pháp; Phát âm khoá từng bước | Mở hết (liên kết bình thường); lộ trình vẫn tính qua bước ≥ 80% như cũ |
| 6 | 🟠 Nói ngay: khung 640 px giữa màn rộng, nửa dưới trống | 2 cột từ 1024: chọn + quay chủ đề (trái), "Gần đây" 5 lượt (phải) |
| 7 | 🟡→sửa Tôi: hai hàng đầu cao hơn các hàng tài khoản | Cùng chiều cao 44 px |

Kiểm lại trên bản chạy thật: [e2e-structure](../../../apps/web/scripts/e2e-structure.mjs) (1440 và 390), [lists-e2e](../../../tools/lists-e2e.mjs) mục grammar (sáng/tối × máy tính/điện thoại), [e2e-open-practice](../../../apps/web/scripts/e2e-open-practice.mjs).

## Kết quả quét tự động

- Không có tràn ngang, không có "Sắp có", không có `undefined`/`NaN`, không có trang trống ở mọi màn đã quét.
- Một lỗi script `SyntaxError` ở `/ielts/pronunciation/sounds` (tối, 1440) trong lúc server dev nạp lại; không lặp lại ở lần chạy riêng.
- Đề thi thử (mục 2 của góp ý): danh sách hiện rõ số đề, không trống. Thêm đề là việc Q37.

## 🟡 Để Q39

| Màn | Điều nhận thấy |
| --- | --- |
| Tôi, Luyện tập (hub) | Khung giữa rộng 768 px, các màn khác căn trái hết bề rộng: lệch kiểu ở 1440/1920; hub Luyện tập 12 ô × 3 cột còn trống nửa trang |
| Thống kê (1920) | Hàng đầu 2 thẻ trên lưới 3 cột để một ô trống |
| Từ vựng → Nhóm từ | Mỗi thẻ lặp nhãn nhỏ "Chủ đề" |
| Điểm chung | Trang Tôi, Luyện tập, Thống kê dùng mỗi trang một độ rộng tối đa khác nhau |
