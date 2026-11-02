# Design system

Thuộc: [Spec tổng](index.md). Dùng chung cho mọi sprint.

- Phong cách: gọn, sáng, tập trung đọc và làm bài; màu chủ đạo teal.
- Nền: Tailwind 4 + shadcn/ui; token là biến CSS trong `web/src/app/globals.css`. Mọi màn chỉ dùng token, không viết mã màu.
- Mockup áp dụng: [S1](sprint-1/design/mockups.html). Sprint sau: tạo `sprint-N/design/mockups.html` khi tới lượt.

## Màu

Giá trị gốc là `oklch` (hue 190 = teal); hex là giá trị xấp xỉ để xem nhanh. Chế độ tối: thêm class `dark` lên `<html>`.

| Token | Sáng | Tối | Dùng cho |
| --- | --- | --- | --- |
| `background` | `oklch(0.985 0.005 190)` · `#F7FBFB` | `oklch(0.19 0.02 235)` · `#0B151C` | Nền trang |
| `foreground` | `oklch(0.22 0.02 220)` · `#101D21` | `oklch(0.96 0.005 200)` · `#EEF3F3` | Chữ chính |
| `card` | `oklch(1 0 0)` · `#FFFFFF` | `oklch(0.205 0 0)` · `#171717` | Thẻ, popover |
| `primary` | `oklch(0.52 0.1 190)` · `#007B76` | `oklch(0.78 0.11 190)` · `#51CEC7` | Nút chính, mục đang chọn, link |
| `primary-foreground` | `oklch(0.985 0 0)` · `#FAFAFA` | `oklch(0.2 0.03 220)` · `#04191F` | Chữ trên nền `primary` |
| `muted` | `oklch(0.955 0.01 200)` · `#E9F2F3` | `oklch(0.269 0 0)` · `#262626` | Nền phụ, nền công tắc |
| `muted-foreground` | `oklch(0.556 0 0)` · `#737373` | `oklch(0.708 0 0)` · `#A1A1A1` | Chữ phụ, nhãn |
| `secondary` / `accent` | `oklch(0.97 0 0)` · `#F5F5F5` | `oklch(0.269 0 0)` · `#262626` | Nút phụ, hover |
| `border` | `oklch(0.922 0 0)` · `#E5E5E5` | `oklch(1 0 0 / 10%)` | Viền, đường kẻ |
| `input` | `oklch(0.922 0 0)` · `#E5E5E5` | `oklch(1 0 0 / 15%)` | Viền ô nhập |
| `ring` | `oklch(0.708 0 0)` · `#A1A1A1` | `oklch(0.556 0 0)` · `#737373` | Viền khi focus |
| `destructive` | `oklch(0.577 0.245 27.3)` · `#E7000B` | `oklch(0.704 0.191 22.2)` · `#FF6467` | Lỗi, hành động nguy hiểm |
| `sidebar` | `oklch(0.97 0.012 190)` · `#EDF8F7` | `oklch(0.205 0 0)` · `#171717` | Nền thanh bên |

- `sidebar-primary`, `sidebar-accent`, `sidebar-border`… theo cùng giá trị với `primary`, `accent`, `border`.
- Mục thanh bên đang chọn: nền `primary/10`, chữ `primary`, đậm 500.
- `chart-1..5`: thang xám shadcn mặc định — sprint có biểu đồ (S5) định nghĩa lại.

### Màu thêm (từ S2, sẽ thêm vào `globals.css` cùng sprint dùng)

| Nhóm | Token | Dùng cho |
| --- | --- | --- |
| Kỹ năng | `skill-l` Nghe · `skill-r` Đọc · `skill-w` Viết · `skill-s` Nói | Chấm kỹ năng, thanh band, biểu đồ (mỗi kỹ năng 1 màu cố định, không dùng chỗ khác) |
| Tô sáng | `hl-yellow` · `hl-green` · `hl-pink` · `hl-blue` | Tô sáng bài đọc (S2) — nền nhạt 40%, chữ giữ `foreground` |
| Trạng thái | `success` · `warning` | Đúng/sai, cảnh báo; chuỗi ngày dùng `amber-500` |

Màu kỹ năng chọn từ thang Tailwind, không trùng `primary`: L sky, R violet, W amber, S rose (tối: bậc sáng hơn 1 nấc).

## Chữ

- Font: **Be Vietnam Pro** (`next/font/google`, subset `latin` + `vietnamese`, weight 400/500/600/700), biến `--font-sans`.
- Số liệu (đồng hồ, điểm): `tabular-nums`.

| Token | Cỡ / dòng | Đậm | Dùng cho |
| --- | --- | --- | --- |
| `text-2xl` | 24 / 32 | 600 | Tiêu đề trang |
| `text-lg` | 18 / 28 | 600 | Tiêu đề thẻ, logo "Exam Prep" |
| `text-base` | 16 / 24 | 400–500 | Nội dung, bài đọc |
| `text-sm` | 14 / 20 | 400–500 | Mục menu, nhãn, dòng cài đặt |
| `text-xs` | 12 / 16 | 500–600 | Nhóm menu (HOA, giãn chữ), chip, chú thích |

## Khoảng cách, bo góc

- Bước 4px của Tailwind: `1 · 2 · 3 · 4 · 6 · 8` (4–32px).
- Lề trang: 16 (mobile), 32 (≥ 640px); nội dung `max-w-5xl` (1024px).
- `--radius` 0.625rem (10px): `rounded-lg` = 10 · `md` = 8 · `sm` = 6 · `xl` = 14 · chip `full`.
- Bóng: chỉ `shadow-sm` cho mục đang chọn / thẻ nổi; không bóng đậm.

## Icon

- Bộ **lucide-react**, nét 2, cỡ 16 (menu, header), 20 (nút), 40 (trang trống). Icon trang trí có `aria-hidden`.
- Tên icon từng mục menu ghi trong `web/src/lib/nav.ts`; thêm mục mới thì ánh xạ ở `nav-icon.tsx`.

## Bố cục

| Vùng | Quy tắc |
| --- | --- |
| Thanh bên | Rộng 256 (`w-64`), cố định, hiện từ ≥ 1024px; có logo chữ "Exam Prep" `primary`, 3 nhóm Học tập · Luyện tập · Tiện ích |
| Dưới 1024px | Thanh bên ẩn; nút ☰ trong header mở **Sheet** trái rộng 288 (`w-72`), bấm mục thì đóng |
| Header | Cao 56 (`h-14`), dính đầu trang, nền `background/90` + mờ, viền dưới · trái: ☰ (mobile) + công tắc IELTS/TOEIC · phải: chuỗi, XP, cấp (ẩn dưới 640px), VI/EN, sáng/tối, ⚙ Cài đặt |
| Nội dung | Căn giữa, `max-w-5xl`, padding như trên |

## Thành phần dùng chung

| Thành phần | Mô tả |
| --- | --- |
| Thẻ | `card`, viền `border`, bo `xl`, padding 16–24 |
| Chip | Cao 24, bo `full`, nền `primary/10`, chữ `primary` `text-xs` 500 (vd "Cấp 15") |
| Nút chính | Nền `primary`, chữ `primary-foreground`, cao 36, bo `lg`, `text-sm` 500 |
| Nút phụ | Nền `secondary`, hoặc viền `border` + nền `background` (outline) |
| Nút ghost | Không nền, hover `muted` — nút icon trong header |
| Nút nguy hiểm | Nền `destructive/10`, chữ `destructive` |
| Công tắc nhóm (segmented) | Nền `muted`, bo `lg`, padding 2; mục chọn nền `card` + chữ `primary` + `shadow-sm` (IELTS/TOEIC, VI/EN, sáng/tối) |
| Vòng tiến độ | Vòng SVG 48–96, nét 6, nền `muted`, phần đầy `primary`; số % giữa vòng `tabular-nums` |
| Huy hiệu band | Chip tròn bo `lg`, `text-lg` 600 `tabular-nums`, nền màu kỹ năng 15% + chữ màu kỹ năng; band tổng nền `primary/10`; dưới sàn ghi "< 4.0" |
| Màu kỹ năng L/R/W/S | Chấm 8 + nhãn "Nghe/Đọc/Viết/Nói" trước tên kỹ năng, thanh band, biểu đồ |
| Đồng hồ (timer) | Chữ `tabular-nums` `text-lg` 600, `mm:ss`; còn ≤ 5 phút → chữ `warning`, ≤ 1 phút → `destructive` |
| Bảng câu hỏi (question palette) | Lưới ô 32×32 bo `md`, số câu · chưa làm: viền `border` · đã làm: nền `primary/15` · đang xem: viền `primary` 2 · gắn cờ: góc trên phải chấm `warning` |
| Trình phát audio | Thẻ ngang: ▶/⏸ tròn 40 `primary`, thanh tiến độ, `mm:ss`, tốc độ 0.75/1/1.25 · chế độ thi: ẩn tua và dừng |
| Tô sáng | Bôi chữ trong bài đọc → thanh nổi 4 màu `hl-*` + "Xoá"; nền màu nhạt, chữ giữ nguyên |
| Toast | Sonner, góc dưới phải; nền `card`, viền `border`, icon trái (thành công `primary`, lỗi `destructive`), tự ẩn 4 giây · huy hiệu mới: icon 🏅 + tên + "+XP" |
| Trang trống "Sắp có" | Giữa trang: icon búa 40 `primary/60` · tiêu đề `text-2xl` · "Sắp có" `text-lg` `primary` 500 · "Tính năng này đang được xây dựng." `text-sm` `muted-foreground`; dùng cho mọi route chưa làm |
| Thẻ chọn (onboarding) | Thẻ viền `border`, bo `xl`, padding 16: tiêu đề `text-sm` 600 + phụ `text-xs` `muted-foreground`; chọn: viền `primary` 2 + nền `primary/10` + dấu ✓ |
| Thanh bước | Thanh cao 6 bo `full`, nền `muted`, phần đầy `primary`; nhãn "Bước n/N" `text-xs` |
| Thẻ đăng nhập | Thẻ giữa trang rộng 400, logo chữ trên cùng, ô nhập + nút chính rộng hết thẻ, link phụ `text-sm` `primary` |
| Dòng cảnh báo | Nền `warning/15`, viền `warning/40`, icon + `text-sm`; dùng cho cảnh báo khả thi |
| Dòng cài đặt | Nhãn `text-sm` 500 + gợi ý `text-xs` `muted-foreground` bên trái, điều khiển bên phải, kẻ `border` giữa các dòng |
| Ô nhập | Cao 36, bo `lg`, viền `input`; focus viền `ring`; lỗi viền `destructive` + dòng lỗi `text-xs` `destructive` bên dưới |

## Quy tắc đồng bộ

- Chỉ dùng token ở file này: màu, cỡ chữ, khoảng cách, bo góc. Không mã màu / cỡ px rời.
- Điểm nhấn duy nhất là `primary`. Màu kỹ năng chỉ cho L/R/W/S; `destructive` chỉ cho lỗi và hành động nguy hiểm.
- Mọi thành phần có bản sáng + tối; kiểm tra tương phản chữ ≥ 4,5:1 cả hai chế độ.
- Mọi nút icon có `aria-label`; mục menu đang chọn có `aria-current="page"`.
- Câu chữ tiếng Việt, ngắn, động từ rõ việc ("Lưu", "Làm lại"); lỗi nói rõ cách sửa ("Ngày thi phải ở tương lai").
