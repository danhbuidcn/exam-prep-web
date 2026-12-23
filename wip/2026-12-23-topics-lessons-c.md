# Chủ đề "Hằng ngày" v3: mỗi chủ đề 2–3 bài nhỏ (phương án C)

## Input
Owner (2026-12-23):
- Sau mẫu 142–165 từ: "tôi thấy mỗi chủ đề như thế vẫn ngắn quá. thử cho tôi 1 đoạn văn chủ đề 1 xem như nào".
- Coordinator đưa 3 phương án (A ~400 từ / B ~700 từ / C chia 2–3 bài nhỏ 200–250 từ mỗi bài). Owner chọn **C**.
- Mọi thay đổi giao diện: mockup + ảnh cho owner xem trước, `ok` mới sửa code.

## Context
- Đợt trước: [topics-content-v2](2026-12-23-topics-content-v2.md) — spec `docs/specs/daily-topics-v2.md`, 3 mẫu `content/seed/daily-topics-v2-samples/` (01 morning-routine, 06 ordering-coffee, 18 at-the-office), mockup `#/ielts/topics/<slug>` 4 bước Đọc · Luyện · Trắc nghiệm · Kết quả, ảnh `docs/specs/design/screenshots/topics-v3/`.
- Bản dài owner đã xem cho chủ đề 1 (coordinator viết trong chat): phần 1 đoạn văn buổi sáng (dậy 6h, bấm báo thức lại, rửa mặt, làm bữa sáng, thứ Sáu nấu phở/bún, trà xanh thay cà phê; 6h30 gọi con 10 tuổi dậy, ăn sáng nói chuyện về ngày mới, tắm, xem thời tiết); phần 2 hội thoại "Hurry up!" (Mum – Minh tìm sách toán, chai nước, kịp xe buýt); phần 3 "Nói về bạn" (3–5 câu tự trả lời). Dùng làm hướng cho chủ đề 1.
- Cấu trúc C (BA chốt số cuối, ghi lý do): 1 chủ đề = 2–3 bài; mỗi bài 200–250 từ (đoạn văn HOẶC hội thoại, các bài khác kiểu nhau), 15–20 câu nghe/nói, 5–6 trắc nghiệm, 6–8 từ vựng, ~15–20 phút. Bài cuối có thêm "Nói về bạn" (câu hỏi mở, tự nói 3–5 câu). Tổng mỗi chủ đề ~500–700 từ, 12–18 trắc nghiệm.
- Giữ tương thích: app cũ đọc `sentences`; đề xuất `lessons[]` mỗi phần tử giống 1 bài v2. Cập nhật `docs/specs/daily-topics-v2.md` (hoặc v3) cho rõ.
- Tiến độ: tính theo bài (vd "Bài 2/3"), "Tiếp tục hôm nay" mở đúng bài đang dở.
- Đợt này CHỈ: spec + 3 chủ đề mẫu đủ bài + mockup + ảnh. KHÔNG sửa code app, KHÔNG viết hàng loạt, KHÔNG deploy.
- Pop up (nếu có): luôn ở giữa màn mọi cỡ (`/home/thuongbv/Documents/AI_coordinator/projects/exam-prep-web/taste.md`).
- Cỡ: M.

Lịch: ba → designer

## Mục: Nội dung mẫu
Vai: ba
- [ ] Sửa spec: chủ đề → `lessons[]` (2–3 bài), số từ/câu/câu hỏi/phút mỗi bài, phần "Nói về bạn"
- [ ] Viết lại 3 chủ đề mẫu (01, 06, 18) theo C; chủ đề 1 theo hướng bản dài ở Context
- [ ] Đếm bằng script (từ, câu, câu hỏi, phút theo công thức đợt trước), `answer`/`evidence` hợp lệ; bảng v2 / C vào `### Kết quả`

## Mục: Mockup
Vai: designer
Phụ thuộc: Nội dung mẫu
- [ ] Mockup: trang chủ đề có danh sách Bài 1/2/3 (tiến độ từng bài, khoá/mở tuỳ BA), trong bài giữ 4 bước Đọc · Luyện · Trắc nghiệm · Kết quả; bài cuối có "Nói về bạn"
- [ ] Danh sách chủ đề: tiến độ theo bài, "Tiếp tục hôm nay" mở đúng bài
- [ ] Chụp 390/768/1440 sáng + tối vào `docs/specs/design/screenshots/topics-v4/`; ghi link GitHub `https://github.com/danhbuidcn/exam-prep-web/blob/main/<đường dẫn>` các ảnh chính (điện thoại trước) vào `### Kết quả`

## Kết quả
