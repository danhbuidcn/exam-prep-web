# Mockup: "Thêm key" mở dạng pop up

## Input
Owner (2026-12-23), góp ý trên mockup [model-picker-mockup](2026-12-23-model-picker-mockup.md): "Thêm key => cho hiển thị dạng pop up". Mọi thay đổi giao diện: mockup + ảnh cho owner xem trước, `ok` mới sửa code.

## Context
- Mockup hiện tại: form thêm key nằm ngay trong trang Cài đặt › API key (`docs/specs/design/demo/index.html#/settings?tab=keys`, `&form=pick|manual|old`). Ảnh: `docs/specs/design/screenshots/ai-keys-v2/`.
- Đổi: nút "Thêm key" mở pop up (hộp thoại nổi). Trong pop up giữ nguyên các ô: loại (Gemini/OpenAI/Claude/Khác), key, model (danh sách + "Nhập tay…"), địa chỉ (chỉ "Khác"). Nút Lưu / Huỷ; đóng bằng ×, Esc, bấm nền.
- Đội đề xuất (Designer tự quyết, ghi lý do): máy tính = hộp giữa màn rộng ~480 px; điện thoại 390 px = tấm trượt từ dưới lên (bottom sheet), nút Lưu luôn thấy khi bàn phím mở. "Đổi model" dùng cùng kiểu pop up cho đồng bộ. Đủ 5 key → nút "Thêm key" mờ + dòng "Tối đa 5 key".
- Xem có component pop up sẵn trong mockup/app chưa (`docs/specs/design/components.md`), dùng lại nếu có.
- KHÔNG sửa code app, KHÔNG deploy. Cỡ: S.

## Mục: Mockup
Vai: designer
- [x] Sửa mockup: "Thêm key" + "Đổi model" mở pop up (máy tính: hộp giữa; điện thoại: tấm trượt dưới), trạng thái lỗi (key trống, địa chỉ không https), đủ 5 key
- [x] Chụp ảnh 1440/768/390 px sáng + tối vào `docs/specs/design/screenshots/ai-keys-v3/` (đóng, mở chọn sẵn, mở nhập tay, lỗi, đủ 5 key)
- [x] Ghi bảng trước/sau trong `## Kết quả`, mỗi ảnh chính kèm link `https://github.com/danhbuidcn/exam-prep-web/blob/main/<đường dẫn>`

## Kết quả

**Đã làm** (chỉ mockup, không sửa code app, không deploy)
- Dùng lại hộp thoại chung của mockup (`dialogHtml` trong [app.js](../docs/specs/design/demo/js/app.js), lớp `.bsheet`); thêm 3 chỗ nhỏ: `body` có thể là hàm (nội dung vẽ lại khi đổi nhà cung cấp), lớp thêm `cls`, hàm `setDialog`/`dialogOpen`.
- [topics.js](../docs/specs/design/demo/js/screens/topics.js): "Thêm key" và "Đổi model" mở pop up; × / Esc / bấm nền đều đóng và xoá form; Lưu đúng thì đóng + toast. Đủ 5 key: nút "Thêm key" mờ + dòng "Tối đa 5 key". Thêm màn mẫu `form=error`, `form=full`.
- [topics.css](../docs/specs/design/demo/css/topics.css): máy tính/tablet = hộp giữa 480 px (có sẵn); điện thoại 390 = tấm trượt từ dưới lên, Lưu key nằm trong tầm ngón cái.

**Bảng trước/sau**

| Màn | Trước (v2) | Sau (v3) |
| --- | --- | --- |
| Thêm key | form nằm trong trang, đẩy nội dung xuống | pop up, trang phía sau mờ |
| Đổi model | ô nhập chen trong dòng key | cùng kiểu pop up |
| Lỗi | báo lỗi trong form trang | báo lỗi ngay trong pop up |
| Đủ 5 key | ghi chú vàng, mất nút | nút mờ + "Tối đa 5 key" |

Ảnh (desktop sáng; còn tablet/mobile, sáng/tối cùng tên trong thư mục, 36 ảnh):
- Đóng: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-keys-v3/1-dong-desktop-light.png
- Mở, chọn sẵn: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-keys-v3/2-chon-san-desktop-light.png · điện thoại: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-keys-v3/2-chon-san-mobile-light.png
- Mở, nhập tay: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-keys-v3/3-nhap-tay-desktop-light.png
- Đổi model: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-keys-v3/4-doi-model-desktop-light.png
- Lỗi (địa chỉ không https, model trống, key trống): https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-keys-v3/5-loi-mobile-light.png
- Đủ 5 key: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-keys-v3/6-du-5-key-desktop-light.png

**Kiểm tra**: `node tools/mockup-shots.mjs --module topics --match "Cài đặt"` ở 3 cỡ × sáng/tối: không tràn ngang, không lỗi console. Đã xem ảnh 390 (lỗi), 1440 tối (nhập tay), 768 (đủ 5 key). Chưa chạy `mockup-audit` (vùng bấm 44 px): nút mới dùng lớp nút sẵn có.

**Quyết định tự chọn (designer)**: dùng lại hộp thoại chung thay vì viết mới (ít code, đồng bộ với các hộp khác). Đóng bằng chữ × ở góc trái (theo hộp chung), không thêm × góc phải. Hạn chế: lớp phủ chỉ phủ vùng nội dung, không phủ menu bên (hành vi sẵn của hộp chung).
Kinh nghiệm: không có gì mới. Đã dọn: xoá /tmp/akv3, không còn tiến trình chạy.

Còn lại: chờ owner duyệt ảnh `ok` rồi mới sửa code app (apps/web).

## MR

Title: feat(design): add-key and change-model as pop up in API key mockup

### Summary
- Mockup "Cài đặt › API key": "Thêm key" and "Đổi model" now open a pop up (shared dialog) instead of an inline form. Centered on every size: 480 px box on desktop/tablet; on phone (390 px) 16 px side margin, max 85% tall, body scrolls, Save/Cancel pinned at the box bottom.
- Close with ×, Esc or the dark background; Save closes it and shows a toast. Errors (empty key, non-https address, empty model) show inside the pop up. With 5 keys the "Thêm key" button is disabled with "Tối đa 5 key".
- New demo screens `form=error`, `form=full`; 36 screenshots in `docs/specs/design/screenshots/ai-keys-v3/` (6 states × 390/768/1440 × light/dark).

### Impact
- Demo only: `docs/specs/design/demo/js/app.js` (dialog body may be a function, extra class, `setDialog`/`dialogOpen`), `js/screens/topics.js`, `css/topics.css`. No change to `apps/*`, no deploy.

### Note
- Tested: `node tools/mockup-shots.mjs --module topics --match "Cài đặt"` at 3 sizes × light/dark: no horizontal overflow, no console error; screenshots checked by eye.
- Key field is always masked; no show/hide-key button (saved key shows only `•••• abcd`). `topics.js` drops `tp:show`.
- Waiting for owner approval of the screenshots before changing the real app.


## Mục: Sửa theo góp ý
Owner (2026-12-23): "pop up ở giữa màn hình". Điện thoại 390 px cũng là hộp GIỮA màn (bỏ tấm trượt từ dưới); rộng ~ màn trừ 16 px mỗi bên, cao tối đa ~85% màn, phần thân cuộn được, nút Lưu/Huỷ cố định ở đáy hộp.
Vai: designer
- [x] Sửa CSS mockup: pop up giữa màn ở mọi cỡ (390/768/1440)
- [x] Chụp lại 6 trạng thái × 3 cỡ × sáng/tối vào `docs/specs/design/screenshots/ai-keys-v3/` (ghi đè), ghi link GitHub ảnh điện thoại vào `### Kết quả`

### Kết quả
- [topics.css](../docs/specs/design/demo/css/topics.css): bỏ tấm trượt dưới ở điện thoại. Pop up nằm giữa ở 390/768/1440 (lề 16 px ở 390, 480 px ở ≥768), cao tối đa 85%, thân cuộn, nút Lưu key / Hiện key / Huỷ dính đáy hộp (`position: sticky`).
- Chụp lại 36 ảnh (6 trạng thái × 3 cỡ × sáng/tối) đè lên `ai-keys-v3/`. `mockup-shots`: OK, không tràn ngang, không lỗi console. Đã xem ảnh 390 (lỗi): hộp giữa màn, nút ở đáy hộp.
- Ảnh điện thoại: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-keys-v3/2-chon-san-mobile-light.png · lỗi: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-keys-v3/5-loi-mobile-light.png · đủ 5 key: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-keys-v3/6-du-5-key-mobile-light.png
- Quyết định tự chọn: làm nút dính đáy bằng `sticky` trong thân cuộn, không đổi HTML. Không push: tác vụ nói runner tự merge, nên giữ nhánh.
- Đã dọn: xoá /tmp/akv3.
Kinh nghiệm: không có gì mới.

## Mục: Bỏ nút hiện key
Owner (2026-12-23): "không có button hiện key, thêm rồi thì chỉ lưu dạng mã hóa thôi". Mockup hiện có nút "Hiện key"/"Ẩn key" (`docs/specs/design/demo/js/screens/topics.js:229`, act `tp:show`); app thật cũng có nút tương tự (`apps/web/src/_pages/account/ai-keys/ui/ai-keys-manager.tsx`) — app sửa ở plan DEV sau khi owner ok.
Ô key luôn che (`type=password`), không có cách xem lại. Sau khi lưu chỉ hiện `•••• ` + 4 ký tự cuối (máy chủ đã lưu mã hoá, không trả key về trình duyệt).
Vai: designer
- [x] Bỏ nút "Hiện key"/"Ẩn key" + act `tp:show` khỏi mockup; ô key luôn che; key đã lưu hiện `•••• abcd`
- [x] Chụp lại ảnh `ai-keys-v3/` (ghi đè) các trạng thái có pop up, ghi link GitHub ảnh điện thoại vào `### Kết quả`

### Kết quả
- [topics.js](../docs/specs/design/demo/js/screens/topics.js): bỏ nút "Hiện key"/"Ẩn key", act `tp:show`, cờ `UI.show`. Ô key luôn `type=password`; key đã lưu hiện `•••• abcd` (đã có sẵn). `node --check` OK.
- Chụp lại 36 ảnh `ai-keys-v3/` (ghi đè). `mockup-shots`: OK, không tràn ngang, không lỗi console. Đã xem ảnh 390 (nhập tay): chỉ còn nút Lưu key / Huỷ.
- Ảnh điện thoại: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-keys-v3/3-nhap-tay-mobile-light.png · lỗi: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/ai-keys-v3/5-loi-mobile-light.png
- App thật (`ai-keys-manager.tsx`) chưa sửa: chờ owner ok, plan DEV sau.
- Quyết định tự chọn: chạy shots bằng `PW_CORE` trỏ playwright-core trong cache npx (worktree không có node_modules).
- Đã dọn: xoá /tmp/akv3.
Kinh nghiệm: không có gì mới.
