# Tự động: S4 Viết + Nói + chấm AI (giai đoạn 2 của Đường học)

## Input
Owner 2026-11-15: học IELTS sớm nhất, đi theo Đường học ([F11](../docs/specs/sprint-5/F11-road.md)). S4 chạy song song với nhánh F11 (`worker/ep-auto-s5-dashboard-roadmap`); không sửa `packages/core/src/plan/`, `components/plan/`, `/ielts/plan`, `TakeHeader`.

## Plan
- [x] Đọc spec S4 + mockup `docs/specs/sprint-4/design/`; chốt phần treo (ghi ngắn ở đây) → xem **Chốt** dưới
- [x] DB: migration S4 riêng (timestamp mới), RLS, db-types.ts → `supabase/migrations/20261115100001_s4_writing_speaking.sql` (7 bảng + bucket `speaking-audio`) + `supabase-content/.../20261115100001_writing_speaking_prompts.sql`; đã chạy trên DB local
- [x] core + API `/api/v1`: bài Viết/Nói, chấm AI qua `AiProvider`, nhận giọng, Nâng cấp diễn đạt, Nhận xét (có test) → `packages/core/src/ws/` + `apps/api/src/s4-routes.ts`; seed `content/scripts/seed-s4.mjs` (18 đề Viết, 41 đề Nói); core 264 test xanh (S4: 15)
- [ ] Web: F1–F8 theo mockup, 390/768/1440 × sáng/tối, chữ i18n riêng `lib/i18n-s4/`
- [ ] e2e-s4 + ảnh chụp; `npm test`, `tsc`, e2e xanh; tự review, sửa Critical/Important
- [ ] Ghi danh sách việc cần làm để cắm W/S vào Đường học sau khi merge F11 (không tự làm)

## Chốt (2026-11-15)
- **Nhóm bài:** thêm `writing_attempts` (1 lượt Viết = cả đề hoặc 1 task) và `speaking_attempts` (1 lượt Nói / Impromptu). `writing_submissions.attempt_id`, `speaking_submissions.attempt_id` trỏ vào 2 bảng này (không dùng `attempts` của S2, vì bảng đó gắn đề Nghe/Đọc). Route kết quả: `/ielts/feedback/writing/[writingAttemptId]`, `/ielts/feedback/speaking/[speakingAttemptId]`.
- **Đề:** `writing_prompts`, `speaking_prompts` bên Nội dung, nhóm thành đề bằng `test_id` + `test_name` (không FK sang `tests`). Seed: 7 đề Academic + 2 đề General (đủ 13 dạng), 6 đề Nói, 15 chủ đề Impromptu. Ảnh Map/Process: SVG trong `apps/web/public/s4/`.
- **Chấm:** job `grade_writing` (1/task), `grade_speaking` (1/lượt) qua `enqueue` + `runPending`. Trang kết quả hỏi lại mỗi 15 giây → API chạy `runPending` rồi ghi `feedback` (server tính lại band, số từ, bỏ lỗi có `quote` không có trong bài, cộng lỗi lặp). `rewrite_check` dùng `askNow` (người học đang chờ).
- **AI cho test/e2e:** `AI_PROVIDER=fake` → `DemoProvider` trả kết quả cố định theo `kind` (lấy câu thật trong bài). Prod: Gemini như cũ.
- **Nhận giọng:** `WHISPER_URL` (whisper.cpp) → không chạy thì câu ở `waiting_whisper`. e2e: Chrome micro giả + `SPEECH_FIXTURE=1` → transcript cố định từ `content/seed/speaking/fixture-transcripts.json`.
- **Audio:** bucket riêng tư `speaking-audio`, file `<user_id>/<attempt_id>/<index>.webm`; server tải lên bằng khoá service sau khi kiểm user.
- **Header màn làm bài:** dùng header riêng `components/ws/ws-header.tsx` (không đụng `TakeHeader` đang bị nhánh F11 sửa).
- **Chưa làm ở S4 (theo spec):** bài mẫu band 9 (luôn "Đề này chưa có bài mẫu"), gửi audio cho Gemini (công tắc có, nhưng chấm luôn từ transcript tới khi có `transcribe` S8).

## Kết quả
