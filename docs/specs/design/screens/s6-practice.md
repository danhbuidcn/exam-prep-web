# Mockup S6 · Luyện thêm

Phân hệ `s6-practice`: [demo](../demo/index.html) · code [s6-practice.js](../demo/js/screens/s6-practice.js) + [s6-practice.css](../demo/css/s6-practice.css). Spec: [Sprint 6](../../sprint-6/index.md) (F1–F7). Chính tả (F7 của S3) không nằm ở đây.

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
| F3 Phát âm | Danh sách 42 âm (tab Tất cả · Phụ âm · Nguyên âm · Nguyên âm đôi), thẻ "Âm cần luyện" | [pronunciation](../demo/index.html#/ielts/pronunciation) · [vowel](../demo/index.html#/ielts/pronunciation?family=vowel) | điểm cao nhất lưu theo âm |
| | Trang âm (có / không video) | [9](../demo/index.html#/ielts/pronunciation/9) · [không video](../demo/index.html#/ielts/pronunciation/9?novideo=1) | Luyện 10 từ |
| | Luyện: sẵn sàng · đang ghi · đạt · không đạt · im lặng · tổng | [w=3](../demo/index.html#/ielts/pronunciation/9/practice?w=3) · [rec](../demo/index.html#/ielts/pronunciation/9/practice?w=3&s=rec) · [đạt](../demo/index.html#/ielts/pronunciation/9/practice?w=3&s=ok) · [không đạt](../demo/index.html#/ielts/pronunciation/9/practice?w=3&s=bad) · [im lặng](../demo/index.html#/ielts/pronunciation/9/practice?w=4&s=silent) · [tổng](../demo/index.html#/ielts/pronunciation/9/practice?sum=1) | bấm mic → kết quả, Thử lại, Từ sau, Bỏ qua, màn tổng, Luyện lại |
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
6. **Phát âm:** chỉ /θ/, /ʃ/, /iː/ có bộ 10 từ riêng, âm khác dùng bộ gần nhất; điểm từ hiện trong khối kết quả từng từ (không có ô riêng trên thanh trên); video là khung giả; "Bỏ qua" tính 0 điểm.
7. **Gia sư AI:**
   - Nút nổi ẩn ở **mọi màn làm bài toàn màn hình** (khung màn làm bài), không chỉ Chế độ thi/bài tính giờ, để khỏi che nút; ở đó vào gia sư bằng "Cần trợ giúp?" / "Hỏi gia sư" (panel ngữ cảnh).
   - Panel ngữ cảnh tự có tin mở đầu + câu trả lời mẫu theo bảng spec; ẩn hẳn trong Chế độ thi.
   - 👍 👎 dùng biểu tượng dấu tích / dấu x (bộ icon chưa có ngón tay).
   - Trả lời mẫu chọn theo từ khoá (Writing, Speaking, từ vựng, kế hoạch).
8. **Bài học:** 1 kịch bản mẫu 3 phần · 7 bước dùng cho mọi bài (đủ 4 dạng bài tập: chọn, gõ ngắn, nghe gõ lại, viết mở); màn bài học tự dựng khung toàn màn hình (không dùng `examFrame` vì cần cột "Dàn bài"); dưới 1024px "Dàn bài" mở bằng nút danh sách ở thanh trên (hộp thoại).
9. **Công cụ:** Máy tính band (S2) là 5 thẻ dẫn tới `/ielts/tools/band-total|band-listening|band-reading|band-writing|band-speaking`; module S6 trả `null` cho các route đó để S2 vẽ. Nút Chấm chuyển sang màn kết quả của S4 (`/ielts/feedback/writing/f1`, `/speaking/g1`) đúng như spec "kết quả như S4".
10. **Bài mẫu:** 1 bài Viết đầy đủ (Task 2, chữ chung cho mọi bài, có đếm từ tự động) và 3 bộ Nói (Part 1 · 2 · 3); Task 1 có biểu đồ cột đơn giản thay hình thật.

## Việc cho bước review / người điều phối

- Thêm mục menu **Gia sư AI** (`tutor`, biểu tượng đã có) vào `NAV` trong `data.js`: route `/ielts/tutor` đã chạy (nút nổi và panel đã là lối vào chính).
- S2 cần vẽ `/ielts/tools/band-*` (Máy tính band) và không giữ `/ielts/tools`.
- S4 và S2 mở panel ngữ cảnh bằng `EP.tutorOpen('write' | 'result' | 'speak')` (hoặc chỉ cần link `?tutor=write`…).

## Ảnh

<!--IMAGES-->
