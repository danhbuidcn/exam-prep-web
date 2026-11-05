# Làm đẹp ô chọn ngày (demo)

Trạng thái: ✅ xong · Tạo: 2026-11-05 

## Plan

- [x] 1. Sửa [app.css](../docs/specs/sprint-1/design/demo/css/app.css): style `input[type=date]` (biểu tượng lịch cùng màu chữ, đổi theo Sáng/Tối, viền focus, cao 44px trên điện thoại). → xong (css/app.css, sau dòng `.inp.full`)
- [x] 2. Kiểm tra bằng trang thử riêng (sáng + tối): icon lịch rõ ở cả 2 chế độ. Chưa chụp lại màn Khảo sát thật vì cần dữ liệu chưa làm xong khảo sát.

Lưu ý: lịch bật ra do trình duyệt vẽ, CSS không đổi được. Chỉ chỉnh được ô nhập. Muốn lịch riêng đẹp hơn nữa → phải tự làm bảng lịch bằng JS (việc lớn hơn).

## Việc thêm: phút/ngày, ngày/tuần là chung (2026-11-05, owner duyệt `ok`)

- [x] Demo [app.js](../docs/specs/sprint-1/design/demo/js/app.js): 2 ô chuyển từ thẻ IELTS sang thẻ "Học tập & nhắc nhở" (máy tính + điện thoại); phụ đề thẻ đổi theo.
- [x] [db.md S1](../docs/specs/sprint-1/design/db.md): 2 cột chuyển sang `user_settings`; [db.md S7](../docs/specs/sprint-7/design/db.md): bỏ 2 cột khỏi `toeic_profiles`.
- [x] [F2](../docs/specs/sprint-1/F2-settings.md), [F7](../docs/specs/sprint-1/F7-onboarding-survey.md) sửa theo.
- [x] Icon lịch: thay bằng icon tự vẽ (bản cũ hiện ô xanh vuông trên trình duyệt của owner).
- [x] [S7 F1](../docs/specs/sprint-7/F1-onboarding.md) bước 6 đổi sang dùng lại phút/ngày, ngày/tuần chung (owner chọn "có"). Còn chờ owner quyết: bảng lịch tự viết bằng JS.
