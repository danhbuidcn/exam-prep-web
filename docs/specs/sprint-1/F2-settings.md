# F2 — Cài đặt

Thuộc: [Sprint 1](index.md).

## Mục tiêu

- 1 trang sửa hồ sơ học, nhắc nhở, giao diện, AI, sao lưu.

## Logic

| Trường | Luật | Báo lỗi |
| --- | --- | --- |
| Phút/ngày | 15–240 | Thời gian học mỗi ngày phải từ 15 đến 240 phút |
| Ngày thi | Trống hoặc từ hôm nay | Ngày thi phải ở tương lai |
| Band mục tiêu | 4.0–9.0, bước 0.5 | — |
| Điểm TOEIC | 10–990 | — |
| Ngày/tuần | 3–7 | — |

- Tạm dừng 1 / 7 / 30 ngày → `paused_until = hôm nay + N`.
- Mật khẩu mới: ít nhất 8 ký tự, nhập lại phải khớp.

## Luồng

```text
/settings → sửa → Lưu
  ├─ đúng → lưu → "Đã lưu"
  └─ sai  → lỗi dưới ô, không lưu
```

## Mô tả

| Mục | Nội dung |
| --- | --- |
| Tài khoản | Email, đổi mật khẩu, Đăng xuất |
| Mục tiêu | Band, Academic/General, ngày thi, phút/ngày, ngày/tuần, mục tiêu TOEIC |
| Học tập & nhắc nhở | Múi giờ, giờ nhắc, tạm dừng |
| Giao diện | Sáng / Tối / Hệ thống · VI / EN |
| AI | Có khoá chưa, lượt hôm nay, công tắc gửi audio |
| Sao lưu | Lần gần nhất, lệnh chạy tay |
| Làm lại kiểm tra đầu vào | Link `/ielts/onboarding` |
