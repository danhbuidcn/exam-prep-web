# F4 — Gia sư AI

Thuộc: [Sprint 6](index.md). Route: `/ielts/tutor` + panel nổi. Code: `lib/tutor/`.

## Mục tiêu

- Hỏi đáp với gia sư biết mục tiêu, band và lỗi của mình.

## Logic

- Mỗi người 1 hội thoại chính / chương trình; trang và panel nổi dùng chung. Panel ngữ cảnh tạo hội thoại riêng, mở lại được từ lịch sử.
- Hướng dẫn cho AI (dựng ở server, không lưu):
  - Vai gia sư IELTS/TOEIC; trả lời theo ngôn ngữ giao diện, ví dụ tiếng Anh.
  - Hồ sơ: tên, band mục tiêu, band dự đoán, ngày thi, tầng.
  - 5 lỗi Viết/Nói lặp nhiều nhất + 5 lỗi Đọc/Nghe gần nhất.
  - Không viết bài hộ, chỉ hướng dẫn.
- Gửi kèm ≤ 20 tin gần nhất. Không cache, không qua hàng chờ.
- Mỗi tin gửi = 1 lượt AI. Hết lượt → tin vẫn lưu, "Hết lượt AI hôm nay — gửi lại sau 0h" + Gửi lại. Gọi lỗi → "Chưa trả lời được. Thử lại", không trừ lượt.
- **Thẻ hành động + gợi ý:** AI kết thúc bằng `<meta>{"actions":[…],"suggest":["…","…"]}</meta>`. Server tách ra, không hiện. Chỉ nhận mã trong danh sách: `mock-tests?skill=…`, `grammar`, `vocab`, `shadowing`, `pronunciation`, `lessons`, `error-log`, `plan`, `tools`, `samples`. Khối hỏng → bỏ, vẫn hiện câu trả lời.

**Panel ngữ cảnh tự gửi tin mở đầu:**

| Mở từ | Gửi kèm | Yêu cầu |
| --- | --- | --- |
| Màn Viết (S4) | Task, dạng, đề, 3 lỗi chính bài gần nhất | Cách làm đề này; không viết bài |
| Kết quả Đọc/Nghe (S2) | Điểm, band, số câu sai theo dạng | Mỗi dạng: lý do, 3 bước, 1 câu hỏi kiểm tra |
| Kết quả Nói (S4) | Part, lời nói rút gọn, band 4 tiêu chí | 3 việc sửa trước, 1 câu mẫu mỗi việc |

## Luồng

```mermaid
flowchart TD
  A(["Mở gia sư"]) --> B["Gợi ý điền sẵn"] --> C["Gửi"] --> D["Trả lời chạy dần"] --> E["Thẻ hành động"] --> F["Mở trang"]
```

## Mô tả

- **Lối vào:** menu "Gia sư AI"; nút nổi góc phải dưới mọi trang → panel phải rộng 420px (⤢ mở trang, ✕). Ẩn ở trang luyện phát âm, Chế độ thi, bài đang tính giờ.
- **Panel ngữ cảnh:** "Cần trợ giúp?" ở màn Viết; "Hỏi gia sư" ở kết quả Đọc/Nghe/Nói. Ẩn trong Chế độ thi.
- Header: "Gia sư AI", "● Mục tiêu band x.x"; 🧹 xoá hội thoại (hỏi lại); 🔊 tự đọc.
- Trống: "Chào <tên>! Mình là gia sư IELTS của bạn.", "Mục tiêu: band x.x · còn N ngày", 5 gợi ý: Cải thiện Writing Task 2 · Luyện Speaking Part 2 · Mẹo đọc nhanh hơn · Lập kế hoạch học · Ôn từ vựng IELTS. Bấm gợi ý → chỉ điền ô, chưa gửi.
- Ô nhập "Hỏi gia sư về IELTS…" (≤ 2.000 ký tự), 🎤 mở hộp ghi âm ở giữa màn hình (sóng âm, đồng hồ, chữ hiện dần; Gửi = gửi ngay lời nói, Huỷ = bỏ), gửi. Enter gửi · Shift+Enter xuống dòng. "Gia sư là AI, có thể sai."
- Đang trả lời: nút gửi thành ■ dừng; dừng → giữ phần đã có, ghi "(đã dừng)".
- Dưới tin gia sư: 👍 · 👎 · 🔊 · 🗑; 0–2 thẻ hành động; 2 chip "Gợi ý tiếp".
- Cuộn lên → "↓ Tin mới nhất".
