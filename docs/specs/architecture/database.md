# Dữ liệu (DB)

Thuộc: [Kiến trúc](index.md). Cột chi tiết ở `design/db.md` của từng sprint. Migration: `web/supabase/migrations/`.

| Sprint | Bảng | Chi tiết |
| --- | --- | --- |
| S1 (đã migrate) | `profiles` · `user_settings` · `ielts_profiles` · `toeic_profiles` · `xp_events` · `streaks` · `badges` · `notifications` · `ai_jobs` · `ai_usage` · `ai_cache` · `content_reports` | [S1](../sprint-1/design/db.md) |
| S2 | `tests` · `test_sections` · `question_groups` · `questions` · `attempts` · `attempt_answers` · `error_log` | [S2](../sprint-2/design/db.md) |
| S3 | `words` · `decks` · `deck_words` · `collocations` · `phrasal_verbs` · `ideas` · `user_ideas` · `user_words` · `srs_cards` · `review_logs` · `grammar_tiers` · `grammar_topics` · `grammar_lessons` · `grammar_exercises` · `grammar_progress` · `grammar_mistakes` · `grammar_checks` · `dictation_items` · `dictation_attempts` | [S3](../sprint-3/design/db.md) |
| S4 | `writing_prompts` · `speaking_prompts` · `writing_submissions` · `speaking_submissions` · `feedback` · `rewrite_attempts` · `ws_mistakes` | [S4](../sprint-4/design/db.md) |
| S5 | `plans` · `plan_items` · `mastery` | [S5](../sprint-5/design/db.md) |
| S6 | `media` · `media_sentences` · `media_saves` · `shadow_attempts` · `sounds` · `sound_words` · `pron_attempts` · `lessons` · `lesson_progress` · `chat_threads` · `chat_messages` · `tool_runs` · `samples` | [S6](../sprint-6/design/db.md) |
| S7 | `toeic_sw_prompts` (+ cột cho `toeic_profiles`) | [S7](../sprint-7/design/db.md) |
| S8 | Không thêm bảng | — |

- Email + mật khẩu: `auth.users` (Supabase quản lý).
- Bảng người dùng có `user_id`; người dùng chỉ đọc/ghi dòng của mình.
- Bảng nội dung (đề, từ, bài học…) dùng chung: mọi người đọc, chỉ server ghi.
