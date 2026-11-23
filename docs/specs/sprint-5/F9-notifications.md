# F9 — Thông báo + nhắc học

Thuộc: [Sprint 5](index.md). Route: chuông ở header, `/notifications`.

## Mục tiêu

- Nhắc học đúng giờ, không làm phiền.

## Logic

| Loại | Khi | Nội dung |
| --- | --- | --- |
| `plan_reminder` | Tới giờ nhắc, kế hoạch chưa xong | "Hôm nay còn N việc (~M phút)" |
| `streak_risk` | Từ 22:00, chuỗi ≥ 1, hôm nay chưa học | "Còn X phút để giữ chuỗi N ngày" |
| `vocab_due` | Mở app lần đầu trong ngày, có từ đến hạn | "Có N từ đang chờ ôn" |
| `daily_goal` | Xong mọi việc bắt buộc | "Xong kế hoạch hôm nay!" |
| `milestone_passed` / `milestone_extended` | Sau kiểm tra mốc | Đạt band / mốc +4 tuần |

- Mỗi loại tối đa 1 lần / ngày. Giờ theo `user_settings.timezone`.
- Ngày nghỉ → không gửi `plan_reminder`, `streak_risk`.
- **Thông báo trình duyệt:** service worker `/sw.js`. Bấm "Bật nhắc học" → xin quyền. Được phép + `browser_notify` bật → hiện thông báo; bấm → mở đúng trang.
- Không có máy chủ đẩy: tab đang mở tự kiểm tra mỗi 60 giây và khi mở app. Tab đóng → không nhắc (ghi rõ trong Cài đặt).

## Luồng

```mermaid
flowchart TD
  A(["Tab mở"]) --> B["Mỗi 60 giây kiểm tra"] --> C{"Đến giờ?"}
  C -->|Chưa| B
  C -->|Rồi| D["Ghi thông báo"] --> E{"Đã cho phép?"}
  E -->|Có| F["Hiện trên trình duyệt"] --> G["Bấm"] --> H["Mở trang"]
```

## Mô tả

- **Thông báo ở khối tài khoản (không có chuông):** số chưa đọc là chấm trên ảnh đại diện + mục "Thông báo" đầu menu tài khoản; 10 thông báo mới nhất; "Đánh dấu đã đọc", "Xem tất cả".
- **`/notifications`:** 100 thông báo gần nhất, "N chưa đọc", "Đánh dấu tất cả đã đọc", "Cấu hình nhắc". Rỗng: "Chưa có thông báo".
- **Cài đặt** → Học tập & nhắc nhở: công tắc "Thông báo trên trình duyệt" + trạng thái quyền (Đã cho phép / Bị chặn — hướng dẫn mở lại).
