# Mockup S6 · Luyện thêm

Phân hệ `s6-practice` (+ `s6-pron` cho [F8 Lộ trình phát âm](#f8-lộ-trình-phát-âm-s6-pron)): [demo](../demo/index.html) · code [s6-practice.js](../demo/js/screens/s6-practice.js) + [s6-practice.css](../demo/css/s6-practice.css). Spec: [Sprint 6](../../sprint-6/index.md) (F1–F7). Chính tả (F7 của S3) không nằm ở đây.

Mở demo, chọn nhóm **S6 · Luyện thêm** ở ô "Màn" để thấy 118 màn; hoặc dùng link `#/ielts/...` bên dưới. Mọi màn có 3 cỡ (390 / 768 / 1440) × sáng/tối, 0 tràn ngang, 0 lỗi console (`node tools/mockup-shots.mjs --module s6-practice`).

## Bảng màn

| Chức năng | Màn | Link | Chạy được khi bấm |
| --- | --- | --- | --- |
| F1 Thư viện Shadowing | Tất cả (mỗi loại 1 hàng ngang) | [shadowing](../demo/index.html#/ielts/shadowing) | tim lưu bài, tìm theo tên (Enter), dải trình độ (nhớ trên máy), tab loại có đếm |
| | Một loại · lọc "≤ 5 phút", sắp xếp, Part (Speaking mẫu) | [kind=news](../demo/index.html#/ielts/shadowing?kind=news) · [Part 2](../demo/index.html#/ielts/shadowing?kind=speaking_mock&part=2) | bộ lọc nằm trên link |
| | Đã lưu · Bài của bạn · rỗng · lọc không khớp | [saved](../demo/index.html#/ielts/shadowing?kind=saved) · [user](../demo/index.html#/ielts/shadowing?kind=user) · [rỗng](../demo/index.html#/ielts/shadowing?kind=saved&empty=1) | Bỏ lọc, Thêm bài |
| | Thêm bài (chọn tệp, tiêu đề, trình độ, lời bài) · tệp quá lớn · đang xử lý · lỗi xử lý | [add](../demo/index.html#/ielts/shadowing?kind=user&add=1) · [proc](../demo/index.html#/ielts/shadowing?kind=user&proc=1) · [lỗi](../demo/index.html#/ielts/shadowing?kind=user&proc=err) | chọn tệp giả → Thêm → màn đang xử lý |
| | Đang tải · lỗi tải | [loading](../demo/index.html#/ielts/shadowing?state=loading) · [error](../demo/index.html#/ielts/shadowing?state=error) | Thử lại |
| F2 Trình phát | Nghe câu · tô từ đang đọc · IPA · bản dịch | [c1](../demo/index.html#/ielts/shadowing/c1?at=2) · [tô từ](../demo/index.html#/ielts/shadowing/c1?at=2&play=1&w=3&ipa=1&tr=1) | ▶ phát (tô từng từ), ‹ ›, chạm câu, chạm từ → Tra từ |
| | Ghi âm · chấm Tốt / Khá / Thử lại · im lặng · chấm lỗi | [rec](../demo/index.html#/ielts/shadowing/c1?at=2&mode=rec&rec=1) · [Tốt](../demo/index.html#/ielts/shadowing/c1?at=2&r=b) · [Khá](../demo/index.html#/ielts/shadowing/c1?at=2&r=a) · [Thử lại](../demo/index.html#/ielts/shadowing/c1?at=3&r=a&ipa=1) · [im lặng](../demo/index.html#/ielts/shadowing/c1?at=2&mode=rec&r=silent) · [lỗi](../demo/index.html#/ielts/shadowing/c1?at=2&mode=rec&r=err) | 🎤 → dừng → chấm thật (so từng từ), lần 2 nói đúng hơn; lần đầu trong ngày ≥ 50% có toast +10 XP |
| | Tuỳ chọn · tra từ · tra từ (hỏi AI) · hết bài | [opts](../demo/index.html#/ielts/shadowing/c1?at=2&opts=1) · [word](../demo/index.html#/ielts/shadowing/c1?at=2&word=coffee) · [AI](../demo/index.html#/ielts/shadowing/c1?at=2&word=zzz) · [end](../demo/index.html#/ielts/shadowing/c1?at=9&end=1) | tốc độ, lặp, chờ, IPA (lưu trên máy); Lưu từ |
| | Bài của bạn: chưa dịch · dịch lỗi | [u1](../demo/index.html#/ielts/shadowing/u1?at=2&trs=none) · [lỗi](../demo/index.html#/ielts/shadowing/u1?at=2&trs=err) | nút Dịch → đang dịch → bật bản dịch |
| F3 Bảng 44 âm | Bảng 44 âm (tab Tất cả · Nguyên âm đơn 12 · Nguyên âm đôi 8 · Phụ âm 24; cột Âm · Ví dụ · Cách viết hay gặp · Điểm), thẻ "Âm cần luyện", ‹ Lộ trình phát âm | [sounds](../demo/index.html#/ielts/pronunciation/sounds) · [vowel](../demo/index.html#/ielts/pronunciation/sounds?family=vowel) | điểm cao nhất lưu theo âm |
| | Trang âm (có / không video), có cách viết hay gặp | [9](../demo/index.html#/ielts/pronunciation/sounds/9) · [không video](../demo/index.html#/ielts/pronunciation/sounds/9?novideo=1) | Luyện 10 từ |
| | Luyện: sẵn sàng · đang ghi · đạt · không đạt · im lặng · tổng | [w=3](../demo/index.html#/ielts/pronunciation/sounds/9/practice?w=3) · [rec](../demo/index.html#/ielts/pronunciation/sounds/9/practice?w=3&s=rec) · [đạt](../demo/index.html#/ielts/pronunciation/sounds/9/practice?w=3&s=ok) · [không đạt](../demo/index.html#/ielts/pronunciation/sounds/9/practice?w=3&s=bad) · [im lặng](../demo/index.html#/ielts/pronunciation/sounds/9/practice?w=4&s=silent) · [tổng](../demo/index.html#/ielts/pronunciation/sounds/9/practice?sum=1) | bấm mic → kết quả, Thử lại, Từ sau, Bỏ qua, màn tổng, Luyện lại |
| F4 Gia sư AI | Trang: có hội thoại · trống (5 gợi ý) · đang trả lời · đã dừng · hết lượt · lỗi · chưa cấu hình AI · "Tin mới nhất" · hỏi xoá | [tutor](../demo/index.html#/ielts/tutor) · [empty](../demo/index.html#/ielts/tutor?empty=1) · [busy](../demo/index.html#/ielts/tutor?busy=1) · [stopped](../demo/index.html#/ielts/tutor?stopped=1) · [quota](../demo/index.html#/ielts/tutor?quota=0) · [err](../demo/index.html#/ielts/tutor?err=1) · [noai](../demo/index.html#/ielts/tutor?noai=1) | bấm gợi ý → điền ô; gõ + Enter (Shift+Enter xuống dòng) → trả lời mẫu; ■ dừng; 👍 👎 🗑; thẻ hành động |
| | Nút nổi + panel 420px: hội thoại chính · trống · đang trả lời | [panel](../demo/index.html#/ielts/dashboard?tutor=open) · [trống](../demo/index.html#/ielts/dashboard?tutor=open&empty=1) | nút tròn góc phải dưới mọi trang → panel; ⤢ mở trang; ✕ đóng |
| | Panel ngữ cảnh: màn Viết · kết quả Đọc/Nghe · kết quả Nói | [write](../demo/index.html#/ielts/dashboard?tutor=write) · [result](../demo/index.html#/ielts/dashboard?tutor=result) · [speak](../demo/index.html#/ielts/dashboard?tutor=speak) | module khác gọi `EP.tutorOpen('write'\|'result'\|'speak')` |
| F5 Bài học | Danh sách (6 tab, "Tiếp tục chỗ bạn dừng") · rỗng · lọc theo tiêu chí · tải · lỗi | [lessons](../demo/index.html#/ielts/lessons) · [rỗng](../demo/index.html#/ielts/lessons?tab=listening&empty=1) · [criterion](../demo/index.html#/ielts/lessons?criterion=coherence) | Bắt đầu học / Học tiếp / Học lại |
| | Chat: thẻ mở đầu · dạy · chọn đáp án (sai 1 → gợi ý, sai 2 → đáp án) · gõ câu ngắn · nghe gõ lại · viết mở (đang chấm, phản hồi, hết lượt, lỗi) · hỏi thêm · dàn bài · tổng kết | [step=0](../demo/index.html#/ielts/lessons/w2-intro?step=0) · [step=2](../demo/index.html#/ielts/lessons/w2-intro?step=2) · [sai 1](../demo/index.html#/ielts/lessons/w2-intro?step=2&ex=wrong1) · [sai 2](../demo/index.html#/ielts/lessons/w2-intro?step=2&ex=wrong2) · [mở](../demo/index.html#/ielts/lessons/w2-intro?step=6) · [done](../demo/index.html#/ielts/lessons/w2-intro?done=1) | chạy được cả bài từ bước 0: chấm tại máy (so khớp "  Paraphrase!" bỏ dấu câu, nghe gõ ≥ 90%), câu mở có phản hồi mẫu, +30 XP |
| F6 Công cụ | Trang tổng (Máy tính band · Viết · Nói) · lịch sử (Viết / Nói / trống) | [tools](../demo/index.html#/ielts/tools) · [history](../demo/index.html#/ielts/tools/history) | thẻ → từng công cụ |
| | Chấm Task 2 · dưới 100 từ (cam) · đủ từ · hết lượt AI · Academic Task 1 (biểu đồ) · thư General | [wt2-check](../demo/index.html#/ielts/tools/wt2-check?w=short) · [đủ](../demo/index.html#/ielts/tools/wt2-check?w=ok) · [a1](../demo/index.html#/ielts/tools/wt1a-check?w=ok&file=1) | đếm từ trực tiếp, nút Chấm mờ khi < 100 từ; Chấm → màn kết quả S4 |
| | Chấm Nói: ghi âm · đang ghi · đã ghi · tải tệp · tệp quá lớn | [sp2-check](../demo/index.html#/ielts/tools/sp2-check) · [rec](../demo/index.html#/ielts/tools/sp2-check?rec=1) · [file](../demo/index.html#/ielts/tools/sp2-check?mode=file&err=size) | Chấm → kết quả Nói S4 |
| | Bài mẫu: nhập đề · sẵn sàng · đang viết · kết quả (Viết, Nói có 🔊) · lỗi · chưa cấu hình AI | [wt2-sample](../demo/index.html#/ielts/tools/wt2-sample) · [kết quả](../demo/index.html#/ielts/tools/wt2-sample?result=1&band=7) · [Nói](../demo/index.html#/ielts/tools/sp2-sample?result=1) | chọn band 9/8/7, đề ≥ 10 ký tự → Viết bài mẫu → kết quả + "Điều gì làm nên bài này" |
| F7 Bài mẫu | Danh sách Viết / Nói · lọc loại · tìm · không khớp · tải · lỗi | [samples](../demo/index.html#/ielts/samples) · [Nói](../demo/index.html#/ielts/samples?skill=s) · [zzz](../demo/index.html#/ielts/samples?q=zzz) | công tắc Viết (n) / Nói (n), lọc, tìm (Enter) |
| | Bài Viết (đề, bài mẫu, vì sao band 9, cụm từ Hiện/Ẩn + Lưu từ, câu hỏi thường gặp, bài khác) · Task 1 có biểu đồ · thư General | [w1](../demo/index.html#/ielts/samples/w1) · [w4](../demo/index.html#/ielts/samples/w4) · [w6](../demo/index.html#/ielts/samples/w6) | Hiện/Ẩn nghĩa, Lưu từ (toast), FAQ mở/đóng |
| | Bài Nói Part 1 · 2 · 3 (nhãn chiến thuật + 🔊, Shadowing bài này) | [s1](../demo/index.html#/ielts/samples/s1) · [s3](../demo/index.html#/ielts/samples/s3) · [s5](../demo/index.html#/ielts/samples/s5) | Shadowing bài này → trình phát |

Các màn đều có tham số xem trước (ghi đầu mỗi khối trong `s6-practice.js`); người dùng thật chỉ cần bấm.

## Đã tự chốt

Spec thiếu chi tiết → chốt theo [design-system.md](../../design-system.md) và `docs/decisions.md`:

1. **Không chữ kỹ thuật** (quyết định 2026-10-31): thông báo "kiểm tra whisper" trong spec thành "dịch vụ nhận giọng nói chưa chạy"; "Chưa cấu hình AI" trỏ tới Cài đặt → Quản trị.
2. **Thẻ bài Shadowing:** ô màu theo loại + biểu tượng thay cho ảnh bìa (ảnh thật lấy khi nạp nội dung VOA, S8); tim 44px ở góc.
3. **Bộ lọc thư viện:** tab loại và dải trình độ cuộn ngang trên điện thoại (không dùng ô chọn xổ xuống); tìm kiếm áp dụng khi nhấn Enter.
4. **Trình phát:** thanh trên dùng `examFrame` (chỉ có 1 biểu tượng cài đặt) nên "⚙ 1× · ×1" đặt thành chip ngay dưới thanh tiến độ; chip và biểu tượng cùng mở Tuỳ chọn. Thanh điều khiển dính đáy, công tắc Ghi âm/Nghe nằm hàng trên nút tròn để vừa 390px.
5. **Dữ liệu mẫu:** 1 hội thoại 9 câu dùng chung cho mọi bài shadowing; chấm bằng dãy con chung dài nhất thật (đúng · sai · thiếu, nói thừa không trừ; `5` = `five`); mỗi câu có 2 lần nói mẫu (lần 1 sai, lần 2 đúng). Từ ngoài từ điển mẫu → trạng thái "đang hỏi AI".
6. **Bảng 44 âm (F3):** chỉ /θ/, /ʃ/, /iː/ có bộ 10 từ riêng, âm khác dùng bộ gần nhất; điểm từ hiện trong khối kết quả từng từ (không có ô riêng trên thanh trên); video là khung giả; "Bỏ qua" tính 0 điểm.
7. **Gia sư AI:**
   - Trang `/ielts/tutor`: khung chat là cột ~880px ở giữa; nút ⤢ trên đầu khung phóng to ra hết vùng nội dung (⤡ thu lại), nhớ lựa chọn (localStorage). Trả lời của gia sư hiển thị Markdown (trích dẫn, nghiêng, đậm, danh sách).
   - Bong bóng gia sư **không có avatar**, rộng tới tối đa 680px (kín chiều ngang ở 390); hàng icon, thẻ hành động và "Gợi ý tiếp" cùng lề trái với bong bóng.
   - Ô nhập một dòng cao 48px, tự cao theo nội dung tới 5 dòng rồi mới hiện thanh cuộn (Q20; bản web từng thiếu 2px viền nên luôn hiện thanh cuộn). Điện thoại có dòng `‹ Gia sư AI` thay cho tiêu đề trang; nút mic ẩn khi trình duyệt không có nhận dạng giọng nói.
   - Nút nổi ẩn ở **mọi màn làm bài toàn màn hình** (khung màn làm bài), không chỉ Chế độ thi/bài tính giờ, để khỏi che nút; ở đó vào gia sư bằng "Cần trợ giúp?" / "Hỏi gia sư" (panel ngữ cảnh).
   - Panel ngữ cảnh tự có tin mở đầu + câu trả lời mẫu theo bảng spec; ẩn hẳn trong Chế độ thi.
   - 👍 👎 dùng biểu tượng dấu tích / dấu x (bộ icon chưa có ngón tay).
   - Trả lời mẫu chọn theo từ khoá (Writing, Speaking, từ vựng, kế hoạch).
8. **Bài học:** 1 kịch bản mẫu 3 phần · 7 bước dùng cho mọi bài (đủ 4 dạng bài tập: chọn, gõ ngắn, nghe gõ lại, viết mở); màn bài học tự dựng khung toàn màn hình (không dùng `examFrame` vì cần cột "Dàn bài"); dưới 1024px "Dàn bài" mở bằng nút danh sách ở thanh trên (hộp thoại).
9. **Công cụ:** Máy tính band (S2) là 5 thẻ dẫn tới `/ielts/tools/band-total|band-listening|band-reading|band-writing|band-speaking`; module S6 trả `null` cho các route đó để S2 vẽ. Nút Chấm chuyển sang màn kết quả của S4 (`/ielts/feedback/writing/f1`, `/speaking/g1`) đúng như spec "kết quả như S4".
10. **Bài mẫu:** 1 bài Viết đầy đủ (Task 2, chữ chung cho mọi bài, có đếm từ tự động) và 3 bộ Nói (Part 1 · 2 · 3); Task 1 có biểu đồ cột đơn giản thay hình thật.

## Việc cho bước review / người điều phối

- ~~Thêm mục menu **Gia sư AI** vào `NAV`~~: không làm, spec [S1 F1](../../sprint-1/F1-app-shell.md) ghi Gia sư AI chỉ có nút nổi, không có mục menu.
- S2 cần vẽ `/ielts/tools/band-*` (Máy tính band) và không giữ `/ielts/tools`.
- S4 và S2 mở panel ngữ cảnh bằng `EP.tutorOpen('write' | 'result' | 'speak')` (hoặc chỉ cần link `?tutor=write`…).

## Ảnh

Chọn 28 màn tiêu biểu (3 cỡ × sáng/tối = 168 ảnh) để repo không phình; toàn bộ 118 màn chụp lại bằng `node tools/mockup-shots.mjs --module s6-practice`. Tên file: `<tên>-<desktop|tablet|mobile>-<light|dark>.png`.

| Ảnh | Máy tính sáng | Tablet sáng | Điện thoại sáng | Điện thoại tối |
| --- | --- | --- | --- | --- |
| 01-shadowing-thu-vien-tat-ca | [desktop](../screenshots/s6-practice-01-shadowing-thu-vien-tat-ca-desktop-light.png) | [tablet](../screenshots/s6-practice-01-shadowing-thu-vien-tat-ca-tablet-light.png) | [mobile](../screenshots/s6-practice-01-shadowing-thu-vien-tat-ca-mobile-light.png) | [mobile](../screenshots/s6-practice-01-shadowing-thu-vien-tat-ca-mobile-dark.png) |
| 03-thu-vien-speaking-mau-loc-part | [desktop](../screenshots/s6-practice-03-thu-vien-speaking-mau-loc-part-desktop-light.png) | [tablet](../screenshots/s6-practice-03-thu-vien-speaking-mau-loc-part-tablet-light.png) | [mobile](../screenshots/s6-practice-03-thu-vien-speaking-mau-loc-part-mobile-light.png) | [mobile](../screenshots/s6-practice-03-thu-vien-speaking-mau-loc-part-mobile-dark.png) |
| 05-thu-vien-da-luu-rong | [desktop](../screenshots/s6-practice-05-thu-vien-da-luu-rong-desktop-light.png) | [tablet](../screenshots/s6-practice-05-thu-vien-da-luu-rong-tablet-light.png) | [mobile](../screenshots/s6-practice-05-thu-vien-da-luu-rong-mobile-light.png) | [mobile](../screenshots/s6-practice-05-thu-vien-da-luu-rong-mobile-dark.png) |
| 09-them-bai-cua-ban | [desktop](../screenshots/s6-practice-09-them-bai-cua-ban-desktop-light.png) | [tablet](../screenshots/s6-practice-09-them-bai-cua-ban-tablet-light.png) | [mobile](../screenshots/s6-practice-09-them-bai-cua-ban-mobile-light.png) | [mobile](../screenshots/s6-practice-09-them-bai-cua-ban-mobile-dark.png) |
| 110-bai-mau-viet-task-2 | [desktop](../screenshots/s6-practice-110-bai-mau-viet-task-2-desktop-light.png) | [tablet](../screenshots/s6-practice-110-bai-mau-viet-task-2-tablet-light.png) | [mobile](../screenshots/s6-practice-110-bai-mau-viet-task-2-mobile-light.png) | [mobile](../screenshots/s6-practice-110-bai-mau-viet-task-2-mobile-dark.png) |
| 114-bai-mau-noi-part-2 | [desktop](../screenshots/s6-practice-114-bai-mau-noi-part-2-desktop-light.png) | [tablet](../screenshots/s6-practice-114-bai-mau-noi-part-2-tablet-light.png) | [mobile](../screenshots/s6-practice-114-bai-mau-noi-part-2-mobile-light.png) | [mobile](../screenshots/s6-practice-114-bai-mau-noi-part-2-mobile-dark.png) |
| 12-xu-ly-bai-tai-len-loi | [desktop](../screenshots/s6-practice-12-xu-ly-bai-tai-len-loi-desktop-light.png) | [tablet](../screenshots/s6-practice-12-xu-ly-bai-tai-len-loi-tablet-light.png) | [mobile](../screenshots/s6-practice-12-xu-ly-bai-tai-len-loi-mobile-light.png) | [mobile](../screenshots/s6-practice-12-xu-ly-bai-tai-len-loi-mobile-dark.png) |
| 16-trinh-phat-to-tu-ipa-ban-dich | [desktop](../screenshots/s6-practice-16-trinh-phat-to-tu-ipa-ban-dich-desktop-light.png) | [tablet](../screenshots/s6-practice-16-trinh-phat-to-tu-ipa-ban-dich-tablet-light.png) | [mobile](../screenshots/s6-practice-16-trinh-phat-to-tu-ipa-ban-dich-mobile-light.png) | [mobile](../screenshots/s6-practice-16-trinh-phat-to-tu-ipa-ban-dich-mobile-dark.png) |
| 19-trinh-phat-cham-kha | [desktop](../screenshots/s6-practice-19-trinh-phat-cham-kha-desktop-light.png) | [tablet](../screenshots/s6-practice-19-trinh-phat-cham-kha-tablet-light.png) | [mobile](../screenshots/s6-practice-19-trinh-phat-cham-kha-mobile-light.png) | [mobile](../screenshots/s6-practice-19-trinh-phat-cham-kha-mobile-dark.png) |
| 22-trinh-phat-cham-loi | [desktop](../screenshots/s6-practice-22-trinh-phat-cham-loi-desktop-light.png) | [tablet](../screenshots/s6-practice-22-trinh-phat-cham-loi-tablet-light.png) | [mobile](../screenshots/s6-practice-22-trinh-phat-cham-loi-mobile-light.png) | [mobile](../screenshots/s6-practice-22-trinh-phat-cham-loi-mobile-dark.png) |
| 23-trinh-phat-tuy-chon | [desktop](../screenshots/s6-practice-23-trinh-phat-tuy-chon-desktop-light.png) | [tablet](../screenshots/s6-practice-23-trinh-phat-tuy-chon-tablet-light.png) | [mobile](../screenshots/s6-practice-23-trinh-phat-tuy-chon-mobile-light.png) | [mobile](../screenshots/s6-practice-23-trinh-phat-tuy-chon-mobile-dark.png) |
| 29-phat-am-bang-44-am | [desktop](../screenshots/s6-practice-29-phat-am-bang-44-am-desktop-light.png) | [tablet](../screenshots/s6-practice-29-phat-am-bang-44-am-tablet-light.png) | [mobile](../screenshots/s6-practice-29-phat-am-bang-44-am-mobile-light.png) | [mobile](../screenshots/s6-practice-29-phat-am-bang-44-am-mobile-dark.png) |
| 33-trang-am-co-video | [desktop](../screenshots/s6-practice-33-trang-am-co-video-desktop-light.png) | [tablet](../screenshots/s6-practice-33-trang-am-co-video-tablet-light.png) | [mobile](../screenshots/s6-practice-33-trang-am-co-video-mobile-light.png) | [mobile](../screenshots/s6-practice-33-trang-am-co-video-mobile-dark.png) |
| 38-luyen-khong-dat | [desktop](../screenshots/s6-practice-38-luyen-khong-dat-desktop-light.png) | [tablet](../screenshots/s6-practice-38-luyen-khong-dat-tablet-light.png) | [mobile](../screenshots/s6-practice-38-luyen-khong-dat-mobile-light.png) | [mobile](../screenshots/s6-practice-38-luyen-khong-dat-mobile-dark.png) |
| 40-luyen-man-tong | [desktop](../screenshots/s6-practice-40-luyen-man-tong-desktop-light.png) | [tablet](../screenshots/s6-practice-40-luyen-man-tong-tablet-light.png) | [mobile](../screenshots/s6-practice-40-luyen-man-tong-mobile-light.png) | [mobile](../screenshots/s6-practice-40-luyen-man-tong-mobile-dark.png) |
| 41-gia-su-trang-co-hoi-thoai | [desktop](../screenshots/s6-practice-41-gia-su-trang-co-hoi-thoai-desktop-light.png) | [tablet](../screenshots/s6-practice-41-gia-su-trang-co-hoi-thoai-tablet-light.png) | [mobile](../screenshots/s6-practice-41-gia-su-trang-co-hoi-thoai-mobile-light.png) | [mobile](../screenshots/s6-practice-41-gia-su-trang-co-hoi-thoai-mobile-dark.png) |
| 45-gia-su-het-luot-ai | [desktop](../screenshots/s6-practice-45-gia-su-het-luot-ai-desktop-light.png) | [tablet](../screenshots/s6-practice-45-gia-su-het-luot-ai-tablet-light.png) | [mobile](../screenshots/s6-practice-45-gia-su-het-luot-ai-mobile-light.png) | [mobile](../screenshots/s6-practice-45-gia-su-het-luot-ai-mobile-dark.png) |
| 52-panel-ngu-canh-man-viet | [desktop](../screenshots/s6-practice-52-panel-ngu-canh-man-viet-desktop-light.png) | [tablet](../screenshots/s6-practice-52-panel-ngu-canh-man-viet-tablet-light.png) | [mobile](../screenshots/s6-practice-52-panel-ngu-canh-man-viet-mobile-light.png) | [mobile](../screenshots/s6-practice-52-panel-ngu-canh-man-viet-mobile-dark.png) |
| 56-bai-hoc-danh-sach-writing-task-2 | [desktop](../screenshots/s6-practice-56-bai-hoc-danh-sach-writing-task-2-desktop-light.png) | [tablet](../screenshots/s6-practice-56-bai-hoc-danh-sach-writing-task-2-tablet-light.png) | [mobile](../screenshots/s6-practice-56-bai-hoc-danh-sach-writing-task-2-mobile-light.png) | [mobile](../screenshots/s6-practice-56-bai-hoc-danh-sach-writing-task-2-mobile-dark.png) |
| 65-bai-tap-sai-lan-1-goi-y | [desktop](../screenshots/s6-practice-65-bai-tap-sai-lan-1-goi-y-desktop-light.png) | [tablet](../screenshots/s6-practice-65-bai-tap-sai-lan-1-goi-y-tablet-light.png) | [mobile](../screenshots/s6-practice-65-bai-tap-sai-lan-1-goi-y-mobile-light.png) | [mobile](../screenshots/s6-practice-65-bai-tap-sai-lan-1-goi-y-mobile-dark.png) |
| 70-bai-tap-viet-mo-ai-cham | [desktop](../screenshots/s6-practice-70-bai-tap-viet-mo-ai-cham-desktop-light.png) | [tablet](../screenshots/s6-practice-70-bai-tap-viet-mo-ai-cham-tablet-light.png) | [mobile](../screenshots/s6-practice-70-bai-tap-viet-mo-ai-cham-mobile-light.png) | [mobile](../screenshots/s6-practice-70-bai-tap-viet-mo-ai-cham-mobile-dark.png) |
| 72-bai-tap-mo-phan-hoi | [desktop](../screenshots/s6-practice-72-bai-tap-mo-phan-hoi-desktop-light.png) | [tablet](../screenshots/s6-practice-72-bai-tap-mo-phan-hoi-tablet-light.png) | [mobile](../screenshots/s6-practice-72-bai-tap-mo-phan-hoi-mobile-light.png) | [mobile](../screenshots/s6-practice-72-bai-tap-mo-phan-hoi-mobile-dark.png) |
| 76-bai-hoc-dan-bai-man-nho | [desktop](../screenshots/s6-practice-76-bai-hoc-dan-bai-man-nho-desktop-light.png) | [tablet](../screenshots/s6-practice-76-bai-hoc-dan-bai-man-nho-tablet-light.png) | [mobile](../screenshots/s6-practice-76-bai-hoc-dan-bai-man-nho-mobile-light.png) | [mobile](../screenshots/s6-practice-76-bai-hoc-dan-bai-man-nho-mobile-dark.png) |
| 77-bai-hoc-tong-ket | [desktop](../screenshots/s6-practice-77-bai-hoc-tong-ket-desktop-light.png) | [tablet](../screenshots/s6-practice-77-bai-hoc-tong-ket-tablet-light.png) | [mobile](../screenshots/s6-practice-77-bai-hoc-tong-ket-mobile-light.png) | [mobile](../screenshots/s6-practice-77-bai-hoc-tong-ket-mobile-dark.png) |
| 80-cong-cu-trang-tong | [desktop](../screenshots/s6-practice-80-cong-cu-trang-tong-desktop-light.png) | [tablet](../screenshots/s6-practice-80-cong-cu-trang-tong-tablet-light.png) | [mobile](../screenshots/s6-practice-80-cong-cu-trang-tong-mobile-light.png) | [mobile](../screenshots/s6-practice-80-cong-cu-trang-tong-mobile-dark.png) |
| 83-cham-task-2-duoi-100-tu | [desktop](../screenshots/s6-practice-83-cham-task-2-duoi-100-tu-desktop-light.png) | [tablet](../screenshots/s6-practice-83-cham-task-2-duoi-100-tu-tablet-light.png) | [mobile](../screenshots/s6-practice-83-cham-task-2-duoi-100-tu-mobile-light.png) | [mobile](../screenshots/s6-practice-83-cham-task-2-duoi-100-tu-mobile-dark.png) |
| 96-bai-mau-task-2-ket-qua | [desktop](../screenshots/s6-practice-96-bai-mau-task-2-ket-qua-desktop-light.png) | [tablet](../screenshots/s6-practice-96-bai-mau-task-2-ket-qua-tablet-light.png) | [mobile](../screenshots/s6-practice-96-bai-mau-task-2-ket-qua-mobile-light.png) | [mobile](../screenshots/s6-practice-96-bai-mau-task-2-ket-qua-mobile-dark.png) |
| 97-bai-mau-part-2-ket-qua-co-giong-doc | [desktop](../screenshots/s6-practice-97-bai-mau-part-2-ket-qua-co-giong-doc-desktop-light.png) | [tablet](../screenshots/s6-practice-97-bai-mau-part-2-ket-qua-co-giong-doc-tablet-light.png) | [mobile](../screenshots/s6-practice-97-bai-mau-part-2-ket-qua-co-giong-doc-mobile-light.png) | [mobile](../screenshots/s6-practice-97-bai-mau-part-2-ket-qua-co-giong-doc-mobile-dark.png) |

## F8 · Lộ trình phát âm (`s6-pron`)

Code: [s6-pron.js](../demo/js/screens/s6-pron.js) + [s6-pron.css](../demo/css/s6-pron.css) (lộ trình dùng lại class của Đường học [road.css](../demo/css/road.css)). Spec: [F8](../../sprint-6/F8-pronunciation-path.md). Chọn nhóm **S6 · Lộ trình phát âm** ở ô "Màn": 48 màn × 3 cỡ × sáng/tối, 0 tràn ngang, 0 lỗi console.

Vòng bấm đầy đủ: [lộ trình người mới](../demo/index.html#/ielts/pronunciation?s=new) → nút sáng → Bắt đầu → 4 thẻ luật → 8 câu → kết quả → Tiếp tục → lộ trình, Bước 2 sáng. Từ Đường học: [Bước 1](../demo/index.html#/ielts/plan?s=new&sheet=cur) → mục Phát âm → bài → Về Lộ trình. Tham số xem trước ghi ở đầu `s6-pron.js` (`s`, `sheet`, `picker`, `unit`, `just`, `card`, `ex`, `ans`, `res`); "Đặt lại dữ liệu mẫu" xoá bước đã đạt.

| # | Màn | Link demo | Nội dung | Chạy được khi bấm |
| --- | --- | --- | --- | --- |
| 01 | Lộ trình · người mới (Chặng 0 · Bước 1) | [mở](../demo/index.html#/ielts/pronunciation?s=new) | Thanh trên Chặng 0 · Bước 1/7, 0/8 chặng · 0/60 bước, nút Bảng 44 âm; dải chặng màu Phát âm; nút sáng "Bắt đầu · Chữ và âm" | bấm nút sáng → ô chi tiết → Bắt đầu |
| 02 | Lộ trình · người mới · chi tiết bước | [mở](../demo/index.html#/ielts/pronunciation?s=new&sheet=cur) | Ô chi tiết dưới nút (< 1024) / cột phải (≥ 1024): thẻ luật, số câu, phút, dạng bài, "Đạt từ 80% để mở Bước 2" | Bắt đầu → bài; ✕, bấm ngoài, Esc đóng |
| 03 | Lộ trình · giữa chặng (Chặng 2 · Bước 4) | [mở](../demo/index.html#/ielts/pronunciation?s=mid) | Chặng 2 · Cặp âm dễ nhầm, 3 bước ✓ (Ôn tập vàng), bước 4 sáng, còn lại khoá; ≥ 1024 cột phải: bước, Bảng 44 âm, Sổ lỗi | ‹ › đổi chặng, bấm nút |
| 04 | Lộ trình · chi tiết bước hiện tại | [mở](../demo/index.html#/ielts/pronunciation?s=mid&sheet=cur) | Chi tiết Bước 4 · /θ/ – /s/ /t/ | Bắt đầu |
| 05 | Lộ trình · chi tiết bước đã đạt | [mở](../demo/index.html#/ielts/pronunciation?s=mid&sheet=s2-2) | Bước đã đạt: "Đã đạt · tốt nhất 94%" | Làm lại; ≥ 1024 có "‹ Về Bước 4" |
| 06 | Lộ trình · danh sách chặng | [mở](../demo/index.html#/ielts/pronunciation?s=mid&picker=1&focus=top) | Danh sách 8 chặng ngay dưới dải: x/y bước, Đã xong · Đang học · Chưa mở | bấm 1 chặng để xem |
| 07 | Lộ trình · xem trước chặng sau | [mở](../demo/index.html#/ielts/pronunciation?s=mid&unit=4&focus=top) | Chặng 4 chưa mở: dải xám, mọi bước khoá | bấm bước → rung + toast |
| 08 | Lộ trình · bấm bước khoá | [mở](../demo/index.html#/ielts/pronunciation?s=mid&tap=locked) | Toast "Đạt Bước 4 để mở · Cần từ 80% đúng" | — |
| 09 | Lộ trình · vừa xong chặng | [mở](../demo/index.html#/ielts/pronunciation?s=stagedone&just=s0-7) | Vừa xong Kiểm tra chặng 0: thẻ cúp "Xong Chặng 0 · 7/7 bước · trung bình", toast "Đã mở Chặng 1" | Sang Chặng 1 |
| 10 | Lộ trình · vừa đạt bước → mở bước sau | [mở](../demo/index.html#/ielts/pronunciation?s=new&just=s0-1) | Vừa đạt Bước 1: nút ✓ nảy, Bước 2 sáng lên, toast "Xong Bước 1 · Đã mở Bước 2" | — |
| 11 | Bài · thẻ luật 1 (chữ khác âm) | [mở](../demo/index.html#/ielts/pronunciation/step/s0-1?s=new&card=1) | Thẻ luật 1/4: chữ ≠ âm, cat /kæt/ · city /ˈsɪti/, nút nghe từng ví dụ | vuốt ngang / ‹ › / Tiếp; nghe |
| 12 | Bài · thẻ luật 3 (through: 7 chữ, 3 âm) | [mở](../demo/index.html#/ielts/pronunciation/step/s0-1?s=new&card=3) | Thẻ 3/4: through = th /θ/ · r /r/ · ough /uː/; though, through, tough, cough | Làm bài tập ở thẻ cuối |
| 13 | Đếm âm · chưa trả lời | [mở](../demo/index.html#/ielts/pronunciation/step/s0-1?s=new&ex=1) | through · "Từ này có mấy âm?" 3 · 4 · 5 · 7 | chọn → Kiểm tra |
| 14 | Đếm âm · đúng | [mở](../demo/index.html#/ielts/pronunciation/step/s0-1?s=new&ex=1&ans=ok) | ✓ + "Vì sao: th /θ/ · r /r/ · ough /uː/: 7 chữ nhưng chỉ 3 âm" | Tiếp tục |
| 15 | Đếm âm · sai | [mở](../demo/index.html#/ielts/pronunciation/step/s0-1?s=new&ex=1&ans=bad) | ✗ chọn 7 (đếm chữ) · Đáp án: 3 âm /θruː/ | Tiếp tục; câu sai hiện lại cuối bài |
| 16 | Gom chữ thành âm · đúng | [mở](../demo/index.html#/ielts/pronunciation/step/s0-1?s=new&ex=2&ans=ok) | Chạm chữ của âm /uː/ trong through → o·u·g·h; hiện tách th · r · ough | chạm nhiều chữ → Kiểm tra |
| 17 | Gom chữ thành âm · sai | [mở](../demo/index.html#/ielts/pronunciation/step/s0-1?s=new&ex=2&ans=bad) | Chọn thiếu (o, u) → ✗, đáp án o·u·g·h = /uː/ | Tiếp tục |
| 18 | Chạm chữ câm (know) · đúng | [mở](../demo/index.html#/ielts/pronunciation/step/s0-1?s=new&ex=3&ans=ok) | know: chạm k → ✓, k gạch ngang, /nəʊ/ | chạm 1 chữ → Kiểm tra |
| 19 | Chạm chữ câm (lamb) · sai | [mở](../demo/index.html#/ielts/pronunciation/step/s0-1?s=new&ex=4&ans=bad) | lamb: chạm m → ✗, đáp án chữ b · /læm/ | Tiếp tục |
| 20 | Nghe chọn âm · đúng | [mở](../demo/index.html#/ielts/pronunciation/step/s1-2?ex=2&ans=ok) | Nghe sheep → chọn /iː/ (4 ký hiệu); hiện "sheep /ʃiːp/" | nút nghe, nghe chậm 0.75× |
| 21 | Nghe chọn âm · sai | [mở](../demo/index.html#/ielts/pronunciation/step/s1-2?ex=2&ans=bad) | Chọn /ɪ/ → ✗, vì sao: dấu ː là đọc dài | Tiếp tục |
| 22 | Đọc phiên âm · đúng | [mở](../demo/index.html#/ielts/pronunciation/step/s1-2?ex=1&ans=ok) | /ʃiːp/ → sheep (ship, shape, cheap) | chọn → Kiểm tra |
| 23 | Đọc phiên âm (gõ từ) · sai | [mở](../demo/index.html#/ielts/pronunciation/step/s1-2?ex=4&ans=bad) | Gõ từ của /θɪŋk/: gõ thing → ✗, đáp án think | ô gõ, Enter = Kiểm tra |
| 24 | Chọn phiên âm · đúng | [mở](../demo/index.html#/ielts/pronunciation/step/s1-2?ex=3&ans=ok) | through → /θruː/ (/θrʌf/, /θɔːt/, /ðəʊ/) | chọn → Kiểm tra |
| 25 | Chọn phiên âm · sai | [mở](../demo/index.html#/ielts/pronunciation/step/s1-2?ex=3&ans=bad) | Chọn /θɔːt/ → ✗: đó là thought | Tiếp tục |
| 26 | Nghe chọn từ · đúng | [mở](../demo/index.html#/ielts/pronunciation/step/s2-4?ex=1&ans=ok) | Nghe → ship / sheep (có phiên âm dưới từ) | nghe, chọn |
| 27 | Nghe chọn từ · sai | [mở](../demo/index.html#/ielts/pronunciation/step/s2-4?ex=3&ans=bad) | think / sink: chọn sink → ✗, cách đặt lưỡi | Tiếp tục |
| 28 | Xếp vào rổ âm · đang xếp | [mở](../demo/index.html#/ielts/pronunciation/step/s3-2?ex=1) | 6 từ cats, dogs, buses, laughs, bags, watches; 3 rổ /s/ /z/ /ɪz/ | chạm từ → chạm rổ; chạm từ trong rổ để lấy ra |
| 29 | Xếp vào rổ âm · đúng | [mở](../demo/index.html#/ielts/pronunciation/step/s3-2?ex=1&ans=ok) | Xếp đúng cả 6 → ✓ | Kiểm tra |
| 30 | Xếp vào rổ âm · sai (laughs) | [mở](../demo/index.html#/ielts/pronunciation/step/s3-2?ex=1&ans=bad) | laughs vào /z/ → ✗ "→ /s/": chữ h nhưng âm /f/ | Tiếp tục |
| 31 | Đọc theo câu (read /red/) · đúng | [mở](../demo/index.html#/ielts/pronunciation/step/s4-2?ex=1&ans=ok) | "I read it yesterday." → /red/ | nghe câu, chọn |
| 32 | Đọc theo câu (read /riːd/) · sai | [mở](../demo/index.html#/ielts/pronunciation/step/s4-2?ex=2&ans=bad) | "I read every day." chọn /red/ → ✗, đáp án /riːd/ | Tiếp tục |
| 33 | Nghe chọn chữ (they're) · đúng | [mở](../demo/index.html#/ielts/pronunciation/step/s5-3?ex=1&ans=ok) | Nghe "They're late again." → ___ late again: there / their / they're | nghe, chọn → điền vào chỗ trống |
| 34 | Nghe chọn chữ (they're) · sai | [mở](../demo/index.html#/ielts/pronunciation/step/s5-3?ex=1&ans=bad) | Chọn there → ✗, vì sao: cả 3 đọc /ðeə/, chọn theo nghĩa | Tiếp tục |
| 35 | Chạm âm tiết nhấn (photography) · đúng | [mở](../demo/index.html#/ielts/pronunciation/step/s6-4?ex=2&ans=ok) | photography: pho · TOG · ra · phy, /fəˈtɒɡrəfi/ (phoˈTOgraphy) | chạm âm tiết → Kiểm tra |
| 36 | Chạm âm tiết nhấn (record động từ) · sai | [mở](../demo/index.html#/ielts/pronunciation/step/s6-4?ex=4&ans=bad) | record (động từ): chạm re → ✗, đáp án re·CORD /rɪˈkɔːd/ | Tiếp tục |
| 37 | Âm yếu (can) · đúng | [mở](../demo/index.html#/ielts/pronunciation/step/s7-2?ex=1&ans=ok) | "I ___ swim." can / can't → can (/kən/ yếu) | nghe, chọn |
| 38 | Âm yếu (đếm từ đọc yếu) · sai | [mở](../demo/index.html#/ielts/pronunciation/step/s7-2?ex=2&ans=bad) | "a cup of tea" có mấy từ đọc yếu: chọn 3 → ✗, đáp án 2 (a, of) | Tiếp tục |
| 39 | Đọc to · sẵn sàng | [mở](../demo/index.html#/ielts/pronunciation/step/s2-4?ex=6) | Đọc to think /θɪŋk/, Nghe mẫu, mic tròn | mic → đang ghi → dừng → chấm; Bỏ qua câu này |
| 40 | Đọc to · đạt | [mở](../demo/index.html#/ielts/pronunciation/step/s2-4?ex=6&ans=ok) | Đạt · 86% · Máy nghe thành: think | Tiếp tục |
| 41 | Đọc to · chưa đạt | [mở](../demo/index.html#/ielts/pronunciation/step/s2-4?ex=6&ans=bad) | Chưa đạt · Máy nghe thành: sink + cách đặt lưỡi | Tiếp tục |
| 42 | Làm lại câu sai cuối bài | [mở](../demo/index.html#/ielts/pronunciation/step/s0-1?s=new&ex=9) | Cuối bài: "Làm lại câu sai 1/1", chip vàng; không tính lại điểm | trả lời như thường |
| 43 | Kết quả · đạt (88%) | [mở](../demo/index.html#/ielts/pronunciation/step/s0-1?s=new&res=pass) | 88% · Đạt 7/8, "Xong Bước 1 · Đã mở Bước 2", câu sai + nghe lại + vì sao | Tiếp tục → lộ trình (nút mới sáng), Làm lại |
| 44 | Kết quả · chưa đạt (63%) | [mở](../demo/index.html#/ielts/pronunciation/step/s2-4?res=fail) | 63% · Chưa đạt 5/8, "Cần từ 80% để mở Bước 5", 3 câu sai ghi sổ lỗi | Làm lại, Xem lại thẻ luật, Về lộ trình phát âm; nút trên lộ trình thành "Làm lại · Lần trước 63%" |
| 45 | Kiểm tra chặng · câu đầu (không có thẻ luật) | [mở](../demo/index.html#/ielts/pronunciation/step/s1-9?ex=1) | Kiểm tra chặng 1: vào thẳng bài tập, trộn mọi dạng | — |
| 46 | Bảng 44 âm (F3, cột cách viết) | [mở](../demo/index.html#/ielts/pronunciation/sounds) | Bảng 44 âm (F3 cũ chuyển sang): Nguyên âm đơn 12 · Nguyên âm đôi 8 · Phụ âm 24; cột Âm · Ví dụ · Cách viết hay gặp · Điểm; ghi chú giọng Mỹ | tab, bấm dòng → trang âm → Luyện 10 từ |
| 47 | Bảng 44 âm · tab Nguyên âm đôi | [mở](../demo/index.html#/ielts/pronunciation/sounds?family=diph) | Tab Nguyên âm đôi (8 âm, có /ʊə/) | — |
| 48 | Đường học · mục "Phát âm: bước tiếp theo" (cả trang) | [mở](../demo/index.html#/ielts/plan?s=mid&sheet=cur&full=1) | Đường học F11, Bước 24: mục "Phát âm: bước tiếp theo · Chặng 2 · Bước 4 · /θ/ – /s/ /t/" | Bắt đầu → bài phát âm (‹ Lộ trình); đạt → Về Lộ trình, mục ✓ |

### Đã tự chốt (F8)

1. **Màu Phát âm** `--pron` = ghép `skill-l` 55% + `success` (xanh mòng két), khác 4 màu tầng Đường học và khác màu đúng/sai; chữ trên nền dùng `on-skill`.
2. **Lộ trình** dùng lại nút 3D, dải chặng, danh sách chặng, ô chi tiết dưới nút / cột phải của F11. Bước không có "mục", nên không có vòng đoạn quanh nút; bong bóng nút sáng ghi tên bước. Bước 1 của chặng 1–7 = Ôn tập (vàng, icon lặp), bước cuối = Kiểm tra chặng (cúp).
3. **Thanh trên:** "Chặng c · Bước x/y" + "n/8 chặng · m/60 bước" + nút "Bảng 44 âm" (spec ghi "Chặng c/8" nhưng chặng đánh số 0–7 nên tách thành 2 số).
4. **Bài:** khung làm bài chung (`examFrame`) + thanh đáy riêng: "Kiểm tra" (mờ tới khi trả lời) → ✓/✗, đáp án, "Vì sao" 1 dòng, "Tiếp tục". Câu sai hiện lại 1 lần cuối bài ("Làm lại câu sai"), điểm tính lần trả lời đầu.
5. **Thẻ luật** 1 thẻ mỗi lần, vuốt ngang (≥ 50px) hoặc ‹ ›, chấm tiến độ; mỗi ví dụ có nút nghe. Kiểm tra chặng không có thẻ luật; Ôn tập nhắc lại 2 thẻ của chặng trước.
6. **Đọc to** dùng mic như F3; demo lần đầu luôn đạt 86%. "Bỏ qua câu này" = sai, hiện lại cuối bài.
7. **Nội dung mẫu:** mỗi chặng 1 bộ thẻ + 8 câu dùng chung cho các bước trong chặng (nội dung thật do worker nội dung viết). IPA Anh theo Cambridge/Oxford.
8. **Tên chặng 0** hiển thị "Âm khác chữ" (font Be Vietnam Pro không có ký tự ≠).
9. **Bảng 44 âm** giữ trong `s6-practice.js` (F3): route mới `/ielts/pronunciation/sounds[/<n>[/practice]]`, số bài cũ giữ (phụ âm 1–24, nguyên âm đơn 25–36, đôi 37–44); thêm /ə/ (about) và /ʊə/ (tour).
10. **Đường học:** chặng 1–12 (Tiền IELTS, Nền tảng), mỗi bước học thêm mục "Phát âm: bước tiếp theo" (12 phút, màu Phát âm) → `/ielts/pronunciation/step/next` = bước hiện tại; đạt thì quay về `/ielts/plan`, mục ✓. Ảnh `road` cũ (4 mục/bước) chưa chụp lại.

### Ảnh F8

48 màn × 6 = 288 ảnh `screenshots/s6-pron-NN-<tên>-<desktop|tablet|mobile>-<light|dark>.png` (chụp lại: `node tools/mockup-shots.mjs --module s6-pron`). Tiêu biểu:

| Ảnh | Máy tính sáng | Tablet sáng | Điện thoại sáng | Điện thoại tối |
| --- | --- | --- | --- | --- |
| 01-lo-trinh-nguoi-moi-chang-0-buoc-1 | [desktop](../screenshots/s6-pron-01-lo-trinh-nguoi-moi-chang-0-buoc-1-desktop-light.png) | [tablet](../screenshots/s6-pron-01-lo-trinh-nguoi-moi-chang-0-buoc-1-tablet-light.png) | [mobile](../screenshots/s6-pron-01-lo-trinh-nguoi-moi-chang-0-buoc-1-mobile-light.png) | [mobile](../screenshots/s6-pron-01-lo-trinh-nguoi-moi-chang-0-buoc-1-mobile-dark.png) |
| 03-lo-trinh-giua-chang-chang-2-buoc-4 | [desktop](../screenshots/s6-pron-03-lo-trinh-giua-chang-chang-2-buoc-4-desktop-light.png) | [tablet](../screenshots/s6-pron-03-lo-trinh-giua-chang-chang-2-buoc-4-tablet-light.png) | [mobile](../screenshots/s6-pron-03-lo-trinh-giua-chang-chang-2-buoc-4-mobile-light.png) | [mobile](../screenshots/s6-pron-03-lo-trinh-giua-chang-chang-2-buoc-4-mobile-dark.png) |
| 04-lo-trinh-chi-tiet-buoc-hien-tai | [desktop](../screenshots/s6-pron-04-lo-trinh-chi-tiet-buoc-hien-tai-desktop-light.png) | [tablet](../screenshots/s6-pron-04-lo-trinh-chi-tiet-buoc-hien-tai-tablet-light.png) | [mobile](../screenshots/s6-pron-04-lo-trinh-chi-tiet-buoc-hien-tai-mobile-light.png) | [mobile](../screenshots/s6-pron-04-lo-trinh-chi-tiet-buoc-hien-tai-mobile-dark.png) |
| 06-lo-trinh-danh-sach-chang | [desktop](../screenshots/s6-pron-06-lo-trinh-danh-sach-chang-desktop-light.png) | [tablet](../screenshots/s6-pron-06-lo-trinh-danh-sach-chang-tablet-light.png) | [mobile](../screenshots/s6-pron-06-lo-trinh-danh-sach-chang-mobile-light.png) | [mobile](../screenshots/s6-pron-06-lo-trinh-danh-sach-chang-mobile-dark.png) |
| 09-lo-trinh-vua-xong-chang | [desktop](../screenshots/s6-pron-09-lo-trinh-vua-xong-chang-desktop-light.png) | [tablet](../screenshots/s6-pron-09-lo-trinh-vua-xong-chang-tablet-light.png) | [mobile](../screenshots/s6-pron-09-lo-trinh-vua-xong-chang-mobile-light.png) | [mobile](../screenshots/s6-pron-09-lo-trinh-vua-xong-chang-mobile-dark.png) |
| 12-bai-the-luat-3-through-7-chu-3-am | [desktop](../screenshots/s6-pron-12-bai-the-luat-3-through-7-chu-3-am-desktop-light.png) | [tablet](../screenshots/s6-pron-12-bai-the-luat-3-through-7-chu-3-am-tablet-light.png) | [mobile](../screenshots/s6-pron-12-bai-the-luat-3-through-7-chu-3-am-mobile-light.png) | [mobile](../screenshots/s6-pron-12-bai-the-luat-3-through-7-chu-3-am-mobile-dark.png) |
| 15-dem-am-sai | [desktop](../screenshots/s6-pron-15-dem-am-sai-desktop-light.png) | [tablet](../screenshots/s6-pron-15-dem-am-sai-tablet-light.png) | [mobile](../screenshots/s6-pron-15-dem-am-sai-mobile-light.png) | [mobile](../screenshots/s6-pron-15-dem-am-sai-mobile-dark.png) |
| 17-gom-chu-thanh-am-sai | [desktop](../screenshots/s6-pron-17-gom-chu-thanh-am-sai-desktop-light.png) | [tablet](../screenshots/s6-pron-17-gom-chu-thanh-am-sai-tablet-light.png) | [mobile](../screenshots/s6-pron-17-gom-chu-thanh-am-sai-mobile-light.png) | [mobile](../screenshots/s6-pron-17-gom-chu-thanh-am-sai-mobile-dark.png) |
| 19-cham-chu-cam-lamb-sai | [desktop](../screenshots/s6-pron-19-cham-chu-cam-lamb-sai-desktop-light.png) | [tablet](../screenshots/s6-pron-19-cham-chu-cam-lamb-sai-tablet-light.png) | [mobile](../screenshots/s6-pron-19-cham-chu-cam-lamb-sai-mobile-light.png) | [mobile](../screenshots/s6-pron-19-cham-chu-cam-lamb-sai-mobile-dark.png) |
| 21-nghe-chon-am-sai | [desktop](../screenshots/s6-pron-21-nghe-chon-am-sai-desktop-light.png) | [tablet](../screenshots/s6-pron-21-nghe-chon-am-sai-tablet-light.png) | [mobile](../screenshots/s6-pron-21-nghe-chon-am-sai-mobile-light.png) | [mobile](../screenshots/s6-pron-21-nghe-chon-am-sai-mobile-dark.png) |
| 23-doc-phien-am-go-tu-sai | [desktop](../screenshots/s6-pron-23-doc-phien-am-go-tu-sai-desktop-light.png) | [tablet](../screenshots/s6-pron-23-doc-phien-am-go-tu-sai-tablet-light.png) | [mobile](../screenshots/s6-pron-23-doc-phien-am-go-tu-sai-mobile-light.png) | [mobile](../screenshots/s6-pron-23-doc-phien-am-go-tu-sai-mobile-dark.png) |
| 25-chon-phien-am-sai | [desktop](../screenshots/s6-pron-25-chon-phien-am-sai-desktop-light.png) | [tablet](../screenshots/s6-pron-25-chon-phien-am-sai-tablet-light.png) | [mobile](../screenshots/s6-pron-25-chon-phien-am-sai-mobile-light.png) | [mobile](../screenshots/s6-pron-25-chon-phien-am-sai-mobile-dark.png) |
| 27-nghe-chon-tu-sai | [desktop](../screenshots/s6-pron-27-nghe-chon-tu-sai-desktop-light.png) | [tablet](../screenshots/s6-pron-27-nghe-chon-tu-sai-tablet-light.png) | [mobile](../screenshots/s6-pron-27-nghe-chon-tu-sai-mobile-light.png) | [mobile](../screenshots/s6-pron-27-nghe-chon-tu-sai-mobile-dark.png) |
| 30-xep-vao-ro-am-sai-laughs | [desktop](../screenshots/s6-pron-30-xep-vao-ro-am-sai-laughs-desktop-light.png) | [tablet](../screenshots/s6-pron-30-xep-vao-ro-am-sai-laughs-tablet-light.png) | [mobile](../screenshots/s6-pron-30-xep-vao-ro-am-sai-laughs-mobile-light.png) | [mobile](../screenshots/s6-pron-30-xep-vao-ro-am-sai-laughs-mobile-dark.png) |
| 32-doc-theo-cau-read-ri-d-sai | [desktop](../screenshots/s6-pron-32-doc-theo-cau-read-ri-d-sai-desktop-light.png) | [tablet](../screenshots/s6-pron-32-doc-theo-cau-read-ri-d-sai-tablet-light.png) | [mobile](../screenshots/s6-pron-32-doc-theo-cau-read-ri-d-sai-mobile-light.png) | [mobile](../screenshots/s6-pron-32-doc-theo-cau-read-ri-d-sai-mobile-dark.png) |
| 34-nghe-chon-chu-they-re-sai | [desktop](../screenshots/s6-pron-34-nghe-chon-chu-they-re-sai-desktop-light.png) | [tablet](../screenshots/s6-pron-34-nghe-chon-chu-they-re-sai-tablet-light.png) | [mobile](../screenshots/s6-pron-34-nghe-chon-chu-they-re-sai-mobile-light.png) | [mobile](../screenshots/s6-pron-34-nghe-chon-chu-they-re-sai-mobile-dark.png) |
| 36-cham-am-tiet-nhan-record-dong-tu-sai | [desktop](../screenshots/s6-pron-36-cham-am-tiet-nhan-record-dong-tu-sai-desktop-light.png) | [tablet](../screenshots/s6-pron-36-cham-am-tiet-nhan-record-dong-tu-sai-tablet-light.png) | [mobile](../screenshots/s6-pron-36-cham-am-tiet-nhan-record-dong-tu-sai-mobile-light.png) | [mobile](../screenshots/s6-pron-36-cham-am-tiet-nhan-record-dong-tu-sai-mobile-dark.png) |
| 38-am-yeu-dem-tu-doc-yeu-sai | [desktop](../screenshots/s6-pron-38-am-yeu-dem-tu-doc-yeu-sai-desktop-light.png) | [tablet](../screenshots/s6-pron-38-am-yeu-dem-tu-doc-yeu-sai-tablet-light.png) | [mobile](../screenshots/s6-pron-38-am-yeu-dem-tu-doc-yeu-sai-mobile-light.png) | [mobile](../screenshots/s6-pron-38-am-yeu-dem-tu-doc-yeu-sai-mobile-dark.png) |
| 41-doc-to-chua-dat | [desktop](../screenshots/s6-pron-41-doc-to-chua-dat-desktop-light.png) | [tablet](../screenshots/s6-pron-41-doc-to-chua-dat-tablet-light.png) | [mobile](../screenshots/s6-pron-41-doc-to-chua-dat-mobile-light.png) | [mobile](../screenshots/s6-pron-41-doc-to-chua-dat-mobile-dark.png) |
| 43-ket-qua-dat-88 | [desktop](../screenshots/s6-pron-43-ket-qua-dat-88-desktop-light.png) | [tablet](../screenshots/s6-pron-43-ket-qua-dat-88-tablet-light.png) | [mobile](../screenshots/s6-pron-43-ket-qua-dat-88-mobile-light.png) | [mobile](../screenshots/s6-pron-43-ket-qua-dat-88-mobile-dark.png) |
| 44-ket-qua-chua-dat-63 | [desktop](../screenshots/s6-pron-44-ket-qua-chua-dat-63-desktop-light.png) | [tablet](../screenshots/s6-pron-44-ket-qua-chua-dat-63-tablet-light.png) | [mobile](../screenshots/s6-pron-44-ket-qua-chua-dat-63-mobile-light.png) | [mobile](../screenshots/s6-pron-44-ket-qua-chua-dat-63-mobile-dark.png) |
| 46-bang-44-am-f3-cot-cach-viet | [desktop](../screenshots/s6-pron-46-bang-44-am-f3-cot-cach-viet-desktop-light.png) | [tablet](../screenshots/s6-pron-46-bang-44-am-f3-cot-cach-viet-tablet-light.png) | [mobile](../screenshots/s6-pron-46-bang-44-am-f3-cot-cach-viet-mobile-light.png) | [mobile](../screenshots/s6-pron-46-bang-44-am-f3-cot-cach-viet-mobile-dark.png) |
| 48-duong-hoc-muc-phat-am-buoc-tiep-theo-ca- | [desktop](../screenshots/s6-pron-48-duong-hoc-muc-phat-am-buoc-tiep-theo-ca--desktop-light.png) | [tablet](../screenshots/s6-pron-48-duong-hoc-muc-phat-am-buoc-tiep-theo-ca--tablet-light.png) | [mobile](../screenshots/s6-pron-48-duong-hoc-muc-phat-am-buoc-tiep-theo-ca--mobile-light.png) | [mobile](../screenshots/s6-pron-48-duong-hoc-muc-phat-am-buoc-tiep-theo-ca--mobile-dark.png) |

## Chạy thật (mockup-real)

- Shadowing: thư viện lấy 30 bài thật từ dữ liệu Chính tả (có mp3) + Speaking mẫu từ `data/speaking.js` (trình duyệt đọc câu hỏi). Ghi âm giả lập: lần 1 nói thiếu/lệch vài từ (cố định theo câu), lần 2 đúng; chấm từng từ đúng/sai/thiếu, câu đạt ≥ 50% lần đầu +10 XP; từ sai vào Nhật ký lỗi, nói đúng lại thì "Đã sửa".
- Công cụ → Chấm Task 1/2 và Chấm Part: dùng cùng bộ chấm với màn Viết/Nói, mở kết quả ở Nhận xét.
- Phát âm (F8): bước đạt ≥ 80% ghi `progress.done('pron')` (+15 XP). `?res=pass&save=1` xem trước kết quả và vẫn ghi tiến độ (dùng cho test).
- Chưa thật: Bài mẫu và Bài học chat vẫn là nội dung mẫu (repo chưa có dữ liệu bài mẫu thật).
- Kiểm: `node tools/demo-flow-dictation.mjs` (phần Shadowing), `node tools/demo-flow-practice.mjs`.

<!-- screens:begin (generated by tools/mockup-screens-doc.mjs) -->

## Danh sách route (khớp `EP.screens`)

| Route | Mô tả | Module |
| --- | --- | --- |
| `#/ielts/shadowing` | Shadowing · thư viện (Tất cả) | s6-practice |
| `#/ielts/shadowing?kind=news` | Thư viện · 1 loại (Tin tức) | s6-practice |
| `#/ielts/shadowing?kind=speaking_mock&part=2` | Thư viện · Speaking mẫu, lọc Part | s6-practice |
| `#/ielts/shadowing?kind=saved` | Thư viện · Đã lưu | s6-practice |
| `#/ielts/shadowing?kind=saved&empty=1` | Thư viện · Đã lưu (rỗng) | s6-practice |
| `#/ielts/shadowing?level=A1&short=1&kind=story` | Thư viện · lọc không khớp | s6-practice |
| `#/ielts/shadowing?kind=user` | Thư viện · Bài của bạn | s6-practice |
| `#/ielts/shadowing?kind=user&empty=1` | Thư viện · Bài của bạn (rỗng) | s6-practice |
| `#/ielts/shadowing?kind=user&add=1` | Thêm bài của bạn | s6-practice |
| `#/ielts/shadowing?kind=user&add=1&err=size` | Thêm bài · tệp quá lớn | s6-practice |
| `#/ielts/shadowing?kind=user&proc=1` | Đang xử lý bài tải lên | s6-practice |
| `#/ielts/shadowing?kind=user&proc=err` | Xử lý bài tải lên · lỗi | s6-practice |
| `#/ielts/shadowing?state=loading` | Thư viện · đang tải | s6-practice |
| `#/ielts/shadowing?state=error` | Thư viện · lỗi tải | s6-practice |
| `#/ielts/shadowing/c1?at=2` | Trình phát · nghe câu | s6-practice |
| `#/ielts/shadowing/c1?at=2&play=1&w=3&ipa=1&tr=1` | Trình phát · tô từ, IPA, bản dịch | s6-practice |
| `#/ielts/shadowing/c1?at=2&mode=rec&rec=1` | Trình phát · đang ghi | s6-practice |
| `#/ielts/shadowing/c1?at=2&r=b` | Trình phát · chấm Tốt | s6-practice |
| `#/ielts/shadowing/c1?at=2&r=a` | Trình phát · chấm Khá | s6-practice |
| `#/ielts/shadowing/c1?at=3&r=a&ipa=1` | Trình phát · chấm Thử lại | s6-practice |
| `#/ielts/shadowing/c1?at=2&mode=rec&r=silent` | Trình phát · im lặng | s6-practice |
| `#/ielts/shadowing/c1?at=2&mode=rec&r=err` | Trình phát · chấm lỗi | s6-practice |
| `#/ielts/shadowing/c1?at=2&opts=1` | Trình phát · tuỳ chọn | s6-practice |
| `#/ielts/shadowing/c1?at=2&word=coffee` | Trình phát · tra từ | s6-practice |
| `#/ielts/shadowing/c1?at=2&word=zzz` | Trình phát · tra từ (hỏi AI) | s6-practice |
| `#/ielts/shadowing/c1?at=9&end=1` | Trình phát · hết bài | s6-practice |
| `#/ielts/shadowing/u1?at=2&trs=err` | Bài của bạn · dịch lỗi | s6-practice |
| `#/ielts/shadowing/u1?at=2&trs=none` | Bài của bạn · chưa dịch | s6-practice |
| `#/ielts/pronunciation/sounds` | Phát âm · Bảng 44 âm | s6-practice |
| `#/ielts/pronunciation/sounds?family=vowel` | Phát âm · tab Nguyên âm | s6-practice |
| `#/ielts/pronunciation/sounds?state=loading` | Phát âm · đang tải | s6-practice |
| `#/ielts/pronunciation/sounds?state=error` | Phát âm · lỗi tải | s6-practice |
| `#/ielts/pronunciation/sounds/9` | Trang âm /θ/ (có video) | s6-practice |
| `#/ielts/pronunciation/sounds/9?novideo=1` | Trang âm · không có video | s6-practice |
| `#/ielts/pronunciation/sounds/9/practice?w=3` | Luyện · sẵn sàng | s6-practice |
| `#/ielts/pronunciation/sounds/9/practice?w=3&s=rec` | Luyện · đang ghi | s6-practice |
| `#/ielts/pronunciation/sounds/9/practice?w=3&s=ok` | Luyện · đạt | s6-practice |
| `#/ielts/pronunciation/sounds/9/practice?w=3&s=bad` | Luyện · không đạt | s6-practice |
| `#/ielts/pronunciation/sounds/9/practice?w=4&s=silent` | Luyện · im lặng | s6-practice |
| `#/ielts/pronunciation/sounds/9/practice?sum=1` | Luyện · màn tổng | s6-practice |
| `#/ielts/tutor` | Gia sư · trang (có hội thoại) | s6-practice |
| `#/ielts/tutor?empty=1` | Gia sư · trống, 5 gợi ý | s6-practice |
| `#/ielts/tutor?busy=1` | Gia sư · đang trả lời | s6-practice |
| `#/ielts/tutor?stopped=1` | Gia sư · đã dừng | s6-practice |
| `#/ielts/tutor?quota=0` | Gia sư · hết lượt AI | s6-practice |
| `#/ielts/tutor?err=1` | Gia sư · lỗi, thử lại | s6-practice |
| `#/ielts/tutor?noai=1` | Gia sư · chưa cấu hình AI | s6-practice |
| `#/ielts/tutor?up=1` | Gia sư · cuộn lên, Tin mới nhất | s6-practice |
| `#/ielts/tutor?clear=1` | Gia sư · hỏi xoá hội thoại | s6-practice |
| `#/ielts/dashboard?tutor=open&empty=1` | Panel nổi · trống | s6-practice |
| `#/ielts/dashboard?tutor=open` | Panel nổi · hội thoại chính | s6-practice |
| `#/ielts/dashboard?tutor=write` | Panel ngữ cảnh · màn Viết | s6-practice |
| `#/ielts/dashboard?tutor=result` | Panel ngữ cảnh · kết quả Đọc/Nghe | s6-practice |
| `#/ielts/dashboard?tutor=speak` | Panel ngữ cảnh · kết quả Nói | s6-practice |
| `#/ielts/plan?busy=1&tutor=open` | Panel nổi · đang trả lời | s6-practice |
| `#/ielts/lessons` | Bài học · danh sách (Writing Task 2) | s6-practice |
| `#/ielts/lessons?tab=speaking` | Bài học · tab Speaking | s6-practice |
| `#/ielts/lessons?tab=listening&empty=1` | Bài học · tab rỗng | s6-practice |
| `#/ielts/lessons?criterion=coherence` | Bài học · lọc theo tiêu chí | s6-practice |
| `#/ielts/lessons?state=loading` | Bài học · đang tải | s6-practice |
| `#/ielts/lessons?state=error` | Bài học · lỗi tải | s6-practice |
| `#/ielts/lessons/w2-intro?step=0` | Bài học · thẻ mở đầu | s6-practice |
| `#/ielts/lessons/w2-intro?step=1` | Bài học · phần dạy | s6-practice |
| `#/ielts/lessons/w2-intro?step=2` | Bài tập · chọn đáp án | s6-practice |
| `#/ielts/lessons/w2-intro?step=2&ex=wrong1` | Bài tập · sai lần 1 (gợi ý) | s6-practice |
| `#/ielts/lessons/w2-intro?step=2&ex=wrong2` | Bài tập · sai lần 2 (hiện đáp án) | s6-practice |
| `#/ielts/lessons/w2-intro?step=2&ex=ok` | Bài tập · đúng | s6-practice |
| `#/ielts/lessons/w2-intro?step=4` | Bài tập · gõ câu ngắn | s6-practice |
| `#/ielts/lessons/w2-intro?step=5` | Bài tập · nghe và gõ lại | s6-practice |
| `#/ielts/lessons/w2-intro?step=6` | Bài tập · viết mở (AI chấm) | s6-practice |
| `#/ielts/lessons/w2-intro?step=6&ex=wait` | Bài tập mở · đang chấm | s6-practice |
| `#/ielts/lessons/w2-intro?step=6&ex=ok` | Bài tập mở · phản hồi | s6-practice |
| `#/ielts/lessons/w2-intro?step=6&ex=quota` | Bài tập mở · hết lượt AI | s6-practice |
| `#/ielts/lessons/w2-intro?step=6&ex=err` | Bài tập mở · lỗi | s6-practice |
| `#/ielts/lessons/w2-intro?step=3&ask=1` | Bài học · hỏi thêm | s6-practice |
| `#/ielts/lessons/w2-intro?step=3&outline=1` | Bài học · dàn bài (màn nhỏ) | s6-practice |
| `#/ielts/lessons/w2-intro?done=1` | Bài học · tổng kết | s6-practice |
| `#/ielts/lessons/w2-intro?state=loading` | Bài học · đang tải | s6-practice |
| `#/ielts/lessons/w2-intro?state=error` | Bài học · lỗi tải | s6-practice |
| `#/ielts/tools` | Công cụ · trang tổng | s6-practice |
| `#/ielts/tools?state=loading` | Công cụ · đang tải | s6-practice |
| `#/ielts/tools/wt2-check` | Chấm Task 2 · trống | s6-practice |
| `#/ielts/tools/wt2-check?w=short` | Chấm Task 2 · dưới 100 từ | s6-practice |
| `#/ielts/tools/wt2-check?w=ok` | Chấm Task 2 · đủ từ | s6-practice |
| `#/ielts/tools/wt2-check?w=ok&quota=0` | Chấm Task 2 · hết lượt AI | s6-practice |
| `#/ielts/tools/wt1a-check?w=ok&file=1` | Chấm Academic Task 1 · có biểu đồ | s6-practice |
| `#/ielts/tools/wt1g-check?w=ok` | Chấm thư General | s6-practice |
| `#/ielts/tools/sp2-check` | Chấm Part 2 · ghi âm | s6-practice |
| `#/ielts/tools/sp2-check?rec=1` | Chấm Part 2 · đang ghi | s6-practice |
| `#/ielts/tools/sp2-check?done=1&prompt=1` | Chấm Part 2 · đã ghi | s6-practice |
| `#/ielts/tools/sp2-check?mode=file` | Chấm Part 2 · tải tệp | s6-practice |
| `#/ielts/tools/sp2-check?mode=file&err=size` | Chấm Part 2 · tệp quá lớn | s6-practice |
| `#/ielts/tools/wt2-sample` | Bài mẫu Task 2 · nhập đề | s6-practice |
| `#/ielts/tools/wt2-sample?prompt=1&band=7` | Bài mẫu Task 2 · sẵn sàng | s6-practice |
| `#/ielts/tools/wt2-sample?busy=1` | Bài mẫu · đang viết | s6-practice |
| `#/ielts/tools/wt2-sample?result=1&band=7` | Bài mẫu Task 2 · kết quả | s6-practice |
| `#/ielts/tools/sp2-sample?result=1` | Bài mẫu Part 2 · kết quả (có giọng đọc) | s6-practice |
| `#/ielts/tools/wt2-sample?prompt=1&err=1` | Bài mẫu · lỗi | s6-practice |
| `#/ielts/tools/wt2-sample?noai=1` | Bài mẫu · chưa cấu hình AI | s6-practice |
| `#/ielts/tools/history` | Lịch sử · Viết | s6-practice |
| `#/ielts/tools/history?tab=s` | Lịch sử · Nói | s6-practice |
| `#/ielts/tools/history?empty=1` | Lịch sử · trống | s6-practice |
| `#/ielts/tools/history?state=error` | Lịch sử · lỗi tải | s6-practice |
| `#/ielts/samples` | Bài mẫu · danh sách Viết | s6-practice |
| `#/ielts/samples?skill=s` | Bài mẫu · danh sách Nói | s6-practice |
| `#/ielts/samples?skill=w&type=a1` | Bài mẫu · lọc Academic Task 1 | s6-practice |
| `#/ielts/samples?q=zzz` | Bài mẫu · không khớp | s6-practice |
| `#/ielts/samples?state=loading` | Bài mẫu · đang tải | s6-practice |
| `#/ielts/samples?state=error` | Bài mẫu · lỗi tải | s6-practice |
| `#/ielts/samples/w1` | Bài mẫu Viết · Task 2 | s6-practice |
| `#/ielts/samples/w1?open=1` | Bài mẫu Viết · cụm từ mở nghĩa | s6-practice |
| `#/ielts/samples/w4` | Bài mẫu Viết · Academic Task 1 | s6-practice |
| `#/ielts/samples/w6` | Bài mẫu Viết · thư General | s6-practice |
| `#/ielts/samples/s3` | Bài mẫu Nói · Part 2 | s6-practice |
| `#/ielts/samples/s1` | Bài mẫu Nói · Part 1 | s6-practice |
| `#/ielts/samples/s5` | Bài mẫu Nói · Part 3 | s6-practice |
| `#/ielts/samples/w1?state=loading` | Bài mẫu · đang tải bài | s6-practice |
| `#/ielts/samples/w1?state=error` | Bài mẫu · lỗi tải bài | s6-practice |
| `#/ielts/pronunciation?s=new` | Lộ trình · người mới (Chặng 0 · Bước 1) | s6-pron |
| `#/ielts/pronunciation?s=new&sheet=cur` | Lộ trình · người mới · chi tiết bước | s6-pron |
| `#/ielts/pronunciation?s=mid` | Lộ trình · giữa chặng (Chặng 2 · Bước 4) | s6-pron |
| `#/ielts/pronunciation?s=mid&sheet=cur` | Lộ trình · chi tiết bước hiện tại | s6-pron |
| `#/ielts/pronunciation?s=mid&sheet=s2-2` | Lộ trình · chi tiết bước đã đạt | s6-pron |
| `#/ielts/pronunciation?s=mid&picker=1&focus=top` | Lộ trình · danh sách chặng | s6-pron |
| `#/ielts/pronunciation?s=mid&unit=4&focus=top` | Lộ trình · xem trước chặng sau | s6-pron |
| `#/ielts/pronunciation?s=mid&tap=locked` | Lộ trình · bấm bước khoá | s6-pron |
| `#/ielts/pronunciation?s=stagedone&just=s0-7` | Lộ trình · vừa xong chặng | s6-pron |
| `#/ielts/pronunciation?s=new&just=s0-1` | Lộ trình · vừa đạt bước → mở bước sau | s6-pron |
| `#/ielts/pronunciation/step/s0-1?s=new&card=1` | Bài · thẻ luật 1 (chữ khác âm) | s6-pron |
| `#/ielts/pronunciation/step/s0-1?s=new&card=3` | Bài · thẻ luật 3 (through: 7 chữ, 3 âm) | s6-pron |
| `#/ielts/pronunciation/step/s0-1?s=new&ex=1` | Đếm âm · chưa trả lời | s6-pron |
| `#/ielts/pronunciation/step/s0-1?s=new&ex=1&ans=ok` | Đếm âm · đúng | s6-pron |
| `#/ielts/pronunciation/step/s0-1?s=new&ex=1&ans=bad` | Đếm âm · sai | s6-pron |
| `#/ielts/pronunciation/step/s0-1?s=new&ex=2&ans=ok` | Gom chữ thành âm · đúng | s6-pron |
| `#/ielts/pronunciation/step/s0-1?s=new&ex=2&ans=bad` | Gom chữ thành âm · sai | s6-pron |
| `#/ielts/pronunciation/step/s0-1?s=new&ex=3&ans=ok` | Chạm chữ câm (know) · đúng | s6-pron |
| `#/ielts/pronunciation/step/s0-1?s=new&ex=4&ans=bad` | Chạm chữ câm (lamb) · sai | s6-pron |
| `#/ielts/pronunciation/step/s1-2?ex=2&ans=ok` | Nghe chọn âm · đúng | s6-pron |
| `#/ielts/pronunciation/step/s1-2?ex=2&ans=bad` | Nghe chọn âm · sai | s6-pron |
| `#/ielts/pronunciation/step/s1-2?ex=1&ans=ok` | Đọc phiên âm · đúng | s6-pron |
| `#/ielts/pronunciation/step/s1-2?ex=4&ans=bad` | Đọc phiên âm (gõ từ) · sai | s6-pron |
| `#/ielts/pronunciation/step/s1-2?ex=3&ans=ok` | Chọn phiên âm · đúng | s6-pron |
| `#/ielts/pronunciation/step/s1-2?ex=3&ans=bad` | Chọn phiên âm · sai | s6-pron |
| `#/ielts/pronunciation/step/s2-4?ex=1&ans=ok` | Nghe chọn từ · đúng | s6-pron |
| `#/ielts/pronunciation/step/s2-4?ex=3&ans=bad` | Nghe chọn từ · sai | s6-pron |
| `#/ielts/pronunciation/step/s3-2?ex=1` | Xếp vào rổ âm · đang xếp | s6-pron |
| `#/ielts/pronunciation/step/s3-2?ex=1&ans=ok` | Xếp vào rổ âm · đúng | s6-pron |
| `#/ielts/pronunciation/step/s3-2?ex=1&ans=bad` | Xếp vào rổ âm · sai (laughs) | s6-pron |
| `#/ielts/pronunciation/step/s4-2?ex=1&ans=ok` | Đọc theo câu (read /red/) · đúng | s6-pron |
| `#/ielts/pronunciation/step/s4-2?ex=2&ans=bad` | Đọc theo câu (read /riːd/) · sai | s6-pron |
| `#/ielts/pronunciation/step/s5-3?ex=1&ans=ok` | Nghe chọn chữ (they're) · đúng | s6-pron |
| `#/ielts/pronunciation/step/s5-3?ex=1&ans=bad` | Nghe chọn chữ (they're) · sai | s6-pron |
| `#/ielts/pronunciation/step/s6-4?ex=2&ans=ok` | Chạm âm tiết nhấn (photography) · đúng | s6-pron |
| `#/ielts/pronunciation/step/s6-4?ex=4&ans=bad` | Chạm âm tiết nhấn (record động từ) · sai | s6-pron |
| `#/ielts/pronunciation/step/s7-2?ex=1&ans=ok` | Âm yếu (can) · đúng | s6-pron |
| `#/ielts/pronunciation/step/s7-2?ex=2&ans=bad` | Âm yếu (đếm từ đọc yếu) · sai | s6-pron |
| `#/ielts/pronunciation/step/s2-4?ex=6` | Đọc to · sẵn sàng | s6-pron |
| `#/ielts/pronunciation/step/s2-4?ex=6&ans=ok` | Đọc to · đạt | s6-pron |
| `#/ielts/pronunciation/step/s2-4?ex=6&ans=bad` | Đọc to · chưa đạt | s6-pron |
| `#/ielts/pronunciation/step/s0-1?s=new&ex=9` | Làm lại câu sai cuối bài | s6-pron |
| `#/ielts/pronunciation/step/s0-1?s=new&res=pass` | Kết quả · đạt (88%) | s6-pron |
| `#/ielts/pronunciation/step/s2-4?res=fail` | Kết quả · chưa đạt (63%) | s6-pron |
| `#/ielts/pronunciation/step/s1-9?ex=1` | Kiểm tra chặng · câu đầu (không có thẻ luật) | s6-pron |
| `#/ielts/pronunciation/sounds` | Bảng 44 âm (F3, cột cách viết) | s6-pron |
| `#/ielts/pronunciation/sounds?family=diph` | Bảng 44 âm · tab Nguyên âm đôi | s6-pron |
| `#/ielts/plan?s=mid&sheet=cur&full=1` | Đường học · mục "Phát âm: bước tiếp theo" (cả trang) | s6-pron |

<!-- screens:end -->
