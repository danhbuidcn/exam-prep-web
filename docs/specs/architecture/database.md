# Dữ liệu (DB)

Thuộc: [Kiến trúc](index.md). Cột chi tiết từng sprint: `sprint-N/design/db.md` (S1: [db.md](../sprint-1/design/db.md)).

## Nguyên tắc

- Postgres trong Supabase local; migration ở `web/supabase/migrations/`, mỗi sprint 1 file thêm bảng của sprint.
- Mọi bảng có `id uuid pk default gen_random_uuid()`, `created_at timestamptz default now()`; bảng người dùng có thêm `user_id uuid references auth.users(id) on delete cascade`.
- **Auth:** Supabase Auth (email + mật khẩu; Google OAuth khi lên mạng). `profiles.id = auth.users.id`; dòng `profiles` (+ `streaks`) do trigger `on auth.users insert` tạo.
- **RLS bật mọi bảng người dùng:** `using (user_id = auth.uid()) with check (user_id = auth.uid())` (`profiles`: `id = auth.uid()`). Bảng nội dung dùng chung (`tests`, `questions`, `words`…): select cho `authenticated`, ghi chỉ bằng service key (seed).
- Server dùng client theo phiên người dùng (`@supabase/ssr`, RLS có hiệu lực); service key chỉ cho worker `ai_jobs`, seed, sao lưu.
- `ai_cache`, `ai_usage`: chung toàn hệ thống (không `user_id`), chỉ service key đọc/ghi; trần AI tính chung (`AI_DAILY_LIMIT`).
- Kiểu liệt kê dùng `text` + `check`, không dùng enum Postgres.
- Nội dung đề dùng chung IELTS/TOEIC qua cột `program`.
- Kết quả AI lưu `jsonb` theo schema ([ai.md](ai.md)); audio, ảnh lưu Storage, bảng chỉ giữ đường dẫn.
- Sinh type TypeScript: `npm run db:types` → `web/src/lib/db/types.ts`.

## Quan hệ chính

```text
auth.users ─1:1─ profiles ─┬─ xp_events · streaks · badges · notifications
          ├─ attempts ─┬─ attempt_answers ── questions ── question_groups ── test_sections ── tests
          │            ├─ writing_submissions ─┐
          │            └─ speaking_submissions ┴─ feedback ◀── ai_jobs ◀── ai_cache
          ├─ srs_cards ── words ── deck_words ── decks
          ├─ plans ── plan_items
          └─ chat_threads ── chat_messages
```

## Bảng theo sprint

| Sprint | Nhóm | Bảng |
| --- | --- | --- |
| S1 | Hồ sơ & cài đặt | `profiles` (pk = `auth.users.id`; tên, mục đích, kinh nghiệm thi, khó khăn, `onboarded_at`, chương trình, Academic/GT, mục tiêu band, ngày thi, phút/ngày, ngày/tuần, múi giờ, giờ nhắc, tạm dừng, ngôn ngữ, giao diện, `send_audio_to_ai`, mục tiêu TOEIC) |
| S1 | Động lực | `xp_events`, `streaks`, `badges` (unique `user_id`+`code`), `notifications` |
| S1 | AI | `ai_jobs`, `ai_usage` (pk `day`+`model`), `ai_cache` (pk `input_hash`) |
| S1 | Khác | `content_reports` |
| S2 | Nội dung đề | `tests`, `test_sections`, `question_groups`, `questions` |
| S2 | Lượt làm bài | `attempts` (chế độ practice/drill/exam/diagnostic), `attempt_answers` |
| S2 | Lỗi | `error_log` (câu sai R/L + lý do) |
| S3 | Từ vựng | `words`, `decks`, `deck_words`, `user_words`, `srs_cards`, `review_logs`, `collocations`, `phrasal_verbs`, `ideas`, `user_ideas` (kho ý của người học) |
| S3 | Ngữ pháp | `grammar_tiers`, `grammar_topics`, `grammar_lessons`, `grammar_exercises`, `grammar_progress`, `grammar_mistakes`, `grammar_checks` |
| S3 | Chính tả | `dictation_items`, `dictation_attempts` |
| S4 | Đề Viết/Nói | `writing_prompts`, `speaking_prompts` |
| S4 | Bài nộp | `writing_submissions`, `speaking_submissions`, `feedback`, `rewrite_attempts` |
| S4 | Lỗi W/S | `ws_mistakes` (gom theo loại, số lần) |
| S5 | Kế hoạch | `plans`, `plan_items`, `mastery` (dạng đề × band × số bài đạt) |
| S6 | Shadowing | `media` (thư viện chung + bài người dùng tải lên), `media_sentences`, `media_saves`, `shadow_attempts` |
| S6 | Phát âm | `sounds` (42 âm), `sound_words`, `pron_attempts` |
| S6 | Bài học & gia sư | `lessons`, `lesson_progress`, `chat_threads`, `chat_messages` |
| S6 | Công cụ & bài mẫu | `tool_runs` (lần sinh của công cụ AI), `samples` (bài mẫu band 9) |
| S7 | TOEIC | `toeic_profiles`, `toeic_sw_prompts` (phần còn lại dùng chung bảng S2–S6 qua `program`) |
| S8 | — | Không thêm bảng; chỉ nạp dữ liệu |

## Cột thêm vào bảng có sẵn

| Sprint | Bảng | Cột / giá trị thêm |
| --- | --- | --- |
| S3 | `profiles` | `vocab_mode` (`recognition\|production\|mixed`), `vocab_batch`, `vocab_exercises text[]`, `grammar_explain_lang` (`vi\|en`) |
| S4 | `attempts` | `mode` thêm `impromptu`; `band` ghi band Viết/Nói |
| S5 | `profiles` | `plan_start_date`, `milestone_ext int[]`, `browser_notify` |
| S5 | `question_groups` | `diag_level` (`easy\|medium\|hard`, null = không thuộc kho đầu vào) |
| S5–S6 | `writing_submissions`, `speaking_submissions` | `origin` (nguồn bài nộp: `practice\|exam\|diagnostic\|milestone\|tool`, mặc định `practice`) |
| S7 | `tests` | `kind` (`full\|placement`) |
| S7 | `attempts` | `section_deadlines jsonb`, `scaled_score jsonb`, `is_review` (`notes` có từ S2) |
| S7 | `writing_submissions`, `speaking_submissions` | `toeic_sw_prompt_id` (đúng 1 trong 2 khoá đề IELTS / TOEIC có giá trị) |
| S7 | `plans`, `plan_items` | `program` (`lessons`, `decks`, `dictation_items`, `media`, `chat_threads` đã có từ sprint tạo bảng) |
| S8 | bảng nội dung | `source`, `license`, `code` (khoá nạp seed) nếu còn thiếu; `ai_jobs.kind` thêm `transcribe` |

- Cột ghi nguồn nội dung (tác giả, trang gốc) tên `attribution`, đi cùng `source` + `license` ([content.md](content.md)).
- Chi tiết cột từng bảng: mục "Dữ liệu" của [S2](../sprint-2/index.md) … [S8](../sprint-8/index.md).
- Tên cột, index: builder quyết khi viết migration của sprint; bảng ghi ở đây là danh sách chốt, đổi thì sửa file này.
