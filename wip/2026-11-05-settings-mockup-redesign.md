# Làm đẹp lại mockup trang Cài đặt

Trạng thái: ✅ xong (chờ owner duyệt mockup) · Tạo: 2026-11-05

## Plan

### Input

- Ảnh [5-settings-desktop.png](../docs/specs/sprint-1/screenshots/5-settings-desktop.png): owner chê xấu.
- Mockup hiện tại: phần Cài đặt trong [mockups.html](../docs/specs/sprint-1/design/mockups.html) (class `srow`, `pw`).
- Skill: `ui-ux-pro-max` (label luôn hiện, phản hồi khi lưu, vùng bấm ≥ 44px, không cuộn ngang).

### Lỗi thấy được

| # | Lỗi | Hướng sửa |
| --- | --- | --- |
| 1 | Thẻ kéo hết 960px, nhãn trái và ô nhập phải cách xa nhau | Cột nội dung hẹp lại `max-w-2xl` (672px) |
| 2 | "Đổi mật khẩu" căn giữa dọc, ô nhập treo bên phải | Nhãn + gợi ý ở trên, 2 ô nhập xếp dọc ngay dưới, nút "Lưu mật khẩu" bên dưới |
| 3 | Email chữ xám to hơn nhãn | Email cùng cỡ `text-sm`, màu chữ chính |
| 4 | Đăng xuất là 1 dòng lẻ, nút đỏ nhạt lạc chỗ | Tách khỏi khối mật khẩu, nút outline nhỏ, căn phải cùng hàng nhãn |
| 5 | Tiêu đề thẻ không có mô tả, các thẻ trông giống nhau | Tiêu đề thẻ + icon lucide 20px + 1 dòng mô tả `muted` |
| 6 | Các dòng khác (Mục tiêu, Nhắc nhở…) cùng kiểu `srow` nên cùng lỗi #1 | Áp cùng bố cục mới cho cả 7 thẻ |

### Output

- `docs/specs/sprint-1/design/mockups/settings-desktop.html` (1440), `settings-tablet.html` (768), `settings-mobile.html` (390) — theo luật responsive trong [decisions.md](../docs/decisions.md).
- Phần Cài đặt trong `mockups.html`: thay bằng link tới 3 file trên.
- Ảnh chụp mới cho 3 loại máy × sáng/tối.

### Context

- Chỉ sửa mockup, chưa sửa code trang `web/src/app/(app)/settings/` (chờ owner duyệt mockup rồi mới làm).
- Chỉ dùng token trong [design-system.md](../docs/specs/design-system.md).

### Plan

- [x] 1. Tạo 3 file mockup Cài đặt (desktop/tablet/mobile), sửa lỗi #1–#6, có cả chế độ tối.
- [x] 2. Sửa `mockups.html` + [screens.md](../docs/specs/sprint-1/design/screens.md) trỏ tới 3 file mới.
- [x] 3. Chụp ảnh 3 loại máy × sáng/tối, kiểm không cuộn ngang, vùng bấm ≥ 44px.
- [x] 4. Ghi kết quả, cập nhật [index.md](index.md).

## Kết quả

- 2026-11-05 10:50 · Bước 1: 3 file [desktop](../docs/specs/sprint-1/design/mockups/settings-desktop.html) · [tablet](../docs/specs/sprint-1/design/mockups/settings-tablet.html) · [mobile](../docs/specs/sprint-1/design/mockups/settings-mobile.html), mỗi file có khung sáng + tối. Sửa lỗi #1–#6; thêm ví dụ lỗi "Mật khẩu nhập lại chưa khớp" và trạng thái "Đã lưu".
- Bước 2: [mockups.html](../docs/specs/sprint-1/design/mockups.html) hình 5 thay bằng link; [screens.md](../docs/specs/sprint-1/design/screens.md) dòng 5 thêm link.
- Bước 3: 6 ảnh `settings-<máy>-<light|dark>.png` cạnh file mockup. Chrome headless đo: cả 6 khung `scrollWidth = width` (không cuộn ngang); nút/ô nhập điện thoại cao 44px, máy tính/tablet 40px.
- Chưa làm (ngoài phạm vi): hình 6 "AI chưa cấu hình" trong mockups.html vẫn kiểu cũ; code trang `/settings` chưa sửa.

## Vòng 2 — góp ý owner (2026-11-05)

> Đã gộp vào [2026-11-05-clickable-demo.md](2026-11-05-clickable-demo.md). 3 file `mockups/settings-*.html` đã xoá, thay bằng demo.

### Input

- Xoá thông báo "Chưa cấu hình AI / Đặt GEMINI_API_KEY trong web/.env.local…".
- Mockup phải giống app thật: không hiện gì về code, DB, file, lệnh, model, sprint.
- Đầu mỗi file mockup: link tới đủ 3 loại máy.
- Tài khoản tách ra màn riêng.
- Bỏ mục "Sao lưu" (là việc sao DB phía máy chủ, không phải việc của người học).

### Đề xuất

- Màn mới **Tài khoản** `/account`: Email, Đổi mật khẩu, Đăng xuất. Vào bằng: bấm email ở header (máy tính) hoặc mục "Tài khoản" trong menu ☰ (điện thoại/tablet).
- Cài đặt còn 5 thẻ: Mục tiêu · Học tập & nhắc nhở · Giao diện · AI · Làm lại kiểm tra đầu vào.
- Thẻ AI chỉ còn: "Lượt chấm AI hôm nay 0 / 80" + công tắc gửi audio. Bỏ Trạng thái, Model.
- Bỏ chữ kỹ thuật: "Asia/Ho_Chi_Minh" → "(GMT+7) Hà Nội"; bỏ "Có từ Sprint 5", "file .env", lệnh `bash …`.

### Plan

- [ ] 1. Sửa 3 file `settings-*.html`: bỏ thẻ Tài khoản, Sao lưu, chữ kỹ thuật; thanh link 3 loại máy ở đầu file.
- [ ] 2. Tạo 3 file `account-desktop/tablet/mobile.html` (sáng + tối), cùng thanh link 3 loại máy.
- [ ] 3. `mockups.html`: xoá hình 6 "AI chưa cấu hình"; hình 5 link thêm màn Tài khoản.
- [ ] 4. Spec: [screens.md](../docs/specs/sprint-1/design/screens.md) (thêm màn Tài khoản, xoá dòng 6), [F2-settings.md](../docs/specs/sprint-1/F2-settings.md) (bỏ Tài khoản, Sao lưu; thêm mục Tài khoản riêng), [F4-ai-layer.md](../docs/specs/sprint-1/F4-ai-layer.md) dòng 24 (thiếu khoá → thẻ AI chỉ hiện lượt).
- [ ] 5. Chụp lại 12 ảnh (2 màn × 3 máy × sáng/tối), kiểm không cuộn ngang, vùng bấm 44px; ghi kết quả.
