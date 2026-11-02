# F4 — Lớp AI

Thuộc: [Sprint 1](index.md). Kiến trúc đầy đủ: [architecture/ai.md](../architecture/ai.md).

## Mục tiêu

- Nền cho mọi chức năng AI: gọi Gemini qua 1 giao diện, xếp hàng, đếm lượt, cache; hết lượt hoặc thiếu khoá không làm mất bài hay sập app.

## Logic

- `AiProvider` (`generateJson`, `chat`); `getProvider()` trả `null` khi không có `GEMINI_API_KEY`; `GeminiProvider` + `FakeProvider` (test).
- `inputHash(kind, input)`: sha256 của `kind` + JSON khoá sắp xếp.
- `enqueue(kind, input)`: có cache → job `done` ngay; không → `pending`.
- `runPending({ provider, now, max })`: không khoá → `skipped: 'no_key'`; hết trần → `skipped: 'quota'`, `next_run_at` = 0h sáng hôm sau (múi giờ hồ sơ).
- Lỗi: lần 1 +1 phút, 2 +10 phút, 3–4 +60 phút, lần 5 → `failed`; lỗi `quota` không tính lần thử.
- Ngân sách: `canCall(day)` / `countCall(day, model)` theo `AI_DAILY_LIMIT` (mặc định 80); cache hit không tính.
- Route `GET /api/ai/run` → `runPending({ max: 5 })`; client gọi mỗi 15 giây khi có job `pending`.
- `JobStore` có 2 bản: `supabaseStore` (mặc định), `memoryStore` (test, `setStore()`).

## Luồng

```text
nộp bài → lưu → enqueue → pending
/api/ai/run → còn lượt + có khoá? → Gemini → kiểm schema → done + cache + đếm lượt
                                   └ không → giữ pending (no_key | quota)
```

## Mô tả

- S1 chỉ dựng khung + handler thử; handler chấm thật từ S4.
- Biến: `GEMINI_API_KEY`, `GEMINI_MODEL_GRADE=gemini-3.8-flash`, `GEMINI_MODEL_LIGHT=gemini-3.5-flash-lite`, `AI_DAILY_LIMIT`.
- Giao diện: trạng thái ở Cài đặt ([F2](F2-settings.md)); khi chưa cấu hình: [mockup #6](design/mockups.html).
