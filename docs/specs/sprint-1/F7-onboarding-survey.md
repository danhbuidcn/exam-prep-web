# F7 — Khảo sát đầu vào

Thuộc: [Sprint 1](index.md).

## Mục tiêu

- Lần đầu đăng nhập: hỏi vài câu để đặt mục tiêu, lịch học, rồi vào dashboard.

## Logic

- Mỗi bước 1 câu. "Tiếp tục" mờ tới khi trả lời. Không có nút bỏ qua.
- Lưu 1 lần ở bước cuối: tên + `onboarded_at` vào `profiles`, giờ nhắc vào `user_settings`, còn lại vào `ielts_profiles`.

| # | Câu hỏi | Lưu vào |
| --- | --- | --- |
| 1 | Tên gọi (điền sẵn) | `display_name` |
| 2 | Thi để làm gì: Du học · Định cư · Công việc · Cá nhân | `purpose` |
| 3 | Academic · General · Chưa chắc (= Academic) | `module` |
| 4 | Đã thi chưa: Lần đầu · Đã thi thử · Đã thi thật; band hiện tại (không bắt buộc) | `exam_experience`, `current_band` |
| 5 | Band mục tiêu 5.5–9.0 (mặc định 7.0). Nghe, Đọc +0.5; Viết, Nói −0.5 | `target_*` |
| 6 | Khó nhất (chọn nhiều): Viết · Nói · Nghe · Đọc · Thời gian · Từ vựng | `difficulties` |
| 7 | Ngày thi / "Chưa đặt lịch" | `exam_date` |
| 8 | Phút/ngày: 15 · 30 · 60 · 120+ (mặc định 120) | `minutes_per_day` |
| 9 | Xem số giờ học mỗi tuần + cảnh báo | — |
| 10 | Giờ nhắc 08:00–22:00 (mặc định 20:00) | `reminder_time` |

Bước 9:

- Giờ/tuần = phút/ngày × ngày/tuần ÷ 60.
- Giờ cần = số band phải tăng × 150–250 giờ (chưa biết band hiện tại → tính từ 3.0).
- Không đủ giờ tới ngày thi → "Rất tham vọng. Tăng X band thường mất khoảng A–B giờ. Bạn sẽ có khoảng C giờ đến ngày thi."

## Luồng

```text
Đăng nhập lần đầu → /onboarding → bước 1 … 10 → Hoàn tất → lưu → /ielts/dashboard
Đã khảo sát mà vào /onboarding → về dashboard
```

## Mô tả

- Mockup #12–#14: bước tên, bước mục tiêu + ngày thi, bước giờ học.
- **Không làm:** bài kiểm tra Nghe/Đọc/Viết/Nói (S5), khảo sát TOEIC (S7).
