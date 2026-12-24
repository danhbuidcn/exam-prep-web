# Mockup điện thoại — mockup khác app ở đâu (để owner duyệt)

Mở mockup (bản 390×844): `cd docs/specs/design/demo && python3 -m http.server 8765`, rồi mở `http://127.0.0.1:8765/index.html?d=mobile#/ielts/plan/today`.
Chi tiết từng nhóm: [A](a-shell-today-tutor.md) · [B](b-road-topics.md) · [C](c-me-stats.md) · [D](d-practice.md) · [E](e-tests-speaking.md). Ảnh ở thư mục con cùng tên.

## 1. Đã đổi so với app (mỗi dòng 1 thay đổi)

| Nhóm | Màn | Mockup khác app ở đâu | Ảnh |
|---|---|---|---|
| A | Mọi màn | Bỏ thanh trên (chuỗi, band, "Hôm nay x/y việc", nút AI); 4 tab dưới có icon | [today](a-shell-today-tutor/today.png) |
| A | Mọi màn | Nội dung cuộn thêm 88px cuối để nút Gia sư không che hàng cuối | [today](a-shell-today-tutor/today.png) |
| A | Gia sư AI | Toàn màn hình; không có loa ở tiêu đề; gửi tin → trả lời giả lập | [mở](a-shell-today-tutor/tutor-open.png) · [trả lời](a-shell-today-tutor/tutor-reply.png) |
| A | Hôm nay | Chuỗi 🔥 cạnh tab Hôm nay/Lộ trình; bỏ "26 chữ", "chưa có khảo sát", "Tuần này" | [today](a-shell-today-tutor/today.png) |
| B | Lộ trình | Vòng tiến độ căn tâm ngôi sao | [plan](qa-plan.png) |
| B | Lộ trình | Chip "Chưa có band · làm khảo sát" bấm được; Chặng 1 "Gia đình & bạn bè"; nút "Thi vượt chặng" | [plan](qa-plan.png) |
| B | Hằng ngày | Bỏ thẻ "Tiếp tục hôm nay"; 10 chủ đề/trang, `‹ Trang 2/6 ›`, nhớ trang trên URL; "Sắp có bài" xếp cuối | [topics](b-road-topics/topics.png) · [trang 2](b-road-topics/topics-page2.png) |
| B | Hằng ngày | Chủ đề → 3 bài → 6 câu → Nghe/Nhắc lại/Nói chạy được | [chi tiết](b-road-topics/topic-detail.png) |
| C | Tôi | Bỏ tiêu đề "Tôi"; "Phiên bản 0.7.2" ở đầu; số đỏ = số thông báo chưa đọc | [account](c-me-stats/account.png) |
| C | Thống kê | Hàng tab cuộn ngang → 1 nút chọn (Tuần, Tháng, 3 tháng, 6 tháng, Tất cả) | [dash](c-me-stats/dash.png) |
| C | Thông báo | Bấm 1 dòng → đã đọc, số đỏ giảm | — |
| C | Tài khoản, Cài đặt | Avatar to; thẻ "Xoá tài khoản" viền đỏ; thêm "Tốc độ học"; bỏ tab "API key" chết | [settings](c-me-stats/settings.png) |
| D | Chính tả | Thanh tab Chính tả · Shadowing · Phát âm; ô tìm; 2 ô chọn Cấp/Chủ đề; nút ≥ 44px | [dictation](d-practice/dictation.png) |
| D | Shadowing, Phát âm | Dùng chung thanh tab; dòng "x/8 chặng · y/60 bước" | [shadowing](d-practice/shadowing.png) · [pron-44](d-practice/pron-44.png) |
| D | Công cụ | Tab "Bài mẫu \| Công cụ" | [tools](d-practice/tools.png) |
| E | Đề thi | 2 thẻ "Bộ mẫu A/B" mỗi thẻ 1 nút "Bắt đầu thi" (bỏ radio) | [exam](e-tests-speaking/exam.png) |
| E | Đề thi thử | Ô tìm chạy được + "N kết quả"; nút "Chế độ thi" full-width | [mock](e-tests-speaking/mock.png) |
| QA | Đề thi thử | Bấm "Đổi sang General" khi không có đề → hiện "Chưa có đề nào" (trước đó lỗi JS `reading 'id'`) | — |

## 2. Kết quả đối chiếu góp ý owner (QA chạy thật, 2026-12-24)

| Góp ý | Kết quả | Bằng chứng |
|---|---|---|
| Hôm nay: chuỗi 🔥, bỏ "26 chữ", "Tuần này", "chưa có khảo sát", bỏ thanh trên | ĐẠT | đọc DOM `#/ielts/plan/today` |
| Gia sư: toàn màn hình, không loa tiêu đề, gửi → trả lời | ĐẠT | gửi "Hello tutor" → có trả lời sau 4s |
| Hằng ngày: phân trang | ĐẠT | "Trang 1/6" → "Trang 2/6", URL `?page=2` |
| Lộ trình: ngôi sao giữa vòng | ĐẠT | [qa-plan.png](qa-plan.png) |
| Tôi: "Phiên bản 0.7.2", không tiêu đề | ĐẠT | đọc DOM |
| Thống kê: lọc Tuần/Tháng/3 tháng/6 tháng/Tất cả | ĐẠT | bấm "Tháng" → 5 lựa chọn |
| Thông báo: bấm → đã đọc | ĐẠT | chưa đọc 2 → 1, giữ sau khi tải lại trang |

## 3. Còn khác app (chưa làm — owner chọn làm hay bỏ)

| # | Khác ở đâu | Việc cần | Nhóm |
|---|---|---|---|
| 1 | Hằng ngày: bộ lọc là `<select>`, app dùng chip | Sửa `js/list.js` (dùng chung nhiều danh sách, đổi sẽ ảnh hưởng ~25 màn) | A |
| 2 | Hub Luyện tập thiếu "Động từ bất quy tắc" | Thêm màn + nội dung mới (mockup chưa có chữ này) → cần owner quyết phạm vi | D |
| 3 | Nút Gia sư nổi dùng icon robot, app dùng lấp lánh | Đổi icon (`s6-practice.js`) | A/D |
| 4 | Từ vựng thiếu ô tìm + nút Lọc; Ngữ pháp thiếu tab Bài học/Động từ bất quy tắc, ô tìm, chọn Kỹ năng | Làm ở phiên sau | D |
| 5 | Công cụ: app tính band ngay trong trang, mockup là danh sách link | Làm ở phiên sau | D |
| 6 | Ghi âm giả lập (Phát âm/Shadowing) chưa bấm thử từ đầu đến cuối; nút "Chép câu" ở Chính tả chưa kiểm tay | QA phiên sau | D/QA |
