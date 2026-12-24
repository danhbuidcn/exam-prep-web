# Đọc, kiểm tra và cải thiện UI/UX khổ điện thoại

Phụ thuộc: 2026-12-24-owner-mobile-feedback.md

## Input
Owner (2026-12-24, sau loạt góp ý 5 ảnh): "đọc và kiểm tra. cải thiện UI/ UX"

## Context
- Đội hiểu: sau khi sửa lỗi ([mobile-ui-fixes-2](2026-12-24-mobile-ui-fixes-2.md)) và góp ý owner ([owner-mobile-feedback](2026-12-24-owner-mobile-feedback.md)), designer đọc lại toàn bộ app ở khổ điện thoại và đề xuất + làm cải thiện trải nghiệm, không chỉ sửa lỗi hiển thị. Chỉ khổ 390×844 (APK); khổ máy tính không vỡ.
- Hướng góp ý của owner tới giờ (giữ đúng tinh thần): bớt chữ/khối thừa (bỏ đoạn giới thiệu, "Tuần này", tiêu đề "Tôi"), bỏ trùng lặp (loa trùng, thanh trên trùng nút gia sư), không cuộn ngang (tab → ô lọc), danh sách dài có phân trang, căn thẳng hàng, thông tin quan trọng (chuỗi 🔥, phiên bản) đặt chỗ dễ thấy. Ảnh: `docs/reviews/2026-12-24-owner-mobile/`.
- Tiêu chí rà: 1 việc chính mỗi màn, nút bấm ≥ 44px, chữ ≥ 14px, tương phản đủ, không cuộn lồng, không cuộn ngang, trạng thái rỗng/tải/lỗi rõ, phản hồi khi bấm, ít bước để làm bài, ngón cái với tới nút chính (nửa dưới màn).
- Giới hạn: không thêm chức năng/màn mới, không đổi luồng nghiệp vụ, không đổi dữ liệu. Thay đổi lớn (bỏ hẳn 1 khối có chức năng, đổi menu 5 tab) → ghi `Cần PO:` kèm ảnh trước/sau, không tự làm.
- Kiểm: Supabase local + tài khoản thử của mobile-ui-fixes-2 (`owner@example.com`, chỉ local; mục "Dựng môi trường thử"). KHÔNG đụng PROD. Tắt docker khi xong.
- Không deploy. Cỡ: M.

Lịch: designer → dev → qa

## Mục: Rà UX
Vai: designer
- [ ] Đi hết các màn chính ở 390×844 như người học thật (Hôm nay → làm 1 bài → Lộ trình → Hằng ngày → Luyện tập → Tôi/Thống kê/Cài đặt/Thông báo → Gia sư AI); chụp ảnh vào `docs/reviews/2026-12-24-mobile-ux/`
- [ ] Bảng đề xuất `docs/reviews/2026-12-24-mobile-ux/index.md`: màn · vấn đề · đề xuất · lợi ích · mức (cao/vừa/thấp) · tự làm được / cần PO
- [ ] Chia ≤ 5 ô việc ở mục Làm (chỉ đề xuất "tự làm được", mức cao + vừa)

### Kết quả

## Mục: Làm
Vai: dev
Phụ thuộc cứng: Rà UX
- [ ] Làm các đề xuất mức cao
- [ ] Làm các đề xuất mức vừa
- [ ] tsc + lint + test xanh; ảnh trước/sau vào `docs/reviews/2026-12-24-mobile-ux/after/`

### Kết quả

## Mục: Kiểm
Vai: qa
Phụ thuộc cứng: Làm
- [ ] Kiểm từng đề xuất đã làm ở 390×844 (đạt/chưa, ảnh); khổ 1440 Hôm nay không vỡ
- [ ] Kết luận; liệt kê `Cần PO:` còn chờ; tắt docker

### MR
