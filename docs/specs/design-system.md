# Design system

Giá trị token: `web/src/app/globals.css`. Chỉ dùng token, không viết mã màu hay px rời. Mockup: [S1](sprint-1/design/mockups.html).

## Màu

| Token | Dùng cho |
| --- | --- |
| `background` · `foreground` | Nền trang · chữ chính |
| `card` | Thẻ, popover |
| `primary` (teal) | Điểm nhấn duy nhất: nút chính, mục đang chọn, link |
| `muted` · `muted-foreground` | Nền phụ · chữ phụ |
| `secondary` / `accent` | Nút phụ, hover |
| `border` · `input` · `ring` | Viền · viền ô nhập · viền focus |
| `destructive` | Chỉ lỗi và hành động nguy hiểm |
| `sidebar` | Nền thanh bên |
| `skill-l` sky · `skill-r` violet · `skill-w` amber · `skill-s` rose | Chỉ cho kỹ năng L/R/W/S (từ S2) |
| `hl-yellow` `hl-green` `hl-pink` `hl-blue` | Tô sáng bài đọc (S2) |
| `success` · `warning` | Đúng/sai, cảnh báo; chuỗi ngày `amber-500` |

Tối: class `dark` trên `<html>`. Tương phản chữ ≥ 4,5:1 cả 2 chế độ.

## Chữ, khoảng cách, icon

- Font **Be Vietnam Pro** (400–700). Số liệu: `tabular-nums`.
- Cỡ: `text-2xl` tiêu đề trang · `text-lg` tiêu đề thẻ · `text-base` nội dung · `text-sm` menu, nhãn · `text-xs` chip, chú thích.
- Khoảng cách bước 4px. Lề trang 16 (mobile) / 32. Nội dung `max-w-5xl`.
- Bo: `--radius` 10px. Bóng: chỉ `shadow-sm`.
- Icon **lucide-react**, cỡ 16 / 20 / 40. Nút icon có `aria-label`.

## Bố cục

| Vùng | Quy tắc |
| --- | --- |
| Thanh bên | 256px, từ ≥ 1024px; 3 nhóm Học tập · Luyện tập · Tiện ích |
| < 1024px | ☰ mở sheet trái 288px |
| Header | Cao 56, dính đầu: ☰ + IELTS/TOEIC · chuỗi, XP, cấp (ẩn < 640px), VI/EN, sáng/tối, ⚙ |

## Responsive

| Loại máy | Chiều rộng mockup | Khoảng áp dụng | Bố cục |
| --- | --- | --- | --- |
| Điện thoại | 390px | < 768px | 1 cột, ☰ menu, lề 16 |
| Tablet | 768px | 768–1023px | 1–2 cột, ☰ menu, lề 24 |
| Máy tính | 1440px | ≥ 1024px | Thanh bên 256px, lề 32 |

- Mỗi màn có mockup 3 file: `sprint-N/design/mockups/<màn>-mobile.html`, `<màn>-tablet.html`, `<màn>-desktop.html`.
- Không cuộn ngang ở cả 3 chiều rộng. Vùng bấm ≥ 44px.
- Ảnh chụp và test bấm thử làm đủ 3 loại máy × sáng/tối.

## Thành phần

| Thành phần | Mô tả |
| --- | --- |
| Thẻ | `card`, viền, bo `xl`, padding 16–24 |
| Chip | Cao 24, bo `full`, nền `primary/10`, chữ `primary` |
| Nút | Chính `primary` cao 36 · phụ `secondary`/outline · ghost · nguy hiểm `destructive/10` |
| Công tắc nhóm | Nền `muted`; mục chọn nền `card` + chữ `primary` |
| Vòng tiến độ | SVG 48–96, nét 6, % ở giữa |
| Huy hiệu band | Nền màu kỹ năng 15%; band tổng nền `primary/10`; dưới sàn ghi "< 4.0" |
| Đồng hồ | `mm:ss`; ≤ 5 phút `warning`, ≤ 1 phút `destructive` |
| Bảng số câu | Ô 32×32 · đã làm nền `primary/15` · đang xem viền `primary` · cờ chấm `warning` |
| Trình phát audio | ▶/⏸, thanh tiến độ, `mm:ss`, tốc độ 0.75/1/1.25; chế độ thi ẩn tua, dừng |
| Toast | Sonner, góc dưới phải, tự ẩn 4 giây |
| Trang "Sắp có" | Icon búa, tiêu đề, "Sắp có", "Tính năng này đang được xây dựng." |
| Thẻ chọn | Chọn: viền `primary` 2 + nền `primary/10` + ✓ |
| Thanh bước | Cao 6, nhãn "Bước n/N" |
| Thẻ đăng nhập | Giữa trang, rộng 400 |
| Dòng cảnh báo | Nền `warning/15` + icon |
| Ô nhập | Cao 36; lỗi viền `destructive` + dòng lỗi `text-xs` bên dưới |

## Câu chữ

Tiếng Việt, ngắn, động từ rõ việc ("Lưu", "Làm lại"); lỗi nói cách sửa ("Ngày thi phải ở tương lai").
