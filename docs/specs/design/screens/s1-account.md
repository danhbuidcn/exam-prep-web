# Mockup S1 · Tài khoản

Phân hệ `s1-account`: [demo](../demo/index.html) · code [s1-account.js](../demo/js/screens/s1-account.js) + [s1-account.css](../demo/css/s1-account.css). Spec: [F2 Cài đặt](../../sprint-1/F2-settings.md), [F6 Đăng nhập](../../sprint-1/F6-auth.md), [F7 Khảo sát](../../sprint-1/F7-onboarding-survey.md). Demo cũ: [sprint-1](../../sprint-1/design/demo/index.html).

Mở demo, chọn nhóm **S1 · Tài khoản** ở ô "Màn" để thấy 50 màn; hoặc dùng link bên dưới (thêm `?d=mobile|tablet|desktop&t=light|dark`). Mọi màn có 3 cỡ (390 / 768 / 1440) × sáng/tối, 0 tràn ngang, 0 lỗi console (`node tools/mockup-shots.mjs --module s1-account`). Tài khoản mẫu: `an@example.com` / `matkhau123`.

## Bảng màn

| Chức năng | Màn | Link | Chạy được khi bấm |
| --- | --- | --- | --- |
| F6 Đăng nhập | Đăng nhập · sai mật khẩu · đang xử lý | [login](../demo/index.html#/login) · [lỗi](../demo/index.html#/login?err=1) · [busy](../demo/index.html#/login?busy=1) | nhập thật: sai → báo lỗi, giữ email; đúng → vào Lộ trình (chưa khảo sát → khảo sát 1); 👁 hiện mật khẩu |
| | Đăng ký (2 ô tick, không tick sẵn) · lỗi + chưa đồng ý | [signup](../demo/index.html#/signup) · [lỗi](../demo/index.html#/signup?err=1) | email trùng, mật khẩu < 8, nhập lại không khớp, chưa tick → báo lỗi; xong → Kiểm tra email; ghi đồng ý (điều khoản, giọng nói) |
| | Quên mật khẩu · email sai | [forgot](../demo/index.html#/forgot) · [lỗi](../demo/index.html#/forgot?err=1) | → Kiểm tra email |
| | Kiểm tra email (đăng ký, đặt lại) | [signup](../demo/index.html#/check-email?kind=signup&email=hoc@example.com) · [reset](../demo/index.html#/check-email?kind=reset&email=hoc@example.com) | "Mở thư mẫu" → nút trong thư → khảo sát / đặt mật khẩu mới; Gửi lại |
| | Đặt mật khẩu mới · lỗi · liên kết hết hạn | [reset](../demo/index.html#/reset) · [lỗi](../demo/index.html#/reset?err=1) · [hết hạn](../demo/index.html#/reset?err=expired) | lưu → về Đăng nhập + toast |
| | Điều khoản (14 mục) · Chính sách bảo mật (13 mục) — công khai | [terms](../demo/index.html#/terms) · [privacy](../demo/index.html#/privacy) | link mở tab mới từ Đăng ký; nút ‹ về Đăng ký hoặc Tài khoản |
| F7 Khảo sát | 10 bước toàn màn (tên · mục đích · loại IELTS · đã thi chưa + band · band mục tiêu + 4 kỹ năng · khó nhất · ngày thi · phút/ngày · nhịp học · giờ nhắc) | [1](../demo/index.html#/onboarding/1?s=new) · [2 chưa chọn](../demo/index.html#/onboarding/2?s=new) · [3](../demo/index.html#/onboarding/3?s=demo) · [4](../demo/index.html#/onboarding/4?s=demo) · [5](../demo/index.html#/onboarding/5?s=demo) · [6](../demo/index.html#/onboarding/6?s=demo) · [7](../demo/index.html#/onboarding/7?s=demo) · [8](../demo/index.html#/onboarding/8?s=demo) · [9](../demo/index.html#/onboarding/9?s=demo) · [10](../demo/index.html#/onboarding/10?s=demo) | "Tiếp tục" mờ tới khi trả lời; chạy trọn 10 bước → Hoàn tất → Lộ trình sẵn sàng (S5) |
| | Ô chọn tự vẽ · bảng lịch · bước 9 "Rất tham vọng" · giờ sai | [chọn band](../demo/index.html#/onboarding/4?s=demo&pick=current) · [lịch](../demo/index.html#/onboarding/7?s=demo&cal=1) · [tham vọng](../demo/index.html#/onboarding/9?s=ambitious) · [giờ sai](../demo/index.html#/onboarding/10?s=demo&bad=1) | gõ `0730` → tự thành `07:30`, sai → lỗi dưới ô, khoá Hoàn tất |
| F2 Cài đặt | Học tập: Mục tiêu IELTS, Học tập & nhắc nhở, Giao diện, Làm lại kiểm tra (máy tính/tablet: thẻ + nút Lưu; điện thoại: danh sách) | [settings](../demo/index.html#/settings) · [lỗi nhập](../demo/index.html#/settings?err=1) · [múi giờ](../demo/index.html#/settings?pick=tz) · [lịch](../demo/index.html#/settings?cal=1) · [sửa phút](../demo/index.html#/settings?edit=minutes) · [band kỹ năng](../demo/index.html#/settings?edit=skills) | sửa → Lưu (lỗi dưới ô, không lưu); màu/ngôn ngữ lưu ngay; điện thoại: dòng → hộp thoại → Xong |
| | AI: lượt chấm, công tắc giọng nói (bật/tắt ghi đồng ý, có ngày) | [chưa đồng ý](../demo/index.html#/settings?tab=ai) · [đã đồng ý](../demo/index.html#/settings?tab=ai&voice=1) | công tắc lưu ngay + toast |
| | Quản trị: Cấu hình AI (khoá, 2 mô hình, lượt/ngày, Kiểm tra kết nối), Báo lỗi nội dung (S8 F9) | [admin](../demo/index.html#/settings?tab=admin) · [chưa có khoá](../demo/index.html#/settings?tab=admin&ai=none) · [đã sửa](../demo/index.html#/settings?tab=admin&rf=fixed) · [trống](../demo/index.html#/settings?tab=admin&reports=none) · [sửa khoá](../demo/index.html#/settings?tab=admin&edit=key) | Đánh dấu đã sửa chuyển sang tab "Đã sửa" |
| | Đang tải · lỗi tải | [loading](../demo/index.html#/settings?state=loading) · [error](../demo/index.html#/settings?state=error) | Thử lại |
| F2/F6 Tài khoản | Email, đổi mật khẩu, thẻ Quyền của bạn (Điều khoản, Chính sách, giọng nói, Xoá tài khoản) | [account](../demo/index.html#/account) · [lỗi](../demo/index.html#/account?err=1) · [đổi mật khẩu (điện thoại)](../demo/index.html#/account?edit=password) · [hộp thoại xoá](../demo/index.html#/account?del=1) · [tải](../demo/index.html#/account?state=loading) · [lỗi tải](../demo/index.html#/account?state=error) | Xoá vĩnh viễn → về Đăng nhập, tài khoản mẫu không vào được cho tới "Đặt lại dữ liệu mẫu" |

Ảnh tiêu biểu (22 màn × 6) nằm ở [screenshots](../screenshots/) với tiền tố `s1-account-`; chụp lại đủ 300 ảnh bằng lệnh ở trên.

## Đã tự chốt

Spec thiếu chi tiết → chốt theo [design-system.md](../../design-system.md) và [decisions.md](../../decisions.md):

1. **Tab Cài đặt** = Học tập · AI · Quản trị (theo plan). Giao diện (màu, ngôn ngữ) và "Làm lại kiểm tra đầu vào" nằm trong tab Học tập. Tab chuyển bằng link `?tab=` nên giữ nguyên phần chưa lưu.
2. **Bỏ TOEIC** (chỉ IELTS, decisions 2026-11-11) và **bỏ Tạm dừng học** (decisions 2026-11-11) khỏi Cài đặt/Khảo sát.
3. **Quản trị** (decisions 2026-10-31): khoá AI (chỉ hiện đuôi 4 ký tự), 2 mô hình, lượt chấm mỗi người mỗi ngày (mặc định 80, hợp lệ 1–500), Kiểm tra kết nối; danh sách Báo lỗi nội dung (S8 F9) lọc Đang mở / Đã sửa. Chữ kỹ thuật chỉ có ở tab này.
4. **Công tắc giọng nói** lưu ngay (không chờ nút Lưu) vì là bằng chứng đồng ý: bật ghi ngày, tắt = rút lại đồng ý.
5. **Chữ phụ** chỉ giữ khi liên quan quyền hoặc luật nhập liệu: "Ít nhất 8 ký tự", dòng Google ở ô giọng nói, "(không bắt buộc)" của ô giọng nói, "Chọn 1 hoặc nhiều" ở bước 6. Lỗi email ghi "Email chưa đúng" (không ví dụ định dạng).
6. **Khảo sát bước 9**: giờ/tuần = phút/ngày × ngày/tuần (lấy từ Cài đặt, mặc định 6) ÷ 60; bỏ các gạch đầu dòng "Chủ nhật làm bài kiểm tra" của demo cũ vì Đường học (F11) không còn lịch ngày. Hoàn tất → `#/ielts/onboarding/ready` (S5 F1) thay vì thẳng Tổng quan, theo F1 của S5.
7. **Đổi mật khẩu** không hỏi mật khẩu cũ (spec F2 chỉ nêu mới + nhập lại).
8. **Thư mẫu**: demo không có hộp thư, nên màn Kiểm tra email có nút "Mở thư mẫu" (hộp thoại giống thư thật) để bấm tiếp.
9. **Liên kết hết hạn** (đặt lại mật khẩu), **đang xử lý** (nút đăng nhập) và **đang tải / lỗi tải** của Cài đặt, Tài khoản: spec không nêu, thêm theo quy tắc trạng thái chung.
10. **Ô chọn / ngày / giờ**: ô chọn tự vẽ (máy tính, tablet: thả xuống; điện thoại: hộp thoại giữa màn); lịch tự vẽ không cho chọn ngày đã qua; giờ tự thêm `:`, hợp lệ 08:00–22:00.
11. **Điều khoản** sửa "IELTS và TOEIC" thành "IELTS"; vẫn là bản nháp, giữ dòng cảnh báo cần người am hiểu pháp lý duyệt và email liên hệ chưa điền.
12. Không có cổng chặn (chưa đăng nhập → /login): demo mở thẳng vào app; chỉ "Đăng nhập" mới chạy thật.

## Cần người điều phối

- ✅ `app:logout` (menu Tài khoản, sheet "Thêm") đã đổi thành `go('/login')` (2026-11-19).
- EN cho khảo sát và văn bản pháp lý: không làm ở mockup; dịch đủ khi code (xem [README](../README.md)).
- Toast huy hiệu / lên cấp (F3): [huy hiệu](../demo/index.html#/ielts/dashboard?s1t=badge) · [lên cấp](../demo/index.html#/ielts/dashboard?s1t=level) (màn 51–52, thêm 2026-11-19).

## Bản chạy thật (đợt mockup-real, 2026-11-23)

- Câu trả lời khảo sát quyết định điểm bắt đầu của Đường học: band hiện tại tự khai (`survey.current`) → chặng đầu: không nhớ / dưới 4.0 → 1 · 4.0 → 3 · 4.5 → 7 · 5.0 → 13 · 5.5 → 21 · 6.0 → 29 · từ 6.5 → 38. Chặng trước điểm bắt đầu tính là đã qua.
- Phút mỗi ngày (khảo sát hoặc Cài đặt, 15–240) → mục tiêu hôm nay = phút ÷ 3 XP (tối thiểu 5); vòng mục tiêu ở thanh trên đổi theo ngay sau khi lưu.
- Màn "Lộ trình sẵn sàng" dùng tên và band mục tiêu của khảo sát.
- Luồng kiểm: [demo-flow-account.mjs](../../../../tools/demo-flow-account.mjs); ảnh `screenshots/flow-account-*`.
