# Màn hình — Sprint 1

Thuộc: [Sprint 1](../index.md). Mockup: [mockups.html](mockups.html) (mở bằng trình duyệt). Màu, chữ, thành phần: [design-system.md](../../design-system.md).

| # | Màn | Route | Mục đích | Thành phần chính | Chức năng |
| --- | --- | --- | --- | --- | --- |
| 1 | Khung IELTS | `/ielts/*` | Điều hướng | Sidebar 16 mục, header, vùng nội dung | [F1](../F1-app-shell.md) |
| 2 | Khung TOEIC | `/toeic/*` | Điều hướng | Sidebar 14 mục, công tắc ở TOEIC | [F1](../F1-app-shell.md) |
| 3 | Menu mobile | (dưới 1024px) | Mở menu | ☰ → sheet trái 288px | [F1](../F1-app-shell.md) |
| 4 | Sắp có | `/[program]/[[...slug]]` | Chỗ cho trang chưa làm | Icon búa, tiêu đề, "Sắp có", mô tả | [F1](../F1-app-shell.md) |
| 5 | Cài đặt | `/settings` | Sửa hồ sơ học | Tài khoản (email, đổi mật khẩu, đăng xuất) + 6 mục (Mục tiêu · Học tập & nhắc nhở · Giao diện · AI · Sao lưu · Làm lại kiểm tra đầu vào) | [F2](../F2-settings.md) |
| 6 | AI chưa cấu hình | `/settings` (mục AI) | Báo thiếu khoá | "Chưa cấu hình AI", lượt `0 / 80`, hướng dẫn đặt `GEMINI_API_KEY` | [F4](../F4-ai-layer.md) |
| 7 | Khung tối | mọi trang | Chế độ tối | Cùng bố cục #1, token tối | [F1](../F1-app-shell.md) |
| 8 | Toast huy hiệu | mọi trang | Báo huy hiệu mới | Icon + "Huy hiệu mới: Chuỗi 3 ngày" + "+XP" | [F3](../F3-progress-xp-streak.md) |
| 9 | Đăng nhập | `/login` | Vào app | Thẻ giữa trang: email, mật khẩu, nút "Đăng nhập", link Đăng ký / Quên mật khẩu | [F6](../F6-auth.md) |
| 10 | Đăng ký | `/register` | Tạo tài khoản | Email, mật khẩu, nhập lại, nút "Tạo tài khoản" | [F6](../F6-auth.md) |
| 11 | Quên mật khẩu | `/forgot-password` | Đặt lại mật khẩu | Email, nút "Gửi link đặt lại", link quay lại | [F6](../F6-auth.md) |
| 12 | Khảo sát — Tên | `/onboarding` | Bước 1/10 | Thanh bước, ô tên, "Tiếp tục" | [F7](../F7-onboarding-survey.md) |
| 13 | Khảo sát — Mục tiêu + ngày thi | `/onboarding` | Bước 5, 7 | Lưới band 5.5–9.0, 4 ô kỹ năng ±, ngày thi / "Chưa đặt lịch" | [F7](../F7-onboarding-survey.md) |
| 14 | Khảo sát — Nhịp tuần | `/onboarding` | Bước 9 | Thẻ giờ/tuần, 4 dòng nhịp tuần, cảnh báo khả thi | [F7](../F7-onboarding-survey.md) |

- Nút ☰ và chip chuỗi/XP: ☰ chỉ hiện dưới 1024px; chuỗi/XP/cấp ẩn dưới 640px.
- Lỗi form: dòng `text-xs` `destructive` dưới ô; toast cho lỗi chung.
- Câu chữ mẫu: "Sắp có" · "Tính năng này đang được xây dựng." · "Chưa cấu hình AI".
