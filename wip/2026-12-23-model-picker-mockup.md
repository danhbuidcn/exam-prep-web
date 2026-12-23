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
- [ ] Chụp màn Quản lý API key hiện tại (mockup), 1440 + 390 px (ảnh trước)
- [ ] Sửa mockup ô model: danh sách + "Nhập tay…" (3 trạng thái: chọn sẵn, đang nhập tay, model cũ không có trong danh sách)
- [ ] Chụp ảnh sau 1440/768/390 px, sáng + tối, lưu `docs/specs/design/screenshots/ai-keys-v2/`; bảng trước/sau trong `## Kết quả`

## Việc sau khi owner ok (chưa làm, plan DEV riêng)
- Ô model `<select>` + "Nhập tay…" ở `ui/ai-keys-manager.tsx`, sửa `ai-keys-manager.test.tsx`, chạy test + lint.

## Kết quả
