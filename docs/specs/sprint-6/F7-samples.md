# F7 — Thư viện bài mẫu

Thuộc: [Sprint 6](index.md). Route: `/ielts/samples`, `/ielts/samples/[slug]`.

## Mục tiêu

- Đọc bài mẫu band 9, hiểu vì sao đạt band 9, lưu cụm từ hay.

## Logic

- Tìm theo tiêu đề + từ khoá. Không ra → "Không có bài mẫu khớp '<từ>'".
- "Lưu từ" → Từ của tôi.
- Bài Nói có bài nghe Speaking mẫu → nút "Shadowing bài này" ([F2](F2-shadowing-player.md)).

## Luồng

```mermaid
flowchart TD
  A(["Danh sách"]) --> B["Lọc / tìm"] --> C["Đọc bài"] --> D["Vì sao band 9"] --> E["Cụm từ · Hiện / Lưu"] --> F["Chấm bài của bạn"]
```

## Mô tả

- **Danh sách:** "Bài mẫu band 9". Công tắc Viết (n) | Nói (n). Lọc Viết: Task 2 · Academic Task 1 · General Task 1; Nói: Part 1 · 2 · 3. Thẻ: loại, "Band 9", tiêu đề, từ khoá, "Đọc bài →". Nút: Viết "Chấm bài của bạn" (F6), Nói "Luyện đề Nói".
- **Bài Viết:**
  1. Đề bài (Task 1 có biểu đồ như S4).
  2. Bài mẫu band 9 ("n từ").
  3. Vì sao band 9: 4 thẻ theo 4 tiêu chí, giải thích VI + trích dẫn.
  4. Cụm từ hữu ích: 6 cụm, Hiện / Ẩn (nghĩa VI + ví dụ), Lưu từ.
  5. Câu hỏi thường gặp (3–4).
  6. Chấm bài của bạn · Bài mẫu khác (6 bài).
- **Bài Nói:** Câu hỏi & trả lời band 9 (P1 5 câu · P2 cue card + ~230 từ · P3 4–5 câu), mỗi câu có nhãn chiến thuật (vd "trả lời rồi mở rộng bằng chi tiết") + 🔊 → Vì sao band 9 → Cụm từ → FAQ → Luyện đề Nói · Bài mẫu khác.
