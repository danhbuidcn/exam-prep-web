# Exam Prep — Spec tổng

Web cá nhân học **IELTS** (chính) và **TOEIC**: 4 kỹ năng, từ vựng, ngữ pháp, lộ trình hằng ngày, AI chấm Viết/Nói. Miễn phí, không paywall.

## Sản phẩm

- Người dùng: 1 (tối đa 10), có đăng nhập + khảo sát đầu vào.
- Đích: IELTS 7.0 trong 15 tháng, 1,5–2 giờ/ngày.
- Mốc: 5.0 (tháng 0–4) → 6.0 (5–9) → 6.5 (10–12) → 7.0 (13–15). Cuối mốc làm 1 đề đủ 4 kỹ năng; chưa đạt → kéo dài 4 tuần, dồn vào kỹ năng thấp nhất.
- Tầng theo band dự đoán: Tiền IELTS < 3.5 · Nền tảng 3.5–<4.5 · Định dạng 4.5–5.5 · Chính xác ≥ 6.0.
- Không làm: thanh toán, cộng đồng, bảng xếp hạng, mời bạn, blog, JLPT, HSK, Google Calendar, nói chuyện thời gian thực.

## Công nghệ

| Chủ đề | Chốt |
| --- | --- |
| Stack | Next.js 15 + TypeScript + Tailwind 4 + shadcn/ui, thư mục `web/` |
| Dữ liệu | Supabase (local khi dev, Cloud Free khi dùng thật), RLS `user_id = auth.uid()` |
| Đăng nhập | Supabase Auth email + mật khẩu; Google khi lên mạng |
| AI | Gemini free qua `AiProvider` — [ai.md](architecture/ai.md) |
| Giọng nói | whisper.cpp (local) / Gemini (Vercel) — [speech.md](architecture/speech.md) |
| Audio nghe | Kokoro TTS sinh trước; mẫu dùng giọng trình duyệt |
| Nội dung | Claude viết seed + nguồn mở — [content.md](architecture/content.md) |
| Ngôn ngữ | VI mặc định, có EN |
| Chạy thật | Vercel Hobby + Supabase Cloud Free |

## Luật chung

- Mở web là biết hôm nay học gì: kế hoạch ngày luôn có việc, 90–120 phút.
- Lộ trình sinh bằng luật, không dùng AI.
- SRS dùng FSRS (`ts-fsrs`), 2 hướng Nhận diện / Vận dụng.
- Band IELTS quy đổi theo bảng ở [S2](sprint-2/index.md); TOEIC quy đổi tuyến tính, ghi "ước lượng".
- Bài nộp lưu trước, chấm sau; hết lượt AI không mất bài.
- Không chấm bản ghi im lặng hoặc transcript < 5 từ.
- Không chép nội dung có bản quyền.

## Sprint

| Thứ tự | Sprint | Nội dung | Trạng thái |
| --- | --- | --- | --- |
| 1 | [S1](sprint-1/index.md) | Khung app, đăng nhập, khảo sát, cài đặt, XP, lớp AI | 🔄 |
| 2 | [S3](sprint-3/index.md) | Từ vựng (SRS), ngữ pháp, chính tả + nội dung thật A1–B1 | ⏳ |
| 3 | [S2](sprint-2/index.md) | Đọc, Nghe, đề thi thử, chế độ thi, nhật ký lỗi | ⏳ |
| 4 | [S5](sprint-5/index.md) | Kiểm tra đầu vào, dashboard, lộ trình 15 tháng, thống kê | 🔄 F1, F2, F4–F8, F10 xong + test + review (chưa release); F11 Đường học đang làm; F3 chờ S4, F9 chưa làm |
| 5 | [S4](sprint-4/index.md) | Viết, Nói, chấm AI, Impromptu | ⏳ |
| 6 | [S6](sprint-6/index.md) | Shadowing, phát âm, gia sư AI, bài học, công cụ, bài mẫu | ⏳ |
| 7 | [S7](sprint-7/index.md) | TOEIC | ⏳ |
| 8 | [S8](sprint-8/index.md) | Nạp nội dung thật, đưa lên mạng | ⏳ |
