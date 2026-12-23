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
- [ ] Nút nổi góc phải dưới theo ảnh mẫu (tròn, icon AI, ≥ 56 px, sáng/tối), danh sách màn ẩn nút
- [ ] Khung chat: 1 phần (góc phải) ⇄ toàn màn hình, đóng; trạng thái trống, có hội thoại, chưa có key
- [ ] Chụp 390/768/1440 sáng + tối vào `docs/specs/design/screenshots/ai-chat-v1/`; link GitHub `https://github.com/danhbuidcn/exam-prep-web/blob/main/<đường dẫn>` các ảnh chính (điện thoại trước) vào `## Kết quả`

## Kết quả
