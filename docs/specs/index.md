# Exam Prep — Spec tổng

Web cá nhân học **IELTS** (chính) và **TOEIC**: một web bao quát Nghe, Nói, Đọc, Viết, từ vựng, ngữ pháp, có lộ trình hằng ngày và AI chấm Viết/Nói. Mọi chức năng miễn phí, không paywall.

## 1. Sản phẩm

- **Người dùng:** hiện 1 người (chủ dự án, mới bắt đầu, yếu cả 4 kỹ năng); thiết kế cho **tối đa 10 người**. Có **đăng nhập** và **khảo sát đầu vào**.
- **Đích:** IELTS 7.0 trong **15 tháng**, học **1,5–2 giờ/ngày**.
- **Mốc:** 5.0 (tháng 0–4) → 6.0 (5–9) → 6.5 (10–12) → 7.0 (13–15). Cuối mốc: 1 đề đủ 4 kỹ năng; chưa đạt → mốc kéo dài 4 tuần, các mốc sau lùi theo.
- **Tầng học** theo band dự đoán: Tiền IELTS < 3.5 · Nền tảng 3.5–<4.5 · Định dạng 4.5–5.5 · Chính xác ≥ 6.0.
- **Thứ tự:** làm đủ 100% giao diện + chức năng IELTS và TOEIC trước (S1–S7, nội dung mẫu), nạp nội dung thật sau (S8).
- **Không làm:** thanh toán, Free/Pro, credit; công cụ tạo đề cho người khác; mời bạn; cộng đồng, bảng xếp hạng; blog, changelog; JLPT, HSK; Google Calendar; Talk voice thời gian thực.

## 2. Quyết định chung

| Chủ đề | Chốt |
| --- | --- |
| Tên | **Exam Prep** (tạm) |
| Nền tảng | Web, máy tính, trình duyệt Chrome · chạy trên máy cá nhân (Linux) |
| Stack | Next.js 15 (App Router, TypeScript) + Tailwind 4 + shadcn/ui · thư mục `web/` |
| Dữ liệu | Supabase **chạy local** (Docker, `npx supabase`) · mọi bảng có `user_id` + RLS `user_id = auth.uid()` · dev: Supabase local; dùng thật: Supabase Cloud gói Free (cùng migration) |
| Đăng nhập | Supabase Auth: email + mật khẩu (local, Mailpit nhận mail xác nhận) · Google OAuth khi đưa lên mạng · đăng nhập lần đầu → khảo sát đầu vào (onboarding) → dashboard |
| AI | Gemini API gói free (`gemini-3.8-flash` chấm, `gemini-3.5-flash-lite` việc nhẹ) qua lớp `AiProvider` đổi được · hàng chờ `ai_jobs`, trần chung 80 lượt/ngày + hạn mức **mỗi người** (mặc định 8 lượt/ngày), cache kết quả |
| Triển khai | Dev trên máy · dùng thật: Vercel Hobby + Supabase Cloud Free · nhận giọng nói: whisper.cpp khi chạy trên máy, Gemini khi chạy trên Vercel (cùng interface `SpeechProvider`) |
| Giọng nói | whisper.cpp chạy local nhận giọng → Gemini chấm phần chữ · mặc định không gửi audio lên Google (công tắc trong Cài đặt) |
| Audio nghe | Kokoro TTS sinh trước; nội dung mẫu dùng giọng trình duyệt |
| Nội dung | Claude viết vào file seed · VOA (công cộng), CEFR-J / NGSL / NAWL, Wiktionary (kaikki), CMUdict, Tatoeba · không chép nội dung có bản quyền |
| Ngôn ngữ | VI mặc định, EN cho chữ hệ thống |
| Loại IELTS | Giao diện Academic + General · nội dung Academic trước |
| Sao lưu | `pg_dump` + storage vào `BACKUP_DIR` (mặc định `~/exam-prep-backups`) |

## 3. Kiến trúc

Sơ đồ kiến trúc đích cho website public: [Kiến trúc Exam Prep](architecture/exam-prep.html). Chi tiết và runtime hiện tại: [architecture/](architecture/index.md). Bản publish dùng domain HTTPS, Vercel và Supabase Cloud; Docker/Supabase local chỉ dùng để phát triển.

```text
[Trình duyệt] ──server action / route──▶ [Next.js server]
                                            ├─▶ Supabase local (Postgres + Storage)
                                            ├─▶ Gemini API (qua AiProvider, ai_jobs)
                                            └─▶ whisper.cpp local (nhận giọng nói)
[Script nội dung] ──▶ seed DB (từ vựng, đề, audio Kokoro)
```

Hiện FE và phần BE chạy trong cùng Next.js app ở `web/`; chưa có `apps/api` độc lập. API Hono, app mobile và các module học chi tiết là kế hoạch theo sprint/decision, không phải runtime hiện tại.

- `web/src/app/(app)/[program]/…` — màn hình theo chương trình (`ielts`, `toeic`).
- `web/src/lib/<module>/` — logic thuần, có test: `scoring`, `plan`, `srs`, `progress`, `ai`, `speech`.
- `web/supabase/migrations/` — mỗi sprint thêm bảng của nó.

## 4. Coi là thất bại dù vẫn chạy

- Mở web ra mà không biết hôm nay học gì: kế hoạch ngày luôn có việc, sắp sẵn 90–120 phút.
- AI chấm bừa: chấm bản ghi âm im lặng, hoặc bài quá ngắn (Nói: transcript < 5 từ).
- Hết lượt Gemini làm mất bài: bài lưu trước, chấm sau, có hàng chờ và thử lại.
- Chép nội dung có bản quyền vào DB.
- Mất dữ liệu học vì không sao lưu.

Nguyên tắc thêm: lộ trình sinh bằng **luật** (không dùng AI); SRS dùng FSRS (`ts-fsrs`), 2 hướng Nhận diện / Vận dụng; quy đổi band IELTS theo bảng ở [S2](sprint-2/index.md), TOEIC quy đổi tuyến tính ghi "ước lượng"; nhắc học bằng Notification API của trình duyệt + service worker.

Làm rõ thêm:

- **Mốc và tầng:** tầng quyết định nội dung hằng ngày theo band dự đoán. Mốc là điểm kiểm tra theo lịch: cuối mốc làm 1 đề đủ 4 kỹ năng ở Chế độ thi (~6 lượt AI). Đạt = band tổng ≥ đích mốc. Chưa đạt → kế hoạch dồn vào kỹ năng thấp nhất; không có ngày thi thật thì không ép.
- **Nội dung số lượng lớn:** Claude viết thẳng vào file seed (đề R/L/W/S, bài ngữ pháp, collocations, phrasal verbs, ý tưởng, nghĩa VI), duyệt theo checklist ở [content.md](architecture/content.md). Gemini chỉ dùng lúc chạy (chấm, gia sư, giải thích).
- **Giọng nói gửi AI:** mặc định Gemini chỉ nhận transcript + số đo từ whisper (từ/phút, ngập ngừng, độ tin từng từ); tiêu chí Phát âm ghi "ước lượng từ transcript".
- **Lập trình viên tự quyết:** bố cục, màu, icon (theo [design-system.md](design-system.md)); tên cột, index; prompt Gemini (trả JSON đúng schema, có band descriptors công khai của IELTS); thư viện biểu đồ, kéo-thả, soạn thảo; cách chạy worker `ai_jobs`.

## 5. Sprint

Thứ tự (chủ dự án duyệt 2026-10-31): làm S3 ngay sau S1, kèm nội dung thật A1–B1, để học được sớm; vẫn đủ 100% chức năng ở cuối.

| Thứ tự | Sprint | Nội dung | Trạng thái |
| --- | --- | --- | --- |
| 1 | [S1](sprint-1/index.md) | Nền móng: khung app, đăng nhập, khảo sát đầu vào, cài đặt, XP/chuỗi, lớp AI, sao lưu | 🔄 đang code |
| 2 | [S3](sprint-3/index.md) | Từ vựng (SRS) + ngữ pháp + chính tả **+ nội dung thật A1–B1** | ⏳ |
| 3 | [S2](sprint-2/index.md) | Đọc + Nghe + đề thi thử + chế độ thi + nhật ký lỗi | ⏳ |
| 4 | [S5](sprint-5/index.md) | Bài kiểm tra đầu vào, dashboard, lộ trình 15 tháng, thống kê | ⏳ |
| 5 | [S4](sprint-4/index.md) | Viết + Nói + chấm AI + Impromptu | ⏳ |
| 6 | [S6](sprint-6/index.md) | Shadowing, phát âm, gia sư AI, bài học, công cụ, bài mẫu | ⏳ |
| 7 | [S7](sprint-7/index.md) | TOEIC | ⏳ |
| 8 | [S8](sprint-8/index.md) | Nạp nội dung thật còn lại (đề IELTS/TOEIC, audio) + đưa lên Vercel/Supabase Cloud | ⏳ |

Mỗi sprint: spec + mockup → kế hoạch (`docs/superpowers/plans/`) → code (mỗi task 1 agent lập trình + 1 agent review) → chạy thử trên máy.
