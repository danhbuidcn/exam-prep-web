# F4 — Lớp AI

Thuộc: [Sprint 1](index.md). Thiết kế: [ai.md](../architecture/ai.md).

## Mục tiêu

- Gọi Gemini qua 1 chỗ, có hàng chờ, đếm lượt, cache. Hết lượt hay thiếu khoá không mất bài, không sập app.

## Logic

- S1 chỉ dựng khung; chấm thật từ S4.
- Biến môi trường: `GEMINI_API_KEY`, `GEMINI_MODEL_GRADE`, `GEMINI_MODEL_LIGHT`, `AI_DAILY_LIMIT`.

## Luồng

```text
Nộp bài → lưu → tạo job (chờ)
/api/ai/run → có khoá + còn lượt → Gemini → lưu kết quả
            → không → job vẫn chờ
```

## Mô tả

- Thiếu khoá: Cài đặt hiện "Chưa cấu hình AI" (mockup #6).
