# F1 — Khung app + điều hướng

Thuộc: [Sprint 1](index.md).

## Mục tiêu

- Có khung dùng cho mọi sprint: menu, header, đổi IELTS/TOEIC, sáng/tối, VI/EN.

## Logic

- Menu ở `lib/nav.ts`, chia 3 nhóm: Học tập · Luyện tập · Tiện ích.
  - IELTS 16 mục: Tổng quan, Gia sư AI, Lộ trình, Đề thi thử, Nhận xét, Nhật ký lỗi, Thống kê, Bài học, Ngữ pháp, Từ vựng, Chính tả, Impromptu, Shadowing, Phát âm, Công cụ, Bài mẫu.
  - TOEIC 14 mục: Tổng quan, Lộ trình, Đề thi thử, Luyện Part, Viết, Nói, Khoá học, Ngữ pháp, Từ vựng, Chính tả, Shadowing, Phát âm, Gia sư AI, Thống kê.
- Trang chưa làm → hiện "Sắp có".
- Đổi IELTS/TOEIC → lưu `profiles.program`.
- Sáng/tối → lưu `user_settings.theme`. VI/EN → lưu `user_settings.locale`.

## Luồng

```text
Vào / → /ielts/dashboard
Bấm TOEIC → lưu → /toeic/dashboard
Dưới 1024px → bấm ☰ mở menu, chọn mục thì đóng
```

## Mô tả

- Menu trái rộng 256px, mục đang chọn tô màu.
- Header: IELTS/TOEIC · chuỗi · XP · cấp · VI/EN · sáng/tối · ⚙.
- Màn hình: [screens.md](design/screens.md).
