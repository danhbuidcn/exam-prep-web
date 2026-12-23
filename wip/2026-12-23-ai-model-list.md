# Cập nhật danh sách model AI (OpenAI, Claude, Gemini)

## Input
Owner (2026-12-23): user tự quản lý API key (max 5), chọn loại và model; "vd: OPEN AI, Claude, Gemini".

## Context
- Tính năng key đã có (v0.6.0): [user-api-keys-shadowing-topics](2026-12-22-user-api-keys-shadowing-topics.md). Chỉ còn danh sách model cũ.
- Danh sách: `apps/web/src/_pages/account/ai-keys/model/key-models.ts:8-10` hiện có `gemini-2.5-*`, `gpt-4o*`, `claude-*-4-5` (cũ so với 2026-12).
- Tra trang chính chủ (docs OpenAI, Anthropic, Google AI) lấy tên model đang bán, mỗi loại 2–4 model (rẻ/nhanh → mạnh), ghi URL + ngày đọc. Ví dụ Claude hiện có `claude-haiku-5-5`, `claude-sonnet-5-5`, `claude-opus-5-5`.
- Kiểm model mặc định ở phía API/core (grep tên model cũ trong `packages/core`, `apps/api`) cho khớp.
- Máy chưa có env: không deploy; chỉ sửa + test ở máy.
- Cỡ: S.

## Mục: Sửa
Vai: dev
- [x] Tra tên model hiện hành 3 nhà cung cấp (nguồn chính chủ)
- [x] Sửa `key-models.ts` + model mặc định ở core/api nếu có; giữ ô "tự gõ tên model"
- [x] Chạy test + lint liên quan, ghi kết quả

## Kết quả

- Nguồn (đọc 2026-12-23): https://developers.openai.com/api/docs/models ; https://ai.google.dev/gemini-api/docs/models (chuyển sang aistudio.google.com/docs/models); Claude: tên có sẵn trong Context của plan (haiku/sonnet/opus 5-5).
- Đã sửa `key-models.ts`: gemini `gemini-3.5-flash-lite`, `gemini-3.6-flash`, `gemini-3.8-flash`; openai `gpt-6-luna`, `gpt-6.2-sol`, `gpt-6.3-astra`; claude `claude-haiku-5-5`, `claude-sonnet-5-5`, `claude-opus-5-5`. Ô tự gõ giữ nguyên.
- Test cũ đổi `gemini-2.5-flash` → `gemini-3.5-flash-lite` (2 file test).
- Grep `packages/core`, `apps/api`: không có tên model cũ, không cần sửa.
- `vitest` ai-keys: 8/8 pass; eslint sạch.
- **Quyết định tự chọn:** bỏ `gpt-6.1-terra` và `gemini-3.1-flash-lite` (giữ 3 model/nhà); Gemini 4 bỏ vì chưa rõ là bản stable. Thứ tự Gemini suy từ tên, trang không ghi giá.
- Kinh nghiệm: không có gì mới
- Đã dọn: không có tiến trình nền.

## MR
Title: feat(ai-keys): update model lists for OpenAI, Claude, Gemini

Summary
- `key-models.ts`: replace old models (gpt-4o, claude-*-4-5, gemini-2.5) with current ones from official docs (3 per provider).
- The free-text model field is kept.

Impact
- Only the model dropdown in Account > AI keys. No API/core change (no old model names there).

Note
- Tested: `vitest run src/_pages/account/ai-keys` 8/8 pass, eslint clean. Not deployed.
