# Dữ liệu (DB)

Thuộc: [Kiến trúc](index.md). Cột chi tiết ở `design/db.md` của từng sprint. Migration: `web/supabase/migrations/` (Cá nhân), `web/supabase-content/migrations/` (Nội dung).

2 project Supabase: **Cá nhân** và **Nội dung** — luật chia, tham chiếu chéo: [two-projects.md](two-projects.md).

| Sprint | Nội dung (chỉ đọc) | Cá nhân | Chi tiết |
| --- | --- | --- | --- |
| S1 (đã migrate) | — | `profiles` · `user_settings` · `ielts_profiles` · `toeic_profiles` · `xp_events` · `streaks` · `badges` · `notifications` · `ai_jobs` · `ai_usage` · `ai_cache` · `content_reports` | [S1](../sprint-1/design/db.md) |
| S2 | `tests` (cả đề trong `body`) | `attempts` | [S2](../sprint-2/design/db.md) |
| S3 | `words` · `decks` · `deck_words` · `collocations` · `phrasal_verbs` · `ideas` · `grammar_tiers` · `grammar_topics` · `grammar_lessons` · `grammar_exercises` · `dictation_items` | `user_ideas` · `user_words` · `srs_cards` · `review_logs` · `grammar_progress` · `grammar_mistakes` · `grammar_checks` · `dictation_attempts` | [S3](../sprint-3/design/db.md) |
| S4 | `writing_prompts` · `speaking_prompts` | `writing_submissions` · `speaking_submissions` · `feedback` · `rewrite_attempts` · `writing_speaking_mistakes` | [S4](../sprint-4/design/db.md) |
| S5 | — | `plans` · `plan_items` · `mastery` | [S5](../sprint-5/design/db.md) |
| S6 | `media` · `media_sentences` · `sounds` · `sound_words` · `lessons` · `samples` | `user_media` · `media_saves` · `shadow_attempts` · `pronunciation_attempts` · `lesson_progress` · `chat_threads` · `chat_messages` · `tool_runs` | [S6](../sprint-6/design/db.md) |
| S7 | `toeic_speaking_writing_prompts` | (+ cột cho `toeic_profiles`) | [S7](../sprint-7/design/db.md) |
| S8 | Không thêm bảng | — | — |

- Email + mật khẩu: `auth.users` của project Cá nhân.
- Bảng Cá nhân có `user_id`; người dùng chỉ đọc/ghi dòng của mình.
- Bảng Nội dung: mọi người đọc; chỉ script nạp nội dung ghi. Mọi bảng Nội dung có thêm `version int` (mặc định `1`) và `archived_at timestamptz null`; không ghi lại ở từng sprint.
- Cột trỏ từ Cá nhân sang Nội dung: `<tên>_ref uuid`, không phải FK.
