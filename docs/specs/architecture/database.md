# Dữ liệu (DB)

Thuộc: [Kiến trúc](index.md).

- Mọi bảng có `id uuid`, `created_at timestamptz`; bảng người dùng có `user_id uuid`. Ngoại lệ ghi ở cột.
- `?` = được null. Kiểu thật, mặc định, check: xem `web/supabase/migrations/`.
- S1 đã migrate; S2–S7 là thiết kế.

## S1 — Hồ sơ, động lực, AI

`profiles` · `user_settings` · `ielts_profiles` · `toeic_profiles` · `xp_events` · `streaks` · `badges` · `notifications` · `ai_jobs` · `ai_usage` · `ai_cache` · `content_reports` → chi tiết: [sprint-1/design/db.md](../sprint-1/design/db.md).

- S3 thêm vào `user_settings`: `vocab_mode text`, `vocab_batch int`, `vocab_exercises text[]`, `grammar_explain_lang text`.
- S5 thêm vào `ielts_profiles`: `plan_start_date date`, `milestone_ext int[]`; vào `user_settings`: `browser_notify bool`.

## S2 — Đề thi, lượt làm

| Bảng | Cột |
| --- | --- |
| `tests` | `program text`, `skill text`, `module text?`, `series text?`, `test_no int?`, `title text`, `kind text`, `source text?`, `license text?` |
| `test_sections` | `test_id uuid`, `part_no smallint`, `title text`, `topic text?`, `q_from int?`, `q_to int?`, `paragraphs jsonb?`, `audio_path text?`, `transcript jsonb?`, `images text[]` |
| `question_groups` | `section_id uuid`, `sort_order int`, `type text`, `instructions text`, `word_limit int?`, `options jsonb?`, `layout jsonb?`, `diag_level text?` |
| `questions` | `group_id uuid`, `number int`, `prompt text`, `choices jsonb?`, `answers text[]`, `select_count smallint?`, `explanation text?`, `evidence_span jsonb?`, `paraphrase_pairs jsonb?`, `keywords text[]`, `difficulty text?`, `translation_vi text?`, `cefr text?`, `topic text?` |
| `attempts` | `program text`, `test_id uuid?`, `parent_id uuid?`, `mode text`, `parts int[]`, `feedback_mode text?`, `status text`, `started_at timestamptz`, `deadline_at timestamptz?`, `elapsed_sec int?`, `submitted_at timestamptz?`, `raw_score numeric?`, `max_score numeric?`, `band numeric(2,1)?`, `band_is_floor bool`, `band_pending bool`, `notes text?`, `ui_state jsonb`, `sections text[]`, `current_section int?`, `overall_band numeric(2,1)?`, `section_deadlines jsonb?`, `scaled_score jsonb?`, `is_review bool` |
| `attempt_answers` | `attempt_id uuid`, `question_id uuid`, `value jsonb?`, `is_correct bool?`, `flagged bool`, `checked_at timestamptz?` |
| `error_log` | `attempt_id uuid`, `question_id uuid`, `skill text`, `qtype text`, `user_answer text?`, `reason text`, `reason_source text` |

## S3 — Từ vựng, ngữ pháp, chính tả

| Bảng | Cột |
| --- | --- |
| `words` | `lemma text`, `pos text`, `cefr text`, `variants text[]`, `ngsl_rank int?`, `ipa_us text?`, `ipa_uk text?`, `definition_en text?`, `example_en text?`, `meaning_vi text?`, `topic text?`, `audio_uk text?`, `audio_us text?`, `is_ready bool`, `source text`, `license text`, `tatoeba_id text?` |
| `decks` | `program text`, `slug text`, `title text`, `cefr text?`, `topic text?`, `sort_order int` |
| `deck_words` | `deck_id uuid`, `word_id uuid`, `sort_order int` |
| `collocations` | `phrase text`, `topic text?`, `meaning_vi text?`, `example text?`, `cefr text?`, `word_ids uuid[]` |
| `phrasal_verbs` | `phrase text`, `verb text`, `particle text`, `topic text?`, `pattern text?`, `type text?`, `register text?`, `formal_alt text?`, `band numeric(2,1)?`, `senses jsonb`, `freq_rank int?` |
| `ideas` | `topic text`, `side text`, `claim text`, `reason text?`, `example text?`, `explanation_vi text?`, `band numeric(2,1)?`, `use_for text[]`, `collocation_ids uuid[]` |
| `user_ideas` | `idea_id uuid?`, `topic text?`, `text text` |
| `user_words` | `kind text`, `ref_id uuid?`, `custom_text text?`, `custom_meaning_vi text?`, `source text`, `source_ref text?`, `source_title text?`, `contexts text[]` |
| `srs_cards` | `user_word_id uuid`, `direction text`, `state text`, `due timestamptz`, `stability float8`, `difficulty float8`, `elapsed_days int`, `scheduled_days int`, `reps int`, `lapses int`, `last_review timestamptz?` |
| `review_logs` | `card_id uuid`, `rating smallint`, `exercise text`, `used_hint bool`, `correct bool`, `reviewed_at timestamptz`, `session_id uuid?` |
| `grammar_tiers` | `program text`, `code text`, `name_vi text`, `name_en text`, `band_label text?`, `sort_order int` |
| `grammar_topics` | `tier_id uuid`, `slug text`, `name_en text`, `name_vi text`, `description text?`, `band_chip text?`, `skills text[]`, `sort_order int` |
| `grammar_lessons` | `topic_id uuid`, `slug text`, `kind text`, `name_en text`, `name_vi text`, `focus text?`, `content_vi text?`, `content_en text?`, `high_band_examples text[]`, `set_lesson_ids uuid[]`, `status text`, `sort_order int` |
| `grammar_exercises` | `lesson_id uuid`, `sort_order int`, `type text`, `prompt text`, `sentence text?`, `options jsonb?`, `answers text[]`, `already_correct bool`, `explanation_vi text?`, `explanation_en text?`, `use_in_check bool` |
| `grammar_progress` | `lesson_id uuid`, `current_index int`, `answers jsonb`, `correct_count int`, `completed_at timestamptz?` |
| `grammar_mistakes` | `exercise_id uuid`, `lesson_id uuid`, `user_answer text`, `wrong_count int`, `resolved_at timestamptz?` |
| `grammar_checks` | `start_tier text`, `reached_tier text?`, `answers jsonb`, `finished_at timestamptz?` |
| `dictation_items` | `program text`, `title text`, `cefr text?`, `topic text?`, `audio_url text?`, `sentences jsonb`, `toeic_test text?`, `toeic_part smallint?`, `source text`, `license text` |
| `dictation_attempts` | `item_id uuid`, `mode text`, `current_index int`, `results jsonb`, `accuracy numeric(5,2)?`, `finished_at timestamptz?` |

## S4 — Viết, Nói, phản hồi

| Bảng | Cột |
| --- | --- |
| `writing_prompts` | `program text`, `test_id uuid?`, `task text`, `variant text?`, `type text`, `topic text?`, `prompt_text text`, `chart jsonb?`, `image_path text?`, `image_alt text?`, `min_words int?`, `minutes int?`, `sample_answer text?`, `source text`, `license text` |
| `speaking_prompts` | `program text`, `test_id uuid?`, `part smallint`, `topic text?`, `category text?`, `examiner_intro text?`, `questions jsonb`, `cue_card jsonb?`, `impromptu bool`, `toolkit jsonb?`, `source text`, `license text` |
| `writing_submissions` | `attempt_id uuid?`, `prompt_id uuid`, `toeic_sw_prompt_id uuid?`, `task text?`, `text text`, `word_count int`, `status text`, `time_spent_s int?`, `submitted_at timestamptz?`, `ai_job_id uuid?`, `origin text` |
| `speaking_submissions` | `attempt_id uuid?`, `prompt_id uuid`, `toeic_sw_prompt_id uuid?`, `part smallint`, `answer_index int`, `question text?`, `audio_path text?`, `duration_ms int?`, `status text`, `transcript text?`, `words jsonb?`, `metrics jsonb?`, `origin text` |
| `feedback` | `skill text`, `kind text`, `writing_submission_id uuid?`, `attempt_id uuid?`, `ai_job_id uuid?`, `overall numeric(2,1)?`, `result jsonb`, `lang text` |
| `rewrite_attempts` | `feedback_id uuid`, `card_key text`, `input_mode text`, `text text?`, `audio_path text?`, `ai_job_id uuid?`, `fixed_count int`, `total int`, `revealed bool`, `xp_awarded bool` |
| `ws_mistakes` | `skill text`, `criterion text`, `type text`, `count int`, `last_seen_at timestamptz`, `last_quote text?`, `last_fix text?`, `feedback_id uuid?` |

## S5 — Kế hoạch, tiến độ

| Bảng | Cột |
| --- | --- |
| `plans` | `program text`, `week_index int`, `week_start date`, `tier text`, `milestone int?`, `focus_skill text?`, `is_extension bool` |
| `plan_items` | `plan_id uuid`, `day date`, `kind text`, `skill text`, `question_type text?`, `ref_type text?`, `ref_id uuid?`, `title text`, `minutes int`, `optional bool`, `makeup bool`, `position int`, `status text`, `done_at timestamptz?` |
| `mastery` | `group text`, `task_type text`, `band numeric(2,1)`, `passes int`, `mastered_at timestamptz?` |

## S6 — Media, bài học, gia sư, phát âm

| Bảng | Cột |
| --- | --- |
| `media` | `user_id uuid?`, `program text`, `kind text`, `part smallint?`, `title text`, `series text?`, `cefr text?`, `duration_s int?`, `audio_path text?`, `image_url text?`, `source text`, `license text`, `attribution text?`, `source_url text?`, `status text`, `published_at timestamptz?` |
| `media_sentences` | `media_id uuid`, `idx int`, `start_ms int`, `end_ms int`, `text text`, `words jsonb?`, `ipa text?`, `translation_vi text?` |
| `media_saves` | `media_id uuid` |
| `shadow_attempts` | `media_id uuid`, `sentence_id uuid?`, `transcript text?`, `result jsonb`, `score int?` |
| `sounds` | `ipa text`, `family text`, `sort_order int`, `video_url text?`, `video_duration_s int?`, `tip_vi text?`, `minimal_pairs jsonb`, `audio_path text?` |
| `sound_words` | `sound_id uuid`, `word text`, `ipa text`, `audio_path text?`, `sort_order int` |
| `pron_attempts` | `sound_id uuid`, `results jsonb`, `score int?` |
| `lessons` | `program text`, `code text`, `tab text`, `title text`, `description text?`, `level text`, `tag text?`, `criterion text?`, `minutes int`, `sort_order int`, `content jsonb` |
| `lesson_progress` | `lesson_id uuid`, `section_idx int`, `step_idx int`, `answers jsonb`, `first_try_correct int`, `status text`, `completed_at timestamptz?` |
| `chat_threads` | `program text`, `kind text`, `lesson_id uuid?`, `context jsonb`, `title text?` |
| `chat_messages` | `thread_id uuid`, `role text`, `content text`, `rating smallint?`, `actions jsonb?`, `suggestions jsonb?`, `status text` |
| `tool_runs` | `tool text`, `input jsonb`, `ai_job_id uuid?`, `result jsonb?` |
| `samples` | `program text`, `kind text`, `slug text`, `title text`, `keywords text[]`, `prompt jsonb`, `answer jsonb`, `word_count int?`, `why jsonb?`, `phrases jsonb?`, `faq jsonb?`, `media_id uuid?`, `source text`, `license text` |

## S7 — TOEIC

| Bảng | Cột |
| --- | --- |
| `toeic_profiles` (có từ S1) | `user_id uuid` (pk, không `id`), `target_score int?`, `exam_date date?`, `purpose text?`, `scope text?`, `level text?`, `recent_score int?`, `minutes_per_day int`, `days_per_week int`, `placement_attempt_id uuid?`, `skip_day_used_on date?`, `onboarded_at timestamptz?` |
| `toeic_sw_prompts` | `test_id uuid?`, `skill text`, `q_no int`, `type text`, `body text`, `image_path text?`, `required_words text[]`, `info_table jsonb?`, `prep_sec int`, `response_sec int`, `max_score int?`, `tips_md text?`, `sample_answer text?`, `source text`, `license text` |

S8: không thêm bảng.
