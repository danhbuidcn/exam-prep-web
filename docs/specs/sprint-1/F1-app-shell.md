# F1 — Khung app + điều hướng

Thuộc: [Sprint 1](index.md).

## Mục tiêu

- Có khung dùng cho mọi sprint: menu, header, đổi IELTS/TOEIC. Sáng/tối, VI/EN đổi trong Cài đặt → Giao diện.

## Logic

- Menu ở `lib/nav.ts`, chia nhóm: IELTS 3 nhóm (Học tập · Luyện tập · Tiện ích), TOEIC 2 nhóm (Học tập · Luyện tập).
  - IELTS 16 mục: Học tập (Tổng quan, Gia sư AI, Lộ trình, Thống kê, Bài học, Ngữ pháp, Từ vựng) · Luyện tập (Đề thi thử, Nhận xét, Nhật ký lỗi, Chính tả, Impromptu, Shadowing, Phát âm) · Tiện ích (Công cụ, Bài mẫu).
  - TOEIC 14 mục: Học tập (Tổng quan, Lộ trình, Khoá học, Ngữ pháp, Từ vựng, Gia sư AI, Thống kê) · Luyện tập (Đề thi thử, Luyện Part, Viết, Nói, Chính tả, Shadowing, Phát âm).
- Trang chưa làm → hiện "Sắp có".
- Đổi IELTS/TOEIC → lưu `profiles.program`.
- Cài đặt → Giao diện: sáng/tối lưu `user_settings.theme`, VI/EN lưu `user_settings.locale`.

## Luồng

```mermaid
flowchart TD
  A(["Vào /"]) --> B["/ielts/dashboard"]
  B -->|Bấm TOEIC| C["Lưu lựa chọn"] --> D["/toeic/dashboard"]
  B -->|Dưới 1024px, bấm ☰| E["Mở menu"] -->|Chọn mục| F["Đóng menu"]
```

## Mô tả

- Menu trái rộng 256px, mục đang chọn tô màu.
- Header — Máy tính, tablet: IELTS/TOEIC · chuỗi · XP · cấp · ảnh đại diện. Không có nút VI/EN, sáng/tối. Điện thoại (< 768px): nút chọn IELTS/TOEIC (hoặc `‹` ở Cài đặt, Tài khoản) · tên màn ở giữa · ảnh đại diện; thanh tab dưới Tổng quan · Lộ trình · Đề thi thử · Thống kê · Thêm (hộp thoại giữa màn có đủ mục). Không có icon ⚙; Cài đặt mở từ menu ảnh đại diện.
- Menu ảnh đại diện: tên + email · Tài khoản · Cài đặt · Đăng xuất.
- Màn hình: [screens.md](design/screens.md).
