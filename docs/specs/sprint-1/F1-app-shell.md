# F1 — Khung app + điều hướng

Thuộc: [Sprint 1](index.md).

## Mục tiêu

- Có khung dùng cho mọi sprint: menu, header. Đổi IELTS/TOEIC ở Cài đặt → Chương trình học (không có ở header). Sáng/tối, VI/EN đổi trong Cài đặt → Giao diện.

## Logic

- Menu ở `lib/nav.ts`. Mỗi mục menu mở 1 trang có **dải tab nhóm** ở đầu; các trang cũ giữ nguyên route, chỉ gom lại dưới 1 mục (UX review: [wip/2026-11-10-ux-review-report.md](../../../wip/2026-11-10-ux-review-report.md)).
  - IELTS 8 mục, 3 nhóm:
    - Học tập: **Tổng quan** (tab Tổng quan · Thống kê) · **Lộ trình** · **Từ vựng** · **Ngữ pháp** (tab Ngữ pháp · Bài học).
    - Luyện tập: **Đề thi thử** (có nút Chế độ thi, Impromptu) · **Nghe & Nói** (tab Chính tả · Shadowing · Phát âm) · **Nhận xét & lỗi** (tab Nhận xét · Nhật ký lỗi).
    - Tiện ích: **Thư viện** (tab Bài mẫu · Công cụ).
  - TOEIC 7 mục: Học tập: **Tổng quan** (tab Tổng quan · Thống kê) · **Lộ trình** (tab Lộ trình · Khoá học) · **Từ vựng** · **Ngữ pháp**. Luyện tập: **Đề thi thử** (tab Đề thi · Luyện Part) · **Viết & Nói** (tab Viết · Nói) · **Nghe & Nói** (tab Chính tả · Shadowing · Phát âm).
  - **Gia sư AI** không có mục menu: chỉ nút nổi ở góc dưới phải mọi trang ([S6 F4](../sprint-6/F4-tutor.md)); trang `/{program}/tutor` mở từ nút nổi.
  - Route không đổi: mục menu trỏ tới tab đầu; tab sau mở route cũ (ví dụ Thống kê = `/ielts/stats`, Nhật ký lỗi = `/ielts/error-log`).
- Trang chưa làm → hiện "Sắp có".
- Đổi IELTS/TOEIC (ở Cài đặt → Chương trình học) → lưu `profiles.program`, rồi về Tổng quan của chương trình đó.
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
- Header — Máy tính, tablet: chuỗi · XP · cấp · ảnh đại diện. Không có nút VI/EN, sáng/tối. Điện thoại (< 768px): `‹` ở Cài đặt, Tài khoản (các màn khác để trống) · tên màn ở giữa · ảnh đại diện; thanh tab dưới Tổng quan · Lộ trình · Đề thi thử · Từ vựng · Thêm (hộp thoại giữa màn có đủ mục). Không có icon ⚙; Cài đặt mở từ menu ảnh đại diện.
- Menu ảnh đại diện: tên + email · Thông báo (số chưa đọc; hộp thông báo mở cạnh menu bên, tablet/điện thoại là sheet, mở từ sheet "Thêm") · Tài khoản · Cài đặt · Đăng xuất. Ảnh đại diện có chấm số chưa đọc.
- Màn hình: [mục lục màn](../design/screens.md) · [demo](../design/demo/index.html#/ielts/mock-tests).
