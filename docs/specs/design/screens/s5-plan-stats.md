# Mockup S5 · Kế hoạch & Thống kê

Phân hệ `s5-plan-stats`: [demo](../demo/index.html) · code [s5-plan-stats.js](../demo/js/screens/s5-plan-stats.js) + [s5-plan-stats.css](../demo/css/s5-plan-stats.css). Spec: [Sprint 5](../../sprint-5/index.md) F1–F10. Đường học (F11) nằm ở [road.js](../demo/js/screens/road.js), không thuộc tài liệu này.

Mở demo, chọn nhóm **S5 · Kế hoạch & Thống kê** ở ô "Màn" để thấy 34 màn; hoặc dùng link bên dưới. Mọi màn có 3 cỡ (390 / 768 / 1440) × sáng/tối, 0 tràn ngang, 0 lỗi console (`node tools/mockup-shots.mjs --module s5-plan-stats`), `tools/check-tokens.sh` sạch.

## Bảng màn

| Chức năng | Màn | Link | Chạy được khi bấm |
| --- | --- | --- | --- |
| F1 Lộ trình sẵn sàng | Hành trình 4 mốc Band 4.5 → 7.0, mốc, dòng khả thi, 5 chặng đầu | [ready](../demo/index.html#/ielts/onboarding/ready) · [rất tham vọng](../demo/index.html#/ielts/onboarding/ready?f=very) · [tham vọng](../demo/index.html#/ielts/onboarding/ready?f=ambitious) | "Tìm band khởi đầu" → F2; "Bỏ qua" → Lộ trình |
| F2 Kiểm tra đầu vào Đọc + Nghe | Giới thiệu · Đọc 3 testlet · Nghe 3 testlet · lỗi âm thanh · kết quả | [intro](../demo/index.html#/ielts/diagnostic) · [Đọc](../demo/index.html#/ielts/diagnostic?step=run&n=1&pick=1) · [Nghe](../demo/index.html#/ielts/diagnostic?step=run&n=4&pick=1) · [lỗi](../demo/index.html#/ielts/diagnostic?step=run&n=5&err=audio) · [kết quả](../demo/index.html#/ielts/diagnostic?step=result) | chọn đáp án, "Tiếp" chỉ sáng khi đã chọn, 6 testlet liền nhau, ▶ phát, Làm lại, Cập nhật lộ trình |
| F3 Kiểm tra Viết + Nói | Giới thiệu · Viết Task 2 (đếm từ thật) · dưới 50 từ · Nói Part 1/2/3 (ghi âm mô phỏng) · im lặng | [intro](../demo/index.html#/ielts/diagnostic/sw) · [Viết](../demo/index.html#/ielts/diagnostic/sw/run?part=w) · [ngắn](../demo/index.html#/ielts/diagnostic/sw/run?part=w&w=short) · [Part 1](../demo/index.html#/ielts/diagnostic/sw/run?part=s&p=1) · [đang ghi](../demo/index.html#/ielts/diagnostic/sw/run?part=s&p=2&rec=on) | gõ bài → đếm từ và nút Nộp đổi theo; bấm mic → ghi → xong → Part sau → kết quả |
| | Kết quả: đang chấm · xong (4 tiêu chí + "Sửa trước tiên") · hết lượt AI | [chấm](../demo/index.html#/ielts/diagnostic/sw/result?st=grading) · [xong](../demo/index.html#/ielts/diagnostic/sw/result?st=done) · [hết lượt](../demo/index.html#/ielts/diagnostic/sw/result?st=quota) | Về Tổng quan |
| F8 Tổng quan (+ F5 kế hoạch hôm nay, F4 band dự đoán) | Giữa Bước · người mới · đã đạt hôm nay · xong Bước · tầng Tiền IELTS | [dashboard](../demo/index.html#/ielts/dashboard) · [new](../demo/index.html#/ielts/dashboard?s=new) · [done](../demo/index.html#/ielts/dashboard?s=done) · [stepdone](../demo/index.html#/ielts/dashboard?s=stepdone) · [foundation](../demo/index.html#/ielts/dashboard?sug=foundation) | "Chi tiết" mở từng mục, Bắt đầu vào đúng bài (kèm `from=road`), "Để sau" ẩn gợi ý |
| | Khối kế hoạch lỗi · đang tải · chuông thông báo · hộp Band dự đoán | [lỗi](../demo/index.html#/ielts/dashboard?err=plan) · [tải](../demo/index.html#/ielts/dashboard?load=1) · [chuông](../demo/index.html#/ielts/dashboard?bell=1) · [band](../demo/index.html#/ielts/dashboard?dlg=band) | chuông mở danh sách, "Đánh dấu đã đọc" bỏ số đỏ; ô Band mở hộp 4 kỹ năng + nguồn |
| F9 Thông báo | Danh sách theo ngày · trình duyệt chặn · rỗng · lỗi | [notifications](../demo/index.html#/ielts/dashboard/notifications) · [chặn](../demo/index.html#/ielts/dashboard/notifications?perm=blocked) · [rỗng](../demo/index.html#/ielts/dashboard/notifications?notify=empty&perm=granted) · [lỗi](../demo/index.html#/ielts/dashboard/notifications?notify=err&perm=granted) | Bật nhắc học (hộp thoại), Đánh dấu tất cả đã đọc |
| F10 Thống kê (+ F7 độ thành thạo) | Tháng · Tuần · 6 tháng · chưa có bài · khối lỗi · đang tải | [tháng](../demo/index.html#/ielts/stats) · [tuần](../demo/index.html#/ielts/stats?r=week) · [6 tháng](../demo/index.html#/ielts/stats?r=6m) · [trống](../demo/index.html#/ielts/stats?r=empty) · [lỗi](../demo/index.html#/ielts/stats?err=chart) · [tải](../demo/index.html#/ielts/stats?load=1) | công tắc Tuần / Tháng / 3 tháng / 6 tháng / Tất cả đổi mọi khối |

Kế hoạch tuần (F6) là màn Lộ trình ở Đường học (`#/ielts/plan`, `#/ielts/plan/week`): các màn ở đây chỉ link sang đó, không vẽ lại. Band 5.0 (Đọc 5.0 · Nghe 5.5 · Viết 4.5 · Nói 5.0) và Bước 24 khớp `road.js`.

Tham số xem trước: `s=new|mid|done|stepdone` (kịch bản, như Đường học) · `f=ok|ambitious|very` · `n=1–6` · `pick=1` · `err=audio|plan|chart` · `load=1` · `sug=…` · `bell=1` · `dlg=band` · `r=week|month|3m|6m|all|empty` · `notify=empty|err` · `perm=ask|blocked|granted`.

## Đã tự chốt

1. Màn làm bài kiểm tra đầu vào và Viết/Nói dùng `A.ui.examFrame` (toàn màn hình, có "‹ Lộ trình" hoặc "‹ Danh sách"); điểm số chỉ hiện sau khi nộp.
2. "Kế hoạch tuần" không có màn riêng: là Đường học (F11); Tổng quan chỉ có "Mở Lộ trình".
3. Tổng quan máy tính chia 2 cột (Kế hoạch hôm nay rộng | Chào + Gợi ý + Xem thống kê 380px); tablet/điện thoại xếp 1 cột: Chào → Kế hoạch → Gợi ý.
4. Chuông thông báo là popover dưới ô Chào (điện thoại: gần full ngang), 4 thông báo mới nhất + "Xem tất cả"; số đỏ biến mất khi Đánh dấu đã đọc (lưu trên máy).
5. Biểu đồ Band theo thời gian dùng SVG thật (4 đường theo màu kỹ năng + đường mục tiêu 7.0), mỗi điểm = 1 bài; Viết/Nói thưa hơn vì chấm chậm.
6. Độ thành thạo (F7) nằm trong Thống kê, theo nhóm (Viết Task 2 · Task 1 · Nói Part 2): ô xong (✓ xanh), ô đang làm (viền, x/2), ô chưa tới (xám).
7. Dạng câu ít hơn 5 câu ghi "ít dữ liệu" và mờ đi; khoảng thời gian rỗng chỉ có 1 dòng "Chưa có bài trong khoảng này" (không cảnh báo lỗi).
8. Thống kê "Giờ học" có đường mục tiêu cam nét đứt; cột của ngày chưa tới xám, chỉ cột cuối ghi số giờ.
9. Giao diện không có chữ kỹ thuật; "Ước tính" luôn đi kèm band chưa đủ bài chấm.

## Ảnh

15 màn tiêu biểu × 3 cỡ × sáng/tối = 90 ảnh trong [screenshots](../screenshots/) (`s5-plan-stats-<số>-<tên>-<mobile|tablet|desktop>-<light|dark>.png`). Chụp lại toàn bộ 34 màn (204 ảnh): `node tools/mockup-shots.mjs --module s5-plan-stats`.

| Màn | Desktop (sáng) | Tablet (sáng) | Điện thoại (sáng) |
| --- | --- | --- | --- |
| 01 Lộ trình sẵn sàng | [ảnh](../screenshots/s5-plan-stats-01-1-lo-trinh-san-sang-kha-thi-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-01-1-lo-trinh-san-sang-kha-thi-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-01-1-lo-trinh-san-sang-kha-thi-mobile-light.png) |
| 04 Đọc testlet 1/3 | [ảnh](../screenshots/s5-plan-stats-04-2a-doc-testlet-1-3-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-04-2a-doc-testlet-1-3-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-04-2a-doc-testlet-1-3-mobile-light.png) |
| 05 Nghe testlet 1/3 | [ảnh](../screenshots/s5-plan-stats-05-2b-nghe-testlet-1-3-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-05-2b-nghe-testlet-1-3-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-05-2b-nghe-testlet-1-3-mobile-light.png) |
| 07 Kết quả Đọc + Nghe | [ảnh](../screenshots/s5-plan-stats-07-2d-ket-qua-doc-nghe-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-07-2d-ket-qua-doc-nghe-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-07-2d-ket-qua-doc-nghe-mobile-light.png) |
| 09 Viết Task 2 | [ảnh](../screenshots/s5-plan-stats-09-3a-viet-task-2-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-09-3a-viet-task-2-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-09-3a-viet-task-2-mobile-light.png) |
| 12 Nói Part 2 đang ghi | [ảnh](../screenshots/s5-plan-stats-12-3d-noi-part-2-dang-ghi-am-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-12-3d-noi-part-2-dang-ghi-am-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-12-3d-noi-part-2-dang-ghi-am-mobile-light.png) |
| 14 Kết quả Viết + Nói | [ảnh](../screenshots/s5-plan-stats-14-3f-ket-qua-viet-noi-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-14-3f-ket-qua-viet-noi-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-14-3f-ket-qua-viet-noi-mobile-light.png) |
| 16 Tổng quan giữa Bước | [ảnh](../screenshots/s5-plan-stats-16-4-tong-quan-buoc-giua-chung-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-16-4-tong-quan-buoc-giua-chung-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-16-4-tong-quan-buoc-giua-chung-mobile-light.png) |
| 17 Tổng quan người mới | [ảnh](../screenshots/s5-plan-stats-17-4a-tong-quan-nguoi-moi-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-17-4a-tong-quan-nguoi-moi-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-17-4a-tong-quan-nguoi-moi-mobile-light.png) |
| 21 Khối kế hoạch lỗi | [ảnh](../screenshots/s5-plan-stats-21-4e-tong-quan-khoi-ke-hoach-loi-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-21-4e-tong-quan-khoi-ke-hoach-loi-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-21-4e-tong-quan-khoi-ke-hoach-loi-mobile-light.png) |
| 23 Chuông thông báo | [ảnh](../screenshots/s5-plan-stats-23-4g-chuong-thong-bao-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-23-4g-chuong-thong-bao-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-23-4g-chuong-thong-bao-mobile-light.png) |
| 25 Thông báo | [ảnh](../screenshots/s5-plan-stats-25-5-thong-bao-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-25-5-thong-bao-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-25-5-thong-bao-mobile-light.png) |
| 29 Thống kê tháng | [ảnh](../screenshots/s5-plan-stats-29-6-thong-ke-thang-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-29-6-thong-ke-thang-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-29-6-thong-ke-thang-mobile-light.png) |
| 31 Thống kê 6 tháng | [ảnh](../screenshots/s5-plan-stats-31-6b-thong-ke-6-thang-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-31-6b-thong-ke-6-thang-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-31-6b-thong-ke-6-thang-mobile-light.png) |
| 32 Thống kê chưa có bài | [ảnh](../screenshots/s5-plan-stats-32-6c-thong-ke-chua-co-bai-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-32-6c-thong-ke-chua-co-bai-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-32-6c-thong-ke-chua-co-bai-mobile-light.png) |

Bản tối: thay `light` bằng `dark` trong tên file.
