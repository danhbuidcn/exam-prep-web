# F10 — Thống kê

Thuộc: [Sprint 5](index.md). Route: `/ielts/stats`. Là tab "Thống kê" cạnh "Tổng quan" ([F8](F8-dashboard.md)).

## Mục tiêu

- Xem tiến bộ theo thời gian. Không dùng AI.

## Logic

- Lọc: Tuần · Tháng (mặc định) · 3 tháng · 6 tháng · Tất cả.
- Bài đầu vào không tính ở mọi khối.
- Khối rỗng: "Chưa có bài trong khoảng này".

## Mô tả

| # | Khối | Nội dung |
| --- | --- | --- |
| 1 | Hoạt động | Số ngày có học; 7 chấm tuần này; lịch nhiệt 12 tuần (0 · 1–2 · 3–5 · ≥ 6 hoạt động/ngày) |
| 2 | Band hiện tại | Band tổng + R/L/W/S, thanh tới mục tiêu |
| 3 | Band theo thời gian | Đường 4 kỹ năng, mỗi điểm 1 bài; nét đứt mục tiêu |
| 4 | Đúng theo dạng câu (R, L) | Dạng → số câu, % đúng, giây/câu; % thấp trước; < 5 câu làm mờ |
| 5 | Viết / Nói | Điểm trung bình 4 tiêu chí, số bài |
| 6 | Giờ học / tuần | Cột = phút đã làm, vạch = phút bắt buộc |
| 7 | Từ vựng | Đã lưu · % nhớ (lượt ôn không "Quên") · đến hạn hôm nay · Nhận diện / Vận dụng · CEFR · nguồn |
| 8 | Mastery | [F7](F7-mastery.md) (chuyển từ Dashboard) |
| 9 | Bài thi gần đây | 5 bài mới nhất + "Xem tất cả". Rỗng: "Chưa có bài thi nào — làm một đề thi thử để thấy band ở đây." |

- Khối 2 + 3 thay cho "Tiến độ theo kỹ năng" và "Số liệu" cũ của Dashboard: "Còn tới mục tiêu: X band" nằm ở khối 2.
- "Số bài đã làm: N" nằm ở đầu khối 9.
