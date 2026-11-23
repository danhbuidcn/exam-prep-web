# F7 — Khảo sát đầu vào

Thuộc: [Sprint 1](index.md).

## Mục tiêu

- Lần đầu đăng nhập: hỏi vài câu để đặt mục tiêu, lịch học, rồi vào dashboard.

## Logic

- Mỗi bước 1 câu. "Tiếp tục" mờ tới khi trả lời. Không có nút bỏ qua (riêng band hiện tại ở bước 4 không bắt buộc).
- Lưu 1 lần ở bước cuối: tên + `onboarded_at` vào `profiles`, giờ nhắc vào `user_settings`, còn lại vào `ielts_profiles`.

| # | Câu hỏi | Lưu vào |
| --- | --- | --- |
| 1 | Tên gọi (điền sẵn) | `display_name` |
| 2 | Thi để làm gì: Du học · Định cư · Công việc · Cá nhân | `purpose` |
| 3 | Academic · General · Chưa chắc (= Academic) | `module` |
| 4 | Đã thi chưa: Lần đầu · Đã thi thử · Đã thi thật; band hiện tại (không bắt buộc) | `exam_experience`, `current_band` |
| 5 | Band mục tiêu 5.5–9.0 (mặc định 7.0; Cài đặt cho 4.0–9.0, khảo sát chọn nhanh mức phổ biến). Nghe, Đọc +0.5; Viết, Nói −0.5 | `target_*` |
| 6 | Khó nhất (chọn nhiều): Viết · Nói · Nghe · Đọc · Thời gian · Từ vựng | `difficulties` |
| 7 | Ngày thi / "Chưa đặt lịch" | `exam_date` |
| 8 | Phút/ngày: 15 · 30 · 60 · 120+ (mặc định 120) | `user_settings.minutes_per_day` |
| 9 | Xem số giờ học mỗi tuần + cảnh báo | — |
| 10 | Giờ nhắc tự nhập `HH:MM`, 08:00–22:00 (mặc định 20:00); sai → lỗi dưới ô, khoá "Hoàn tất" | `reminder_time` |

Bước 9:

- Giờ/tuần = phút/ngày × ngày/tuần ÷ 60.
- Giờ cần = số band phải tăng × 150–250 giờ (chưa biết band hiện tại → tính từ 3.0).
- Không đủ giờ tới ngày thi → "Rất tham vọng. Tăng X band thường mất khoảng A–B giờ. Bạn sẽ có khoảng C giờ đến ngày thi."

## Luồng

```mermaid
flowchart TD
  A(["Đăng nhập lần đầu"]) --> B["/onboarding"] --> C["Bước 1…10"] --> D["Hoàn tất"] --> E["Lưu"] --> F["/ielts/dashboard"]
  G(["Đã khảo sát mà vào /onboarding"]) --> F
```

## Mô tả

- Demo `#/onboarding/1` ([tài liệu màn s1-account](../design/screens/s1-account.md)): đủ 10 bước.
- **Không làm:** bài kiểm tra Nghe/Đọc/Viết/Nói (S5), khảo sát TOEIC (S7).
