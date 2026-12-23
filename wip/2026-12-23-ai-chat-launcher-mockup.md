# Mockup: nút AI chat nổi góc phải, mở 1 phần hoặc toàn màn hình

## Input
Owner (2026-12-23), gửi ảnh nút tròn nổi góc phải dưới (icon robot + lấp lánh, viền tím gradient): "AI chat hỗ trợ nên để góc phải cho hiển thị 1 phần hoặc toàn màn hình." Mọi thay đổi giao diện: mockup + ảnh cho owner xem trước, `ok` mới sửa code.

## Context
- Ảnh owner gửi (mẫu nút): `/tmp/claude-1001/-home-thuongbv-Documents/8ab94b1b-2d18-4c59-8a5d-826c02c87da5/images/1.png`.
- Gia sư AI đã có: trang riêng `#/ielts/tutor` (mockup, `docs/specs/design/screens.md:419-423`: có hội thoại / trống 5 gợi ý / đang trả lời / đã dừng / hết lượt) và panel bên trong màn học (`apps/web/src/features/tutor/ui/tutor-panel.tsx`, `tutor-chat.tsx`). Dùng lại khung chat đó, không vẽ mới phần tin nhắn.
- Yêu cầu: nút tròn nổi góc phải dưới, có ở mọi màn sau đăng nhập (trừ khi đang ghi âm/thi có giờ — Designer chốt danh sách màn ẩn nút). Bấm → khung chat 1 phần ở góc phải (máy tính ~400×600 px, không che hết trang); có nút phóng to toàn màn hình và thu nhỏ lại, nút đóng (×), Esc đóng.
- Điện thoại 390 px: Designer chọn kích thước "1 phần" hợp lý (ví dụ cao ~70% màn, cách mép 8–16 px) + nút toàn màn; nút nổi không che nút chính của màn (thanh tab dưới, nút Nộp/Tiếp).
- Chưa có key AI → khung chat hiện "Thêm API key để dùng" + link Cài đặt › API key (luật v0.6.0). Hết lượt → trạng thái sẵn có.
- Giữ ngữ cảnh: mở chat từ màn bài học thì gợi ý câu hỏi theo bài đó (như panel hiện tại).
- Nếu có pop up: ở giữa màn mọi cỡ (`/home/thuongbv/Documents/AI_coordinator/projects/exam-prep-web/taste.md`).
- KHÔNG sửa code app, KHÔNG deploy. Cỡ: S.

## Mục: Mockup
Vai: designer
- [x] Nút nổi góc phải dưới theo ảnh mẫu (tròn, icon AI, ≥ 56 px, sáng/tối), danh sách màn ẩn nút
- [x] Khung chat: 1 phần (góc phải) ⇄ toàn màn hình, đóng; trạng thái trống, có hội thoại, chưa có key
- [x] Chụp 390/768/1440 sáng + tối vào `docs/specs/design/screenshots/ai-chat-v1/`; link GitHub `https://github.com/danhbuidcn/exam-prep-web/blob/main/<đường dẫn>` các ảnh chính (điện thoại trước) vào `## Kết quả`

## Kết quả

Đã làm: dựng lại nút Gia sư AI nổi + khung chat góc phải trong mockup (`docs/specs/design/demo/js/screens/s6-practice.js`, `css/s6-practice.css`). Không sửa code app, không deploy.

- Nút tròn 56 px, viền tím gradient, icon robot + lấp lánh, mọi màn sau đăng nhập, mọi cỡ. Ở < 1024 px nút nằm trên thanh tab dưới (cách đáy 80 px) nên không che tab.
- Khung 1 phần: 400×600 ở góc phải dưới, không đẩy trang. Điện thoại 390: cách mép 8 px, cao 70%. Nút phóng to ⇄ thu nhỏ, nút ×, Esc đóng. Toàn màn hình: nội dung rộng tối đa 760 px ở giữa.
- Chưa có key: vùng chat hiện "Thêm API key để dùng" + nút tới Cài đặt › API key (thay chữ "nhờ quản trị viên" cũ); không có ô nhập.
- Ẩn nút: màn làm bài/thi có giờ (`.exf`, `.ex-top.exam`), và khi khung chat đang mở. Nút cũ ở thanh trên/menu bên giữ nguyên.
- Mở từ màn bài học: dùng lại panel ngữ cảnh sẵn có (`?tutor=write|result|speak`), không đổi.
- Màn mới trong ô "Màn": `#/ielts/dashboard` (nút đóng), `?tutor=open&empty=1`, `?tutor=open` (hội thoại), `?tutor=open&big=1` (toàn màn), `?tutor=open&noai=1` (chưa có key).
- Ảnh (30 file = 5 trạng thái × 390/768/1440 × sáng/tối) trong `docs/specs/design/screenshots/ai-chat-v1/`. Điện thoại trước:
  - Nút đóng: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-chat-v1/s6-practice-50-nut-gia-su-ai-noi-dong-mobile-light.png
  - Khung 1 phần: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-chat-v1/s6-practice-54-panel-noi-hoi-thoai-chinh-mobile-light.png
  - Toàn màn: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-chat-v1/s6-practice-52-panel-noi-toan-man-hinh-mobile-light.png
  - Chưa có key: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-chat-v1/s6-practice-53-panel-noi-chua-co-api-key-mobile-light.png
  - Trống: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-chat-v1/s6-practice-51-panel-noi-trong-mobile-light.png
  - Máy tính (khung 1 phần): https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-chat-v1/s6-practice-54-panel-noi-hoi-thoai-chinh-desktop-light.png · tối: …-desktop-dark.png

Quyết định tự chọn (Designer): nút ẩn khi khung mở (× đóng, không đổi nút thành ×); tham số màn toàn là `big=1` vì `full=1` làm chụp cả trang; icon robot sẵn có của app + lấp lánh thay vì vẽ mới. Lưu ý cho owner: Q36b (2026-12-08) đã bỏ nút nổi; bản này đảo lại theo yêu cầu owner 2026-12-23. Chưa có mẫu ngoài ảnh owner (≥ 3 mẫu tham khảo không làm: owner đã đưa mẫu).
Kiểm: `node tools/mockup-shots.mjs` không báo lỗi/tràn ngang; xem ảnh 390 sáng/tối, 1440 sáng, toàn màn, chưa key. Chưa đo tương phản bằng số.
Đã dọn: xoá /tmp/ep-shots và script tạm; không có tiến trình nền.
Kinh nghiệm: tham số `full=1` trong hash làm tool chụp ảnh chụp cả trang; đặt tên khác.

## MR
Title: feat(design): floating AI chat button with side card and full-screen mockup

### Summary
- Mockup: nút Gia sư AI tròn nổi góc phải dưới, bấm mở khung chat 400×600 ở góc (điện thoại: cao 70%), có nút phóng to toàn màn hình, thu nhỏ, ×, Esc.
- Chưa có API key: khung hiện "Thêm API key để dùng" + nút tới Cài đặt › API key.
- Ảnh 390/768/1440 sáng + tối: `docs/specs/design/screenshots/ai-chat-v1/`.

### Impact
- Chỉ mockup (`docs/specs/design/demo/js/screens/s6-practice.js`, `css/s6-practice.css`) và ảnh. Không đổi code app.
- Đảo quyết định Q36b (bỏ nút nổi) theo yêu cầu owner 2026-12-23; khung chat không còn đẩy trang sang trái ở ≥ 1024 px.

### Note
- Test: `node tools/mockup-shots.mjs` (không lỗi, không tràn ngang), xem ảnh từng trạng thái.
- Chờ owner duyệt mockup trước khi sửa code app.
