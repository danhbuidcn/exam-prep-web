# F4 — Lớp AI

Thuộc: [Sprint 1](index.md). Thiết kế: [ai.md](../architecture/ai.md).

## Mục tiêu

- Gọi Gemini qua 1 chỗ, có hàng chờ, đếm lượt, cache. Hết lượt hay thiếu khoá không mất bài, không sập app.

## Logic

- S1 chỉ dựng khung; chấm thật từ S4.
- Biến môi trường: `GEMINI_API_KEY`, `GEMINI_MODEL_GRADE`, `GEMINI_MODEL_LIGHT`, `AI_DAILY_LIMIT`.

## Luồng

```mermaid
flowchart TD
  A(["Nộp bài"]) --> B["Lưu"] --> C["Tạo job · chờ"]
  C --> D["/api/ai/run"]
  D --> E{"Có khoá + còn lượt?"}
  E -->|Có| F["Gemini"] --> G["Lưu kết quả"]
  E -->|Không| H["Job vẫn chờ"]
```

## Mô tả

- Thiếu khoá: thẻ AI trong Cài đặt chỉ hiện số lượt hôm nay; không hiện tên khoá, file hay model.
