# F10 — Đưa lên mạng

Thuộc: [Sprint 8](index.md). Cách deploy hiện tại: [decisions.md](../../decisions.md) (`web/scripts/deploy.sh`).

## Mục tiêu

- Dùng được trên mạng miễn phí: Vercel + Supabase Cloud, đăng nhập Google, nhận giọng bằng Gemini.

## Logic

### Hạ tầng

| Phần | Cấu hình |
| --- | --- |
| Supabase Cloud Free | Singapore. DB 500 MB, Storage 1 GB (file ≤ 50 MB), 5 GB tải / tháng. **Tạm dừng sau 1 tuần không dùng** |
| Migration | `npx supabase db push --linked` (cùng migration với local) |
| Nội dung | `load-seed --target cloud` |
| Vercel Hobby | Dùng cá nhân, phi thương mại |

- Biến trên Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (chỉ server), `GEMINI_API_KEY`, `GEMINI_MODEL_GRADE`, `GEMINI_MODEL_LIGHT`, `GEMINI_MODEL_SPEECH`, `AI_DAILY_LIMIT`, `SPEECH_PROVIDER=gemini`, `CRON_SECRET`, `NEXT_PUBLIC_GOOGLE_AUTH=1`.
- Không commit khoá.

### Đăng nhập Google

- Google Cloud → OAuth client Web → redirect `https://<project-ref>.supabase.co/auth/v1/callback`.
- Supabase → Auth → bật Google; Site URL = domain Vercel; thêm `https://<domain>/auth/callback`.
- Nút "Đăng nhập với Google" chỉ hiện khi `NEXT_PUBLIC_GOOGLE_AUTH=1`. Người dùng Google lần đầu → tạo hồ sơ → khảo sát.
- Email + mật khẩu vẫn giữ.

### Nhận giọng (`SpeechProvider`)

```text
SpeechProvider.transcribe(audio, mime) → { text, words: [{ w, start, end, conf | null }], durationSec }
getSpeechProvider() → Whisper (mặc định) | Gemini (SPEECH_PROVIDER=gemini)
```

- Gemini: gửi audio (≤ 20 MB), nhận JSON chữ + thời điểm từng từ, kiểm bằng zod; `conf = null`.
- Mỗi lần = 1 lượt AI (job `transcribe`), có cache theo file.
- Kiểm im lặng chạy trước → không tốn lượt. < 5 từ → không chấm.
- Không có độ tin → Phát âm ghi "ước lượng từ transcript".
- Lần ghi âm đầu trên Vercel: "Bản ghi âm được gửi tới Google để chuyển thành chữ; Google có thể dùng dữ liệu để cải thiện dịch vụ."

### Việc nền trên Vercel

- Không có tiến trình nền → xử lý job ngay sau khi nộp bài + trang kết quả hỏi lại mỗi 3 giây, mỗi lần 1 job.
- Cron 1 lần / ngày `/api/cron/keepalive` (kiểm `CRON_SECRET`): truy vấn nhẹ để Supabase không tạm dừng; xoá job `failed` quá 30 ngày.
- Sao lưu: `SUPABASE_DB_URL=<cloud> bash backup.sh` → `pg_dump` + tải Storage. Chạy tay hằng tuần.
