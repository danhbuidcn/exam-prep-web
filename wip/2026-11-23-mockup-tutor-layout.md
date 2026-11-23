# Mockup: chỉnh bố cục khung chat Gia sư AI

Nhánh: mockup/real

## Input
Owner (2026-11-23) gửi 2 ảnh (điện thoại ~390px): ảnh 1 = mockup hiện tại, ảnh 2 = mong muốn. Câu mẫu: "Mình hay mất điểm Coherence ở Writing Task 2. Làm sao cải thiện?".

## Context
- Khung "Gia sư AI" (S6 [F4-tutor](../docs/specs/sprint-6/F4-tutor.md)), code trong `docs/specs/design/demo/js/screens/s6-practice.js` + `css/s6-practice.css` (khung dùng chung cả S2/S4 qua nút gia sư; chỉ sửa 2 file này, không sửa `app.js`/`base.css`).
- Khác nhau (ảnh 1 → ảnh 2):
  1. Bong bóng trả lời của gia sư: **bỏ avatar robot bên trái**; bong bóng rộng tràn gần hết chiều ngang (cùng lề với bong bóng câu hỏi của người dùng), không còn thụt vào bên phải avatar.
  2. Hàng icon dưới bong bóng (✓ ✕ loa thùng rác): căn **sát lề trái** của nội dung (thẳng với mép trái bong bóng), khoảng cách icon đều, cùng hàng.
  3. Hai thẻ "Bài học", "Nhật ký lỗi": rộng bằng bong bóng, lề trái thẳng với bong bóng (không thụt).
  4. "Gợi ý tiếp" và 2 nút gợi ý: lề trái thẳng với thẻ. Cỡ chữ nội dung hơi lớn hơn ảnh 1, dòng thoáng hơn.
  5. Phần đầu (tiêu đề, "Mục tiêu band 7.0", 4 icon) giữ nguyên.
- Áp dụng cho cả 3 cỡ: điện thoại 390 giống ảnh 2; tablet 768 và máy tính 1440 cùng quy tắc (bong bóng gia sư không avatar, tối đa chiều rộng dễ đọc, người dùng bên phải/trái như hiện tại), sáng + tối. Vẫn dùng token, không viết mã màu/px rời; `tools/check-tokens.sh` xanh.

## Plan
- [x] Đọc khung tutor hiện tại; chụp "trước" (390 sáng) để so
- [x] Sửa theo 5 điểm trên; mọi trạng thái của tutor (đang gõ/đang trả lời, lỗi, rỗng, nhiều tin nhắn, tin dài) vẫn đúng
- [x] Chụp "sau" 390/768/1440 × sáng/tối vào `docs/specs/design/screenshots/`; 390 sáng đặt cạnh mẫu ảnh 2 mô tả ở trên, khớp lề/bề rộng; `mockup-shots` xanh (0 tràn ngang, 0 lỗi console)
- [x] Cập nhật `docs/specs/design/screens/s6-practice.md` (1–2 dòng), commit chỉ tiêu đề
## Kết quả
- Bỏ avatar ở tin gia sư (`msgHtml` + tin đang trả lời); CSS lớp `.nb`: bong bóng `width:100%`, tối đa 680px, chữ 16/26; hàng icon lùi `-14px` (390) / `-10px` để glyph thẳng mép bong bóng; thẻ + gợi ý sẵn cùng cột nên cùng lề.
- Quyết định: giữ avatar ở màn Bài học (`s6-lesson`) và màn hình trống vì ngoài phạm vi; `app.js`/`base.css` không đụng.
- `check-tokens` xanh; `mockup-shots --match "Gia sư"` OK (0 tràn ngang, 0 lỗi console), ảnh trong `docs/specs/design/screenshots/`. Chưa chụp ghép cạnh ảnh mẫu của owner (không có file ảnh); đã kiểm bằng mắt 390 và 1440 sáng.
