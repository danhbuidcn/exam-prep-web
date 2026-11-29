# Mockup S4 · Viết & Nói

Phân hệ `s4-write-speak`: [demo](../demo/index.html) · code [s4-write-speak.js](../demo/js/screens/s4-write-speak.js) + [s4-write-speak.css](../demo/css/s4-write-speak.css). Spec: [Sprint 4](../../sprint-4/index.md) (F1–F9). Demo cũ của sprint (`sprint-4/design/demo`) đã chuyển sang khung chung.

Mở demo, chọn nhóm **S4 · Viết & Nói** ở ô "Màn" để thấy 67 màn; hoặc dùng link `#/ielts/...` bên dưới. Mọi màn có 3 cỡ (390 / 768 / 1440) × sáng/tối, 0 tràn ngang, 0 lỗi console (`node tools/mockup-shots.mjs --module s4-write-speak`). AI chấm, ghi âm, nhận giọng là mô phỏng (kết quả mẫu cố định).

## Bảng màn

| Chức năng | Màn | Link | Chạy được khi bấm |
| --- | --- | --- | --- |
| F1 Chọn đề | Viết · Theo chủ đề (lọc chủ đề, Academic/General, Đề ngẫu nhiên) | [writing](../demo/index.html#/ielts/writing) | chip chủ đề, đổi Academic/General, thẻ đề → hộp phạm vi |
| | Hộp phạm vi (tick Task 1 / Task 2, đề đầy đủ hay luyện 1 phần) | [pick](../demo/index.html#/ielts/writing?pick=w1) | bỏ tick cả hai → nút Bắt đầu tắt, báo "Chọn ít nhất 1 task" |
| | Theo dạng (Task 1, Task 2) | [by=type](../demo/index.html#/ielts/writing?by=type) | "Luyện một đề mới" của từng dạng |
| | Nói · danh sách + hộp phạm vi Part 1–3 | [speaking](../demo/index.html#/ielts/speaking) · [pick](../demo/index.html#/ielts/speaking?pick=s1) | tick Part, Bắt đầu |
| | Rỗng · hết lượt AI | [rỗng](../demo/index.html#/ielts/writing?empty=1) · [hết lượt](../demo/index.html#/ielts/writing?quota=0) | Xoá bộ lọc; vẫn làm và nộp được |
| F2 Màn Viết | Task 1 biểu đồ · Map · Thư (General) · Task 2 | [t1](../demo/index.html#/ielts/writing/w1?task=1) · [map](../demo/index.html#/ielts/writing/w2?task=1) · [thư](../demo/index.html#/ielts/writing/w3?task=1) · [t2](../demo/index.html#/ielts/writing/w1?task=2) | gõ → đếm từ thật, tự lưu nháp |
| | Cả đề (tab Task 1 / Task 2) | [w1](../demo/index.html#/ielts/writing/w1) | đổi tab giữ chữ đã viết |
| | Còn 5 phút · hết giờ (luyện) · dưới số từ tối thiểu · mất mạng | [low](../demo/index.html#/ielts/writing/w1?time=low) · [over](../demo/index.html#/ielts/writing/w1?task=1&time=over) · [short](../demo/index.html#/ielts/writing/w1?task=2&short=1) · [offline](../demo/index.html#/ielts/writing/w1?offline=1) | đồng hồ đổi màu, đếm âm khi hết giờ |
| | Nộp khi task còn trống · thoát lưu nháp | [submit](../demo/index.html#/ielts/writing/w1?submit=1) · [exit](../demo/index.html#/ielts/writing/w1?exit=1) | Vẫn nộp → kết quả cả đề |
| F3 Kết quả Viết | Xong: band, 4 ô điểm, mạnh nhất, tập trung tiếp theo, 4 tiêu chí (mở từng tiêu chí), hướng tới band cao hơn | [f1](../demo/index.html#/ielts/feedback/writing/f1) | mở/đóng tiêu chí |
| | Phản hồi chi tiết: Bản gốc · Nhận xét (gạch lỗi theo tiêu chí) · Viết lại band +1 · Dàn ý · Bài mẫu band 9 | [grammar](../demo/index.html#/ielts/feedback/writing/f1?tab=grammar) · [model](../demo/index.html#/ielts/feedback/writing/f1?view=model) | đổi tiêu chí / chế độ xem |
| | Đang chấm · hết lượt · chưa có khoá AI · chấm lỗi · quá ngắn · cả đề band chung | [f2](../demo/index.html#/ielts/feedback/writing/f2) · [f3](../demo/index.html#/ielts/feedback/writing/f3) · [f4](../demo/index.html#/ielts/feedback/writing/f4) · [f5](../demo/index.html#/ielts/feedback/writing/f5) · [f6](../demo/index.html#/ielts/feedback/writing/f6) · [f7](../demo/index.html#/ielts/feedback/writing/f7) | Thử lại, Xem lỗi |
| F4 Màn Nói | Xin quyền micro · micro bị chặn (hướng dẫn mở lại) | [ask](../demo/index.html#/ielts/speaking/s1?mic=ask) · [denied](../demo/index.html#/ielts/speaking/s1?mic=denied) | Cho phép → vào Part |
| | Part 1 · Part 2 (chuẩn bị 1 phút, đang nói, đã ghi) · Part 3 | [p1](../demo/index.html#/ielts/speaking/s1?parts=1) · [p2](../demo/index.html#/ielts/speaking/s1?parts=2) · [rec](../demo/index.html#/ielts/speaking/s1?parts=2&rec=1) · [done](../demo/index.html#/ielts/speaking/s1?parts=2&rec=done) · [p3](../demo/index.html#/ielts/speaking/s1?parts=3) | Bắt đầu ghi → Dừng → Ghi lại / Phần tiếp theo; Bỏ qua câu |
| | Không nghe thấy giọng · tải lên lỗi · giọng giám khảo lỗi · thoát có "Tiếp tục" | [silent](../demo/index.html#/ielts/speaking/s1?parts=1&silent=1) · [upload](../demo/index.html#/ielts/speaking/s1?parts=1&upload=err) · [tts](../demo/index.html#/ielts/speaking/s1?parts=1&tts=err) · [exit](../demo/index.html#/ielts/speaking/s1?exit=1) | Thử tải lại |
| F5 Kết quả Nói | Xong: band, 4 tiêu chí, Fluency (nhịp nói, từ nối, từ đệm), Pronunciation (IPA), Grammar (lỗi theo câu), không lỗi | [g1](../demo/index.html#/ielts/feedback/speaking/g1) · [fluency](../demo/index.html#/ielts/feedback/speaking/g1?tab=fluency) · [pron](../demo/index.html#/ielts/feedback/speaking/g1?tab=pron) · [grammar](../demo/index.html#/ielts/feedback/speaking/g1?tab=grammar) · [sạch](../demo/index.html#/ielts/feedback/speaking/g1?tab=grammar&clean=1) | đổi Part, tiêu chí, chế độ xem |
| | Có câu không chấm · chờ nhận giọng · không câu nào đủ chấm · đang chấm · hết lượt · lỗi | [g2](../demo/index.html#/ielts/feedback/speaking/g2) · [g3](../demo/index.html#/ielts/feedback/speaking/g3) · [g4](../demo/index.html#/ielts/feedback/speaking/g4) · [g5](../demo/index.html#/ielts/feedback/speaking/g5) · [g6](../demo/index.html#/ielts/feedback/speaking/g6) · [g7](../demo/index.html#/ielts/feedback/speaking/g7) | Thử lại |
| F6 Viết lại | Thẻ lỗi câu · kết quả kiểm tra · xem đáp án | [card](../demo/index.html#/ielts/feedback/writing/f1?card=1) · [checked](../demo/index.html#/ielts/feedback/writing/f1?card=1&checked=1) · [answer](../demo/index.html#/ielts/feedback/writing/f1?card=1&answer=1) | gõ câu sửa → Kiểm tra → Xem đáp án |
| | Nói lại cả câu · thẻ từ vựng (dùng từ thay thế, lưu từ) · hết lượt AI | [say](../demo/index.html#/ielts/feedback/speaking/g1?card=1&say=1) · [v1](../demo/index.html#/ielts/feedback/writing/f1?card=v1) · [quota](../demo/index.html#/ielts/feedback/writing/f1?card=1&quota=0) | kiểm tra cụm từ thật trong câu |
| F7 Impromptu | Sẵn sàng (Part, chủ đề) · đã quay | [impromptu](../demo/index.html#/ielts/impromptu) · [spin](../demo/index.html#/ielts/impromptu?spin=done) | Quay → đổi chủ đề → Bắt đầu |
| | Quay Part 1 (gợi ý) · Part 2 · Part 3 · cài đặt · lịch sử · lịch sử rỗng | [p1](../demo/index.html#/ielts/impromptu/run?part=1&hint=1) · [p2](../demo/index.html#/ielts/impromptu/run?part=2&hint=1) · [p3](../demo/index.html#/ielts/impromptu/run?part=3) · [set](../demo/index.html#/ielts/impromptu?set=1) · [history](../demo/index.html#/ielts/impromptu/history) · [rỗng](../demo/index.html#/ielts/impromptu/history?empty=1) | Bắt đầu ghi / Dừng, ghi chú, Ẩn gợi ý |
| F8 Nhận xét · Lỗi lặp | Danh sách Nhận xét (Viết + Nói) · rỗng kèm bài mẫu | [feedback](../demo/index.html#/ielts/feedback) · [rỗng](../demo/index.html#/ielts/feedback?empty=1) | thẻ → kết quả tương ứng |
| | Lỗi lặp Viết & Nói (tab của Nhật ký lỗi) · rỗng | [mistakes](../demo/index.html#/ielts/mistakes) · [rỗng](../demo/index.html#/ielts/mistakes?empty=1) | "Luyện ngay" → bài ngữ pháp |
| F9 Viết ngắn | Viết câu · Viết đoạn: trống, đang gõ, đang chấm, nhận xét từng câu, hết lượt AI | [câu](../demo/index.html#/ielts/writing/short?mode=sentence&st=typing&from=road&node=b24m3&s=mid) · [đoạn](../demo/index.html#/ielts/writing/short?mode=paragraph&st=typing&from=road&node=b82m2&s=f9) · [kết quả](../demo/index.html#/ielts/writing/short?mode=sentence&st=result&from=road&node=b24m3&s=mid) | xem mục [F9](#f9--viết-ngắn-s4-short-writing-2026-11-20) |

## Đã tự chốt

Spec thiếu chi tiết → chốt theo [design-system.md](../../design-system.md) và `docs/decisions.md`:

1. **Khung làm bài dùng chung**: màn Viết, Nói, Impromptu dùng `A.ui.examFrame` (toàn màn hình, thanh trên 1 hàng); không còn thanh riêng của demo cũ.
2. **Route**: Viết `/ielts/writing`, Nói `/ielts/speaking` (tab Viết/Nói của Đề thi thử, tab Đọc/Nghe link sang `mock-tests` của S2); kết quả `/ielts/feedback/<writing|speaking>/<id>`; Lỗi lặp `/ielts/mistakes`, S2 có thể nhúng bằng `EP.s4Mistakes(A, q)`.
3. **Điện thoại**: màn Viết xếp đề trên, ô viết dưới và cuộn cả trang (không cuộn trong ô nhỏ), ô viết cao tối thiểu 300px; tab Task/Part nằm hàng riêng.
4. **Không chữ kỹ thuật**: "chờ whisper" thành "Chờ nhận giọng"; "chưa có khoá AI" trỏ tới Cài đặt → Quản trị.
5. **Hết giờ khi luyện** không khoá: đồng hồ đếm âm, vẫn viết và nộp được; chế độ thi (S2) mới khoá.
6. **Im lặng**: dừng ghi trong dưới 2 giây → "Không nghe thấy giọng", không chấm câu đó; câu bỏ qua cũng không chấm.
7. **Điểm thành phần** (Trả lời đúng đề, Từ nối…) chỉ để tham khảo, ghi rõ trên màn; band tổng chỉ lấy từ 4 tiêu chí.
8. **Hết lượt AI**: vẫn làm và nộp, bài vào hàng chờ chấm ngày mai; Viết lại hiện thông báo thay vì ô kiểm tra.
9. **Dữ liệu mẫu cố định**: 1 bài Viết Task 2 (138 từ, band 6.5), 1 lượt Nói 3 part (band 6.0); đề `w1`–`w9`, `s1`.
10. **Gia sư AI** (S6): S4 không tự vẽ panel gia sư; nút nổi của S6 hiện ở màn danh sách/kết quả, ẩn ở màn làm bài toàn màn hình. Đã có nút "Cần trợ giúp?" ở màn Viết và "Hỏi gia sư" ở kết quả Viết/Nói, gọi `EP.tutorOpen('write' | 'speak')` (2026-11-19).
11. **Nút Chấm của S6** (Công cụ) trỏ tới `#/ielts/feedback/writing/f1` và `#/ielts/feedback/speaking/g1`; hai route này có sẵn.

## Ảnh

168 ảnh của 28 màn tiêu biểu (3 cỡ × sáng/tối) trong [screenshots](../screenshots/) (`s4-write-speak-*`). Chụp lại đủ 67 màn: `node tools/mockup-shots.mjs --module s4-write-speak`.

## F9 · Viết ngắn (`s4-short-writing`, 2026-11-20)

Code: [s4-short-writing.js](../demo/js/screens/s4-short-writing.js) + [s4-short-writing.css](../demo/css/s4-short-writing.css) (ô viết dùng lại class màn Viết F2). Spec: [F9](../../sprint-4/F9-short-writing.md). Route `/ielts/writing/short?mode=sentence|paragraph`, mở từ Đường học (Nền tảng: Viết câu chặng 3–7, Viết đoạn chặng 8–12). Chọn nhóm **S4 · Viết ngắn** ở ô "Màn": 8 màn × 3 cỡ × sáng/tối = 48 ảnh, 0 tràn ngang, 0 lỗi console (`node tools/mockup-shots.mjs --module s4-short-writing`).

Tham số: `st=empty|typing|grading|result|quota` (không có `st` = viết tự do) · `ai=0` (nộp → hết lượt) · `from=road&node=<mục>&s=<kịch bản>`. Vòng bấm: [Bước 24](../demo/index.html#/ielts/plan?s=mid&sheet=cur) → Viết câu → gõ → Nộp → đang chấm → kết quả → Về Lộ trình (mục ✓, toast).

| # | Màn | Demo | Nội dung | Chức năng | Ảnh (sáng) |
| --- | --- | --- | --- | --- | --- |
| 01 | Viết câu · trống | [mở](../demo/index.html#/ielts/writing/short?mode=sentence&st=empty&from=road&node=b24m3&s=mid) | đề "3 câu thì quá khứ đơn về cuối tuần trước", 3 yêu cầu, ô viết trống, "0 từ · 0/3 câu", Nộp tắt | F9 | [desktop](../screenshots/s4-short-writing-01-1-viet-cau-trong-desktop-light.png) · [tablet](../screenshots/s4-short-writing-01-1-viet-cau-trong-tablet-light.png) · [mobile](../screenshots/s4-short-writing-01-1-viet-cau-trong-mobile-light.png) |
| 02 | Viết câu · đang gõ | [mở](../demo/index.html#/ielts/writing/short?mode=sentence&st=typing&from=road&node=b24m3&s=mid) | "15 từ · 2/3 câu" + "Cần thêm 1 câu để nộp"; gõ đủ 3 câu → yêu cầu đầu ✓, Nộp sáng | F9 | [desktop](../screenshots/s4-short-writing-02-2-viet-cau-dang-go-2-3-cau-desktop-light.png) · [tablet](../screenshots/s4-short-writing-02-2-viet-cau-dang-go-2-3-cau-tablet-light.png) · [mobile](../screenshots/s4-short-writing-02-2-viet-cau-dang-go-2-3-cau-mobile-light.png) |
| 03 | Viết câu · đang chấm | [mở](../demo/index.html#/ielts/writing/short?mode=sentence&st=grading&from=road&node=b24m3&s=mid) | "AI đang chấm từng câu…" + khung tải + Bài của bạn; tự sang kết quả sau ~1,6 giây | F9 | [desktop](../screenshots/s4-short-writing-03-3-viet-cau-dang-cham-desktop-light.png) · [tablet](../screenshots/s4-short-writing-03-3-viet-cau-dang-cham-tablet-light.png) · [mobile](../screenshots/s4-short-writing-03-3-viet-cau-dang-cham-mobile-light.png) |
| 04 | Viết câu · kết quả | [mở](../demo/index.html#/ielts/writing/short?mode=sentence&st=result&from=road&node=b24m3&s=mid) | 7/10 + 3 chip; từng câu: lỗi gạch đỏ → chữ sửa xanh, "Câu tốt hơn", 1 dòng vì sao; "Bước 24 · 3/4 mục", Về Lộ trình · Viết lại | F9 | [desktop](../screenshots/s4-short-writing-04-4-viet-cau-nhan-xet-tung-cau-desktop-light.png) · [tablet](../screenshots/s4-short-writing-04-4-viet-cau-nhan-xet-tung-cau-tablet-light.png) · [mobile](../screenshots/s4-short-writing-04-4-viet-cau-nhan-xet-tung-cau-mobile-light.png) |
| 05 | Viết câu · hết lượt AI | [mở](../demo/index.html#/ielts/writing/short?mode=sentence&st=quota&from=road&node=b24m3&s=mid) | "Hết lượt AI hôm nay", bài đã lưu, chấm sau 0:00, mục vẫn tính xong | F9 | [desktop](../screenshots/s4-short-writing-05-5-viet-cau-het-luot-ai-da-luu-desktop-light.png) · [tablet](../screenshots/s4-short-writing-05-5-viet-cau-het-luot-ai-da-luu-tablet-light.png) · [mobile](../screenshots/s4-short-writing-05-5-viet-cau-het-luot-ai-da-luu-mobile-light.png) |
| 06 | Viết đoạn · trống | [mở](../demo/index.html#/ielts/writing/short?mode=paragraph&st=empty&from=road&node=b82m2&s=f9) | đề "1 đoạn 80–120 từ về người bạn ngưỡng mộ", 5 yêu cầu (có mệnh đề quan hệ của Chặng 9) | F9 | [desktop](../screenshots/s4-short-writing-06-6-viet-doan-trong-desktop-light.png) · [tablet](../screenshots/s4-short-writing-06-6-viet-doan-trong-tablet-light.png) · [mobile](../screenshots/s4-short-writing-06-6-viet-doan-trong-mobile-light.png) |
| 07 | Viết đoạn · đang gõ | [mở](../demo/index.html#/ielts/writing/short?mode=paragraph&st=typing&from=road&node=b82m2&s=f9) | "47 / 80–120 từ", "Cần thêm 33 từ để nộp"; > 120 từ: "Hơi dài" (vẫn nộp được) | F9 | [desktop](../screenshots/s4-short-writing-07-7-viet-doan-dang-go-duoi-80-tu-desktop-light.png) · [tablet](../screenshots/s4-short-writing-07-7-viet-doan-dang-go-duoi-80-tu-tablet-light.png) · [mobile](../screenshots/s4-short-writing-07-7-viet-doan-dang-go-duoi-80-tu-mobile-light.png) |
| 08 | Viết đoạn · kết quả | [mở](../demo/index.html#/ielts/writing/short?mode=paragraph&st=result&from=road&node=b82m2&s=f9) | 7/10; Cấu trúc đoạn 4 ô (câu chủ đề ✓, ý hỗ trợ ✓, câu kết ✗, mệnh đề quan hệ ✓); 6 câu nhận xét | F9 | [desktop](../screenshots/s4-short-writing-08-8-viet-doan-cau-truc-doan-tung-cau-desktop-light.png) · [tablet](../screenshots/s4-short-writing-08-8-viet-doan-cau-truc-doan-tung-cau-tablet-light.png) · [mobile](../screenshots/s4-short-writing-08-8-viet-doan-cau-truc-doan-tung-cau-mobile-light.png) |

Bản tối: thay `light` bằng `dark`.

Đã tự chốt: điểm /10 (không band, tầng Nền tảng chưa chấm band); câu đúng vẫn có dòng nhận xét, "Câu tốt hơn" chỉ khi có cách viết hay hơn; Nộp tắt tới khi đủ 3 câu (mỗi câu ≥ 5 từ) hoặc ≥ 80 từ; hết lượt AI vẫn tính mục xong.

## Chạy thật (mockup-real)

- Đề thật: 9 đề Viết (`data/writing.js`, biểu đồ line / bar / pie / table / mixed / map / thư) và 6 đề Nói (`data/speaking.js`). Impromptu dùng kho chủ đề sẵn có.
- Viết: đếm từ thật, đồng hồ đếm ngược (quá giờ đếm âm). Nói: nút ghi → đồng hồ, không dùng micro; lời nói giả lập lấy từ kho câu trả lời + gợi ý mở đầu thật.
- Nộp → "Đang chấm…" 1,5 giây (`ai.feedback`, cùng bài cho cùng nhận xét) → 4 tiêu chí + band, lỗi gạch chân (luật kiểm tra trên chữ của người học: mạo từ, chia động từ, can not, a lot of, very + tính từ, collocation, câu quá dài, bài ngắn), bản sửa, kết quả lưu ở Nhận xét.
- Band Viết: 1 task = trung bình 4 tiêu chí làm tròn 0.5 (`score.band('writing', …)`, web `criteriaBand`); cả đề = (Task 1 + 2 × Task 2) / 3 làm tròn 0.5 (`score.writingTest`, web `writingTestBand`). Nói = trung bình 4 tiêu chí. Viết/Nói không có sàn "≤ band" như Nghe/Đọc ([s2](s2-tests.md#chạy-thật-mockup-real)): web hiện đúng band chấm (0–9); "< 4.0" của `UI.band` chỉ là cách hiện của mockup.
- Điểm + XP vào `progress` (Viết 20 / cả đề 30 / Nói 30); làm lại cùng đề, cùng task/part không cộng lần 2 (web cũng vậy, khoá `test:<đề>#<phần>`; web trả Viết 20 / Nói 20 theo bảng `XP`). Lỗi vào `real-errors`. Màn Viết ngắn (`/ielts/writing/short`) chấm câu bằng cùng luật.
- Nhật ký lỗi Viết & Nói (`/ielts/mistakes`): lỗi từ Viết, Nói, Chính tả, Shadowing; gõ lại đúng → "Đã sửa", +5 XP. Dùng danh sách chung (L16): tìm loại lỗi, lọc kỹ năng, 10 mục/trang. App thật: `/ielts/error-log?tab=ws`, lọc `skill=writing|speaking`.
- Kiểm: `node tools/demo-flow-write-speak.mjs`.

<!-- screens:begin (generated by tools/mockup-screens-doc.mjs) -->

## Danh sách route (khớp `EP.screens`)

| Route | Mô tả | Module |
| --- | --- | --- |
| `#/ielts/writing/short?mode=sentence&st=empty&from=road&node=b24m3&s=mid` | 1 · Viết câu: trống | s4-short-writing |
| `#/ielts/writing/short?mode=sentence&st=typing&from=road&node=b24m3&s=mid` | 2 · Viết câu: đang gõ (2/3 câu) | s4-short-writing |
| `#/ielts/writing/short?mode=sentence&st=grading&from=road&node=b24m3&s=mid` | 3 · Viết câu: đang chấm | s4-short-writing |
| `#/ielts/writing/short?mode=sentence&st=result&from=road&node=b24m3&s=mid` | 4 · Viết câu: nhận xét từng câu | s4-short-writing |
| `#/ielts/writing/short?mode=sentence&st=quota&from=road&node=b24m3&s=mid` | 5 · Viết câu: hết lượt AI (đã lưu) | s4-short-writing |
| `#/ielts/writing/short?mode=paragraph&st=empty&from=road&node=b82m2&s=f9` | 6 · Viết đoạn: trống | s4-short-writing |
| `#/ielts/writing/short?mode=paragraph&st=typing&from=road&node=b82m2&s=f9` | 7 · Viết đoạn: đang gõ (dưới 80 từ) | s4-short-writing |
| `#/ielts/writing/short?mode=paragraph&st=result&from=road&node=b82m2&s=f9` | 8 · Viết đoạn: cấu trúc đoạn + từng câu | s4-short-writing |
| `#/ielts/writing` | 1. Viết · danh sách | s4-write-speak |
| `#/ielts/writing?pick=w1` | 2. Viết · hộp phạm vi | s4-write-speak |
| `#/ielts/writing?by=type` | 3. Viết · theo dạng | s4-write-speak |
| `#/ielts/speaking` | 4. Nói · danh sách | s4-write-speak |
| `#/ielts/speaking?pick=s1` | 5. Nói · hộp phạm vi | s4-write-speak |
| `#/ielts/writing?empty=1` | 6. Danh sách · rỗng | s4-write-speak |
| `#/ielts/writing?quota=0` | 7. Danh sách · hết lượt AI | s4-write-speak |
| `#/ielts/writing/w1?task=1` | 8. Task 1 · biểu đồ | s4-write-speak |
| `#/ielts/writing/w2?task=1` | 9. Task 1 · Map | s4-write-speak |
| `#/ielts/writing/w3?task=1` | 10. Task 1 · Thư (General) | s4-write-speak |
| `#/ielts/writing/w1?task=2` | 11. Task 2 | s4-write-speak |
| `#/ielts/writing/w1` | 12. Cả đề · 2 tab | s4-write-speak |
| `#/ielts/writing/w1?time=low` | 13. Còn 5 phút | s4-write-speak |
| `#/ielts/writing/w1?task=1&time=over` | 14. Luyện · hết giờ | s4-write-speak |
| `#/ielts/writing/w1?task=2&short=1` | 15. Dưới số từ tối thiểu | s4-write-speak |
| `#/ielts/writing/w1?submit=1` | 16. Nộp · task còn trống | s4-write-speak |
| `#/ielts/writing/w1?exit=1` | 17. Thoát · lưu nháp | s4-write-speak |
| `#/ielts/writing/w1?offline=1` | 18. Mất mạng | s4-write-speak |
| `#/ielts/feedback/writing/f1` | 19. Kết quả Viết · xong | s4-write-speak |
| `#/ielts/feedback/writing/f1?tab=grammar` | 20. Phản hồi chi tiết | s4-write-speak |
| `#/ielts/feedback/writing/f1?view=model` | 21. Bài mẫu band 9 | s4-write-speak |
| `#/ielts/feedback/writing/f2` | 22. Đang chấm | s4-write-speak |
| `#/ielts/feedback/writing/f3` | 23. Hết lượt AI | s4-write-speak |
| `#/ielts/feedback/writing/f4` | 24. Chưa có khoá AI | s4-write-speak |
| `#/ielts/feedback/writing/f5` | 25. Chấm lỗi | s4-write-speak |
| `#/ielts/feedback/writing/f6` | 26. Quá ngắn | s4-write-speak |
| `#/ielts/feedback/writing/f7` | 27. Cả đề · band chung | s4-write-speak |
| `#/ielts/speaking/s1?mic=ask` | 28. Xin quyền micro | s4-write-speak |
| `#/ielts/speaking/s1?mic=denied` | 29. Micro bị chặn | s4-write-speak |
| `#/ielts/speaking/s1?parts=1` | 30. Part 1 | s4-write-speak |
| `#/ielts/speaking/s1?parts=2` | 31. Part 2 · chuẩn bị | s4-write-speak |
| `#/ielts/speaking/s1?parts=2&rec=1` | 32. Part 2 · đang nói | s4-write-speak |
| `#/ielts/speaking/s1?parts=2&rec=done` | 33. Part 2 · đã ghi | s4-write-speak |
| `#/ielts/speaking/s1?parts=3` | 34. Part 3 | s4-write-speak |
| `#/ielts/speaking/s1?parts=1&silent=1` | 35. Không nghe thấy giọng | s4-write-speak |
| `#/ielts/speaking/s1?parts=1&upload=err` | 36. Tải lên lỗi | s4-write-speak |
| `#/ielts/speaking/s1?parts=1&tts=err` | 37. Giọng giám khảo lỗi | s4-write-speak |
| `#/ielts/speaking/s1?exit=1` | 38. Thoát · Tiếp tục | s4-write-speak |
| `#/ielts/feedback/speaking/g1` | 39. Kết quả Nói · xong | s4-write-speak |
| `#/ielts/feedback/speaking/g1?tab=fluency` | 40. Fluency | s4-write-speak |
| `#/ielts/feedback/speaking/g1?tab=pron` | 41. Pronunciation | s4-write-speak |
| `#/ielts/feedback/speaking/g1?tab=grammar` | 42. Grammar | s4-write-speak |
| `#/ielts/feedback/speaking/g1?tab=grammar&clean=1` | 43. Grammar · không lỗi | s4-write-speak |
| `#/ielts/feedback/speaking/g2` | 44. Câu không chấm | s4-write-speak |
| `#/ielts/feedback/speaking/g3` | 45. Chờ nhận giọng | s4-write-speak |
| `#/ielts/feedback/speaking/g4` | 46. Không câu nào đủ chấm | s4-write-speak |
| `#/ielts/feedback/speaking/g5` | 47. Đang chấm | s4-write-speak |
| `#/ielts/feedback/speaking/g6` | 48. Hết lượt AI | s4-write-speak |
| `#/ielts/feedback/speaking/g7` | 49. Chấm lỗi | s4-write-speak |
| `#/ielts/feedback/writing/f1?card=1` | 50. Thẻ lỗi câu | s4-write-speak |
| `#/ielts/feedback/writing/f1?card=1&checked=1` | 51. Kết quả kiểm tra | s4-write-speak |
| `#/ielts/feedback/writing/f1?card=1&answer=1` | 52. Xem đáp án | s4-write-speak |
| `#/ielts/feedback/speaking/g1?card=1&say=1` | 53. Nói lại cả câu | s4-write-speak |
| `#/ielts/feedback/writing/f1?card=v1` | 54. Thẻ từ vựng | s4-write-speak |
| `#/ielts/feedback/writing/f1?card=1&quota=0` | 55. Viết lại · hết lượt AI | s4-write-speak |
| `#/ielts/impromptu` | 56. Impromptu · sẵn sàng | s4-write-speak |
| `#/ielts/impromptu?spin=done` | 57. Đã quay | s4-write-speak |
| `#/ielts/impromptu/run?part=1&hint=1` | 58. Part 1 · gợi ý | s4-write-speak |
| `#/ielts/impromptu/run?part=2&hint=1` | 59. Part 2 | s4-write-speak |
| `#/ielts/impromptu/run?part=3` | 60. Part 3 | s4-write-speak |
| `#/ielts/impromptu?set=1` | 61. Cài đặt | s4-write-speak |
| `#/ielts/impromptu/history` | 62. Lịch sử | s4-write-speak |
| `#/ielts/impromptu/history?empty=1` | 63. Lịch sử · rỗng | s4-write-speak |
| `#/ielts/feedback` | 64. Nhận xét · danh sách | s4-write-speak |
| `#/ielts/feedback?empty=1` | 65. Nhận xét · rỗng, bài mẫu | s4-write-speak |
| `#/ielts/mistakes` | 66. Lỗi lặp Viết & Nói | s4-write-speak |
| `#/ielts/mistakes?empty=1` | 67. Lỗi lặp · rỗng | s4-write-speak |

<!-- screens:end -->
