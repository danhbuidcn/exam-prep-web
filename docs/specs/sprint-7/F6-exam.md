# F6 — Chế độ thi Nghe & Đọc

Thuộc: [Sprint 7](index.md). Route: `/toeic/mock-tests/exam`, `/toeic/exam/<attemptId>`.

## Mục tiêu

- Thi như thật: Nghe 45 phút rồi Đọc 75 phút, điểm /990.

## Logic

- Phạm vi: **Nghe & Đọc** (200 câu · 120 phút) · **Nói & Viết** (19 câu · 80 phút, sang [F8](F8-writing.md) / [F9](F9-speaking.md)) · hoặc 1 kỹ năng. Chỉ chọn nhiều kỹ năng trong cùng nhóm.

| | Thi thật | Luyện tập |
| --- | --- | --- |
| Đồng hồ | Đếm ngược, tính từ giờ bắt đầu ở server | Đếm lên, tạm dừng được |
| Audio | Phát liên tục P1 → 4, không tua, không dừng | Tua được |
| Kiểm tra / giải thích / Song ngữ / Ghi chú | Không | Có, như F5 |
| Sang Đọc | Hết 45:00 hoặc Nộp → tự sang, đồng hồ 1:15:00 | Bấm "Sang phần Đọc" |
| XP | Theo phần: `listening_full` / `reading_full` | +10 / câu đúng |

- Thi thật: chỉ phần hướng dẫn có "Bỏ qua phần này". Sửa đáp án Nghe được tới hết phần.
- Tải lại / thoát rồi vào lại → đồng hồ chạy tiếp; quá giờ → tự nộp phần đó.
- Đáp án lưu mỗi lần chọn.

## Luồng

```mermaid
flowchart TD
  A(["Chọn đề"]) --> B["Phạm vi"] --> C{"Chế độ"}
  C -->|Thi thật| D["Vào phòng thi"]
  C -->|Luyện tập| D
  D --> E["Giới thiệu"] --> F["Nghe"] --> G["Đọc"] --> H["Kết quả · F7"]
```

## Mô tả

- **Cấu hình:** 1. Chọn đề · 2. Phạm vi · 3. Chế độ: Thi thật "Bấm giờ nghiêm ngặt, không xem đáp án giữa chừng, tự nộp khi hết giờ." / Luyện tập "Vẫn theo thứ tự đề nhưng được tạm dừng và xem giải thích ngay." · 4. "Đề 01 · Nghe & Đọc · Thi thật — 200 câu · 120 phút" + Vào phòng thi · 5. "Hoặc duyệt theo đề": Luyện Part / Thi full.
- **Giới thiệu:** Nghe 100 câu · 45 phút (5–495) · Đọc 100 câu · 75 phút (5–495). "Tổng 120 phút — điểm 10–990 (ước lượng)."
- **Phòng thi:** "Phần 1/2 · Nghe" · "Thi thật" · "x/200 đã trả lời" · đồng hồ · tab Part · Danh sách · Nộp bài · Thoát. Nghe: "Bạn sẽ không thể tạm dừng hay tua lại."
- Nộp: "Nộp phần Nghe? Bạn đã trả lời 10/100 câu. 90 câu bỏ trống sẽ bị tính sai."
- Thoát: "Đồng hồ vẫn chạy khi bạn rời đi."
