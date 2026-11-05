# F6 — Công cụ chấm / sinh mẫu

Thuộc: [Sprint 6](index.md). Route: `/ielts/tools`, `/ielts/tools/[tool]`, `/ielts/tools/history`.

## Mục tiêu

- Chấm nhanh bài dán vào; sinh bài mẫu theo đề và band muốn học.

## Logic

### Chấm Viết (`writing-task-2-check`, `writing-task-1a-check`, `writing-task-1g-check`)

- Đề không bắt buộc ("Có đề thì chấm tiêu chí Task đúng hơn").
- Academic Task 1: ảnh biểu đồ PNG/JPG/WebP < 4 MB (không bắt buộc), gửi kèm cho AI.
- Dưới 100 từ → nút Chấm mờ.
- Lưu bài (`origin = 'tool'`) → job `grade_writing` (S4) → kết quả **như S4**. Thư GT chấm thêm giọng văn và đủ 3 ý.

### Chấm Nói (`speaking-part-1-check` … `part-3-check`)

- Câu hỏi không bắt buộc. Ghi âm hoặc tải file ≤ 120 giây, ≤ 4 MB.
- Lưu bài (`origin = 'tool'`) → luồng chấm Nói S4 → kết quả như S4.

### Sinh bài mẫu (`writing-task-*-sample`, `speaking-part-*-sample`)

- Nhắm band 9.0 · 8.0 · 7.0 (mặc định Viết 7.0, Nói 8.0); "band để học, không phải điểm chính xác".
- Đề bắt buộc (≥ 10 ký tự). "Ý của bạn" không bắt buộc.
- Job `sample_writing` / `sample_speaking` (model `grade`), cache theo đề + band + ý.
- Độ dài: Task 2 ~260–300 từ · Task 1 ~170–200 · Nói P1 3–4 câu/câu hỏi · P2 ~230 từ · P3 4–6 câu/câu hỏi.
- Kết quả: `{ text, word_count, analysis: { structure[], vocab[], grammar[], cohesion[] } }`; server tự đếm từ.

### Lịch sử

- 50 lần gần nhất mỗi tab Viết / Nói. Mở lại không gọi AI.

## Luồng

```mermaid
flowchart TD
  A(["/ielts/tools"]) --> B["Chọn công cụ"] --> C["Nhập"] --> D["Chấm / Viết bài mẫu"] --> E["Kết quả"] --> F["Lịch sử"]
```

## Mô tả

- **Trang tổng:** 3 nhóm thẻ:
  - Máy tính band: 5 thẻ dẫn tới S2.
  - Công cụ Viết: Chấm Task 2 · Chấm Academic Task 1 · Chấm thư GT · Bài mẫu Task 2 · Bài mẫu Task 1 · Thư mẫu GT.
  - Công cụ Nói: Chấm Part 1 · 2 · 3 · Bài mẫu Part 1 · 2 · 3.
- Chấm Viết: bộ đếm từ, dưới 100 từ màu cam "n từ · tối thiểu 100". Hết lượt AI → "Bài sẽ được chấm vào ngày mai".
- Chấm Nói: tab "🎤 Ghi âm" | "⬆ Tải tệp".
- Bài mẫu: "Bài mẫu · nhắm tới band x" + bài + "Điều gì làm nên bài này" (Cấu trúc · Từ vựng · Ngữ pháp · Liên kết, mỗi mục 2–4 trích dẫn + giải thích). Cảnh báo "Học cấu trúc và cách dùng từ — đừng học thuộc hay nộp bài này". Bài Nói có 🔊.
- Lịch sử: "Viết · Task 2", nhãn Chấm (band) / Mẫu (band x), ngày. Trống: "Chưa có lần chạy nào" + Xem công cụ.
