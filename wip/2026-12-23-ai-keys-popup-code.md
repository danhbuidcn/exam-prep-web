# Code: pop up "Thêm key" + ô chọn model + bỏ nút hiện key

## Input
Owner (2026-12-23): duyệt mockup pop up "Thêm key" ("duyệt"). Các góp ý đã gộp trong mockup: "Model đang có => cho chọn selection option hoặc nhập tay"; "Thêm key => cho hiển thị dạng pop up"; "pop up ở giữa màn hình"; "không có button hiện key, thêm rồi thì chỉ lưu dạng mã hóa thôi".

## Context
- Mockup đã duyệt: [add-key-popup-mockup](2026-12-23-add-key-popup-mockup.md) (+ [model-picker-mockup](2026-12-23-model-picker-mockup.md)); demo `docs/specs/design/demo/index.html#/settings?tab=keys` (`&form=pick|manual|old|error|full`); ảnh `docs/specs/design/screenshots/ai-keys-v3/`.
- Code hiện tại: `apps/web/src/_pages/account/ai-keys/ui/ai-keys-manager.tsx` (form trong trang; ô model `<input list>` + `<datalist>` dòng ~126–134; có nút hiện key), `model/key-models.ts` (3 model/nhà), test `ui/ai-keys-manager.test.tsx`, `model/key-models.test.ts`. API: `GET/POST /me/ai-keys`, `DELETE /me/ai-keys/:id`, `PUT /me/ai-keys/:id/active`, `PATCH /me/ai-keys/:id` (model) — không đổi API.
- Làm đúng mockup:
  - "Thêm key" và "Đổi model" mở pop up GIỮA màn mọi cỡ (390 px: lề 16 px, cao ≤ 85%, thân cuộn, nút Lưu/Huỷ dính đáy hộp). Đóng: ×, Esc, bấm nền; đóng thì xoá form. Dùng component hộp thoại sẵn có của app nếu có (tìm trong `apps/web/src/shared/ui`), không viết mới nếu đã có.
  - Ô model: `<select>` các model của nhà đã chọn + mục cuối "Nhập tay…" → hiện ô "Tên model". Nhà "Khác": chỉ ô gõ. Model đã lưu không có trong danh sách → chọn sẵn "Nhập tay…", điền tên, ghi chú.
  - Ô key luôn `type=password`, KHÔNG có nút hiện/ẩn. Key đã lưu chỉ hiện `•••• ` + 4 ký tự cuối.
  - Đủ 5 key: nút "Thêm key" mờ + "Tối đa 5 key". Lỗi (key trống, model trống, địa chỉ không https) hiện trong pop up.
  - i18n vi + en; nút ≥ 44 px; sáng/tối.
- Việc gom component chung đang chạy song song ([shared-components-refactor](2026-12-23-shared-components-refactor.md)): giữ thay đổi gọn trong thư mục ai-keys + component hộp thoại dùng chung.
- Máy chưa có env: KHÔNG deploy. Kiểm bằng test + chạy UI ở máy nếu được (không cần DB thật thì mock API).
- Cỡ: M.

Lịch: dev → tech-lead → qa

## Mục: Làm
Vai: dev
- [ ] Pop up Thêm key / Đổi model (giữa màn, đóng ×/Esc/nền), bỏ form trong trang
- [ ] Ô model `<select>` + "Nhập tay…", trường hợp model cũ; bỏ nút hiện key, ô key luôn che
- [ ] Đủ 5 key + lỗi trong pop up; i18n vi/en
- [ ] Sửa/thêm test (`ai-keys-manager.test.tsx`): mở/đóng pop up, chọn/nhập tay, model cũ, đủ 5 key, không có nút hiện key; tsc + vitest + lint xanh

## Mục: Duyệt kỹ thuật
Vai: tech-lead
Phụ thuộc: Làm
- [ ] Rà diff: key không lộ ra DOM/log/trạng thái sau khi lưu, không gửi key ở request khác ngoài POST, không đổi API; dùng lại component chung
- [ ] Ghi lỗi tìm được + đã sửa vào `### Kết quả`

## Mục: Kiểm thử
Vai: qa
Phụ thuộc: Duyệt kỹ thuật
- [ ] Chạy UI ở máy (hoặc test e2e có mock API) 390/1440 sáng/tối: đủ 6 trạng thái như ảnh `ai-keys-v3/`; chụp ảnh đặt cạnh ảnh mockup
- [ ] Ghi kết quả + link ảnh vào `### Kết quả`

## Kết quả
