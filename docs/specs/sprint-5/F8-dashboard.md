# F8 — Dashboard

Thuộc: [Sprint 5](index.md). Route: `/ielts/dashboard`. Là tab "Tổng quan" (tab kia: "Thống kê" = [F10](F10-stats.md)).

## Mục tiêu

- Mở web là thấy ngay: hôm nay học gì. Mọi số liệu dài nằm ở Thống kê.

## Logic

- 1 việc chính: **Kế hoạch hôm nay**. Chỉ 4 khối; không thêm khối mới mà không bỏ 1 khối cũ.
- XP, Cấp, Chuỗi đã có ở header (máy tính, tablet). Dashboard không lặp XP, Cấp. Chuỗi hiện lại ở ô nhỏ để điện thoại (header ẩn chuỗi) vẫn thấy.
- Máy tính: 2 cột (kế hoạch rộng bên trái, khối 1 + 3 bên phải). Dưới 1024px: 1 cột.
- 1 khối lỗi → khối đó hiện "Không tải được · Thử lại", khối khác vẫn hiện.
- Không có: quảng cáo, mời bạn, chia sẻ.

## Mô tả

| # | Khối | Nội dung |
| --- | --- | --- |
| 1 | Chào | "Chào {tên}" + ngày + "còn N ngày đến kỳ thi". Dưới: 2 ô nhỏ **Chuỗi ngày** · **Band dự đoán → Band mục tiêu** ("ước tính") |
| 2 | Kế hoạch hôm nay | [F5](F5-today-plan.md). Có lượt làm dở → thẻ "Tiếp tục: {tên bài}" đứng đầu khối. Rỗng: "Không có bài đang làm dở" không hiện, bỏ qua |
| 3 | Gợi ý | Tối đa 1 thẻ, "Để sau" ẩn 7 ngày. Thứ tự: "Tìm band khởi đầu" → "Hoàn thiện 4 kỹ năng" → "Bật nhắc học". Tầng Tiền IELTS: thẻ này là "Xây nền tảng trước đã" (Ngữ pháp cơ bản → Từ vựng → Phát âm → Shadowing, "Thử một phần của đề") |
| 4 | Liên kết | "Xem thống kê →" (tab Thống kê) |

Đã chuyển khỏi Dashboard: số liệu, tiến độ theo kỹ năng, Mastery, bài thi gần đây → [F10](F10-stats.md). Link "Ngữ pháp" bỏ (đã có menu).
