# F2 — Màn Viết

Thuộc: [Sprint 4](index.md). Route: `/ielts/writing/[id]?task=1|2`.

## Mục tiêu

- Viết bài như thi thật; không mất chữ khi tải lại hay mất mạng.

## Logic

- **Đồng hồ:** cả đề 60:00 chung 2 task; luyện Task 1 20:00, Task 2 40:00. Còn 5 phút → đổi màu.
  - Cả đề, Chế độ thi: hết giờ → tự nộp.
  - Luyện: hết giờ → báo "Hết giờ", viết tiếp được, đồng hồ đếm âm.
- **Đếm từ:** tách theo khoảng trắng, chỉ tính cụm có chữ hoặc số. "well-known" = 1, "25%" = 1.
- **Tự lưu:** sau 3 giây ngừng gõ và khi rời ô → lưu nháp. Mở lại → khôi phục chữ và giờ còn.
- **Nộp:** không hỏi lại, trừ khi cả đề còn task trống ("Task 2 còn trống — vẫn nộp?").
- **Ngưỡng chấm:** Task 1 < 75 từ, Task 2 < 125 từ → không chấm, báo "Bài quá ngắn để chấm (cần ít nhất N từ)". Từ ngưỡng tới 150 / 250 → vẫn chấm, có trừ điểm.
- **Biểu đồ Task 1:** vẽ từ `writing_prompts.chart` (JSON); `table` vẽ thành bảng. Map/Process dùng ảnh. AI nhận biểu đồ dạng chữ, không nhận ảnh: đề Map/Process có thêm `writing_prompts.chart_text` (mô tả chữ của ảnh) gửi cho AI; người học vẫn thấy ảnh.

```text
chart: { type: 'line'|'bar'|'pie'|'table'|'mixed', title, unit, x_label?, y_label?,
         categories: string[],
         series: [{ name, values: number[], chart?: 'line'|'bar'|'pie' }] }
```

- Số phần tử `values` = số `categories`.

## Luồng

```mermaid
flowchart TD
  A(["Mở đề"]) --> B["Đọc đề trái · viết phải, tự lưu"] --> C["Nộp"] --> D{"Đủ từ?"}
  D -->|Đủ| E["AI chấm"] --> F["Kết quả · F3"]
  D -->|Thiếu| G["Báo thiếu từ"] -.-> B
  B -.->|Thoát| H["Lưu nháp và thoát?"]
```

## Mô tả

- Header: ✕ Thoát · WRITING · đồng hồ · Nộp bài. Cả đề có tab "Task 1 · min 150 · 20m" / "Task 2 · min 250 · 40m".
- 2 cột, kéo đổi độ rộng:
  - Trái: đề + biểu đồ / ảnh / tình huống thư; mẹo "Lập dàn ý 5' · viết 30' · soát 5'" (Task 1: "3' · 15' · 2'").
  - Phải: ô soạn, "x / 250 words", "Đã tự lưu hh:mm", "Dưới số từ tối thiểu sẽ bị trừ điểm".
- Mất mạng: "Chưa lưu — đang thử lại", giữ bản trên máy.
