# F5 — Bài học dạng chat

Thuộc: [Sprint 6](index.md). Route: `/ielts/lessons[?tab=&criterion=]`, `/ielts/lessons/[code]`. Code: `lib/lessons/`.

## Mục tiêu

- Học kỹ năng thi qua chat: gia sư dạy từng phần, có bài tập chấm ngay.

## Logic

- Bài soạn sẵn (`lessons.content`): mục tiêu + các phần, mỗi phần gồm bước dạy và bài tập. Phần dạy **không gọi AI**.

| Dạng bài tập | Người học làm | Chấm |
| --- | --- | --- |
| `choice` | Bấm 1 trong 2–4 chip | Tại máy |
| `short` | Gõ câu ngắn | Tại máy, so danh sách đáp án nhận |
| `dictation` | Nghe rồi gõ lại | Tại máy, ≥ 90% từ đúng |
| `open` | Viết 1–3 câu | AI `lesson_check` → `{ ok, feedback_vi, better }`; 1 lượt |

- Sai lần 1 → gợi ý. Sai lần 2 → hiện đáp án, coi như xong bước.
- Học theo thứ tự, không nhảy phần.
- Xong bài lần đầu → +30 XP.
- Câu hỏi tự do trong ô nhập → AI như [F4](F4-tutor.md) + nội dung phần hiện tại; 1 lượt; không đổi tiến độ.
- Thoát → lưu phần, bước, đáp án. "Học lại" → xoá tiến độ, giữ XP.
- `?criterion=` (link từ kết quả chấm S4) → chỉ bài của tiêu chí đó.

## Luồng

```mermaid
flowchart TD
  A(["Danh sách"]) --> B["Bắt đầu học"] --> C["Thẻ mở đầu"] --> D["Dạy"] --> E["Bài tập"] --> F["✓ Xong phần"] --> G{"Còn phần?"}
  G -->|Còn| D
  G -->|Hết| H(["Tổng kết · +30 XP"])
```

## Mô tả

- **Danh sách:** "Bài học — mỗi bài là một cuộc trò chuyện, gia sư dạy bạn từng phần."
  - "Tiếp tục chỗ bạn dừng": tên bài, "Phần n/N", Học tiếp.
  - Tab: Writing Task 2 · Academic Task 1 · General Task 1 · Speaking · Reading · Listening.
  - Thẻ bài: tên, mô tả, cấp (Nền tảng / Chuyên sâu), loại, 15–20 phút, trạng thái, Bắt đầu học / Học tiếp / Học lại.
  - Lọc tiêu chí: "Bài cho tiêu chí <tên>" + Bỏ lọc.
  - Cuối tab: "Học xong rồi — thử một đề <kỹ năng> →". Trống: "Chưa có bài học cho phần này."
- **Màn bài học:**
  - Header: ← · "Gia sư AI" · tên bài · "Phần n · <tên phần>".
  - Giữa (chat): thẻ mở đầu ("Học xong bạn sẽ: …", "N phút · M phần") → dạy → bài tập → phản hồi → chip "Mình sẵn sàng" · "Giải thích thêm" · "Cho ví dụ khác" · "Sang phần tiếp".
  - Phải "Dàn bài": mục tiêu, các phần (đang học tô màu, xong ✓, chưa tới khoá), "Gia sư biết gì về bạn". Dưới 1024px: thành nút mở.
  - Ô "Hỏi thêm về bài này…".
- Tổng kết: số câu đúng lần đầu / tổng, +30 XP, Bài tiếp theo · Luyện đề.
