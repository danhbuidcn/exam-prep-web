# Mockup cải thiện mục "Hằng ngày" (nghe nói theo chủ đề), web + app mobile

## Input
Owner (2026-12-23): thêm 1 item ở nav phục vụ nghe nói theo chủ đề, 50 chủ đề giao tiếp thông dụng có phân trang. Chọn A: giữ mục "Hằng ngày" đã có (v0.6.0), cải thiện. "thiết kế mock up và chụp ảnh tôi xem trước, ok mới làm" · "cả web và app mobile".

## Context
- Đã có: nav "Hằng ngày", 54 chủ đề × 6 câu A1–A2, danh sách phân trang + màn luyện shadowing. Mockup + kết quả: [user-api-keys-shadowing-topics](2026-12-22-user-api-keys-shadowing-topics.md) mục Mockup (dòng 46–53), `docs/specs/design/screens.md`, `topics.md`, `tools/mockup-screens-doc.mjs`, `docs/specs/design/lists.md` (phân trang).
- App mobile = vỏ WebView mở web PROD (`docs/decisions.md` 2026-12-13): mockup mobile = web ở 360/390 px trong khung điện thoại + vỏ app (thanh trạng thái, nav dưới nếu có).
- Chỉ làm mockup + ảnh. KHÔNG sửa code app, KHÔNG deploy. Owner duyệt xong mới có plan DEV riêng.
- Luật: mockup trước code (decisions 2026-11-15); kiểm 390/768/1440 px, sáng + tối; chữ trong i18n vi+en. Skill `ui-ux-pro-max`. Đọc `/home/thuongbv/Documents/AI_coordinator/projects/exam-prep-web/taste.md` nếu có.
- Đề xuất hướng cải thiện (Designer tự quyết, ghi lý do): tìm/lọc chủ đề theo nhóm (đi chợ, sân bay, công việc…), tiến độ từng chủ đề (đã luyện x/6 câu), nút nghe cả bài, chế độ Nghe → Nhắc lại → Nói, gợi ý chủ đề hôm nay.
- Cỡ: S.

Lịch: designer
Tự merge: có

## Mục: Mockup
Vai: designer
- [ ] Chụp ảnh hiện tại (mockup đang có) 3 màn: nav + danh sách + luyện, cỡ 1440 và 390 px (ảnh trước)
- [ ] Sửa mockup: nav, danh sách 50+ chủ đề phân trang, màn luyện; bản web + bản mobile
- [ ] Chụp ảnh sau: 1440, 768, 390 px, sáng + tối, lưu `docs/specs/design/screenshots/topics-v2/`
- [ ] Ghi bảng trước/sau + danh sách thay đổi (1 dòng mỗi thay đổi) vào `## Kết quả` để owner duyệt

## Kết quả
