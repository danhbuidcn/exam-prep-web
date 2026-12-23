# Mockup: chọn model AI (danh sách hoặc nhập tay) + cập nhật tên model

## Input
Owner (2026-12-23): user tự quản lý API key (max 5), chọn loại và model; "vd: OPEN AI, Claude, Gemini".

## Context
- Tính năng key đã có (v0.6.0): [user-api-keys-shadowing-topics](2026-12-22-user-api-keys-shadowing-topics.md). Chỉ còn danh sách model cũ.
- Danh sách: `apps/web/src/_pages/account/ai-keys/model/key-models.ts:8-10` hiện có `gemini-2.5-*`, `gpt-4o*`, `claude-*-4-5` (cũ so với 2026-12).
- Tra trang chính chủ (docs OpenAI, Anthropic, Google AI) lấy tên model đang bán, mỗi loại 2–4 model (rẻ/nhanh → mạnh), ghi URL + ngày đọc. Ví dụ Claude hiện có `claude-haiku-5-5`, `claude-sonnet-5-5`, `claude-opus-5-5`.
- Kiểm model mặc định ở phía API/core (grep tên model cũ trong `packages/core`, `apps/api`) cho khớp.
- Máy chưa có env: không deploy; chỉ sửa + test ở máy.
- Owner (2026-12-23): "Model đang có => cho chọn selection option hoặc nhập tay". Hiện ô model là `<input list>` + `<datalist>` (`ui/ai-keys-manager.tsx:126-134`): trên Android WebView thường không hiện danh sách. Đổi thành `<select>` các model + mục cuối "Nhập tay…" → hiện ô gõ tên. Model đã lưu không có trong danh sách → tự chọn "Nhập tay" và điền sẵn. i18n vi+en, nút ≥ 44 px.
- Owner (2026-12-23): mọi thay đổi giao diện → mockup + chụp ảnh cho owner xem trước, owner `ok` mới sửa code. Phần này KHÔNG sửa code app.
- Cỡ: S.

## Mục: Mockup
Vai: designer
- [ ] Tra tên model hiện hành 3 nhà cung cấp (nguồn chính chủ), ghi bảng vào `## Kết quả`
- [ ] Chụp màn `/settings/keys` hiện tại (mockup đang có), 1440 + 390 px (ảnh trước)
- [ ] Sửa mockup: ô model = danh sách + "Nhập tay…" (lúc thêm key + lúc đổi model, cả trạng thái đang nhập tay)
- [ ] Chụp ảnh sau 1440/768/390 px, sáng + tối, lưu `docs/specs/design/screenshots/ai-keys-v2/`; bảng trước/sau trong `## Kết quả`

## Việc sau khi owner ok (chưa làm, plan DEV riêng)
- Sửa `key-models.ts` + model mặc định core/api; ô model `<select>` + "Nhập tay…" ở `ui/ai-keys-manager.tsx`; sửa `ai-keys-manager.test.tsx`; chạy test + lint.

## Kết quả
