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
- [x] Chụp ảnh hiện tại (mockup đang có) 3 màn: nav + danh sách + luyện, cỡ 1440 và 390 px (ảnh trước) → `truoc-*` (nav nằm trong ảnh danh sách)
- [x] Sửa mockup: nav, danh sách 50+ chủ đề phân trang, màn luyện; bản web + bản mobile
- [x] Chụp ảnh sau: 1440, 768, 390 px, sáng + tối, lưu `docs/specs/design/screenshots/topics-v2/`
- [x] Ghi bảng trước/sau + danh sách thay đổi (1 dòng mỗi thay đổi) vào `## Kết quả` để owner duyệt

## Kết quả

Ảnh: `docs/specs/design/screenshots/topics-v2/` · `truoc-*` (trước, 1440/390, sáng) · `sau-*` (sau, 5 màn × 1440/768/390 × sáng/tối). Mockup bấm được: `docs/specs/design/demo/index.html#/ielts/topics`.

### Bảng trước / sau
| Màn | Trước | Sau |
| --- | --- | --- |
| Danh sách | Lưới 54 thẻ, không biết đã luyện gì | Thẻ "Tiếp tục hôm nay" trên đầu; mỗi thẻ có thanh x/6 câu + nhãn Xong; dòng "Đã xong 1/54 chủ đề" |
| Lọc | Nhóm, Cấp | Thêm Trạng thái (Chưa luyện 50 / Đang luyện 3 / Xong 1); trên điện thoại 3 bộ lọc xuống dòng 2 cột, không bị cắt |
| Nút thẻ | "Luyện" | "Luyện" / "Tiếp tục" / "Ôn lại" theo tiến độ |
| Màn luyện | Nghe + Ghi âm + Chấm | 3 chế độ Nghe → Nhắc lại → Nói; chế độ Nói ẩn chữ (làm mờ) tới khi ghi âm; Nhắc lại không chấm, không cần key |
| Màn luyện | Chỉ nút Câu trước/sau | Thêm nút "Nghe cả bài" + 6 chấm số (44px) để nhảy câu, chấm đã xong tô xám |
| Nav | "Hằng ngày" tab 2 | Giữ nguyên (web: thanh bên; app: thanh tab dưới, ảnh `sau-*-mobile`) |

### Lý do (Designer tự quyết)
- Giữ nguyên nav và 54 chủ đề (owner chọn A). Chỉ thêm thứ giúp quay lại học: gợi ý hôm nay + tiến độ + chế độ luyện.
- Chọn lọc theo Trạng thái thay vì chip nhóm: nhóm có 19 giá trị, chip sẽ chật; ô chọn Nhóm có sẵn đã đủ.
- App mobile = WebView mở web (decisions 2026-12-13): ảnh mobile là web 390 px kèm thanh tab dưới của vỏ app; không vẽ riêng.
- Dữ liệu tiến độ trong mockup là mẫu (4 chủ đề đầu), lưu `A.store('topics')`; bấm Câu sau để thấy đổi.

### Kiểm
- `mockup-shots --module topics`: 7 màn × 4 cỡ × sáng/tối, không tràn ngang, không lỗi console. `check-tokens` OK. `mockup-audit`: chỉ còn link tiêu đề thẻ 20px (đã ghi từ trước).
- Bấm thử: chế độ Nói làm mờ chữ; Câu sau ghi tiến độ; lọc `status=doing` ra 3 thẻ.
- Chưa có chữ en cho giao diện: mockup dùng chuỗi tiếng Việt như các màn khác; i18n vi+en làm ở plan DEV.
- Khách (customer-feedback): không có dòng nào khớp exam-prep-web/Designer. Bản mốc: ảnh `truoc-*` đặt cạnh `sau-*`.
- Không có mẫu tham khảo ngoài/bản nháp thô riêng: owner đã chọn hướng A và yêu cầu ảnh để duyệt; đây là bản nháp để duyệt.
- Kinh nghiệm: bộ lọc thứ 3 trên danh sách làm dải cuộn bị cắt ở 390 px; cho xuống dòng thay vì cuộn.
- Đã dọn: xoá /tmp/tp-before, /tmp/tp-after, /tmp/tp-click.cjs; không còn tiến trình chạy nền.
- Còn lại: owner duyệt ảnh → mới có plan DEV (code web + i18n vi/en).

## MR
Title: docs(design): mockup v2 for the "Hằng ngày" topics section

## Summary
- Mockup only (`docs/specs/design/demo`): today's suggestion card, per-topic progress bar and Done badge, Status filter, practice modes Listen / Repeat / Speak (hidden text), "Listen to all", sentence jump dots.
- Screenshots before/after in `docs/specs/design/screenshots/topics-v2/` (1440/768/390 px, light + dark); spec updated in `screens/topics.md`.

## Impact
- No app code, no deploy. Only the static mockup, its screenshots and docs change.

## Note
- Tested: `mockup-shots --module topics` (no overflow, no console error), `check-tokens`, `mockup-audit`, click test of mode/progress/filter.
- Owner must approve the screenshots before a DEV plan starts.
