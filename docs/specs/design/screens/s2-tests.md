# Mockup S2 · Đề thi thử

Phân hệ `s2-tests`: [demo](../demo/index.html) · code [s2-tests.js](../demo/js/screens/s2-tests.js) + [s2-tests.css](../demo/css/s2-tests.css). Spec: [Sprint 2](../../sprint-2/index.md) (F1–F8). Đề Nghe/Đọc là đề mẫu tự viết (Bộ mẫu 1 · Test 1, 40 + 40 câu); các đề khác mở ra cùng nội dung, chỉ để xem bố cục.

Mở demo, chọn nhóm **S2 · Đề thi thử** ở ô "Màn" để thấy 61 màn; hoặc dùng link `#/ielts/...` bên dưới. Mọi màn có 3 cỡ (390 / 768 / 1440) × sáng/tối, 0 tràn ngang, 0 lỗi console (`node tools/mockup-shots.mjs --module s2-tests`); bấm thử 35/35 bước chạy được.

## Bảng màn

| Chức năng | Màn | Link | Chạy được khi bấm |
| --- | --- | --- | --- |
| F1 Danh sách đề | Reading · Listening (thẻ đề, lọc nguồn, "Đang làm dở", Đổi Academic/General, Đề ngẫu nhiên) | [Đề thi thử · Reading](../demo/index.html#/ielts/mock-tests) · [Đề thi thử · Listening](../demo/index.html#/ielts/mock-tests?tab=listening) | tab kỹ năng (Writing, Speaking mở màn của S4), lọc nguồn, phân trang + số mục mỗi trang, Đổi sang General |
|  | Hộp chọn phạm vi · làm lại | [Hộp chọn phạm vi · cả đề](../demo/index.html#/ielts/mock-tests?tab=listening&scope=m1t1) · [Hộp chọn phạm vi · luyện từng phần](../demo/index.html#/ielts/mock-tests?tab=listening&scope=m1t1&mode=parts) · [Hộp làm lại](../demo/index.html#/ielts/mock-tests?redo=1) | Cả đề / Luyện từng phần (tick phần, cách kiểm tra) → mở đúng bài; Xoá & làm lại |
|  | Theo chủ đề · theo dạng đề · lịch sử · lịch sử trống | [Theo chủ đề](../demo/index.html#/ielts/mock-tests?view=topic) · [Theo dạng đề · Reading](../demo/index.html#/ielts/mock-tests?view=type) · [Theo dạng đề · Listening](../demo/index.html#/ielts/mock-tests?view=type&tab=listening) · [Lịch sử](../demo/index.html#/ielts/mock-tests?view=history) · [Lịch sử · trống](../demo/index.html#/ielts/mock-tests?view=history&empty=1) | nút Nghe/Đọc/Luyện mở bài luyện; lọc lịch sử (kể cả "Đầu vào") |
|  | Đang tải · lỗi tải · không có đề | [Danh sách · đang tải](../demo/index.html#/ielts/mock-tests?state=loading) · [Danh sách · lỗi tải](../demo/index.html#/ielts/mock-tests?state=error) · [Danh sách · không có đề](../demo/index.html#/ielts/mock-tests?empty=1) | Thử lại; Đổi loại đề |
| F2 Làm Listening | Cả đề (đồng hồ đếm ngược) · luyện 1 Part kiểm tra ngay · luyện Part 2 (thanh tiến độ + ô số thật) | [Làm Listening · cả đề](../demo/index.html#/ielts/listening/m1t1) · [Luyện 1 Part · kiểm tra ngay](../demo/index.html#/ielts/listening/m1t1?parts=1&feedback=instant) · [Luyện Part 2 · thanh số riêng](../demo/index.html#/ielts/listening/m1t1?parts=2&feedback=end&script=0) | gõ/chọn đáp án → thanh số câu đổi ngay; cờ; Kiểm tra Part → ✓ ✗ + Vì sao; cài đặt (Lời thoại, Ghi chú) |
|  | Còn < 5 phút · còn < 1 phút · hết giờ | [Listening · còn dưới 5 phút](../demo/index.html#/ielts/listening/m1t1?time=low) · [Listening · còn dưới 1 phút](../demo/index.html#/ielts/listening/m1t1?time=crit) · [Listening · hết giờ](../demo/index.html#/ielts/listening/m1t1?time=out) | đồng hồ cam / đỏ; hộp Hết giờ → kết quả |
|  | Hộp nộp thiếu câu (nhắc câu có cờ) · hộp thoát · bảng xem tất cả | [Hộp nộp thiếu câu](../demo/index.html#/ielts/listening/m1t1?ask=submit) · [Hộp thoát giữa chừng](../demo/index.html#/ielts/listening/m1t1?ask=exit) · [Bảng xem tất cả câu](../demo/index.html#/ielts/listening/m1t1?grid=1) | Vẫn nộp → kết quả; Thoát lưu bài dở → hiện ở Đề thi thử |
|  | Thanh số câu đề 120 câu · bảng tất cả · có ghi chú | [Thanh số câu · đề 120 câu](../demo/index.html#/ielts/listening/m1t1?big=1) · [Bảng tất cả · đề 120 câu](../demo/index.html#/ielts/listening/m1t1?big=1&grid=1) · [Listening · có ghi chú](../demo/index.html#/ielts/listening/m1t1?note=1) | thanh cuộn ngang tới câu đang làm; chạm số → nhảy tới câu |
|  | Đang tải · lỗi tải đề | [Làm bài · đang tải](../demo/index.html#/ielts/listening/m1t1?state=loading) · [Làm bài · lỗi tải đề](../demo/index.html#/ielts/listening/m1t1?state=error) | Thử lại |
| F3 Làm Reading | Hai cột (điện thoại: tab Bài đọc / Câu hỏi) · tab Câu hỏi | [Làm Reading](../demo/index.html#/ielts/reading/m1t1) · [Reading · tab câu hỏi (điện thoại)](../demo/index.html#/ielts/reading/m1t1?tab=questions&flag=1) | chạm đoạn → Tô sáng · Giải thích · Tra từ |
|  | Chọn đoạn · giải thích đoạn | [Reading · chọn đoạn (tô sáng, giải thích)](../demo/index.html#/ielts/reading/m1t1?sel=B) · [Reading · giải thích đoạn](../demo/index.html#/ielts/reading/m1t1?sel=C&expl=C) | Giải thích gọi nội dung mẫu; Tra từ → Lưu vào ôn từ vựng |
|  | Passage 2 (ghép tiêu đề, Yes/No/Not Given) · Passage 3 · hết giờ | [Reading · luyện Passage 2 (ghép tiêu đề)](../demo/index.html#/ielts/reading/m1t1?parts=2&feedback=instant&tab=questions) · [Reading · Passage 3](../demo/index.html#/ielts/reading/m1t1?parts=3&feedback=end&tab=questions) · [Reading · hết giờ](../demo/index.html#/ielts/reading/m1t1?time=out) | 14 dạng câu mẫu: chọn chữ, chọn 1/2 đáp án, điền, ghép |
| F5 Kết quả | Cả đề Listening · luyện phần Reading · đã xem đáp án trước · cả đề Reading | [Kết quả cả đề · Listening](../demo/index.html#/ielts/listening/m1t1/result?attempt=a1) · [Kết quả luyện phần · Reading](../demo/index.html#/ielts/reading/m1t1/result?attempt=a2) · [Kết quả · đã xem đáp án trước](../demo/index.html#/ielts/listening/m1t1/result?attempt=a3) · [Kết quả cả đề · Reading](../demo/index.html#/ielts/reading/m1t1/result?attempt=a4) | band + CEFR + XP, điểm từng phần, Việc nên làm tiếp (Làm ngay, Để mai, Hỏi Gia sư AI, Nhật ký lỗi), xem lại câu (lọc Sai, Vì sao, Chỉ chỗ đáp án) |
|  | Không tìm thấy · đang tải · lỗi tải | [Kết quả · không tìm thấy](../demo/index.html#/ielts/reading/m1t1/result?attempt=zz) · [Kết quả · đang tải](../demo/index.html#/ielts/reading/m1t1/result?attempt=a4&state=loading) · [Kết quả · lỗi tải](../demo/index.html#/ielts/reading/m1t1/result?attempt=a4&state=error) | Về danh sách đề; Thử lại |
| F6 Chế độ thi | Chọn (có / không có bài dở) · làm Listening · làm Reading · hộp nộp phần thi · màn chờ | [Chế độ thi · chọn](../demo/index.html#/ielts/exam) · [Chế độ thi · chọn (không có bài dở)](../demo/index.html#/ielts/exam?fresh=1) · [Chế độ thi · làm Listening](../demo/index.html#/ielts/exam/run/e1?part=L) · [Chế độ thi · làm Reading](../demo/index.html#/ielts/exam/run/e1) · [Chế độ thi · hộp nộp phần thi](../demo/index.html#/ielts/exam/run/e1?ask=submit) · [Chế độ thi · màn chờ](../demo/index.html#/ielts/exam/run/e1?wait=1) | đổi bộ đề, tổ hợp (Viết/Nói khoá "Sắp có"); Bắt đầu thi → nộp → màn chờ → Reading → kết quả |
|  | Kết quả một phần · đủ 4 phần (có band tổng) | [Chế độ thi · kết quả (một phần)](../demo/index.html#/ielts/exam/run/e1/review) · [Chế độ thi · kết quả (đủ 4 phần)](../demo/index.html#/ielts/exam/run/e1/review?full=1) | Luyện Reading · Xem lại đáp án · Thi đề khác |
| F7 Nhật ký lỗi | Câu sai (điểm mất ở đâu) · bản đồ paraphrase · trống · đang tải · lỗi tải | [Nhật ký lỗi · câu sai](../demo/index.html#/ielts/error-log) · [Nhật ký lỗi · bản đồ paraphrase](../demo/index.html#/ielts/error-log?tab=map) · [Nhật ký lỗi · trống](../demo/index.html#/ielts/error-log?empty=1) · [Nhật ký lỗi · đang tải](../demo/index.html#/ielts/error-log?state=loading) · [Nhật ký lỗi · lỗi tải](../demo/index.html#/ielts/error-log?state=error) | Đổi lý do (bỏ nhãn tự động), lọc kỹ năng/lý do, phân trang, Lưu vào ôn từ vựng; tab Viết & Nói mở màn Lỗi lặp của S4 |
| F8 Máy tính band | Band tổng · Listening · Reading (Academic/General) · Writing · Speaking | [Máy tính · Band tổng](../demo/index.html#/ielts/tools/band-total) · [Band tổng · có kết quả](../demo/index.html#/ielts/tools/band-total?l=7&r=6.5&w=6&s=6.5) · [Máy tính · Listening 30/40](../demo/index.html#/ielts/tools/band-listening?raw=30) · [Máy tính · Reading General 30/40](../demo/index.html#/ielts/tools/band-reading?raw=30&mod=general) · [Máy tính · Writing](../demo/index.html#/ielts/tools/band-writing?t1=6&t2=7) · [Máy tính · Speaking thiếu ô](../demo/index.html#/ielts/tools/band-speaking?fc=6&lr=6.5&gra=6) | kết quả hiện ngay khi nhập; Đặt lại; Cách tính; Hỏi đáp |
|  | Nhập sai (ngoài 0–40) | [Máy tính · Reading nhập sai](../demo/index.html#/ielts/tools/band-reading?raw=45) | báo lỗi ngay dưới ô |

Cách xem trước trạng thái bằng tham số link: `?state=loading|error` (tải, lỗi), `?time=low|crit|out` (còn < 5 phút, < 1 phút, hết giờ), `?empty=1` (trống), `?scope=…`, `?ask=submit|exit`, `?grid=1` (hộp thoại), `?big=1` (đề 120 câu), `?raw=30`, `?l=7&r=6.5…` (điền sẵn máy tính band).

## Kết nối với phân hệ khác

- **S4:** tab Writing/Speaking của Đề thi thử dẫn tới `#/ielts/writing`, `#/ielts/speaking` (S2 trả `null` cho `?tab=writing|speaking` để S4 chuyển trang); tab "Viết & Nói" của Nhật ký lỗi dẫn tới `#/ielts/mistakes`.
- **S6:** trang Công cụ do S6 giữ; S2 vẽ 5 trang `#/ielts/tools/band-total|band-listening|band-reading|band-writing|band-speaking`. Nút "Hỏi Gia sư AI" ở kết quả mở panel ngữ cảnh bằng `EP.tutorOpen('result')`.
- **S5:** "Để mai" ở kết quả báo đã thêm vào kế hoạch; Lịch sử mục "Đầu vào" có 1 bài mẫu, "Xem lại" về Tổng quan.
- **Khung chung:** màn làm bài dùng `A.ui.examFrame` (đồng hồ, tab Part/Passage, thanh số câu); Chế độ thi dùng bản `exam` (header tím, không menu).

## Đã tự chốt

1. **Thanh số câu:** dùng hàng chuyển câu của khung chung (cuộn ngang, câu xong tô xanh, cờ gạch cam) thay cho thanh đáy chia theo phần của F2. Đề 120 câu vẫn gọn vì hàng cuộn tới câu đang làm; thêm nút **Đã đánh dấu N** và **Xem tất cả** ở đầu phần câu hỏi (bảng tất cả chia theo phần). Bài luyện 1–2 phần có thanh tiến độ + hàng ô số thật của phần đó (số câu không liền từ 1).
2. **Chế độ thi:** tổ hợp có Viết/Nói vẫn khoá "Sắp có" (F6 chỉ mở khi S4 chạy trong app thật); chỉ chạy được Nghe + Đọc.
3. **Reading:** nút Giải thích và Tra từ hoạt động (vì đã có Gia sư AI ở S6) thay vì "Sắp có" của F3; tắt trong Chế độ thi.
4. **Đồng hồ** đứng yên ở giá trị mẫu (24:18, 46:05…) để ảnh chụp giống nhau; hết giờ là hộp 1 nút.
5. **Hộp thoại mở bằng link** (scope, redo, ask, grid, time=out) để chụp ảnh và gửi link; đóng hộp xoá tham số đó.
6. **Nhật ký lỗi:** bỏ tab kỹ năng Writing/Speaking vì đã có tab "Viết & Nói"; còn Tất cả · Reading · Listening.
7. **Máy tính band:** tách mỗi máy 1 trang (có Cách tính + Hỏi đáp) thay vì 5 thẻ trong Công cụ; có dải chuyển nhanh giữa 5 máy.
8. **Kết quả:** thêm khối "Việc nên làm tiếp" gom Làm lại phần thấp nhất, Luyện dạng yếu, Nhật ký lỗi (F5 đang rải ở 2 thẻ).
9. **Lưu trên máy** (xoá bằng "Đặt lại dữ liệu mẫu"): bài làm dở, Academic/General, bộ đề + tổ hợp thi, lý do đã đổi, cặp paraphrase đã lưu.
10. Tên các bài: bỏ chữ kỹ thuật (không số sprint, không tên file); từ IELTS (Part, Passage, Reading, True/False/Not Given) giữ tiếng Anh.

## Ảnh

Ảnh mỗi màn × 3 cỡ × sáng/tối nằm ở [screenshots](../screenshots/); repo chỉ giữ 24 màn tiêu biểu (mỗi màn 6 ảnh). Chụp lại toàn bộ 61 màn: `node tools/mockup-shots.mjs --module s2-tests`.

| Màn | Máy tính | Tablet | Điện thoại | Tối (máy tính) | Tối (điện thoại) |
| --- | --- | --- | --- | --- | --- |
| 01-de-thi-thu-reading | [Máy tính](../screenshots/s2-tests-01-de-thi-thu-reading-desktop-light.png) | [Tablet](../screenshots/s2-tests-01-de-thi-thu-reading-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-01-de-thi-thu-reading-mobile-light.png) | [tối](../screenshots/s2-tests-01-de-thi-thu-reading-desktop-dark.png) | [tối](../screenshots/s2-tests-01-de-thi-thu-reading-mobile-dark.png) |
| 02-de-thi-thu-listening | [Máy tính](../screenshots/s2-tests-02-de-thi-thu-listening-desktop-light.png) | [Tablet](../screenshots/s2-tests-02-de-thi-thu-listening-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-02-de-thi-thu-listening-mobile-light.png) | [tối](../screenshots/s2-tests-02-de-thi-thu-listening-desktop-dark.png) | [tối](../screenshots/s2-tests-02-de-thi-thu-listening-mobile-dark.png) |
| 03-hop-chon-pham-vi-ca-de | [Máy tính](../screenshots/s2-tests-03-hop-chon-pham-vi-ca-de-desktop-light.png) | [Tablet](../screenshots/s2-tests-03-hop-chon-pham-vi-ca-de-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-03-hop-chon-pham-vi-ca-de-mobile-light.png) | [tối](../screenshots/s2-tests-03-hop-chon-pham-vi-ca-de-desktop-dark.png) | [tối](../screenshots/s2-tests-03-hop-chon-pham-vi-ca-de-mobile-dark.png) |
| 09-lich-su | [Máy tính](../screenshots/s2-tests-09-lich-su-desktop-light.png) | [Tablet](../screenshots/s2-tests-09-lich-su-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-09-lich-su-mobile-light.png) | [tối](../screenshots/s2-tests-09-lich-su-desktop-dark.png) | [tối](../screenshots/s2-tests-09-lich-su-mobile-dark.png) |
| 14-lam-listening-ca-de | [Máy tính](../screenshots/s2-tests-14-lam-listening-ca-de-desktop-light.png) | [Tablet](../screenshots/s2-tests-14-lam-listening-ca-de-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-14-lam-listening-ca-de-mobile-light.png) | [tối](../screenshots/s2-tests-14-lam-listening-ca-de-desktop-dark.png) | [tối](../screenshots/s2-tests-14-lam-listening-ca-de-mobile-dark.png) |
| 15-luyen-1-part-kiem-tra-ngay | [Máy tính](../screenshots/s2-tests-15-luyen-1-part-kiem-tra-ngay-desktop-light.png) | [Tablet](../screenshots/s2-tests-15-luyen-1-part-kiem-tra-ngay-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-15-luyen-1-part-kiem-tra-ngay-mobile-light.png) | [tối](../screenshots/s2-tests-15-luyen-1-part-kiem-tra-ngay-desktop-dark.png) | [tối](../screenshots/s2-tests-15-luyen-1-part-kiem-tra-ngay-mobile-dark.png) |
| 19-listening-het-gio | [Máy tính](../screenshots/s2-tests-19-listening-het-gio-desktop-light.png) | [Tablet](../screenshots/s2-tests-19-listening-het-gio-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-19-listening-het-gio-mobile-light.png) | [tối](../screenshots/s2-tests-19-listening-het-gio-desktop-dark.png) | [tối](../screenshots/s2-tests-19-listening-het-gio-mobile-dark.png) |
| 20-hop-nop-thieu-cau | [Máy tính](../screenshots/s2-tests-20-hop-nop-thieu-cau-desktop-light.png) | [Tablet](../screenshots/s2-tests-20-hop-nop-thieu-cau-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-20-hop-nop-thieu-cau-mobile-light.png) | [tối](../screenshots/s2-tests-20-hop-nop-thieu-cau-desktop-dark.png) | [tối](../screenshots/s2-tests-20-hop-nop-thieu-cau-mobile-dark.png) |
| 23-thanh-so-cau-de-120-cau | [Máy tính](../screenshots/s2-tests-23-thanh-so-cau-de-120-cau-desktop-light.png) | [Tablet](../screenshots/s2-tests-23-thanh-so-cau-de-120-cau-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-23-thanh-so-cau-de-120-cau-mobile-light.png) | [tối](../screenshots/s2-tests-23-thanh-so-cau-de-120-cau-desktop-dark.png) | [tối](../screenshots/s2-tests-23-thanh-so-cau-de-120-cau-mobile-dark.png) |
| 28-lam-reading | [Máy tính](../screenshots/s2-tests-28-lam-reading-desktop-light.png) | [Tablet](../screenshots/s2-tests-28-lam-reading-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-28-lam-reading-mobile-light.png) | [tối](../screenshots/s2-tests-28-lam-reading-desktop-dark.png) | [tối](../screenshots/s2-tests-28-lam-reading-mobile-dark.png) |
| 29-reading-tab-cau-hoi-dien-thoai | [Máy tính](../screenshots/s2-tests-29-reading-tab-cau-hoi-dien-thoai-desktop-light.png) | [Tablet](../screenshots/s2-tests-29-reading-tab-cau-hoi-dien-thoai-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-29-reading-tab-cau-hoi-dien-thoai-mobile-light.png) | [tối](../screenshots/s2-tests-29-reading-tab-cau-hoi-dien-thoai-desktop-dark.png) | [tối](../screenshots/s2-tests-29-reading-tab-cau-hoi-dien-thoai-mobile-dark.png) |
| 30-reading-chon-doan-to-sang-giai-thich | [Máy tính](../screenshots/s2-tests-30-reading-chon-doan-to-sang-giai-thich-desktop-light.png) | [Tablet](../screenshots/s2-tests-30-reading-chon-doan-to-sang-giai-thich-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-30-reading-chon-doan-to-sang-giai-thich-mobile-light.png) | [tối](../screenshots/s2-tests-30-reading-chon-doan-to-sang-giai-thich-desktop-dark.png) | [tối](../screenshots/s2-tests-30-reading-chon-doan-to-sang-giai-thich-mobile-dark.png) |
| 32-reading-luyen-passage-2-ghep-tieu-de | [Máy tính](../screenshots/s2-tests-32-reading-luyen-passage-2-ghep-tieu-de-desktop-light.png) | [Tablet](../screenshots/s2-tests-32-reading-luyen-passage-2-ghep-tieu-de-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-32-reading-luyen-passage-2-ghep-tieu-de-mobile-light.png) | [tối](../screenshots/s2-tests-32-reading-luyen-passage-2-ghep-tieu-de-desktop-dark.png) | [tối](../screenshots/s2-tests-32-reading-luyen-passage-2-ghep-tieu-de-mobile-dark.png) |
| 35-ket-qua-ca-de-listening | [Máy tính](../screenshots/s2-tests-35-ket-qua-ca-de-listening-desktop-light.png) | [Tablet](../screenshots/s2-tests-35-ket-qua-ca-de-listening-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-35-ket-qua-ca-de-listening-mobile-light.png) | [tối](../screenshots/s2-tests-35-ket-qua-ca-de-listening-desktop-dark.png) | [tối](../screenshots/s2-tests-35-ket-qua-ca-de-listening-mobile-dark.png) |
| 36-ket-qua-luyen-phan-reading | [Máy tính](../screenshots/s2-tests-36-ket-qua-luyen-phan-reading-desktop-light.png) | [Tablet](../screenshots/s2-tests-36-ket-qua-luyen-phan-reading-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-36-ket-qua-luyen-phan-reading-mobile-light.png) | [tối](../screenshots/s2-tests-36-ket-qua-luyen-phan-reading-desktop-dark.png) | [tối](../screenshots/s2-tests-36-ket-qua-luyen-phan-reading-mobile-dark.png) |
| 38-ket-qua-ca-de-reading | [Máy tính](../screenshots/s2-tests-38-ket-qua-ca-de-reading-desktop-light.png) | [Tablet](../screenshots/s2-tests-38-ket-qua-ca-de-reading-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-38-ket-qua-ca-de-reading-mobile-light.png) | [tối](../screenshots/s2-tests-38-ket-qua-ca-de-reading-desktop-dark.png) | [tối](../screenshots/s2-tests-38-ket-qua-ca-de-reading-mobile-dark.png) |
| 42-che-do-thi-chon | [Máy tính](../screenshots/s2-tests-42-che-do-thi-chon-desktop-light.png) | [Tablet](../screenshots/s2-tests-42-che-do-thi-chon-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-42-che-do-thi-chon-mobile-light.png) | [tối](../screenshots/s2-tests-42-che-do-thi-chon-desktop-dark.png) | [tối](../screenshots/s2-tests-42-che-do-thi-chon-mobile-dark.png) |
| 45-che-do-thi-lam-reading | [Máy tính](../screenshots/s2-tests-45-che-do-thi-lam-reading-desktop-light.png) | [Tablet](../screenshots/s2-tests-45-che-do-thi-lam-reading-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-45-che-do-thi-lam-reading-mobile-light.png) | [tối](../screenshots/s2-tests-45-che-do-thi-lam-reading-desktop-dark.png) | [tối](../screenshots/s2-tests-45-che-do-thi-lam-reading-mobile-dark.png) |
| 47-che-do-thi-man-cho | [Máy tính](../screenshots/s2-tests-47-che-do-thi-man-cho-desktop-light.png) | [Tablet](../screenshots/s2-tests-47-che-do-thi-man-cho-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-47-che-do-thi-man-cho-mobile-light.png) | [tối](../screenshots/s2-tests-47-che-do-thi-man-cho-desktop-dark.png) | [tối](../screenshots/s2-tests-47-che-do-thi-man-cho-mobile-dark.png) |
| 49-che-do-thi-ket-qua-du-4-phan | [Máy tính](../screenshots/s2-tests-49-che-do-thi-ket-qua-du-4-phan-desktop-light.png) | [Tablet](../screenshots/s2-tests-49-che-do-thi-ket-qua-du-4-phan-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-49-che-do-thi-ket-qua-du-4-phan-mobile-light.png) | [tối](../screenshots/s2-tests-49-che-do-thi-ket-qua-du-4-phan-desktop-dark.png) | [tối](../screenshots/s2-tests-49-che-do-thi-ket-qua-du-4-phan-mobile-dark.png) |
| 50-nhat-ky-loi-cau-sai | [Máy tính](../screenshots/s2-tests-50-nhat-ky-loi-cau-sai-desktop-light.png) | [Tablet](../screenshots/s2-tests-50-nhat-ky-loi-cau-sai-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-50-nhat-ky-loi-cau-sai-mobile-light.png) | [tối](../screenshots/s2-tests-50-nhat-ky-loi-cau-sai-desktop-dark.png) | [tối](../screenshots/s2-tests-50-nhat-ky-loi-cau-sai-mobile-dark.png) |
| 51-nhat-ky-loi-ban-do-paraphrase | [Máy tính](../screenshots/s2-tests-51-nhat-ky-loi-ban-do-paraphrase-desktop-light.png) | [Tablet](../screenshots/s2-tests-51-nhat-ky-loi-ban-do-paraphrase-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-51-nhat-ky-loi-ban-do-paraphrase-mobile-light.png) | [tối](../screenshots/s2-tests-51-nhat-ky-loi-ban-do-paraphrase-desktop-dark.png) | [tối](../screenshots/s2-tests-51-nhat-ky-loi-ban-do-paraphrase-mobile-dark.png) |
| 55-may-tinh-band-tong | [Máy tính](../screenshots/s2-tests-55-may-tinh-band-tong-desktop-light.png) | [Tablet](../screenshots/s2-tests-55-may-tinh-band-tong-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-55-may-tinh-band-tong-mobile-light.png) | [tối](../screenshots/s2-tests-55-may-tinh-band-tong-desktop-dark.png) | [tối](../screenshots/s2-tests-55-may-tinh-band-tong-mobile-dark.png) |
| 58-may-tinh-reading-general-30-40 | [Máy tính](../screenshots/s2-tests-58-may-tinh-reading-general-30-40-desktop-light.png) | [Tablet](../screenshots/s2-tests-58-may-tinh-reading-general-30-40-tablet-light.png) | [Điện thoại](../screenshots/s2-tests-58-may-tinh-reading-general-30-40-mobile-light.png) | [tối](../screenshots/s2-tests-58-may-tinh-reading-general-30-40-desktop-dark.png) | [tối](../screenshots/s2-tests-58-may-tinh-reading-general-30-40-mobile-dark.png) |

## Chạy thật (mockup-real)

- 5 đề thật từ `data/tests.js`: Listening L1–L2, Reading Academic R1–R2, Reading General R3. Id cũ trong link (`cam15-t2`…) chọn đề thật theo kỹ năng; riêng `m1t1` giữ đề mẫu cũ cho các màn chụp ảnh.
- Mọi loại câu có trong dữ liệu đều vẽ được: điền từ (note/sentence/summary/short answer, có đáp án thay thế), chọn 1 hoặc 2 đáp án, ghép (kèm hộp lựa chọn A–F, i–viii), True/False/Not Given, Yes/No/Not Given.
- Đồng hồ thật (engine.timer): cả đề Listening 32 phút, Reading 60 phút; luyện phần 8 / 20 phút mỗi phần. Hết giờ tự nộp. Thoát giữa chừng lưu nháp (đáp án + giờ còn lại) và "Tiếp tục" ở danh sách.
- Nghe: đề mẫu chưa có file audio nên trình duyệt đọc lời thoại (mỗi người nói một giọng). Luyện: nghe lại không giới hạn. Chế độ thi: mỗi Part phát 1 lần, không dừng.
- Nộp → chấm theo `data/tests` → band (`score.band`; Reading General dùng bảng General) → `progress.done` (XP: luyện L 10 / R 15, cả đề L 40 / R 55; làm lại không cộng lần 2). Xem lại từng câu: đáp án, lời giải tiếng Việt, đoạn chứa đáp án.
- Band dưới hàng thấp nhất (**theo web**, [F4](../../sprint-2/F4-scoring.md)): bảng web dừng ở hàng thấp nhất có trong bảng công khai; điểm thấp hơn là **sàn**, ở Kết quả, Chế độ thi và Máy tính band hiện "≤ 3.5" (Listening, < 10 câu), "≤ 3.0" (Reading Academic < 8, General < 12). Bảng `engine.js` kéo tới 0 và huy hiệu `UI.band` ghi "< 4.0" dưới 4 — chỉ là đơn giản hoá của mockup; code làm theo web.
- Lịch sử và Nhật ký lỗi chỉ gồm bài bạn làm. Vào từ Đường học (`from=road`): màn kết quả có nút "Về Lộ trình".
- Kiểm: `node tools/demo-flow-tests.mjs`.

<!-- screens:begin (generated by tools/mockup-screens-doc.mjs) -->

## Danh sách route (khớp `EP.screens`)

| Route | Mô tả | Module |
| --- | --- | --- |
| `#/ielts/mock-tests` | Đề thi thử · Reading | s2-tests |
| `#/ielts/mock-tests?tab=listening` | Đề thi thử · Listening | s2-tests |
| `#/ielts/mock-tests?tab=listening&scope=m1t1` | Hộp chọn phạm vi · cả đề | s2-tests |
| `#/ielts/mock-tests?tab=listening&scope=m1t1&mode=parts` | Hộp chọn phạm vi · luyện từng phần | s2-tests |
| `#/ielts/mock-tests?redo=1` | Hộp làm lại | s2-tests |
| `#/ielts/mock-tests?view=topic` | Theo chủ đề | s2-tests |
| `#/ielts/mock-tests?view=type` | Theo dạng đề · Reading | s2-tests |
| `#/ielts/mock-tests?view=type&tab=listening` | Theo dạng đề · Listening | s2-tests |
| `#/ielts/mock-tests?view=history` | Lịch sử | s2-tests |
| `#/ielts/mock-tests?view=history&empty=1` | Lịch sử · trống | s2-tests |
| `#/ielts/mock-tests?state=loading` | Danh sách · đang tải | s2-tests |
| `#/ielts/mock-tests?state=error` | Danh sách · lỗi tải | s2-tests |
| `#/ielts/mock-tests?empty=1` | Danh sách · không có đề | s2-tests |
| `#/ielts/listening/m1t1` | Làm Listening · cả đề | s2-tests |
| `#/ielts/listening/m1t1?parts=1&feedback=instant` | Luyện 1 Part · kiểm tra ngay | s2-tests |
| `#/ielts/listening/m1t1?parts=2&feedback=end&script=0` | Luyện Part 2 · thanh số riêng | s2-tests |
| `#/ielts/listening/m1t1?time=low` | Listening · còn dưới 5 phút | s2-tests |
| `#/ielts/listening/m1t1?time=crit` | Listening · còn dưới 1 phút | s2-tests |
| `#/ielts/listening/m1t1?time=out` | Listening · hết giờ | s2-tests |
| `#/ielts/listening/m1t1?ask=submit` | Hộp nộp thiếu câu | s2-tests |
| `#/ielts/listening/m1t1?ask=exit` | Hộp thoát giữa chừng | s2-tests |
| `#/ielts/listening/m1t1?grid=1` | Bảng xem tất cả câu | s2-tests |
| `#/ielts/listening/m1t1?big=1` | Thanh số câu · đề 120 câu | s2-tests |
| `#/ielts/listening/m1t1?big=1&grid=1` | Bảng tất cả · đề 120 câu | s2-tests |
| `#/ielts/listening/m1t1?note=1` | Listening · có ghi chú | s2-tests |
| `#/ielts/listening/m1t1?state=loading` | Làm bài · đang tải | s2-tests |
| `#/ielts/listening/m1t1?state=error` | Làm bài · lỗi tải đề | s2-tests |
| `#/ielts/reading/m1t1` | Làm Reading | s2-tests |
| `#/ielts/reading/m1t1?tab=questions&flag=1` | Reading · tab câu hỏi (điện thoại) | s2-tests |
| `#/ielts/reading/m1t1?sel=B` | Reading · chọn đoạn (tô sáng, giải thích) | s2-tests |
| `#/ielts/reading/m1t1?sel=C&expl=C` | Reading · giải thích đoạn | s2-tests |
| `#/ielts/reading/m1t1?parts=2&feedback=instant&tab=questions` | Reading · luyện Passage 2 (ghép tiêu đề) | s2-tests |
| `#/ielts/reading/m1t1?parts=3&feedback=end&tab=questions` | Reading · Passage 3 | s2-tests |
| `#/ielts/reading/m1t1?time=out` | Reading · hết giờ | s2-tests |
| `#/ielts/listening/m1t1/result?attempt=a1` | Kết quả cả đề · Listening | s2-tests |
| `#/ielts/reading/m1t1/result?attempt=a2` | Kết quả luyện phần · Reading | s2-tests |
| `#/ielts/listening/m1t1/result?attempt=a3` | Kết quả · đã xem đáp án trước | s2-tests |
| `#/ielts/reading/m1t1/result?attempt=a4` | Kết quả cả đề · Reading | s2-tests |
| `#/ielts/reading/m1t1/result?attempt=zz` | Kết quả · không tìm thấy | s2-tests |
| `#/ielts/reading/m1t1/result?attempt=a4&state=loading` | Kết quả · đang tải | s2-tests |
| `#/ielts/reading/m1t1/result?attempt=a4&state=error` | Kết quả · lỗi tải | s2-tests |
| `#/ielts/exam` | Chế độ thi · chọn | s2-tests |
| `#/ielts/exam?fresh=1` | Chế độ thi · chọn (không có bài dở) | s2-tests |
| `#/ielts/exam/run/e1?part=L` | Chế độ thi · làm Listening | s2-tests |
| `#/ielts/exam/run/e1` | Chế độ thi · làm Reading | s2-tests |
| `#/ielts/exam/run/e1?ask=submit` | Chế độ thi · hộp nộp phần thi | s2-tests |
| `#/ielts/exam/run/e1?wait=1` | Chế độ thi · màn chờ | s2-tests |
| `#/ielts/exam/run/e1/review` | Chế độ thi · kết quả (một phần) | s2-tests |
| `#/ielts/exam/run/e1/review?full=1` | Chế độ thi · kết quả (đủ 4 phần) | s2-tests |
| `#/ielts/error-log` | Nhật ký lỗi · câu sai | s2-tests |
| `#/ielts/error-log?tab=map` | Nhật ký lỗi · bản đồ paraphrase | s2-tests |
| `#/ielts/error-log?empty=1` | Nhật ký lỗi · trống | s2-tests |
| `#/ielts/error-log?state=loading` | Nhật ký lỗi · đang tải | s2-tests |
| `#/ielts/error-log?state=error` | Nhật ký lỗi · lỗi tải | s2-tests |
| `#/ielts/tools/band-total` | Máy tính · Band tổng | s2-tests |
| `#/ielts/tools/band-total?l=7&r=6.5&w=6&s=6.5` | Band tổng · có kết quả | s2-tests |
| `#/ielts/tools/band-listening?raw=30` | Máy tính · Listening 30/40 | s2-tests |
| `#/ielts/tools/band-reading?raw=30&mod=general` | Máy tính · Reading General 30/40 | s2-tests |
| `#/ielts/tools/band-reading?raw=45` | Máy tính · Reading nhập sai | s2-tests |
| `#/ielts/tools/band-writing?t1=6&t2=7` | Máy tính · Writing | s2-tests |
| `#/ielts/tools/band-speaking?fc=6&lr=6.5&gra=6` | Máy tính · Speaking thiếu ô | s2-tests |

<!-- screens:end -->
