# F2 — Cài đặt

Thuộc: [Sprint 1](index.md).

## Mục tiêu

- Một trang sửa hồ sơ học, nhắc nhở, giao diện, AI, sao lưu.

## Logic

- Route `/settings`; server action `saveSettings(formData)` → `{ ok: true } | { ok: false, errors }`.
- Kiểm bằng `profileUpdateSchema` (zod), lỗi tiếng Việt:

| Trường | Luật | Thông báo |
| --- | --- | --- |
| `minutes_per_day` | 15–240 | Thời gian học mỗi ngày phải từ 15 đến 240 phút |
| `exam_date` | rỗng hoặc ≥ hôm nay (múi giờ hồ sơ) | Ngày thi phải ở tương lai |
| `target_*` | bước 0.5, 4.0–9.0 | — |
| `toeic_target` | 10–990 | — |
| `days_per_week` | 3–7 | — |

- Tạm dừng 1 / 7 / 30 ngày → `paused_until = hôm nay + N`.
- Trạng thái AI: có `GEMINI_API_KEY` → "Đã cấu hình", không → "Chưa cấu hình AI"; lượt hôm nay `x / AI_DAILY_LIMIT` (từ `ai_usage`).
- Sao lưu: đọc `BACKUP_DIR/latest.txt` ([F5](F5-backup.md)).

## Luồng

```text
Mở /settings → sửa → Lưu
  ├─ hợp lệ → ghi profiles → toast "Đã lưu"
  └─ sai    → lỗi dưới từng ô, không ghi
```

## Mô tả

6 mục (+ Tài khoản ở đầu: email, đổi mật khẩu (mới + nhập lại, tối thiểu 8 ký tự, báo "Đã đổi mật khẩu."), Đăng xuất — [F6](F6-auth.md)):

| Mục | Nội dung |
| --- | --- |
| Mục tiêu | Band tổng + 4 kỹ năng, Academic/General, ngày thi hoặc "Chưa đặt lịch", phút/ngày, ngày/tuần, mục tiêu + ngày thi TOEIC |
| Học tập & nhắc nhở | Múi giờ, giờ nhắc, tạm dừng 1/7/30 ngày |
| Giao diện | Sáng / Tối / Theo hệ thống · VI / EN |
| AI | Trạng thái khoá, lượt hôm nay, ID model, công tắc "Gửi audio cho AI chấm phát âm" (tắt; ghi "Google có thể dùng dữ liệu gói free để huấn luyện") |
| Sao lưu | Lần sao lưu gần nhất, lệnh chạy tay, nhắc chọn thư mục đồng bộ cloud/USB |
| Làm lại kiểm tra đầu vào | Link `/ielts/onboarding` (kiểm tra thật: S5) |

- Màn hình: [design/screens.md](design/screens.md).
