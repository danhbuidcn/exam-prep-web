# F6 — Đăng nhập

Thuộc: [Sprint 1](index.md).

## Mục tiêu

- Đăng ký, đăng nhập, quên mật khẩu. Mỗi người chỉ thấy dữ liệu của mình.

## Logic

- Supabase Auth, email + mật khẩu (ít nhất 8 ký tự).
- Màn Đăng ký có 2 ô tick, không tick sẵn:
  - **Bắt buộc:** "Tôi đồng ý với Điều khoản sử dụng và Chính sách bảo mật" (2 link mở tab mới). Chưa tick → báo "Bạn cần đồng ý để tạo tài khoản", không tạo.
  - **Không bắt buộc:** gửi giọng nói để AI chấm phát âm, kèm dòng "Bản ghi có thể được Google dùng để cải thiện dịch vụ". Không tick → vẫn dùng app, chỉ chưa chấm nói.
- Tạo tài khoản xong → ghi 2 dòng vào `consents` (xem [db-personal.md](../architecture/db-personal.md)): `terms`, và `voice` nếu có tick.
- Chạy local: mail gửi vào Mailpit `http://127.0.0.1:54324`.
- Đăng ký → DB tự tạo `profiles` + `streaks`.
- Kiểm tra mỗi lần vào trang:
  - chưa đăng nhập → `/login`;
  - chưa khảo sát → `/onboarding`;
  - đã đăng nhập mà vào `/login` → dashboard.
- Báo lỗi: "Bạn cần đồng ý để tạo tài khoản" · "Email hoặc mật khẩu không đúng" · "Email đã được đăng ký" · "Mật khẩu phải có ít nhất 8 ký tự" · "Mật khẩu nhập lại không khớp".

## Luồng

```mermaid
flowchart TD
  A(["Đăng ký"]) --> B["Mail xác nhận"] --> C["Bấm link"] --> O["/onboarding"]
  D(["Đăng nhập"]) --> E{"Đúng?"}
  E -->|Đúng, lần đầu| O
  E -->|Đúng, đã khảo sát| H["Dashboard"]
  E -->|Sai| X["Báo lỗi"]
  F(["Quên mật khẩu"]) --> G["Mail đặt lại"] --> I["Mật khẩu mới"] --> D
```

## Mô tả

- 3 màn: Đăng nhập · Đăng ký · Quên mật khẩu ([tài liệu màn s1-account](../design/screens/s1-account.md); demo `#/login`, `#/signup`, `#/forgot`).
- 2 trang công khai, không cần đăng nhập: Điều khoản sử dụng `#/terms` (14 mục), Chính sách bảo mật `#/privacy` (13 mục) (màn #13–#14). Soạn theo Luật BVDLCN 91/2025/QH15 + NĐ 356/2025/NĐ-CP, tham khảo bố cục của ELSA Speak (bỏ phần thanh toán, giới hạn bồi thường 100 USD và hạn khiếu nại 1 năm vì không công bằng với người dùng). Là bản nháp, cần người am hiểu pháp lý duyệt; email liên hệ chưa điền.
