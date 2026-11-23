# F2 — Dashboard + Thống kê TOEIC

Thuộc: [Sprint 7](index.md). Route: `/toeic/dashboard`, `/toeic/progress`.

## Mục tiêu

- Thấy điểm dự đoán, việc hôm nay, tiến bộ theo Part.

## Logic

- Điểm dự đoán: [scoring.md](../design/toeic-scoring.md).
- Phút học = thời gian các lượt làm bài, ôn từ, chính tả… trong ngày; dùng chung hàm S5.
- Thống kê dùng phần lõi S5.

## Mô tả

**Dashboard** (tab "Tổng quan"; 4 khối, theo cùng luật với [S5 F8](../sprint-5/F8-dashboard.md)). XP, cấp, chuỗi ở header; điện thoại hiện lại chuỗi ở ô nhỏ:

| # | Khối | Nội dung |
| --- | --- | --- |
| 1 | Chào | Tên, ngày, "còn N ngày đến kỳ thi". Dưới: ô **Chuỗi** · **Điểm dự đoán /990 → Mục tiêu 750+** ("Chưa đo" khi chưa có) |
| 2 | Kế hoạch hôm nay | [F3](F3-plan.md): x/y xong, "Hôm nay: Nghe dẫn", 3 khối, "Nghỉ hôm nay". Có bài đang làm → thẻ "Tiếp tục" đứng đầu. Thanh "Phút học x/30" nằm ở đầu khối |
| 3 | Gợi ý | Tối đa 1 thẻ. Chưa có điểm: "Làm bài đánh giá Nghe & Đọc để cá nhân hoá lộ trình" · Hoặc làm đề full · Ẩn |
| 4 | Liên kết | "Xem thống kê →" |

- Chuyển sang Thống kê: phút học theo 6 kỹ năng, tổng quan tiến độ, tuần này (T2–CN), điểm kỹ năng x/990 (Nghe /495, Đọc /495; Nói & Viết /400), bài thi gần đây (3 dòng + "Xem tất cả ›").
- Rỗng: "Chưa có bài thi — Làm bài thi đầu tiên →" (ở Thống kê).

**Thống kê** (tab "Thống kê", `/toeic/progress`):

- 4 ô: Điểm dự đoán · % đúng trung bình · Số câu đã luyện · Tổng thời gian.
- "Dự đoán điểm TOEIC": hiện tại, mục tiêu, Nghe/Đọc, "Còn N điểm nữa để đạt mục tiêu — <Nghe|Đọc> là điểm nghẽn lớn nhất."
- % đúng 7 ngày và thời gian học 7 ngày: Nghe · Ngữ pháp · Đọc · Từ vựng.
- Điểm thi thử gần đây + vạch mục tiêu; lịch nhiệt 8 tuần ("x/56 ngày có luyện"); % đúng theo Part 1–7.
- Cuối trang, thêm các khối chuyển từ Dashboard: Phút học (6 kỹ năng) · Tuần này · Điểm kỹ năng x/990 · Bài thi gần đây. Biểu đồ rỗng: "Luyện tập tuần này để xem xu hướng độ chính xác."
