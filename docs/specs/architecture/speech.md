# Giọng nói

Thuộc: [Kiến trúc](index.md). Dùng ở S4 (Nói), S6 (shadowing, phát âm), S7 (TOEIC Speaking). Code: `web/src/lib/speech/`.

## Luồng chấm Nói

```text
Trình duyệt ghi âm (MediaRecorder, webm/opus)
  → lưu file vào Storage + speaking_submissions (trạng thái "đã ghi")
  → [kiểm tra im lặng]  ── im lặng ──▶ báo "Không nghe thấy giọng", không tạo job
  → whisper.cpp (:8178, model small) → transcript + timestamp từng từ + độ tin từng từ
  → [kiểm tra < 5 từ]   ── ngắn ────▶ báo "Câu trả lời quá ngắn để chấm"
  → tính số đo tại máy: từ/phút, số lần ngập ngừng, từ nối, độ tin trung bình
  → enqueue grade_speaking (transcript + số đo [+ audio nếu bật công tắc])
  → Gemini → feedback (JSON) → hiện kết quả
```

## Chặn chấm bừa

| Điều kiện | Xử lý |
| --- | --- |
| Năng lượng âm thanh dưới ngưỡng (kiểm bằng Web Audio khi ghi + lại ở server) | Không gọi whisper, không tốn lượt AI |
| Transcript < 5 từ | Không tạo job |
| Whisper không chạy (`WHISPER_URL` không trả lời) | Bài vẫn lưu ở trạng thái "chờ nhận giọng"; hiện hướng dẫn chạy whisper |

## Số đo (tính tại máy, không dùng AI)

| Số đo | Cách tính |
| --- | --- |
| Từ/phút | Số từ ÷ (thời điểm từ cuối − từ đầu) |
| Ngập ngừng | Khoảng lặng giữa 2 từ ≥ 0,6 giây; đếm "uh/um" |
| Từ nối | Đếm theo danh sách (however, because, …) |
| Độ tin | Trung bình độ tin từng từ của whisper (làm tín hiệu phát âm) |

## Công tắc audio

- Cài đặt → AI → "Gửi audio cho AI chấm phát âm" (`profiles.send_audio_to_ai`, **tắt mặc định**); ghi rõ "Google có thể dùng dữ liệu gói free để huấn luyện".
- Tắt: Gemini chỉ nhận transcript + số đo; tiêu chí Phát âm ghi "ước lượng từ transcript" (`pronunciation_basis: 'transcript'`).
- Bật: gửi thêm audio (≤ 20 MB inline), `pronunciation_basis: 'audio'`.

## Dịch vụ

| Dịch vụ | Cách chạy | Ghi chú |
| --- | --- | --- |
| whisper.cpp server | Docker, `WHISPER_URL=http://127.0.0.1:8178`, model `small` (~852 MB RAM) | MIT; câu ngắn dùng `base` được |
| Web Speech API | Chỉ phản hồi nhanh khi luyện | Gửi audio lên Google, không có độ tin từng từ → không dùng chấm |
| Kokoro TTS | Script Python offline, sinh audio nghe | [content.md](content.md) |
| `speechSynthesis` | Fallback "đọc từ", nội dung mẫu | Giọng Linux kém, không dùng cho đề nghe thật |
