# F6 — Đăng nhập

Thuộc: [Sprint 1](index.md).

## Mục tiêu

- Đăng ký, đăng nhập, quên mật khẩu. Mỗi người chỉ thấy dữ liệu của mình.

## Logic

- Supabase Auth, email + mật khẩu (ít nhất 8 ký tự).
- Chạy local: mail gửi vào Mailpit `http://127.0.0.1:54324`.
- Đăng ký → DB tự tạo `profiles` + `streaks`.
- Kiểm tra mỗi lần vào trang:
  - chưa đăng nhập → `/login`;
  - chưa khảo sát → `/onboarding`;
  - đã đăng nhập mà vào `/login` → dashboard.
- Báo lỗi: "Email hoặc mật khẩu không đúng" · "Email đã được đăng ký" · "Mật khẩu phải có ít nhất 8 ký tự" · "Mật khẩu nhập lại không khớp".

## Luồng

```text
Đăng ký → mail xác nhận → bấm link → /onboarding
Đăng nhập → đúng → /onboarding (lần đầu) hoặc dashboard · sai → báo lỗi
Quên mật khẩu → mail đặt lại → nhập mật khẩu mới → Đăng nhập
```

## Mô tả

- 3 màn: Đăng nhập · Đăng ký · Quên mật khẩu (mockup #9–#11).
