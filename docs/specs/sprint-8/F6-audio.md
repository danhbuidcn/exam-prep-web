# F6 — Audio Kokoro + căn giờ

Thuộc: [Sprint 8](index.md).

## Mục tiêu

- Audio đề nghe rõ, có thời điểm từng từ, nằm trong giới hạn Storage miễn phí.

## Logic

- `gen-audio-kokoro`: transcript (người nói, giọng, khoảng nghỉ) → WAV 24 kHz → MP3 mono 48 kbps (~0,36 MB/phút). Mỗi người nói 1 giọng cố định cả đề.
- Sinh theo lô, cache theo (chữ + giọng + tốc độ): chạy lại không sinh lại.
- `align-whisper`: faster-whisper → thời điểm từng từ → ghi vào transcript và mốc đáp án câu Nghe.
- Khớp chữ < 95% → sinh lại giọng khác; vẫn thấp → báo cáo.
- File > 50 MB → tách theo phần.
- Audio phát âm từ: dùng link Commons, không lưu Storage.
- `load-seed --target cloud` dừng nếu tổng > 900 MB.

| Nội dung cloud | Ước tính |
| --- | --- |
| IELTS Listening 300 phút | ~110 MB |
| TOEIC Listening 225 phút | ~80 MB |
| Câu giám khảo (~80 phút) | ~30 MB |
| VOA 300 bài × ≤ 6 phút | ~550 MB |
| Ảnh TOEIC P1 (30 ảnh) | ~6 MB |
| **Tổng** | **~780 MB** (trần 1 GB, giữ ≤ 900 MB) |
