# F4 — Màn Nói

Thuộc: [Sprint 4](index.md). Route: `/ielts/speaking/[id]?parts=1,2,3`.

## Mục tiêu

- Ghi âm trả lời Part 1–3 như thi thật.

## Logic

| Part | Số câu | Chuẩn bị | Ghi tối đa | Sau khi dừng |
| --- | --- | --- | --- | --- |
| 1 | 2–3 chủ đề × 3–4 câu | — | 30 giây / câu | Tải lên, sang câu sau |
| 2 | 1 cue card (4 ý "You should say") | 1:00 | 2:00 | "Đã ghi 0:43" + Ghi lại → Phần tiếp theo |
| 3 | 4–6 câu | — | 60 giây / câu | Tải lên, sang câu sau |

- Ghi bằng `MediaRecorder` (webm/opus). Tự dừng khi hết giờ, hoặc im lặng 5 giây sau khi đã nói.
- P2 hết 1:00 chuẩn bị → không tự ghi; nút đổi thành "Bắt đầu nói · tối đa 2:00".
- Ngay sau khi dừng, kiểm im lặng tại máy (âm lượng dưới ngưỡng). Im lặng → hỏi "Không nghe thấy giọng — Ghi lại?" trước khi sang câu sau (P1, P3 và P2).
- "Bỏ qua câu" → câu đó không chấm.
- Câu cuối tải xong → tự nộp. Thoát giữa chừng → giữ câu đã ghi, có "Tiếp tục".
- Tải lên lỗi → giữ bản ghi, "Thử tải lại"; chưa lưu được thì không sang câu sau.
- Giọng giám khảo: file audio, hoặc giọng trình duyệt nếu chưa có. Lỗi → "Không phát được giọng giám khảo — đọc câu hỏi bên dưới".

## Luồng

```mermaid
flowchart TD
  A(["Lần đầu"]) --> B["Xin quyền micro"] --> C{"Cấp quyền?"}
  C -->|Bị từ chối| X["Hướng dẫn mở quyền trong Chrome"]
  C -->|Được| D["Nghe câu hỏi"] --> E["Ghi"] --> F["Dừng"] --> G["Tải lên"] --> H{"Còn câu?"}
  H -->|Còn| D
  H -->|Hết| I["Tự nộp"] --> J["Kết quả · F5"]
```

## Mô tả

- Header: ✕ Thoát · SPEAKING · tab Part 1 · 2 · 3 (xong có ✓) · Hoàn thành.
- Trái: lời giám khảo, câu hỏi, Nghe lại.
- Phải: đồng hồ (P2 "0:21 / 2:00"), nút ghi, sóng âm, "x / y câu", gợi ý độ dài (P1 "2–3 câu: trả lời, lý do, 1 chi tiết"; P3 "3–5 câu: quan điểm, lý do, ví dụ").
