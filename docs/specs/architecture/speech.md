# Giọng nói

Dùng ở S4 (Nói), S6 (shadowing, phát âm), S7 (TOEIC Nói). Code: `web/src/lib/speech/`.

## Luồng chấm Nói

```text
Ghi âm (MediaRecorder, webm/opus) → lưu Storage + speaking_submissions
  → im lặng?   → "Không nghe thấy giọng", không tạo job
  → whisper.cpp → transcript + thời điểm + độ tin từng từ
  → < 5 từ?    → "Câu trả lời quá ngắn để chấm"
  → số đo tại máy → enqueue grade_speaking → Gemini → feedback
```

- Whisper không chạy → bài lưu ở trạng thái "chờ nhận giọng".

## Số đo (không dùng AI)

| Số đo | Cách tính |
| --- | --- |
| Từ/phút | Số từ ÷ (thời điểm từ cuối − từ đầu) |
| Ngập ngừng | Lặng ≥ 0,6 giây giữa 2 từ; đếm "uh/um" |
| Từ nối | Đếm theo danh sách (however, because…) |
| Độ tin | Trung bình độ tin từng từ |

## Gửi audio cho AI

- Công tắc `user_settings.send_audio_to_ai`, **tắt mặc định**.
- Tắt: chỉ gửi transcript + số đo, `pronunciation_basis: 'transcript'`.
- Bật: gửi thêm audio (≤ 20 MB), `pronunciation_basis: 'audio'`.

## Dịch vụ

| Dịch vụ | Dùng |
| --- | --- |
| whisper.cpp (`WHISPER_URL=http://127.0.0.1:8178`, model `small`) | Nhận giọng người học khi chạy local |
| Gemini `transcribe` | Nhận giọng trên Vercel |
| Kokoro TTS (`kokoro-onnx`, chạy trong Docker) | Sinh audio đề nghe, audio từng câu chính tả (`scripts/gen-dictation-audio.sh`) |
| `speechSynthesis` | Chỉ fallback "đọc từ", nội dung mẫu; không dùng ở Chính tả |
