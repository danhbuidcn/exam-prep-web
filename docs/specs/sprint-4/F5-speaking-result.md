# F5 — Nhận giọng + chấm Nói + kết quả

Thuộc: [Sprint 4](index.md). Route: `/ielts/feedback/speaking/[attemptId]`. Luồng giọng nói: [speech.md](../architecture/speech.md).

## Mục tiêu

- Chấm Nói không chấm bừa; biết nói chậm/nhanh, lỗi phát âm, lỗi ngữ pháp ở câu nào.

## Logic

Mỗi câu xử lý ngay khi tải lên:

| Bước | Điều kiện | Trạng thái câu | Báo |
| --- | --- | --- | --- |
| Kiểm im lặng | Âm lượng dưới ngưỡng | `silent` | "Không nghe thấy giọng" (hỏi Ghi lại ngay lúc ghi, xem [F4](F4-speaking.md)) |
| Whisper | Không chạy | `waiting_whisper` | Nhãn "Chờ nhận giọng" + "Chưa chạy whisper" + lệnh chạy; bài vẫn lưu |
| Đếm từ | < 5 từ | `too_short` | "Câu trả lời quá ngắn để chấm"; chỉ ghi "Không chấm". Nút Ghi lại ở trang kết quả chỉ có cho P2 |
| Số đo | Còn lại | `transcribed` | — |

- Số đo mỗi câu: từ/phút, số lần lặng ≥ 0,6 giây, số uh/um/er/ah, từ nối (however, because, although…), độ tin trung bình.
- Mọi câu xử lý xong → 1 job `grade_speaking` cho cả lượt, chỉ gửi câu `transcribed`. Không có câu nào → "Không có câu nào đủ để chấm".
- Gửi audio chỉ khi bật `user_settings.send_audio_to_ai` (≤ 20 MB).
- Server tự tính band tổng; ghi "chấm từ transcript" hay "từ audio" theo công tắc.
- Trạng thái chờ chấm: như [F3](F3-writing-result.md); thêm "Chờ nhận giọng".

## Luồng

```mermaid
flowchart TD
  A(["Ghi câu"]) --> B["Kiểm im lặng"] --> C["Whisper"] --> D["Đếm từ"] --> E["Số đo"]
  E --> F{"Hết câu?"}
  F -->|Chưa| A
  F -->|Rồi| G["AI chấm"] --> H["Kết quả"]
```

## Mô tả

1. **Thẻ band:** band tổng, CEFR, phạm vi, "Đã chấm x/y part", 4 ô Fluency · Lexical · Grammar · Pronunciation. Chấm từ transcript → nhãn "ước lượng từ transcript".
2. Mạnh nhất / Tập trung tiếp theo; 4 tiêu chí (11 điểm thành phần).
3. **Hướng tới Band X:** mỗi việc trỏ đúng câu ("Ở câu 3…").
4. **Phản hồi chi tiết**, tab Part → tab Fluency · Vocabulary · Pronunciation · Grammar:
   - Trái, 3 chế độ: Bản gốc (câu hỏi + lời nói + ▷ nghe lại) · Nhận xét · Câu trả lời band +1.
   - Fluency: tốc độ trên thanh 60–200 (< 120 Chậm · 120–150 Lý tưởng · > 150 Nhanh), từ nối × số lần, số lần ngập ngừng.
   - Vocabulary: như F3.
   - Pronunciation: lỗi Word stress · Missing ending sound · Sound substitution · Intonation; từ + IPA hoặc nhấn ("lo-CA-ted"). Câu độ tin < 0,6 → tô vàng "whisper nghe không rõ".
   - Grammar: tab Lỗi / Đã sửa. Không lỗi → "Không có lỗi Grammar nào — làm tốt lắm."
5. Nâng cấp cách diễn đạt ([F6](F6-rewrite.md)) · mẹo + Đến lộ trình.

- Câu im lặng / quá ngắn / bỏ qua: nhãn xám "Không chấm".
