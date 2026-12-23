# Mockup: ô chọn model AI (danh sách hoặc nhập tay)

## Input
Owner (2026-12-23): "Model đang có => cho chọn selection option hoặc nhập tay". Mọi thay đổi giao diện: mockup + chụp ảnh cho owner xem trước, owner `ok` mới sửa code.

## Context
- Danh sách model đã cập nhật (3 model/nhà): [ai-model-list](2026-12-23-ai-model-list.md), file `apps/web/src/_pages/account/ai-keys/model/key-models.ts`.
- Ô model hiện là `<input list>` + `<datalist>` (`apps/web/src/_pages/account/ai-keys/ui/ai-keys-manager.tsx:126-134`): trên Android WebView thường không hiện danh sách.
- Đề xuất: `<select>` các model của loại đã chọn + mục cuối "Nhập tay…" → hiện ô gõ tên. Model đã lưu không có trong danh sách → tự chọn "Nhập tay" và điền sẵn. Áp dụng lúc thêm key và lúc đổi model. i18n vi+en, nút ≥ 44 px.
- Mockup ở `docs/specs/design/` (cách làm giống [topics-mockup](2026-12-23-topics-mockup.md)). KHÔNG sửa code app, KHÔNG deploy.
- Cỡ: S.

## Mục: Mockup
Vai: designer
- [x] Chụp màn Quản lý API key hiện tại (mockup), 1440 + 390 px (ảnh trước)
- [x] Sửa mockup ô model: danh sách + "Nhập tay…" (3 trạng thái: chọn sẵn, đang nhập tay, model cũ không có trong danh sách)
- [x] Chụp ảnh sau 1440/768/390 px, sáng + tối, lưu `docs/specs/design/screenshots/ai-keys-v2/`; bảng trước/sau trong `## Kết quả`

## Việc sau khi owner ok (chưa làm, plan DEV riêng)
- Ô model `<select>` + "Nhập tay…" ở `ui/ai-keys-manager.tsx`, sửa `ai-keys-manager.test.tsx`, chạy test + lint.

## Kết quả

Ảnh: `docs/specs/design/screenshots/ai-keys-v2/` · `truoc-*` (1440/390, sáng) · `sau-1/2/3-*` (3 trạng thái × 1440/768/390 × sáng/tối). Mockup bấm được: `docs/specs/design/demo/index.html#/settings?tab=keys` (mở sẵn từng trạng thái: `&form=pick`, `&form=manual`, `&form=old`).

### Bảng trước / sau
| Chỗ | Trước | Sau |
| --- | --- | --- |
| Ô Model (thêm key) | Ô gõ + gợi ý (`datalist`), không hiện danh sách trên Android WebView | Ô chọn (`select`) gồm 3 model của nhà đã chọn + mục cuối "Nhập tay…" |
| Chọn "Nhập tay…" | Không có | Hiện ô "Tên model" + gợi ý "Gõ đúng tên model của nhà cung cấp." |
| Nhà "Khác" | Ô gõ + danh sách rỗng | Chỉ ô gõ "Model" (không có danh sách để chọn) |
| Đổi model của key đã lưu | Không có trong mockup | Nút "Đổi model" trên mỗi key → ô chọn + Lưu/Huỷ |
| Model đã lưu không có trong danh sách (vd `gemini-2.5-flash`) | — | Tự chọn "Nhập tay…", điền sẵn tên, ghi "Model đã lưu không có trong danh sách…" |
| Danh sách model mẫu | 2 model/nhà (cũ) | 3 model/nhà, khớp `key-models.ts` |

### Quyết định tự chọn (Designer)
- `select` gốc của trình duyệt (không vẽ lại): chạy chắc trên Android WebView, đủ cao 48px.
- Nhà "Khác" bỏ `select` (chỉ có 1 mục "Nhập tay" thì vô nghĩa).
- Thêm "Đổi model" vào mockup vì plan yêu cầu áp dụng cả lúc đổi model; mockup cũ chưa có.
- Tham số `?form=pick|manual|old` chỉ để chụp/demo, nằm trong mockup, không vào app.

### Kiểm
- `mockup-shots --module topics --match "Cài đặt"`: OK, không tràn ngang, không lỗi console. `check-tokens.sh`: OK.
- Bấm thử bằng playwright (390 px): chọn "Nhập tay…" → hiện ô; gõ `my-model-v1` + key → lưu, danh sách ghi `Gemini · my-model-v1`; "Đổi model" mở ô chọn, Lưu cập nhật. Cao nút "Đổi model" và "Thêm key" 44px, ô chọn 48px. Không lỗi console.
- Chưa có chữ en: mockup dùng tiếng Việt như các màn khác; i18n vi+en làm ở plan DEV.
- Khách (customer-feedback): không dòng nào khớp exam-prep-web/Designer. Không có mẫu tham khảo ngoài: đây là điều khiển chuẩn (select + "Other…"), owner đã chỉ rõ hướng; ảnh để owner duyệt.
- Chưa sửa code app, chưa deploy. Còn lại: owner xem ảnh, `ok` → plan DEV (mục "Việc sau khi owner ok").
- Đã dọn: xoá `/tmp/ep-before`, `/tmp/ep-after`, `/tmp/ep-flow.mjs`; không còn tiến trình chạy nền.
- Git: yêu cầu ghi "làm trên main + push" mâu thuẫn với "worktree/nhánh, không push"; làm trên nhánh `wip/model-picker-mockup`, không push (runner xử lý).
- Kinh nghiệm: không có gì mới.

## MR
Title: docs(design): model picker mockup (select + manual entry)

### Summary
- Mockup màn Cài đặt › API key: ô Model đổi từ ô gõ + gợi ý (`datalist`) sang ô chọn (`select`) có 3 model của nhà đã chọn và mục "Nhập tay…" (hiện ô "Tên model").
- Thêm nút "Đổi model" cho key đã lưu; model đã lưu không có trong danh sách tự chọn "Nhập tay…" và điền sẵn.
- Danh sách model mẫu khớp `key-models.ts` (3 model/nhà).
- Ảnh trước/sau: `docs/specs/design/screenshots/ai-keys-v2/` (3 trạng thái × 1440/768/390 × sáng/tối).

### Impact
- Chỉ mockup (`docs/specs/design/demo/js/screens/topics.js`, `css/topics.css`) và ảnh. Không đổi code app, không deploy.
- Code app (`ai-keys-manager.tsx`) làm sau, khi owner duyệt ảnh.

### Note
- `mockup-shots` OK (không tràn ngang, không lỗi console), `check-tokens.sh` OK, bấm thử bằng playwright ở 390 px: chọn "Nhập tay…", lưu key, đổi model.
