# F5 — Luyện Part 1–7

Thuộc: [Sprint 7](index.md). Route: `/toeic/parts`, `/toeic/parts/<testId>/<part>`.

## Mục tiêu

- Luyện từng Part không bấm giờ, có giải thích sau mỗi câu.

## Logic

| Part | Tên | Câu / đề | Mức | Trình bày |
| --- | --- | --- | --- | --- |
| 1 | Mô tả tranh | 6 | A2 | Ảnh; 4 lựa chọn chỉ nghe, không in chữ trước khi kiểm tra |
| 2 | Hỏi–đáp | 25 | A2 | Chỉ audio; 3 lựa chọn, không in chữ trước |
| 3 | Hội thoại | 39 = 13 nhóm × 3 | B1 | Cả nhóm 3 câu, 1 nút kiểm tra |
| 4 | Bài nói ngắn | 30 = 10 nhóm × 3 | B2 | Như Part 3 |
| 5 | Điền câu | 30 | B1 | 1 câu, 4 lựa chọn |
| 6 | Điền đoạn văn | 16 = 4 nhóm × 4 | B1 | Đoạn văn trái, câu phải |
| 7 | Đọc hiểu | 54 | B2 | Theo nhóm ("QUESTIONS 147–148 (NOTICE)") |

- Đúng lần đầu trong lượt → +10 XP (`toeic_correct`). Lượt ôn lại không cộng.
- Mỗi lựa chọn lưu ngay; tải lại vẫn còn. Câu sai → Nhật ký lỗi.
- **Hỏi AI phân tích sâu hơn:** job `toeic_explain` (cache theo câu + đáp án chọn): Tại sao đúng · Tại sao bạn sai · Mẹo nhớ · Từ liên quan. "Còn N lượt AI hôm nay". Hết lượt → "Hết lượt AI hôm nay, thử lại ngày mai"; giải thích có sẵn vẫn hiện.
- Kết thúc → chỉ số câu đúng, không quy đổi /990.
- Audio lỗi → "Không tải được audio" + Thử lại; vẫn trả lời được.

## Luồng

```mermaid
flowchart TD
  A(["Hub"]) --> B["Chọn đề + Part"] --> C{"Lần đầu?"}
  C -->|Có| D["Mẹo làm bài"] --> E
  C -->|Không| E["Câu"]
  E --> F["Kiểm tra"] --> G["Giải thích"] --> H{"Còn câu?"}
  H -->|Còn| E
  H -->|Hết| I["Kết thúc"] --> J["Kết quả · F7"]
```

## Mô tả

- **Hub:** "Luyện theo Part — không bấm giờ, có giải thích sau mỗi câu". Chọn đề; lọc A2 / B1 / B2. Thẻ Part: tên, mức, số câu, "Chưa bắt đầu" / "Đang làm · 8%" / "Xong · x/y". Tab "Luyện nhiều Part": tích nhiều Part → "Bắt đầu luyện tập · N phần · M câu".
- **Màn luyện:**
  - Header: ← · "Đề 01 Part 3: Hội thoại" · "x/39 · y đúng" · đồng hồ đếm lên · Ghi chú · Danh sách · Mẹo làm bài · Kết thúc luyện tập.
  - Nghe: "Nghe bao nhiêu lần cũng được"; tua; tốc độ 0.5–1.5×. Transcript khoá "Hiện sau khi kiểm tra"; sau đó tab English / Tiếng Việt, nhãn giọng (W-Am, M-Cn, W-Br, M-Au).
  - Đọc: "Cứ thong thả — đọc, trả lời và kiểm tra từng câu"; nút Song ngữ.
  - Chia đôi, kéo được. Câu trước · x / N · Câu sau.
  - Kiểm tra → "Chính xác! +10 XP" / "Chưa đúng." + "Đáp án đúng là (X)" + giải thích VI.
  - "Từ vựng của câu": 3–8 từ + nghĩa + "+ SRS".
  - "Hỏi Gia sư AI thêm về câu này" → `/toeic/tutor` kèm câu.
  - Mẹo làm bài: 5 mẹo + "Đã hiểu, làm bài thôi" (tự mở lần đầu, "Không hiện lại").
  - Ghi chú: đậm, nghiêng, gạch chân, danh sách, tô sáng; lưu theo lượt.
  - Kết thúc: "Bạn đã trả lời 6/30 câu. 24 câu bỏ trống sẽ bị tính sai." → Quay lại / Kết thúc.
