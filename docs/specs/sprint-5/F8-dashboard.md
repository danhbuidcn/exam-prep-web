# F8 — Dashboard

Thuộc: [Sprint 5](index.md). Route: `/ielts/dashboard`.

## Mục tiêu

- Mở web là thấy: hôm nay học gì, đang ở band nào, còn bao xa.

## Logic

- Máy tính: 2 cột, khối 7–11 bên phải. Dưới 1024px: 1 cột.
- 1 khối lỗi → khối đó hiện "Không tải được · Thử lại", khối khác vẫn hiện.
- Không có: quảng cáo, mời bạn, chia sẻ.

## Mô tả

| # | Khối | Nội dung |
| --- | --- | --- |
| 1 | Chào | "Chào {tên}" + ngày + "còn N ngày đến kỳ thi" |
| 2 | 4 ô | XP · Cấp · Chuỗi ngày · Band dự đoán ("ước tính") · Band mục tiêu |
| 3 | Gợi ý | 1 thẻ, "Để sau" ẩn 7 ngày: "Tìm band khởi đầu" / "Hoàn thiện 4 kỹ năng" / "Bật nhắc học" |
| 4 | Xây nền tảng trước đã | Chỉ tầng Tiền IELTS: Ngữ pháp cơ bản → Từ vựng → Phát âm → Shadowing + "Thử một phần của đề" |
| 5 | Kế hoạch hôm nay | [F5](F5-today-plan.md) |
| 6 | Tiếp tục phần đang dở | Lượt dở mới nhất. Rỗng: "Không có bài đang làm dở — bắt đầu một đề thi thử hoặc Chế độ thi." |
| 7 | Số liệu | "Số bài đã làm: N" · "Còn tới mục tiêu: X band" |
| 8 | Tiến độ theo kỹ năng | 4 đường R/L/W/S: tối đa 12 bài gần nhất, đường trung bình 5 bài, nét đứt mục tiêu. Link "Tất cả thống kê" |
| 9 | Mastery | [F7](F7-mastery.md) |
| 10 | Ngữ pháp | Link `/ielts/grammar` |
| 11 | Bài thi gần đây | 5 bài mới nhất + "Xem tất cả". Rỗng: "Chưa có bài thi nào — làm một đề thi thử để thấy band ở đây." |
