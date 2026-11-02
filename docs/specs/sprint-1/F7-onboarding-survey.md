# F7 — Khảo sát đầu vào

Thuộc: [Sprint 1](index.md).

## Mục tiêu

- Lần đầu đăng nhập, hỏi vài câu để đặt hồ sơ học (mục tiêu, lịch, nhịp tuần) rồi vào dashboard.

## Logic

- Route `/onboarding`, wizard mỗi bước 1 câu, thanh bước + nút Quay lại + "Tiếp tục" (mờ tới khi chọn xong). Giữ đáp án trong state; **lưu 1 lần ở bước cuối** vào `profiles` và đặt `onboarded_at = now()`.
- Bước:

| # | Câu hỏi | Kiểu | Lưu vào |
| --- | --- | --- | --- |
| 1 | Tên gọi (điền sẵn) | Ô nhập | `display_name` |
| 2 | Thi IELTS để làm gì: Du học · Định cư / PR · Công việc · Mục tiêu cá nhân | Chọn 1 | `purpose` |
| 3 | Academic · General Training · Chưa chắc (dùng Academic) | Chọn 1 | `ielts_module` |
| 4 | Kinh nghiệm thi: Lần đầu · Đã thi thử · Đã thi thật; band hiện tại (tuỳ chọn: chưa chắc / band tổng / từng kỹ năng) | Chọn 1 + tuỳ chọn | `exam_experience`, `current_band` |
| 5 | Band mục tiêu 5.5–9.0 (mặc định 7.0); L, R = X + 0.5, W, S = X − 0.5, chỉnh được | Lưới + ± | `target_overall`, `target_l/r/w/s` |
| 6 | Khó khăn nhất: Viết · Nói · Nghe · Đọc · Quản lý thời gian · Từ vựng | Chọn nhiều | `difficulties text[]` |
| 7 | Ngày thi hoặc "Chưa đặt lịch" (hiện "còn N tuần") | Ngày / nút | `exam_date` |
| 8 | Phút/ngày: 15 · 30 · 60 · 120+ (mặc định 120 cho người học này) | Chọn 1 | `minutes_per_day` |
| 9 | Nhịp tuần + cảnh báo khả thi | Chỉ đọc | — |
| 10 | Giờ nhắc (08:00–22:00, mặc định 20:00) | Giờ | `reminder_time` |

- Bước 9: giờ/tuần = `phút × ngày/tuần ÷ 60`; ước giờ cần = (đích − hiện tại) × 150–250 giờ/band (hiện tại mặc định 3.0 nếu chưa biết); giờ có tới ngày thi = giờ/tuần × số tuần. Có ngày thi và giờ có < giờ cần tối thiểu → khối cảnh báo "Rất tham vọng. Tăng X band thường mất khoảng A–B giờ. Bạn sẽ có khoảng C giờ đến ngày thi." Không ngày thi → chỉ hiện nhịp tuần.
- Ngày thi quá khứ bị chặn bằng `profileUpdateSchema` ("Ngày thi phải ở tương lai").
- **Bỏ qua:** kiểm tra đầu vào R/L + S&W (làm ở S5; nút làm lại nằm trong [Cài đặt](F2-settings.md)), bước linh vật, thử lưu thẻ SRS, chọn chương trình (mặc định IELTS, đổi ở header; TOEIC có khảo sát riêng ở S7).
- Bỏ qua cả khảo sát: không có nút — bắt buộc xong bước 1–8 và 10.

## Luồng

```text
Đăng nhập lần đầu → middleware → /onboarding
  bước 1 → … → bước 10 → Hoàn tất
    → ghi profiles (+ onboarded_at) → /ielts/dashboard
Đã khảo sát → /onboarding chuyển về dashboard
```

## Mô tả

- Mockup #12–#14: bước tên, bước đích + ngày thi, bước nhịp tuần + cảnh báo.
- Cột mới của `profiles`: [design/db.md](design/db.md).
- Màn hình: [design/screens.md](design/screens.md).
