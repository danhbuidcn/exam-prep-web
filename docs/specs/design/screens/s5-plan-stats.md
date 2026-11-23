# Mockup S5 · Kế hoạch & Thống kê

Phân hệ `s5-plan-stats`: [demo](../demo/index.html) · code [s5-plan-stats.js](../demo/js/screens/s5-plan-stats.js) + [s5-plan-stats.css](../demo/css/s5-plan-stats.css). Spec: [Sprint 5](../../sprint-5/index.md) F1–F10. Đường học (F11) nằm ở [road.js](../demo/js/screens/road.js); các trạng thái theo tầng (2026-11-20) ở mục [Đường học theo tầng](#đường-học-theo-tầng-s5-tiers-2026-11-20).

Mở demo, chọn nhóm **S5 · Kế hoạch & Thống kê** ở ô "Màn" để thấy 34 màn; hoặc dùng link bên dưới. Mọi màn có 3 cỡ (390 / 768 / 1440) × sáng/tối, 0 tràn ngang, 0 lỗi console (`node tools/mockup-shots.mjs --module s5-plan-stats`), `tools/check-tokens.sh` sạch.

## Bảng màn

| Chức năng | Màn | Link | Chạy được khi bấm |
| --- | --- | --- | --- |
| F1 Lộ trình sẵn sàng | Hành trình 4 mốc Band 4.5 → 7.0, mốc, dòng khả thi, 5 chặng đầu | [ready](../demo/index.html#/ielts/onboarding/ready) · [rất tham vọng](../demo/index.html#/ielts/onboarding/ready?f=very) · [tham vọng](../demo/index.html#/ielts/onboarding/ready?f=ambitious) | "Tìm band khởi đầu" → F2; "Bỏ qua" → Lộ trình |
| F2 Kiểm tra đầu vào Đọc + Nghe | Giới thiệu · Đọc 3 testlet · Nghe 3 testlet · lỗi âm thanh · kết quả | [intro](../demo/index.html#/ielts/diagnostic) · [Đọc](../demo/index.html#/ielts/diagnostic?step=run&n=1&pick=1) · [Nghe](../demo/index.html#/ielts/diagnostic?step=run&n=4&pick=1) · [lỗi](../demo/index.html#/ielts/diagnostic?step=run&n=5&err=audio) · [kết quả](../demo/index.html#/ielts/diagnostic?step=result) | chọn đáp án, "Tiếp" chỉ sáng khi đã chọn, 6 testlet liền nhau, ▶ phát, Làm lại, Cập nhật lộ trình |
| F3 Kiểm tra Viết + Nói | Giới thiệu · Viết Task 2 (đếm từ thật) · dưới 50 từ · Nói Part 1/2/3 (ghi âm mô phỏng) · im lặng | [intro](../demo/index.html#/ielts/diagnostic/sw) · [Viết](../demo/index.html#/ielts/diagnostic/sw/run?part=w) · [ngắn](../demo/index.html#/ielts/diagnostic/sw/run?part=w&w=short) · [Part 1](../demo/index.html#/ielts/diagnostic/sw/run?part=s&p=1) · [đang ghi](../demo/index.html#/ielts/diagnostic/sw/run?part=s&p=2&rec=on) | gõ bài → đếm từ và nút Nộp đổi theo; bấm mic → ghi → xong → Part sau → kết quả |
| | Kết quả: đang chấm · xong (4 tiêu chí + "Sửa trước tiên") · hết lượt AI | [chấm](../demo/index.html#/ielts/diagnostic/sw/result?st=grading) · [xong](../demo/index.html#/ielts/diagnostic/sw/result?st=done) · [hết lượt](../demo/index.html#/ielts/diagnostic/sw/result?st=quota) | Về Tổng quan |
| F8 Tổng quan (+ F5 kế hoạch hôm nay, F4 band dự đoán) | Giữa Bước · người mới · đã đạt hôm nay · xong Bước · tầng Tiền IELTS | [dashboard](../demo/index.html#/ielts/dashboard) · [new](../demo/index.html#/ielts/dashboard?s=new) · [done](../demo/index.html#/ielts/dashboard?s=done) · [stepdone](../demo/index.html#/ielts/dashboard?s=stepdone) · [foundation](../demo/index.html#/ielts/dashboard?sug=foundation) | "Chi tiết" mở từng mục, Bắt đầu vào đúng bài (kèm `from=road`), "Để sau" ẩn gợi ý |
| | Khối kế hoạch lỗi · đang tải · menu tài khoản + hộp thông báo · hộp Band dự đoán | [lỗi](../demo/index.html#/ielts/dashboard?err=plan) · [tải](../demo/index.html#/ielts/dashboard?load=1) · [menu](../demo/index.html#/ielts/dashboard?acct=1) · [thông báo](../demo/index.html#/ielts/dashboard?bell=1) · [band](../demo/index.html#/ielts/dashboard?dlg=band) | mục Thông báo trong menu tài khoản mở danh sách, "Đánh dấu đã đọc" bỏ số đỏ trên avatar; ô Band mở hộp 4 kỹ năng + nguồn |
| F9 Thông báo | Danh sách theo ngày · trình duyệt chặn · rỗng · lỗi | [notifications](../demo/index.html#/ielts/dashboard/notifications) · [chặn](../demo/index.html#/ielts/dashboard/notifications?perm=blocked) · [rỗng](../demo/index.html#/ielts/dashboard/notifications?notify=empty&perm=granted) · [lỗi](../demo/index.html#/ielts/dashboard/notifications?notify=err&perm=granted) | Bật nhắc học (hộp thoại), Đánh dấu tất cả đã đọc |
| F10 Thống kê (+ F7 độ thành thạo) | Tháng · Tuần · 6 tháng · chưa có bài · khối lỗi · đang tải | [tháng](../demo/index.html#/ielts/stats) · [tuần](../demo/index.html#/ielts/stats?r=week) · [6 tháng](../demo/index.html#/ielts/stats?r=6m) · [trống](../demo/index.html#/ielts/stats?r=empty) · [lỗi](../demo/index.html#/ielts/stats?err=chart) · [tải](../demo/index.html#/ielts/stats?load=1) | công tắc Tuần / Tháng / 3 tháng / 6 tháng / Tất cả đổi mọi khối |

Kế hoạch tuần (F6) là màn Lộ trình ở Đường học (`#/ielts/plan`, `#/ielts/plan/week`): các màn ở đây chỉ link sang đó, không vẽ lại. Band 5.0 (Đọc 5.0 · Nghe 5.5 · Viết 4.5 · Nói 5.0) và Bước 24 khớp `road.js`.

Tham số xem trước: `s=new|mid|done|stepdone` (kịch bản, như Đường học) · `f=ok|ambitious|very` · `n=1–6` · `pick=1` · `err=audio|plan|chart` · `load=1` · `sug=…` · `acct=1` (mở menu tài khoản) · `bell=1` (mở hộp thông báo) · `dlg=band` · `r=week|month|3m|6m|all|empty` · `notify=empty|err` · `perm=ask|blocked|granted`.

## Đã tự chốt

1. Màn làm bài kiểm tra đầu vào và Viết/Nói dùng `A.ui.examFrame` (toàn màn hình, có "‹ Lộ trình" hoặc "‹ Danh sách"); điểm số chỉ hiện sau khi nộp.
2. "Kế hoạch tuần" không có màn riêng: là Đường học (F11); Tổng quan chỉ có "Mở Lộ trình".
3. Tổng quan máy tính chia 2 cột (Kế hoạch hôm nay rộng | Chào + Gợi ý + Xem thống kê 380px); tablet/điện thoại xếp 1 cột: Chào → Kế hoạch → Gợi ý.
4. Không có chuông ở thẻ Chào. Thông báo nằm ở khối tài khoản: chấm số đỏ trên avatar, mục "Thông báo" đầu menu tài khoản mở popover cạnh menu bên (< 1024: sheet; điện thoại/tablet mở từ sheet "Thêm"), 4 thông báo mới nhất + "Xem tất cả"; số đỏ biến mất khi Đánh dấu đã đọc (lưu trên máy).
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
| 23 Chuông thông báo | [ảnh](../screenshots/s5-plan-stats-23-4g-menu-tai-khoan-co-thong-bao-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-23-4g-menu-tai-khoan-co-thong-bao-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-23-4g-menu-tai-khoan-co-thong-bao-mobile-light.png) |
| 25 Thông báo | [ảnh](../screenshots/s5-plan-stats-25-5-thong-bao-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-25-5-thong-bao-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-25-5-thong-bao-mobile-light.png) |
| 29 Thống kê tháng | [ảnh](../screenshots/s5-plan-stats-29-6-thong-ke-thang-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-29-6-thong-ke-thang-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-29-6-thong-ke-thang-mobile-light.png) |
| 31 Thống kê 6 tháng | [ảnh](../screenshots/s5-plan-stats-31-6b-thong-ke-6-thang-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-31-6b-thong-ke-6-thang-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-31-6b-thong-ke-6-thang-mobile-light.png) |
| 32 Thống kê chưa có bài | [ảnh](../screenshots/s5-plan-stats-32-6c-thong-ke-chua-co-bai-desktop-light.png) | [ảnh](../screenshots/s5-plan-stats-32-6c-thong-ke-chua-co-bai-tablet-light.png) | [ảnh](../screenshots/s5-plan-stats-32-6c-thong-ke-chua-co-bai-mobile-light.png) |

Bản tối: thay `light` bằng `dark` trong tên file.

## Đường học theo tầng (`s5-tiers`, 2026-11-20)

Code: [s5-tiers.js](../demo/js/screens/s5-tiers.js) + [s5-tiers.css](../demo/css/s5-tiers.css) (kết quả Kiểm tra mốc); đường, Chặng Ôn luyện, dạng danh sách tuần ở [road.js](../demo/js/screens/road.js) + [road.css](../demo/css/road.css). Spec: [F11 Nội dung theo tầng, Kiểm tra mốc](../../sprint-5/F11-road.md#nội-dung-theo-tầng) · [F6 Mẫu tuần](../../sprint-5/F6-weekly-plan.md#mẫu-tuần-theo-tầng-phút-b--120-theo-thứ-tự-ưu-tiên) · [nghiên cứu 0 → 7.0](../../sprint-5/research/ielts-0-to-7-roadmaps.md). Chọn nhóm **S5 · Đường học theo tầng** ở ô "Màn": 25 màn × 3 cỡ × sáng/tối = 150 ảnh, 0 tràn ngang, 0 lỗi console (`node tools/mockup-shots.mjs --module s5-tiers`), `tools/check-tokens.sh` sạch.

Kịch bản mới (`s=`): `f9` Chặng 9 · `fmt` Chặng 14 · `ms` / `msf` hết Chặng 12, cúp sáng (sẽ đạt / chưa đạt) · `rev` đã chèn Chặng Ôn luyện · `m2` vừa mở Mốc 2. Dạng danh sách: `day=1..7` (ngày xem), `today=1..7` (giả lập hôm nay, mặc định T4).

Vòng bấm (đã chạy thử bằng Playwright, 0 lỗi):
- [Bước 24](../demo/index.html#/ielts/plan?s=mid&sheet=cur) → Viết câu → gõ 3 câu → Nộp → đang chấm → nhận xét → Về Lộ trình (toast "Đạt mục tiêu hôm nay").
- [Cúp mốc](../demo/index.html#/ielts/plan?s=ms) → Bắt đầu → Nộp → Đạt → Vào Chặng 13 (Mốc 2). [Cúp mốc (msf)](../demo/index.html#/ielts/plan?s=msf) → … → Chưa đạt → Bắt đầu Chặng Ôn luyện → đường `s=rev`.
- [Tuần CN](../demo/index.html#/ielts/plan/week?s=mid&today=7) → Bắt đầu kiểm tra → Nộp → kết quả → Về danh sách tuần.

| # | Màn | Demo | Nội dung | Chức năng | Ảnh (sáng) |
| --- | --- | --- | --- | --- | --- |
| 01 | Tiền IELTS · Chặng 1: thẻ bước | [mở](../demo/index.html#/ielts/plan?s=new&sheet=cur) | Đầu vào + Ôn từ + Từ mới + Ngữ pháp A1–A2 + Phát âm F8; không dạng đề | F11 Nội dung theo tầng | [desktop](../screenshots/s5-tiers-01-1-tien-ielts-chang-1-the-buoc-desktop-light.png) · [tablet](../screenshots/s5-tiers-01-1-tien-ielts-chang-1-the-buoc-tablet-light.png) · [mobile](../screenshots/s5-tiers-01-1-tien-ielts-chang-1-the-buoc-mobile-light.png) |
| 02 | Nền tảng · Chặng 3: thẻ bước | [mở](../demo/index.html#/ielts/plan?s=mid&sheet=cur) | Bước 24: Ôn từ ✓ · Ngữ pháp "Từ loại + vị trí" ✓ · Nghe theo cấp (gợi ý) · Viết câu | F11 · F6 | [desktop](../screenshots/s5-tiers-02-2-nen-tang-chang-3-nghe-theo-cap-viet-ca-desktop-light.png) · [tablet](../screenshots/s5-tiers-02-2-nen-tang-chang-3-nghe-theo-cap-viet-ca-tablet-light.png) · [mobile](../screenshots/s5-tiers-02-2-nen-tang-chang-3-nghe-theo-cap-viet-ca-mobile-light.png) |
| 03 | Nền tảng · Chặng 9: Viết đoạn | [mở](../demo/index.html#/ielts/plan?s=f9&sheet=cur) | Bước 82: Nghe theo cấp · Viết đoạn 80–120 từ | F11 | [desktop](../screenshots/s5-tiers-03-3-nen-tang-chang-9-viet-doan-desktop-light.png) · [tablet](../screenshots/s5-tiers-03-3-nen-tang-chang-9-viet-doan-tablet-light.png) · [mobile](../screenshots/s5-tiers-03-3-nen-tang-chang-9-viet-doan-mobile-light.png) |
| 04 | Danh sách chặng (Nền tảng) | [mở](../demo/index.html#/ielts/plan?s=mid&picker=1&focus=top) | mỗi dòng: tầng · ngữ pháp của chặng (Chặng 3 "từ loại + vị trí" … Chặng 12 "câu phức") | F11 Dải chặng | [desktop](../screenshots/s5-tiers-04-4-danh-sach-chang-ngu-phap-tung-chang-desktop-light.png) · [tablet](../screenshots/s5-tiers-04-4-danh-sach-chang-ngu-phap-tung-chang-tablet-light.png) · [mobile](../screenshots/s5-tiers-04-4-danh-sach-chang-ngu-phap-tung-chang-mobile-light.png) |
| 05 | Định dạng · Chặng 14: dải | [mở](../demo/index.html#/ielts/plan?s=fmt) | dải "Chặng 14 · Đọc True/False/Not Given", dòng cuối "Định dạng · 3/10 bước" | F11 Dải chặng | [desktop](../screenshots/s5-tiers-05-5-dinh-dang-chang-14-dai-dang-de-chinh-desktop-light.png) · [tablet](../screenshots/s5-tiers-05-5-dinh-dang-chang-14-dai-dang-de-chinh-tablet-light.png) · [mobile](../screenshots/s5-tiers-05-5-dinh-dang-chang-14-dai-dang-de-chinh-mobile-light.png) |
| 06 | Định dạng: thẻ bước | [mở](../demo/index.html#/ielts/plan?s=fmt&sheet=cur) | Bước 134: Ôn từ · Đọc Passage 1 True/False/Not Given · Viết Task 2 | F11 | [desktop](../screenshots/s5-tiers-06-6-dinh-dang-the-buoc-luyen-dang-de-desktop-light.png) · [tablet](../screenshots/s5-tiers-06-6-dinh-dang-the-buoc-luyen-dang-de-tablet-light.png) · [mobile](../screenshots/s5-tiers-06-6-dinh-dang-the-buoc-luyen-dang-de-mobile-light.png) |
| 07 | Danh sách chặng (Định dạng) | [mở](../demo/index.html#/ielts/plan?s=fmt&picker=1&focus=top&unit=14) | mỗi dòng: dạng đề chính (13 Nghe Form/Note … 28 Đọc trộn) | F11 | [desktop](../screenshots/s5-tiers-07-7-danh-sach-chang-dang-de-tung-chang-desktop-light.png) · [tablet](../screenshots/s5-tiers-07-7-danh-sach-chang-dang-de-tung-chang-tablet-light.png) · [mobile](../screenshots/s5-tiers-07-7-danh-sach-chang-dang-de-tung-chang-mobile-light.png) |
| 08 | Màn Đọc theo cấp | [mở](../demo/index.html#/ielts/graded/reading/a2-12?from=road&node=b23m1&s=mid) | bài A2 + câu hỏi hiểu ý, Câu 2/5, "‹ Lộ trình" | F11 Link sâu | [desktop](../screenshots/s5-tiers-08-8-man-doc-theo-cap-desktop-light.png) · [tablet](../screenshots/s5-tiers-08-8-man-doc-theo-cap-tablet-light.png) · [mobile](../screenshots/s5-tiers-08-8-man-doc-theo-cap-mobile-light.png) |
| 09 | Bài học dạng True/False/Not Given | [mở](../demo/index.html#/ielts/qtype/lesson?from=road&node=b131m1&s=fmt) | luật 3 nhãn + mẹo + 5 câu thử | F11 Link sâu | [desktop](../screenshots/s5-tiers-09-9-bai-hoc-dang-true-false-not-given-desktop-light.png) · [tablet](../screenshots/s5-tiers-09-9-bai-hoc-dang-true-false-not-given-tablet-light.png) · [mobile](../screenshots/s5-tiers-09-9-bai-hoc-dang-true-false-not-given-mobile-light.png) |
| 10 | Cúp Kiểm tra mốc 1 sáng | [mở](../demo/index.html#/ielts/plan?s=ms) | vạch "Mốc 1 · Band 5.0" sau Kiểm tra chặng 12, nút cúp tím to, bóng "Bắt đầu" | F11 Kiểm tra mốc | [desktop](../screenshots/s5-tiers-10-10-cup-kiem-tra-moc-1-sang-desktop-light.png) · [tablet](../screenshots/s5-tiers-10-10-cup-kiem-tra-moc-1-sang-tablet-light.png) · [mobile](../screenshots/s5-tiers-10-10-cup-kiem-tra-moc-1-sang-mobile-light.png) |
| 11 | Thẻ cúp: 3 điều kiện | [mở](../demo/index.html#/ielts/plan?s=ms&sheet=M1) | Band tổng ≥ 5.0 · mỗi kỹ năng ≥ 4.5 · từ đã thuộc ≥ 2.500 (bạn: 2.560) + mục Kiểm tra mốc 165 phút | F11 | [desktop](../screenshots/s5-tiers-11-11-the-cup-3-dieu-kien-desktop-light.png) · [tablet](../screenshots/s5-tiers-11-11-the-cup-3-dieu-kien-tablet-light.png) · [mobile](../screenshots/s5-tiers-11-11-the-cup-3-dieu-kien-mobile-light.png) |
| 12 | Màn Kiểm tra mốc | [mở](../demo/index.html#/ielts/plan/milestone/1/run?from=road&node=M1m0&s=ms) | Chế độ thi (thanh tím), 4 phần Nghe/Đọc/Viết/Nói, Nộp bài | F11 · F6 | [desktop](../screenshots/s5-tiers-12-12-man-kiem-tra-moc-che-do-thi-desktop-light.png) · [tablet](../screenshots/s5-tiers-12-12-man-kiem-tra-moc-che-do-thi-tablet-light.png) · [mobile](../screenshots/s5-tiers-12-12-man-kiem-tra-moc-che-do-thi-mobile-light.png) |
| 13 | Kết quả mốc: đạt | [mở](../demo/index.html#/ielts/plan/milestone/1?r=pass&from=road&s=ms) | cúp + Band 5.5/đích 5.0, 3 điều kiện ✓, thẻ "Đã mở Mốc 2", "Vào Chặng 13" | F11 | [desktop](../screenshots/s5-tiers-13-13-ket-qua-moc-dat-desktop-light.png) · [tablet](../screenshots/s5-tiers-13-13-ket-qua-moc-dat-tablet-light.png) · [mobile](../screenshots/s5-tiers-13-13-ket-qua-moc-dat-mobile-light.png) |
| 14 | Kết quả mốc: chưa đạt | [mở](../demo/index.html#/ielts/plan/milestone/1?r=fail&from=road&s=msf) | Viết 4.0 < 4.5 ✗, từ 2.420/2.500 ✗; thẻ "Đã chèn Chặng Ôn luyện" + việc dồn vào điều kiện thiếu | F11 | [desktop](../screenshots/s5-tiers-14-14-ket-qua-moc-chua-dat-desktop-light.png) · [tablet](../screenshots/s5-tiers-14-14-ket-qua-moc-chua-dat-tablet-light.png) · [mobile](../screenshots/s5-tiers-14-14-ket-qua-moc-chua-dat-mobile-light.png) |
| 15 | Kết quả mốc: chưa đạt lần 2 | [mở](../demo/index.html#/ielts/plan/milestone/1?r=fail2&from=road&s=rev) | chỉ thiếu Viết; gợi ý Tăng phút/ngày · Hạ mục tiêu · Dời ngày thi + "Ôn luyện thêm 1 chặng" | F11 · F6 | [desktop](../screenshots/s5-tiers-15-15-ket-qua-moc-chua-dat-lan-2-desktop-light.png) · [tablet](../screenshots/s5-tiers-15-15-ket-qua-moc-chua-dat-lan-2-tablet-light.png) · [mobile](../screenshots/s5-tiers-15-15-ket-qua-moc-chua-dat-lan-2-mobile-light.png) |
| 16 | Đạt mốc → Mốc 2 mở | [mở](../demo/index.html#/ielts/plan?s=m2&ms=pass) | thẻ "Đạt Mốc 1" trên dải, Chặng 13 Nghe Form/Note completion sáng, toast | F11 | [desktop](../screenshots/s5-tiers-16-16-dat-moc-moc-2-mo-chang-13-desktop-light.png) · [tablet](../screenshots/s5-tiers-16-16-dat-moc-moc-2-mo-chang-13-tablet-light.png) · [mobile](../screenshots/s5-tiers-16-16-dat-moc-moc-2-mo-chang-13-mobile-light.png) |
| 17 | Chặng Ôn luyện trên đường | [mở](../demo/index.html#/ielts/plan?s=rev&ms=fail) | dải cam sọc "Chặng Ôn luyện · Mốc 1", "Thiếu: từ đã thuộc, Viết", thanh trên "Mốc 1 · Ôn luyện" | F11 | [desktop](../screenshots/s5-tiers-17-17-chang-on-luyen-tren-duong-desktop-light.png) · [tablet](../screenshots/s5-tiers-17-17-chang-on-luyen-tren-duong-tablet-light.png) · [mobile](../screenshots/s5-tiers-17-17-chang-on-luyen-tren-duong-mobile-light.png) |
| 18 | Chặng Ôn luyện: thẻ bước | [mở](../demo/index.html#/ielts/plan?s=rev&sheet=cur) | Thêm 10 từ · Ôn từ · Viết đoạn · Ngữ pháp lỗi bài viết | F11 | [desktop](../screenshots/s5-tiers-18-18-chang-on-luyen-the-buoc-desktop-light.png) · [tablet](../screenshots/s5-tiers-18-18-chang-on-luyen-the-buoc-tablet-light.png) · [mobile](../screenshots/s5-tiers-18-18-chang-on-luyen-the-buoc-mobile-light.png) |
| 19 | Danh sách chặng có Ôn luyện | [mở](../demo/index.html#/ielts/plan?s=rev&picker=1&focus=top) | dòng Chặng Ôn luyện chèn giữa Chặng 12 và Mốc 2 | F11 | [desktop](../screenshots/s5-tiers-19-19-danh-sach-chang-co-chang-on-luyen-desktop-light.png) · [tablet](../screenshots/s5-tiers-19-19-danh-sach-chang-co-chang-on-luyen-tablet-light.png) · [mobile](../screenshots/s5-tiers-19-19-danh-sach-chang-co-chang-on-luyen-mobile-light.png) |
| 20 | Chặng 12: cúp làm lại sau Ôn luyện | [mở](../demo/index.html#/ielts/plan?s=rev&unit=12&focus=future) | cúp xám viền cam đứt "Làm lại sau Ôn luyện"; bấm → toast | F11 | [desktop](../screenshots/s5-tiers-20-20-chang-12-cup-moc-lam-lai-sau-on-luyen-desktop-light.png) · [tablet](../screenshots/s5-tiers-20-20-chang-12-cup-moc-lam-lai-sau-on-luyen-tablet-light.png) · [mobile](../screenshots/s5-tiers-20-20-chang-12-cup-moc-lam-lai-sau-on-luyen-mobile-light.png) |
| 21 | Tuần Nền tảng: hôm nay T4 | [mở](../demo/index.html#/ielts/plan/week?s=mid) | 7 ô T2–CN (120'/ngày, chấm màu), ngày chọn 7 mục: Ôn từ · Từ mới · Ngữ pháp · Nói P1 + AI · Nghe theo cấp · Viết câu · Phát âm; không Task 2 | F6 Mẫu tuần | [desktop](../screenshots/s5-tiers-21-21-tuan-nen-tang-hom-nay-t4-desktop-light.png) · [tablet](../screenshots/s5-tiers-21-21-tuan-nen-tang-hom-nay-t4-tablet-light.png) · [mobile](../screenshots/s5-tiers-21-21-tuan-nen-tang-hom-nay-t4-mobile-light.png) |
| 22 | Tuần: xem trước CN | [mở](../demo/index.html#/ielts/plan/week?s=mid&day=7) | Kiểm tra tuần nền tảng 60' (4 phần), "Mở vào Chủ nhật" | F6 | [desktop](../screenshots/s5-tiers-22-22-tuan-nen-tang-xem-truoc-cn-desktop-light.png) · [tablet](../screenshots/s5-tiers-22-22-tuan-nen-tang-xem-truoc-cn-tablet-light.png) · [mobile](../screenshots/s5-tiers-22-22-tuan-nen-tang-xem-truoc-cn-mobile-light.png) |
| 23 | CN hôm nay: Kiểm tra tuần nền tảng | [mở](../demo/index.html#/ielts/plan/week?s=mid&today=7) | khối cam 4 phần + "Bắt đầu kiểm tra" | F6 | [desktop](../screenshots/s5-tiers-23-23-cn-kiem-tra-tuan-nen-tang-desktop-light.png) · [tablet](../screenshots/s5-tiers-23-23-cn-kiem-tra-tuan-nen-tang-tablet-light.png) · [mobile](../screenshots/s5-tiers-23-23-cn-kiem-tra-tuan-nen-tang-mobile-light.png) |
| 24 | Màn Kiểm tra tuần nền tảng | [mở](../demo/index.html#/ielts/plan/check?from=road&node=w7m1&s=mid&today=7) | Phần 1/4 Từ vựng · Câu 6/20, 4 ô phần | F6 | [desktop](../screenshots/s5-tiers-24-24-man-kiem-tra-tuan-nen-tang-desktop-light.png) · [tablet](../screenshots/s5-tiers-24-24-man-kiem-tra-tuan-nen-tang-tablet-light.png) · [mobile](../screenshots/s5-tiers-24-24-man-kiem-tra-tuan-nen-tang-mobile-light.png) |
| 25 | Kết quả kiểm tra tuần | [mở](../demo/index.html#/ielts/plan/check?from=road&node=w7m1&s=mid&today=7&step=result) | Đạt 84%: Từ 17/20 · Ngữ pháp 8/10 · Chính tả 92% · Nghe 4/5; "Về danh sách tuần" | F6 | [desktop](../screenshots/s5-tiers-25-25-ket-qua-kiem-tra-tuan-desktop-light.png) · [tablet](../screenshots/s5-tiers-25-25-ket-qua-kiem-tra-tuan-tablet-light.png) · [mobile](../screenshots/s5-tiers-25-25-ket-qua-kiem-tra-tuan-mobile-light.png) |

Bản tối: thay `light` bằng `dark`.

### Đã tự chốt (theo tầng)

1. Chặng 1–12: mục mới `listening_lv` / `reading_lv` (Nghe/Đọc theo cấp), `writing_sentence` (chặng 3–7), `writing_paragraph` (8–12), Phát âm F8 (Tiền IELTS mỗi bước, Nền tảng bước chẵn); Kiểm tra chặng = `foundation_check` (từ + ngữ pháp chặng + chính tả + nghe/đọc theo cấp), không dạng đề.
2. Định dạng: bước 1 = Bài học dạng (`qtype_lesson`), bước 2–8 luyện dạng chính + Viết Task 1/2, Ôn tập có "Làm lại câu sai", Kiểm tra chặng trộn dạng đã học.
3. Dải chặng Định dạng: dòng nhỏ = "Chặng N · {dạng đề chính}", dòng cuối = "Định dạng · x/10 bước"; tầng khác giữ "Chặng N · {tầng}".
4. Cúp Kiểm tra mốc = nút thứ 11 của chặng cuối mốc, sau vạch "Mốc m · Band x", màu `exam`; sáng khi xong 10 bước. Thẻ cúp liệt kê 3 điều kiện.
5. Chặng Ôn luyện: khoá `R`, chèn ngay sau chặng cuối mốc; dải màu `amber` sọc chéo; bước = Thêm 10 từ + Ôn từ + Viết đoạn (+ Ngữ pháp lỗi bài viết); bước 10 = Kiểm tra lại mốc. Cúp mốc cũ xám viền cam đứt, bấm → toast.
6. Kết quả mốc là trang thường (có menu), không toàn màn hình; máy tính 2 cột (3 điều kiện | việc tiếp theo).
7. Dạng danh sách đổi sang theo ngày (mẫu tuần F6): 7 ô T2–CN, ngày tới chỉ xem trước, ngày qua không ghi "bỏ lỡ"; thẻ bước của chặng vẫn ở dưới.
8. Màn Kiểm tra mốc trong demo là bản rút gọn (`/ielts/plan/milestone/1/run`); bản thật dùng Chế độ thi S2 (`/ielts/exam`).
9. Tổng quan (`s5-plan-stats`) đổi mục mẫu Bước 1, 24, 25 cho khớp đường (không còn Nghe Section/Articles ở Nền tảng); chụp lại 7 màn Tổng quan.

## Bản chạy thật (đợt mockup-real, 2026-11-23)

Mặc định (URL không có `s=`) Tổng quan, Thông báo và Thống kê đọc `A.engine` + Đường học `live`, không còn số cứng. Kịch bản `s=new|mid|done|stepdone` giữ để chụp ảnh các trạng thái mẫu.

- **Tổng quan:** thẻ "Kế hoạch hôm nay" = các mục của Bước hiện tại trên đường (tick theo `progress`); số từ đến hạn từ `srs`; chuỗi, "đã đạt hôm nay", ngày/thứ, số ngày đến kỳ thi (khảo sát) tính từ engine.
- **Thông báo:** dựng từ việc còn lại hôm nay, từ đến hạn, chuỗi và các bài vừa xong.
- **Thống kê:** Hoạt động (ngày có học, tuần này, lịch nhiệt 12 tuần) · Band (từ khảo sát hoặc bài chấm band kind `reading|listening|writing|speaking`) · Band theo thời gian (chỉ khi có bài chấm band) · Bài đã làm theo loại + XP · XP theo ngày/tuần/30 ngày · Từ vựng theo 5 hộp · Tiến độ Đường học · Bài gần đây. Chưa có dữ liệu thì hiện trạng thái rỗng.
- Band mục tiêu lấy từ khảo sát (`target`). "Cập nhật lộ trình" sau Kiểm tra đầu vào ghi mục `diag` đã xong.
- Luồng kiểm: [demo-flow-plan-stats.mjs](../../../../tools/demo-flow-plan-stats.mjs); ảnh `screenshots/flow-plan-stats-*`.

<!-- screens:begin (generated by tools/mockup-screens-doc.mjs) -->

## Danh sách route (khớp `EP.screens`)

| Route | Mô tả | Module |
| --- | --- | --- |
| `#/ielts/onboarding/ready` | 1 · Lộ trình sẵn sàng (khả thi) | s5-plan-stats |
| `#/ielts/onboarding/ready?f=very` | 1b · Lộ trình sẵn sàng (rất tham vọng) | s5-plan-stats |
| `#/ielts/diagnostic` | 2 · Kiểm tra đầu vào: giới thiệu | s5-plan-stats |
| `#/ielts/diagnostic?step=run&n=1&pick=1` | 2a · Đọc: Testlet 1/3 | s5-plan-stats |
| `#/ielts/diagnostic?step=run&n=4&pick=1` | 2b · Nghe: Testlet 1/3 | s5-plan-stats |
| `#/ielts/diagnostic?step=run&n=5&err=audio` | 2c · Nghe: lỗi âm thanh | s5-plan-stats |
| `#/ielts/diagnostic?step=result` | 2d · Kết quả Đọc + Nghe | s5-plan-stats |
| `#/ielts/diagnostic/sw` | 3 · Viết + Nói: giới thiệu | s5-plan-stats |
| `#/ielts/diagnostic/sw/run?part=w` | 3a · Viết Task 2 | s5-plan-stats |
| `#/ielts/diagnostic/sw/run?part=w&w=short` | 3b · Viết: dưới 50 từ | s5-plan-stats |
| `#/ielts/diagnostic/sw/run?part=s&p=1` | 3c · Nói Part 1 | s5-plan-stats |
| `#/ielts/diagnostic/sw/run?part=s&p=2&rec=on` | 3d · Nói Part 2: đang ghi âm | s5-plan-stats |
| `#/ielts/diagnostic/sw/result?st=grading` | 3e · Kết quả: đang chấm | s5-plan-stats |
| `#/ielts/diagnostic/sw/result?st=done` | 3f · Kết quả Viết + Nói | s5-plan-stats |
| `#/ielts/diagnostic/sw/result?st=quota` | 3g · Kết quả: hết lượt AI | s5-plan-stats |
| `#/ielts/dashboard` | 4 · Tổng quan: Bước giữa chừng | s5-plan-stats |
| `#/ielts/dashboard?s=new` | 4a · Tổng quan: người mới | s5-plan-stats |
| `#/ielts/dashboard?s=done` | 4b · Tổng quan: đã đạt hôm nay | s5-plan-stats |
| `#/ielts/dashboard?s=stepdone` | 4c · Tổng quan: xong Bước | s5-plan-stats |
| `#/ielts/dashboard?sug=foundation` | 4d · Tổng quan: tầng Tiền IELTS | s5-plan-stats |
| `#/ielts/dashboard?err=plan` | 4e · Tổng quan: khối kế hoạch lỗi | s5-plan-stats |
| `#/ielts/dashboard?load=1` | 4f · Tổng quan: đang tải | s5-plan-stats |
| `#/ielts/dashboard?acct=1` | 4g · Menu tài khoản (có Thông báo) | s5-plan-stats |
| `#/ielts/dashboard?bell=1` | 4g2 · Hộp thông báo mở từ tài khoản | s5-plan-stats |
| `#/ielts/dashboard?dlg=band` | 4h · Band dự đoán | s5-plan-stats |
| `#/ielts/dashboard/notifications` | 5 · Thông báo | s5-plan-stats |
| `#/ielts/dashboard/notifications?perm=blocked` | 5a · Thông báo: trình duyệt chặn | s5-plan-stats |
| `#/ielts/dashboard/notifications?notify=empty&perm=granted` | 5b · Thông báo: rỗng | s5-plan-stats |
| `#/ielts/dashboard/notifications?notify=err&perm=granted` | 5c · Thông báo: lỗi | s5-plan-stats |
| `#/ielts/stats` | 6 · Thống kê: tháng | s5-plan-stats |
| `#/ielts/stats?r=week` | 6a · Thống kê: tuần | s5-plan-stats |
| `#/ielts/stats?r=6m` | 6b · Thống kê: 6 tháng | s5-plan-stats |
| `#/ielts/stats?r=empty` | 6c · Thống kê: chưa có bài | s5-plan-stats |
| `#/ielts/stats?err=chart` | 6d · Thống kê: khối lỗi | s5-plan-stats |
| `#/ielts/stats?load=1` | 6e · Thống kê: đang tải | s5-plan-stats |
| `#/ielts/plan?s=new&sheet=cur` | 1 · Tiền IELTS · Chặng 1: thẻ bước | s5-tiers |
| `#/ielts/plan?s=mid&sheet=cur` | 2 · Nền tảng · Chặng 3: Nghe theo cấp, Viết câu | s5-tiers |
| `#/ielts/plan?s=f9&sheet=cur` | 3 · Nền tảng · Chặng 9: Viết đoạn | s5-tiers |
| `#/ielts/plan?s=mid&picker=1&focus=top` | 4 · Danh sách chặng: ngữ pháp từng chặng | s5-tiers |
| `#/ielts/plan?s=fmt` | 5 · Định dạng · Chặng 14: dải dạng đề chính | s5-tiers |
| `#/ielts/plan?s=fmt&sheet=cur` | 6 · Định dạng: thẻ bước luyện dạng đề | s5-tiers |
| `#/ielts/plan?s=fmt&picker=1&focus=top&unit=14` | 7 · Danh sách chặng: dạng đề từng chặng | s5-tiers |
| `#/ielts/graded/reading/a2-12?from=road&node=b23m1&s=mid` | 8 · Màn Đọc theo cấp | s5-tiers |
| `#/ielts/qtype/lesson?from=road&node=b131m1&s=fmt` | 9 · Bài học dạng True/False/Not Given | s5-tiers |
| `#/ielts/plan?s=ms` | 10 · Cúp Kiểm tra mốc 1 sáng | s5-tiers |
| `#/ielts/plan?s=ms&sheet=M1` | 11 · Thẻ cúp: 3 điều kiện | s5-tiers |
| `#/ielts/plan/milestone/1/run?from=road&node=M1m0&s=ms` | 12 · Màn Kiểm tra mốc (Chế độ thi) | s5-tiers |
| `#/ielts/plan/milestone/1?r=pass&from=road&s=ms` | 13 · Kết quả mốc: đạt | s5-tiers |
| `#/ielts/plan/milestone/1?r=fail&from=road&s=msf` | 14 · Kết quả mốc: chưa đạt | s5-tiers |
| `#/ielts/plan/milestone/1?r=fail2&from=road&s=rev` | 15 · Kết quả mốc: chưa đạt lần 2 | s5-tiers |
| `#/ielts/plan?s=m2&ms=pass` | 16 · Đạt mốc: Mốc 2 mở, Chặng 13 | s5-tiers |
| `#/ielts/plan?s=rev&ms=fail` | 17 · Chặng Ôn luyện trên đường | s5-tiers |
| `#/ielts/plan?s=rev&sheet=cur` | 18 · Chặng Ôn luyện: thẻ bước | s5-tiers |
| `#/ielts/plan?s=rev&picker=1&focus=top` | 19 · Danh sách chặng có Chặng Ôn luyện | s5-tiers |
| `#/ielts/plan?s=rev&unit=12&focus=future` | 20 · Chặng 12: cúp mốc làm lại sau Ôn luyện | s5-tiers |
| `#/ielts/plan/week?s=mid` | 21 · Tuần Nền tảng: hôm nay T4 | s5-tiers |
| `#/ielts/plan/week?s=mid&day=7` | 22 · Tuần Nền tảng: xem trước CN | s5-tiers |
| `#/ielts/plan/week?s=mid&today=7` | 23 · CN: Kiểm tra tuần nền tảng | s5-tiers |
| `#/ielts/plan/check?from=road&node=w7m1&s=mid&today=7` | 24 · Màn Kiểm tra tuần nền tảng | s5-tiers |
| `#/ielts/plan/check?from=road&node=w7m1&s=mid&today=7&step=result` | 25 · Kết quả kiểm tra tuần | s5-tiers |

<!-- screens:end -->
