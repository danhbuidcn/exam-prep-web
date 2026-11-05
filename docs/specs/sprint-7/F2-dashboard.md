# F2 — Dashboard + Thống kê TOEIC

Thuộc: [Sprint 7](index.md). Route: `/toeic/dashboard`, `/toeic/progress`.

## Mục tiêu

- Thấy điểm dự đoán, việc hôm nay, tiến bộ theo Part.

## Logic

- Điểm dự đoán: [scoring.md](design/scoring.md).
- Phút học = thời gian các lượt làm bài, ôn từ, chính tả… trong ngày; dùng chung hàm S5.
- Thống kê dùng phần lõi S5.

## Mô tả

**Dashboard** (trên → dưới):

| # | Khối | Nội dung |
| --- | --- | --- |
| 1 | Gợi ý đánh giá | Chỉ khi chưa có điểm: "Làm bài đánh giá Nghe & Đọc để cá nhân hoá lộ trình" · Hoặc làm đề full · Ẩn |
| 2 | Chào | Tên, ngày, "còn N ngày đến kỳ thi" |
| 3 | Chỉ số | Chuỗi · cấp + XP · điểm dự đoán /990 ("Chưa đo") · "→ Mục tiêu 750+" |
| 4 | Kế hoạch hôm nay | [F3](F3-plan.md): x/y xong, "Hôm nay: Nghe dẫn", 3 khối, "Nghỉ hôm nay" |
| 5 | Phút học | "x/30 phút" + 6 kỹ năng: Nghe · Đọc · Ngữ pháp · Từ vựng · Nói · Viết |
| 6 | Tiếp tục bài đang làm | |
| 7 | Tổng quan tiến độ | % đúng theo kỹ năng 7 ngày, vạch "Mục tiêu 80%" |
| 8 | Tuần này | T2–CN: đã học / nghỉ / bỏ lỡ |
| 9 | Điểm kỹ năng | x/990; Nghe /495, Đọc /495; Nói & Viết /400 |
| 10 | Bài thi gần đây | 3 dòng + "Xem tất cả ›" |

- Rỗng: "Chưa có bài thi — Làm bài thi đầu tiên →"; biểu đồ "Luyện tập tuần này để xem xu hướng độ chính xác."

**Thống kê:**

- 4 ô: Điểm dự đoán · % đúng trung bình · Số câu đã luyện · Tổng thời gian.
- "Dự đoán điểm TOEIC": hiện tại, mục tiêu, Nghe/Đọc, "Còn N điểm nữa để đạt mục tiêu — <Nghe|Đọc> là điểm nghẽn lớn nhất."
- % đúng 7 ngày và thời gian học 7 ngày: Nghe · Ngữ pháp · Đọc · Từ vựng.
- Điểm thi thử gần đây + vạch mục tiêu; lịch nhiệt 8 tuần ("x/56 ngày có luyện"); % đúng theo Part 1–7.
