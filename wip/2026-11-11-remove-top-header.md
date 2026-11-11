# Bỏ header.top, chuyển tài khoản sang menu bên, sửa lỗi UI mockup

Trạng thái: ✅ xong, đã deploy PROD
Tạo: 2026-11-11

## Handoff

- 2026-11-11: xong cả 10 bước, đã deploy PROD và commit.
- File đã sửa: `docs/specs/sprint-4/design/demo/js/app.js`, `js/s4.js`, `js/s4more.js`, `css/app.css`, `css/s2.css`; `docs/specs/design-system.md`.

## Plan

### Input

- Xem lại mockup (S4 — bản mới nhất) và sửa một số lỗi UI.
- Bỏ `header.top` (thanh ngang trên cùng).
- Chuyển phần quản lý tài khoản (avatar → Tài khoản, Cài đặt, Đăng xuất) sang nav bar (menu bên).
- So sánh tất cả màn web đã code với mockup, sửa cho giống 100%.

### Context

- `header.top` hiện chứa: nút menu (điện thoại), chuyển IELTS/TOEIC, tiêu đề trang, chuỗi ngày 🔥 / XP / Cấp, avatar với menu Tài khoản · Cài đặt · Đăng xuất.
- Mockup: `docs/specs/sprint-4/design/demo/` (shell nằm trong `js/app.js`, style `css/app.css`). Ảnh: `docs/specs/sprint-4/design/screenshots/` (384 ảnh). Script chụp cũ ở `/tmp/s4shots.cjs`, không còn trong repo → phải viết lại.
- Web thật: `apps/web/src/components/shell/header.tsx` + `apps/web/src/app/(app)/layout.tsx`. Web mobile chưa có tabbar — menu mở từ nút trong header → bỏ header ở web phải thêm tabbar như mockup (việc lớn hơn).
- Giả định: chỉ sửa demo S4 (mới nhất), không sửa lại demo sprint 1–3 (bản lịch sử).

### Output

- Mockup S4 không còn header.top; tài khoản + chuyển chương trình + 🔥/XP/Cấp nằm trong menu bên (desktop/tablet) và sheet "Thêm" (điện thoại).
- Danh sách lỗi UI tìm được + đã sửa, ghi trong file này.
- Ảnh chụp lại cho các màn thay đổi.

### Plan (checklist)

- [x] 1. Review ảnh mockup S4 theo nhóm màn → lỗi ghi ở **Lỗi UI**. Lưu ý: ảnh cũ chụp trước commit `b5abf0f` nên lệch code; phải chụp lại mới kết luận được.
- [x] 2. Bỏ `header.top`, bỏ drawer ☰ + menu avatar trong `js/app.js`; dọn CSS `.top/.pop/.sheet` trong `css/app.css`.
- [x] 3. Menu bên (≥1024px): logo → chuyển IELTS/TOEIC → nav → chân menu: 🔥/XP/Cấp + tên/email + Tài khoản · Cài đặt · Đăng xuất. Đã xem ảnh thử: đúng.
- [x] 4. <1024px: thanh tab dưới (trước chỉ <768) + sheet "Thêm" có tên/email, 🔥/XP/Cấp, chuyển chương trình, nhóm Tài khoản; màn Cài đặt/Tài khoản có hàng `‹ tên màn` đầu trang. Đã xem ảnh thử: đúng.
- [x] 5. Sửa lỗi UI: (a) ẩn h1 trùng tên tab nhóm (vẫn còn cho máy đọc); (b) tab Nhật ký lỗi "Listening·Reading·Viết & Nói" trộn 2 thứ tiếng → "Writing & Speaking" cho khớp bộ tab tiếng Anh của Đề thi thử; (c) bộ đếm "0/150 words" → "0/150 từ"; (d) dải tab tiêu chí trên điện thoại rơi xuống cuối trang (CSS `order:9` quá rộng ở `s2.css`) → giới hạn vào header bài làm.
- [x] 6. Viết lại script chụp `/tmp/s4shots.mjs` (tự kiểm tra lỗi console + tràn ngang); đang chạy chụp 384 ảnh.
- [x] 7. Cập nhật bố cục + responsive trong `docs/specs/design-system.md` (screens.md không mô tả header).
- [x] 8. Áp dụng sang web `apps/web`: xoá `header.tsx`, menu bên thêm chuyển chương trình + 🔥/XP/Cấp + khối tài khoản, mobile thêm tabbar + sheet "Thêm". Kết quả: thêm `sidebar-footer.tsx` (popover tài khoản), `tab-bar.tsx`, `sub-head.tsx`; bỏ nút chuyển TOEIC theo yêu cầu thêm; lint + 54 test qua.
- [x] 9. So khớp 100% web ↔ mockup: chụp mọi màn web đã code (S1 + S2) bằng `apps/web/scripts/ui-shots.mjs`, đối chiếu từng màn với ảnh mockup (3 thiết bị × sáng/tối); ghi bảng lệch (màn · điểm lệch · đã sửa) vào mục **So khớp web ↔ mockup** bên dưới; sửa web tới khi giống mockup. Kết quả: 2026-11-11 chụp lại `/tmp/web-shots`, không lỗi console, không tràn ngang; lint + 54 test + build qua.
- [x] 10. Chạy test web (`npm test`, lint, build), deploy PROD theo `apps/web/scripts/deploy.sh`. Kết quả: 2026-11-11 deploy READY, https://exam-prep-one-phi.vercel.app/login trả 200.

## So khớp web ↔ mockup

| Màn | Điểm lệch | Đã sửa |
| --- | --- | --- |
| Nhật ký lỗi, Công cụ (máy tính) | h1 lặp với tab nhóm | Ẩn h1 (giữ cho máy đọc) |
| Cài đặt, Tài khoản (<1024px) | h1 lặp với hàng `‹ tên màn` | Ẩn h1 dưới 1024px |
| Chân menu bên, sheet "Thêm" | Chỉ có email, mockup có tên + email | Thêm tên (`display_name`) trên email |
| Khối tài khoản | Xổ ra làm dồn layout | Đổi thành popover nổi (cả mockup + web) |
| Nhật ký lỗi | Tab web (Câu sai · Bản đồ paraphrase · Viết & Nói) khác mockup S4 | Giữ: tab S4 (Listening · Reading · Writing & Speaking) cần tính năng Viết/Nói S4 chưa code |

## Lỗi UI

| # | Màn | Lỗi | Sửa |
| --- | --- | --- | --- |
| 1 | Nhận xét, Nhật ký lỗi, mọi màn <768px | Tiêu đề lặp 2–3 lần: header + tab nhóm + h1 | Bỏ header; ẩn h1 trùng tên tab (giữ cho máy đọc) |
| 2 | Nhật ký lỗi | Tab trộn 2 thứ tiếng: Listening · Reading · "Viết & Nói" | Đổi thành "Writing & Speaking" (khớp bộ tab Đề thi thử) |
| 3 | Kết quả Viết/Nói, điện thoại | Dải tab tiêu chí (Task · Coherence…) rơi xuống cuối trang | Giới hạn CSS `order:9` vào header bài làm (`s2.css`) |
| 4 | Làm bài Viết | Bộ đếm "0 / 150 words" tiếng Anh | Đổi "words" → "từ" |
| 5 | Tổng quan (placeholder), tablet | Tab nhóm dính sát mép trên-trái khi trang không có khung `.page` | Thêm lề cho `.scroll > .gtabs` |

## Kết quả

(ghi khi làm)
