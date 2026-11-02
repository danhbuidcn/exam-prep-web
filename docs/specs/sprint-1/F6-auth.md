# F6 — Đăng nhập

Thuộc: [Sprint 1](index.md). Kiến trúc: [database.md](../architecture/database.md).

## Mục tiêu

- Đăng ký, đăng nhập, quên mật khẩu bằng Supabase Auth; mỗi người chỉ thấy dữ liệu của mình.

## Logic

- Supabase Auth, email + mật khẩu (`@supabase/ssr`, phiên lưu cookie).
- Local: email xác nhận / đặt lại mật khẩu vào **Mailpit** `http://127.0.0.1:54324`. Mật khẩu tối thiểu 8 ký tự.
- Google OAuth: chỉ bật khi đưa lên mạng (nút ẩn ở local).
- `middleware.ts`:
  - chưa có phiên → chuyển `/login` (trừ `/login`, `/register`, `/forgot-password`, `/auth/callback`);
  - có phiên mà `profiles.onboarded_at` null → `/onboarding`;
  - có phiên mà vào `/login` → `/{program}/dashboard`.
- Trigger `on auth.users insert` tạo `profiles` (`id = auth.users.id`, `display_name` từ email hoặc Google) + `streaks`.
- RLS `user_id = auth.uid()` mọi bảng người dùng; `profiles`: `id = auth.uid()`. Server dùng client theo phiên; service key chỉ cho worker AI, seed, sao lưu.
- Đăng xuất: `supabase.auth.signOut()` → `/login`.
- Lỗi tiếng Việt: "Email hoặc mật khẩu không đúng" · "Email đã được đăng ký" · "Mật khẩu phải có ít nhất 8 ký tự" · "Mật khẩu nhập lại không khớp".

## Luồng

```text
Đăng ký → email + mật khẩu → mail xác nhận (Mailpit) → bấm link → /auth/callback → /onboarding
Đăng nhập → thành công → (chưa khảo sát ? /onboarding : dashboard) · sai → lỗi dưới form
Quên mật khẩu → nhập email → mail đặt lại → trang đặt mật khẩu mới → Đăng nhập
```

## Mô tả

- 3 màn: Đăng nhập · Đăng ký · Quên mật khẩu — dùng "Thẻ đăng nhập" ([design-system](../design-system.md)).
- Màn hình: [design/screens.md](design/screens.md) · mockup #9–#11.
