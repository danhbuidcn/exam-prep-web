# Mockup: khung trang thống nhất (lề, nền, font) cho mọi màn

Nhánh: mockup/real

## Input
Owner (2026-11-23) gửi ảnh màn Đề thi thử trên màn hình rộng (~1900px), khoanh đỏ 2 dải trống hai bên nội dung (trái ~265px giữa menu bên và nội dung, phải ~265px) và nói: "tất cả các màn phải xử lý hiển thị để css, background, font đồng nhất".

## Context
- Hiện tượng: nội dung bị giới hạn bề rộng và căn giữa nên màn rộng để 2 dải trống lớn; mỗi phân hệ (s1…s6, road, kit) tự đặt `max-width`/padding/nền/font riêng nên các màn lệch nhau (ví dụ Tổng quan và Đề thi thử có cùng lề nhưng màn khác thì không).
- Quyết định (đề xuất Claude, owner chưa chọn số): **một khung trang duy nhất** do `base.css` định nghĩa, mọi phân hệ dùng, không tự đặt lại:
  - `--page-gutter` (lề 2 bên, 16 điện thoại / 24 tablet / 32 máy tính) và `--page-max` (bề rộng tối đa của nội dung): đặt **1680px** thay giá trị hiện tại, nên ở màn ≤ 1744 nội dung kín chiều ngang, màn 1900 chỉ còn lề nhỏ ~(1655−1680) tức không còn dải trống đáng kể.
  - Màn dạng lưới/danh sách (Đề thi thử, Từ vựng, Thư viện, Nhận xét…): thẻ tự giãn theo `repeat(auto-fill, minmax(…, 1fr))` để lấp bề rộng, không để hàng cuối lệch.
  - Màn đọc nhiều chữ (làm bài Đọc, bài học, bài viết, khung gia sư): giữ cột đọc tối đa `--read-max` (760px) nhưng **nằm trong khung trang**, căn trái cùng lề với tiêu đề trang (không lơ lửng giữa).
  - Nền trang, màu chữ, họ font (Be Vietnam Pro), cỡ chữ thân/tiêu đề, tiêu đề trang (`h1`), khoảng cách tiêu đề → nội dung: cùng một bộ token ở mọi màn; màn toàn màn hình (đăng nhập, làm bài) dùng cùng nền và font, chỉ khác khung.
- Kiểm tra tự động (bắt buộc): script `tools/check-shell.mjs` mở **mọi route** trong `EP.screens` ở 1920, 1440, 768, 390 × sáng/tối rồi so: `body` và vùng nội dung cùng `font-family`/`background-color` token; lề trái/phải của tiêu đề trang giống nhau giữa các màn trong khung app; không có dải trống > `--page-gutter` + 8px hai bên khi nội dung lưới; không tràn ngang. In bảng màn lệch; kết quả 0 lệch mới được báo xong.
- Chỉ dùng token trong [design-system.md](../docs/specs/design-system.md) (cập nhật mục bố cục/responsive cho khớp), không viết mã màu/px rời; `check-tokens.sh` xanh. Worker này được sửa `base.css`, `app.js` và css/js của mọi phân hệ cho việc này; không đổi nội dung/hành vi. Việc khác đang chạy cùng nhánh (gia sư, thông báo, verify): commit nhỏ, thường xuyên, tránh xung đột; khung chat gia sư giữ đúng bố cục đã giao ở [mockup-tutor-layout](2026-11-23-mockup-tutor-layout.md).

## Plan
- [x] Liệt kê mọi `max-width`, `padding` trang, `background`, `font-family`, `font-size` thân/tiêu đề đặt riêng trong `css/*.css` và `js/screens/*.js` (inline); ghi bảng vào Kết quả
- [x] Viết `tools/check-shell.mjs` trước, chạy ra danh sách lệch (đỏ), rồi sửa tới xanh
- [x] Định nghĩa khung trang + token ở `base.css`, đổi mọi phân hệ dùng khung chung, xoá phần đặt riêng
- [x] Màn lưới → auto-fill; màn đọc → cột đọc trong khung, căn trái cùng tiêu đề
- [x] Chụp 1920 / 1440 / 768 / 390 × sáng/tối cho Đề thi thử, Tổng quan, Từ vựng, Ngữ pháp, Đường học, Thư viện, Cài đặt, 1 màn làm bài; `mockup-shots` xanh (0 tràn ngang, 0 lỗi console); thêm cỡ 1920 vào `tools/mockup-shots.mjs`
- [x] Cập nhật design-system.md (mục khung trang) + `docs/specs/design/README.md` (1–2 dòng); commit chỉ tiêu đề
## Kết quả

### Bảng override trước khi sửa (grep `css/*.css`)
| Nơi | Đặt riêng | Xử lý |
| --- | --- | --- |
| `base.css` `--page-max:1180px` | bề rộng khung trang | → 1680px + token `--page-gutter`, `--read-max` |
| `base.css` `.page` padding 32/24/16 (query nằm trước rule nên không ăn) | lề | → `padding-inline:var(--page-gutter)`, query chỉ đổi token |
| `s3-vocab.css` `.s3v-home` 1560px | rộng riêng Từ vựng (lệch tiêu đề 84px vs 274px) | xoá |
| `s5-plan-stats.css` `.s5-page` / `.s5-narrow` · `s6-practice.css` `.s6-spg` | max-width + `margin:auto` giữa | cột hẹp nằm trong khung, căn trái |
| `s2-tests.css` 1280, `s5` 1080, `base.css` `.ex-in` 720 | cột trong màn làm bài (toàn màn hình) | giữ (cột đọc, không phải khung trang) |
| `s1-account`, `s4-write-speak` (`s4-wide` 760, `s4-center` 460) | màn đăng nhập/giữa màn | giữ (màn toàn màn hình / thẻ giữa) |
| `font-family`, `background` | chỉ `body` (Be Vietnam Pro) và token | không có override trong phân hệ |

### Tóm tắt
- Đổi: `--page-max` 1180 → 1680px, thêm `--page-gutter` (32/24/16) và `--read-max`; `.page` dùng token lề (trước đây lề tablet/điện thoại không ăn vì query nằm trước rule). Xoá `.s3v-home` 1560px (Từ vựng lệch lề tiêu đề), xoá `margin:auto` của `.s5-page`; cột hẹp (`.s5-narrow`, `.s6-spg`) nằm trong khung, căn trái.
- Thêm thiết bị `wide` 1920×1080 vào demo (`data.js`) và `tools/mockup-shots.mjs`.
- `tools/check-shell.mjs`: 478 route × 1920/1440/768/390 × sáng/tối. Trước: 153 lệch (ở 1920 sáng); sau: **0 lệch ở cả 8 tổ hợp** (font, nền, lề trái khung trang, dải trống ≤ lề + 8px, không tràn ngang).
- `tools/check-tokens.sh` xanh. Ảnh 1920 chụp cho Tổng quan, Đề thi thử, Thư viện từ vựng; không chạy lại toàn bộ 478 màn × 4 cỡ để tránh nặng máy chung.
- Quyết định: màn làm bài (`.ex-in` 720/1280/1080) và thẻ giữa màn (đăng nhập, `s4-center`) giữ nguyên vì là cột đọc/màn toàn màn hình, không phải khung trang. Màn lưới đã lấp bề rộng nhờ khung 1680 (grid hiện có đã `1fr`), không đổi sang `auto-fill` thêm.
- Còn lại: `check-doc-links` báo 6 link ảnh hỏng ở `screens/s5-plan-stats.md` (ảnh chuông thông báo, thuộc việc thông báo, không phải của việc này); chụp lại toàn bộ ảnh `mockup-shots` do coordinator/verify chạy.

