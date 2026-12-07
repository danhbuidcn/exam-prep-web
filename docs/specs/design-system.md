# Design system

Cùng phong cách với Daynest (bộ màu Bạc hà, nền ấm, bo tròn); font giữ Be Vietnam Pro. Bảng token dưới đây là nguồn duy nhất: `web/src/app/globals.css` và CSS mockup lấy giá trị từ đây. Chỉ dùng token, không viết mã màu hay px rời; mockup chạy `tools/check-tokens.sh` trước khi báo xong. Mockup: [demo chung toàn project](design/demo/index.html) ([cách làm](design/README.md)); demo cũ từng sprint giữ để tham khảo.

## Màu

| Token | Sáng | Tối | Dùng cho |
| --- | --- | --- | --- |
| `background` | `#FAF8F5` | `#1B1A1E` | Nền trang |
| `foreground` | `#2F2D33` | `#F2EFEA` | Chữ chính |
| `card` | `#FFFFFF` | `#25232A` | Thẻ, popover |
| `primary` | `#5BBE98` | `#5BBE98` | Nền nút chính, mục chọn, công tắc bật. Chữ trên nền này dùng `primary-foreground` |
| `primary-foreground` | `#2F2D33` | `#1B1A1E` | Chữ trên `primary` (chữ tối, vì trắng trên mint chỉ 2,2:1) |
| `primary-text` | `#2B7A5C` | `#7FD1B0` | Chữ, icon, link màu nhấn (đạt ≥ 4,5:1) |
| `muted` · `muted-foreground` | `#F1ECE5` · `#6B6672` | `#2F2C34` · `#A8A3B0` | Nền phụ · chữ phụ |
| `secondary` | `#F6F2EC` | `#2F2C34` | Nút phụ, hover |
| `sidebar` | `#F4F0E9` | `#211F25` | Nền thanh bên |
| `border` · `input` | `#EFEAE3` · `#D9D2C8` | `#3A3640` · `#4A4650` | Viền · viền ô nhập |
| `ring` | = `primary` | = `primary` | Viền focus |
| `destructive` | `#C2413F` | `#F28B8D` | Chỉ lỗi và hành động nguy hiểm |
| `success` · `warning` | `#15803D` · `#B45309` | `#4ADE80` · `#FBBF24` | Đúng/sai, cảnh báo; chuỗi ngày `amber-500` |
| `skill-l` sky · `skill-r` violet · `skill-w` amber · `skill-s` rose | `#0369A1` · `#6D28D9` · `#B45309` · `#BE123C` | `#7DD3FC` · `#C4B5FD` · `#FCD34D` · `#FDA4AF` | Chỉ cho kỹ năng L/R/W/S (từ S2) |
| `hl-yellow` · `hl-green` | `#FDE68A` · `#BBF7D0` | `#6B5B14` · `#14532D` | Tô sáng bài đọc · tô chỗ đáp án (S2). `hl-pink` `hl-blue`: chưa dùng |
| `exam` · `exam-foreground` | `#3B1D6E` · `#F5F3FF` | `#4C2A8A` · `#F5F3FF` | Header Chế độ thi (S2) |
| `pron` | = `skill-l` 55% + `success` (≈ `#0B7374`) | = `skill-l` 55% + `success` | Màu riêng Lộ trình phát âm (F8 S6): dải chặng, nút bước, nút nghe. Chữ trên nền này dùng `on-skill` |

Tối: class `dark` trên `<html>`. Tương phản chữ ≥ 4,5:1 cả 2 chế độ.

## Hướng mới "Mint Play" (Q39a, 2026-12-08)

Giữ bảng màu trên; thêm token (ở `apps/web/src/app/globals.css` và mockup `redesign.css`) và luật dùng. Chi tiết + demo: [screens/redesign.md](design/screens/redesign.md).

| Token | Giá trị | Dùng cho |
| --- | --- | --- |
| `elev-card` · `elev-lift` (Tailwind `shadow-card` · `shadow-lift`) | sáng `0 4 12 rgb(47 45 51 / .06)` · `0 10 24 / .12`; tối `rgb(0 0 0 / .3)` · `/ .45` | Bóng thẻ · bóng khi rê/nổi |
| `radius-hero` (`rounded-hero`) | 1.75rem (28) | Khối hero đầu màn, banner chặng |
| `dur-fast` · `dur-base` · `dur-slow` | 150 · 240 · 480 ms | Rê/bấm · chuyển cảnh · hiệu ứng "xong" |
| `ease-pop` | `cubic-bezier(.22,1,.36,1)` | Mọi chuyển động nảy nhẹ |
| Nền nhạt theo kỹ năng | `color-mix(in srgb, var(--skill-x) 14%, transparent)` | Ô icon 44×44 bo 14, chip, dải nhấn thẻ |
| Hero | gradient `primary` 22% → `card`, viền `primary` 30%, bo 28 | Khối "việc chính" của màn |

- Mỗi màn: 1 nút chính cao 52 (hero) hoặc 48; hiệu ứng chỉ cho tick xong, mở khoá, xong bài, và đều tắt khi `prefers-reduced-motion`.
- Tab dưới: mục đang chọn có viên thuốc nền `primary/20`, nhãn 12 px.
- Component dùng chung mới (Q39e viết): thẻ trạng thái (hình mầm + câu + nút) và khung chờ lướt sáng; Q39b–d dùng lại.

## Chữ, khoảng cách, icon

- Font **Be Vietnam Pro** (400–700). Số liệu: `tabular-nums`.
- Cỡ: `text-2xl` tiêu đề trang · `text-lg` tiêu đề thẻ · `text-base` nội dung · `text-sm` menu, nhãn · `text-xs` chip, chú thích.
- Khoảng cách bước 4px. Lề trang 16 (mobile) / 32. Nội dung rộng hết vùng bên phải menu, không đặt chiều rộng tối đa.
- Bo: thẻ 20 · nút, ô nhập 16 · hộp thoại 24 · chip 999. Bóng nhẹ: `0 4 12 rgba(47,45,51,0.06)`.
- Icon **lucide-react**, cỡ 16 / 20 / 40. Nút icon có `aria-label`.

## Bố cục

| Vùng | Quy tắc |
| --- | --- |
| Thanh bên | 256px, từ ≥ 1024px; logo · chọn chương trình · 3 nhóm Học tập · Luyện tập · Tiện ích · chân: chuỗi, XP, cấp + tên, email + Tài khoản · Cài đặt · Đăng xuất |
| < 1024px | Thanh tab dưới cao 64: 4 tab (Lộ trình · Tổng quan · Đề thi thử · Từ vựng) + "Thêm" (sheet: tên, email, chuỗi/XP/cấp, chọn chương trình, lưới mục, nhóm Tài khoản) |
| Không có header trên | Màn phụ (Cài đặt, Tài khoản) < 1024px: hàng `‹` + tên màn ở đầu nội dung. Trang có tab nhóm: ẩn h1 trùng tên tab |

### Khung trang thống nhất

Mọi màn trong khung app dùng đúng 1 khung `.page` do `base.css` định nghĩa; phân hệ không tự đặt lại `max-width`, lề, nền, font.

| Token | Giá trị | Ghi chú |
| --- | --- | --- |
| `--page-gutter` | 32 (máy tính) · 24 (tablet) · 16 (điện thoại) | lề trái/phải của nội dung |
| `--page-max` | 1680px | nội dung kín chiều ngang tới 1744px; màn 1920 chỉ còn lề nhỏ, không có dải trống |
| `--page-narrow` / `--read-max` | 880px / 760px | màn đọc nhiều chữ (bài viết, gia sư, thông báo): cột hẹp nằm **trong** khung, căn trái cùng lề với tiêu đề trang |

- Màn dạng lưới/danh sách: thẻ tự giãn `repeat(auto-fill, minmax(…, 1fr))` để lấp bề rộng.
- Nền, màu chữ, font (Be Vietnam Pro), cỡ chữ thân, `h1` (24/32, 600): cùng token ở mọi màn; màn toàn màn hình (đăng nhập, làm bài) dùng cùng nền và font, chỉ khác khung.
- Kiểm tra: `node tools/check-shell.mjs` (mọi route × 1920/1440/768/390 × sáng/tối) phải báo 0 lệch.

## Responsive

| Loại máy | Chiều rộng mockup | Khoảng áp dụng | Bố cục |
| --- | --- | --- | --- |
| Điện thoại | 390px | < 768px | 1 cột, thanh tab dưới, lề 16 |
| Tablet | 768px | 768–1023px | 1–2 cột, thanh tab dưới, lề 24 |
| Máy tính | 1440px (kiểm thêm 1920px) | ≥ 1024px | Thanh bên 256px, lề 32 |

- Mockup là 1 demo chung bấm được `design/demo/index.html` (mỗi phân hệ 1 file màn riêng), có ô chọn 3 thiết bị và menu "Màn"; link `#/<route>?d=mobile|tablet|desktop`. Bố cục theo bề rộng khung (container query).
- Không cuộn ngang ở cả 3 chiều rộng. Vùng bấm ≥ 44px.
- Ảnh chụp và test bấm thử làm đủ 3 loại máy × sáng/tối.

## Thành phần

| Thành phần | Mô tả |
| --- | --- |
| Thẻ | `card`, viền, bo 20, padding 16–24 |
| Chip | Cao 24, bo `full`, nền `primary/10`, chữ `primary` |
| Nút | Chính `primary` + chữ `primary-foreground` 700, cao 48 · phụ `secondary`/outline · ghost · nguy hiểm `destructive/10` |
| Công tắc nhóm | Nền `muted`; mục chọn nền `card` + chữ `primary` |
| Dải tab nhóm | Đầu trang của mục menu gom nhiều trang (Tổng quan · Thống kê, Chính tả · Shadowing · Phát âm…). Dùng kiểu Công tắc nhóm; tối đa 4 tab; mỗi tab là 1 route riêng; điện thoại: cuộn ngang được trong dải (trang không cuộn ngang) |
| Vòng tiến độ | SVG 48–96, nét 6, % ở giữa |
| Huy hiệu band | Nền màu kỹ năng 15%; band tổng nền `primary/10`; dưới sàn ghi "< 4.0" |
| Đồng hồ | `mm:ss`; ≤ 5 phút `warning`, ≤ 1 phút `destructive` |
| Bảng số câu | Ô 32×32 · đã làm nền `primary/15` · đang xem viền `primary` · cờ chấm `warning` |
| Trình phát audio | ▶/⏸, thanh tiến độ, `mm:ss`, tốc độ 0.75/1/1.25; chế độ thi ẩn tua, dừng |
| Khung màn làm bài | Màn toàn màn hình (Chính tả, Viết, Nói, Impromptu, Ôn từ, Luyện ngữ pháp, Tìm lỗ hổng). **Thanh trên 1 hàng**, nền `card`, rộng hết màn: `‹ Danh sách` (mọi màn, kể cả màn không về danh sách; không dùng ✕ Thoát) · tên màn (VI: "Viết", "Nói", "Ôn từ"; điện thoại ẩn chữ) · … · icon thanh trượt (chỉ cài đặt riêng của màn, mở ô nổi; ⚙ chỉ dành cho Cài đặt app) · Công tắc nhóm chọn phần/chế độ (Task 1 · Task 2, Part 1 · 2 · 3, Chép câu · Điền từ) · đồng hồ · nút chính (Nộp bài / Hoàn thành). Không có hàng tab thứ 2; điện thoại: Công tắc nhóm xuống dòng dưới. **Hàng 2 (khi có nhiều câu):** "Câu x/N" + dãy số câu (đang làm nền `primary`, đã làm nền `success/12`), có ‹ › khi được nhảy câu; không nhảy được thì chỉ hiện tiến độ (số câu hoặc thanh cao 6). Không lặp nút chung của app (sáng/tối ở Cài đặt) |
| Toast | Sonner, góc dưới phải, tự ẩn 4 giây |
| Trang "Sắp có" | Icon búa, tiêu đề, "Sắp có", "Tính năng này đang được xây dựng." |
| Thẻ chọn | Chọn: viền `primary` 2 + nền `primary/10` + ✓ |
| Thanh bước | Cao 6, nhãn "Bước n/N" |
| Thẻ đăng nhập | Giữa trang, rộng 400 |
| Dòng cảnh báo | Nền `warning/15` + icon |
| Ô nhập | Cao 48; lỗi viền `destructive` + dòng lỗi `text-xs` bên dưới |
| Ô chọn | Không dùng `<select>` gốc. Nút giá trị + mũi tên (cao 48) · máy tính/tablet: danh sách thả xuống bo 16, bóng nhẹ, mục cao 44, chữ 15 · điện thoại: hộp thoại giữa màn, mục cao 52 · mục chọn nền `primary/10` + ✓ bên phải · ↑↓ chọn, Esc đóng |
| Ô giờ | Tự nhập `HH:MM`, bàn phím số, tự thêm `:` |
| Hộp thoại giữa màn | Nền mờ · hộp `card` bo 24, rộng màn − 32 (≥ 768px: 480) · đầu hộp: Huỷ/Đóng · tiêu đề · Xong · nội dung dài cuộn trong hộp |
| Danh sách cài đặt (điện thoại) | Nhãn nhóm chữ hoa nhỏ ngoài thẻ · thẻ bo 20 · dòng cao 56: ô icon 36 bo 10 nền `primary/10` + nhãn + giá trị + `›` (hoặc công tắc) · bấm → hộp thoại sửa, lưu ngay |
| Toast (điện thoại) | Viên thuốc nền `foreground`, chữ `background`, ở đáy trên thanh tab |

## Câu chữ

Tiếng Việt, ngắn, động từ rõ việc ("Lưu", "Làm lại"); lỗi nói cách sửa ("Ngày thi phải ở tương lai").
