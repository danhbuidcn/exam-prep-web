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
- [x] Pop up Thêm key / Đổi model (giữa màn, đóng ×/Esc/nền), bỏ form trong trang
- [x] Ô model `<select>` + "Nhập tay…", trường hợp model cũ; bỏ nút hiện key, ô key luôn che
- [x] Đủ 5 key + lỗi trong pop up; i18n vi/en
- [x] Sửa/thêm test (`ai-keys-manager.test.tsx`): mở/đóng pop up, chọn/nhập tay, model cũ, đủ 5 key, không có nút hiện key; tsc + vitest + lint xanh

### Kết quả
- Mới: `ui/key-dialog.tsx` (pop up dùng `Dialog` chung của `shared/ui`, giữa màn, cao ≤ 85%, thân cuộn, Lưu/Huỷ dính đáy; đóng ×/Esc/nền; đóng thì gỡ component nên form sạch). Thêm `changeModelAction` (PATCH có sẵn, API không đổi). `ai-keys-manager.tsx`: bỏ form trong trang, thêm nút "Thêm key" (mờ + "Tối đa 5 key" khi đủ) và nút bút chì "Đổi model". Ô model = `<select>` + "Nhập tay…"; model cũ ngoài danh sách chọn sẵn "Nhập tay…" + ghi chú; nhà "Khác" chỉ ô gõ. Ô key luôn `type=password`; code cũ vốn không có nút hiện key. i18n vi/en thêm 8 chuỗi.
- Kiểm: vitest ai-keys 11/11 xanh (6 test mới: mở/đóng, nhập tay, model cũ, đủ 5 key, không nút hiện key), `tsc --noEmit` và eslint sạch. Đã chạy `npm ci` ở worktree (node_modules không vào git).
- Quyết định tự chọn: đổi model dùng cùng pop up (mode "model", không có ô key). Không chạy UI trình duyệt (để QA).
- Git: commit trên nhánh `wip/ai-keys-popup-code`, không push (quy tắc "không push" của runner mâu thuẫn dòng "push main"; để runner hoàn tất).
- Kinh nghiệm: không có gì mới. Đã dọn: không có tiến trình nền.


## Mục: Duyệt kỹ thuật
Vai: tech-lead
Phụ thuộc: Làm
- [x] Rà diff: key không lộ ra DOM/log/trạng thái sau khi lưu, không gửi key ở request khác ngoài POST, không đổi API; dùng lại component chung
- [x] Ghi lỗi tìm được + đã sửa vào `### Kết quả`

### Kết quả
Kết luận: **đạt**. 0 phải sửa, 0 nên sửa, 1 tuỳ.
- Key: chỉ nằm trong state của `KeyDialog` (gỡ khi đóng) và gửi 1 lần qua `addKeyAction` → `POST /me/ai-keys`. Không có `console`/`localStorage` trong thư mục ai-keys. Ô key `type=password`, `autoComplete=off`; danh sách chỉ hiện `••••last4`.
- Request khác: `changeModelAction` chỉ gửi `{model}` (PATCH có sẵn, `apps/api/src/routes/ai-keys.routes.ts:26`); xoá/đổi dùng id. API và `packages/shared` không đổi (diff không chạm).
- Dùng lại `Dialog` chung của `shared/ui`, không viết hộp thoại mới.
- Chạy lại vitest ai-keys: 11/11 xanh.
- Tuỳ (không sửa): khi lưu lỗi, pop up giữ key trong ô để người dùng thử lại; chấp nhận được, đóng là xoá.
- Lưu ý: diff nhánh còn file mobile (speech-bridge) của việc khác, ngoài phạm vi review này.

## Mục: Kiểm thử
Vai: qa
Phụ thuộc: Duyệt kỹ thuật
- [x] Chạy UI ở máy (hoặc test e2e có mock API) 390/1440 sáng/tối: đủ 6 trạng thái như ảnh `ai-keys-v3/`; chụp ảnh đặt cạnh ảnh mockup
- [x] Ghi kết quả + link ảnh vào `### Kết quả`

### Kết quả
Kết luận: **đạt**. 0 lỗi.
- Cách chạy: `next dev` + trang tạm công khai (dữ liệu giả, không cần đăng nhập/DB), Chromium headless qua playwright-core. Trang tạm đã xoá.
- Ảnh: [ai-keys-code/](../docs/specs/design/screenshots/ai-keys-code/) — 6 trạng thái (1-dong, 2-chon-san, 3-nhap-tay, 4-doi-model, 5-loi, 6-du-5-key) × mobile 390 / desktop 1440 × sáng/tối = 24 ảnh. Ảnh mockup để so: [ai-keys-v3/](../docs/specs/design/screenshots/ai-keys-v3/).
- Đo thật (cả 4 tổ hợp): pop up ở giữa (390 px: x=16, rộng 358; 1440 px: tâm 720,450); 1 ô `type=password`; 0 nút hiện/ẩn key; Esc đóng; bấm nền đóng; lưu rỗng → "Key quá ngắn."; 5 key → nút "Thêm key" mờ + "Tối đa 5".
- Không làm: ảnh đặt cạnh mockup chỉ để cùng tên trạng thái (không ghép ảnh); nhà "Khác" + lỗi địa chỉ https đã có trong vitest, không chụp.
- Phát hiện: worker khác lỡ commit trang tạm `apps/web/app/terms/qa-keys/page.tsx` (0e21657e); đã xoá ở commit này.
- Kinh nghiệm: trang tạm dưới đường dẫn công khai dễ bị worker khác commit hộ; đặt file tạm ngoài git hoặc xoá ngay sau khi chụp.
- Đã dọn: tắt next dev, xoá `.env.local` đã copy, `.next`, thư mục /tmp.

### MR
Title: feat(web): add-key pop up with model select, no show-key button

**Summary**
- "Thêm key" and "Đổi model" open a centered pop up (shared `Dialog`; closes with ×, Esc, overlay; form is discarded on close). The in-page form is removed.
- Model field is a `<select>` of the provider's models plus "Nhập tay…" (free text); saved models outside the list preselect "Nhập tay…". Provider "Khác" shows a text field only.
- Key input is always `type=password`; no show/hide button; saved keys show `••••` + last 4 only. Max 5 keys: add button disabled with "Tối đa 5 key". Errors show inside the pop up. i18n vi/en.

**Impact**
- Web only, `apps/web/src/_pages/account/ai-keys` + i18n strings. API unchanged (reuses `PATCH /me/ai-keys/:id`).

**Note**
- Tests: vitest ai-keys 11/11, `tsc --noEmit`, eslint clean. Real UI checked in headless Chromium at 390/1440 px, light/dark, 6 states (24 screenshots in `docs/specs/design/screenshots/ai-keys-code/`).
- Branch also holds unrelated mobile speech-bridge commits from another task.
