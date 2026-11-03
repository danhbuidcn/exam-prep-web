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

## Schema cột và kiểu dữ liệu

Đây là schema đích để viết/đối chiếu migration, không khẳng định mọi bảng đã được tạo. **Đã migrate** = có DDL hiện tại; **Thiết kế** = kiểu và khóa được chốt ở đây để migration sau triển khai. `?` nghĩa là nullable. Các trường không có `?` được xem là `NOT NULL` khi có ý nghĩa bắt buộc; mỗi migration vẫn phải ghi rõ nullability/default/check.

### Cột nền áp dụng

- Hầu hết bảng có `id uuid PRIMARY KEY DEFAULT gen_random_uuid()` và `created_at timestamptz NOT NULL DEFAULT now()`; ngoại lệ được ghi ngay dưới đây.
- Bảng theo người dùng có `user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`, trừ `profiles` (PK/FK `id REFERENCES auth.users(id)`), `streaks` (PK đồng thời là `user_id`), `ai_usage`, `ai_cache`, và bảng nội dung dùng chung.
- Bảng nội dung dùng chung không có `user_id`; quyền đọc/ghi theo chính sách RLS ở phần trên.
- Kiểu trạng thái/loại dùng `text` kèm `CHECK`, không tạo enum PostgreSQL. `jsonb` chỉ dùng cho cấu trúc linh hoạt; nội dung cần lọc/sắp xếp thường xuyên vẫn nên là cột riêng.
- Trong các sprint spec, cột ghi là `order` được chuẩn hóa thành `sort_order integer` trong DB để tránh tên trùng cú pháp SQL.

### S1 — Hồ sơ, động lực và AI

Các bảng dưới đây **đã migrate**, trừ những cột được ghi chú là chênh lệch với migration.

| Bảng | Cột riêng ngoài cột nền | Khóa / ghi chú |
| --- | --- | --- |
| `profiles` | `id uuid`; `display_name text?`; `program text`; `ielts_module text`; `purpose text?`; `exam_experience text?`; `difficulties text[]`; `target_overall numeric(2,1)?`; `target_l numeric(2,1)?`; `target_r numeric(2,1)?`; `target_w numeric(2,1)?`; `target_s numeric(2,1)?`; `current_band numeric(2,1)?`; `exam_date date?`; `minutes_per_day integer`; `days_per_week integer`; `timezone text`; `reminder_time time?`; `paused_until date?`; `locale text`; `theme text`; `send_audio_to_ai boolean`; `toeic_target integer?`; `toeic_exam_date date?`; `onboarded_at timestamptz?`; `ai_daily_limit integer` | PK/FK `id → auth.users(id)`; migration hiện có `ai_daily_limit`, chưa có `purpose`, `exam_experience`, `difficulties` |
| `xp_events` | `user_id uuid`; `kind text`; `amount integer`; `ref text?` | FK `user_id → profiles(id)` |
| `streaks` | `user_id uuid`; `current integer`; `longest integer`; `last_day date?` | PK/FK `user_id → profiles(id)`; không có `id` |
| `badges` | `user_id uuid`; `code text`; `earned_at timestamptz` | Unique (`user_id`, `code`) |
| `notifications` | `user_id uuid`; `kind text`; `title text`; `body text`; `link text?`; `read_at timestamptz?` | FK `user_id → profiles(id)` |
| `ai_jobs` | `user_id uuid`; `kind text`; `input jsonb`; `input_hash text`; `status text`; `attempts integer`; `next_run_at timestamptz`; `last_error text?`; `result jsonb?`; `finished_at timestamptz?`; `started_at timestamptz?` | FK `user_id → profiles(id)`; migration có index hàng đợi (`status`, `next_run_at`) |
| `ai_usage` | `day date`; `model text`; `calls integer` | PK (`day`, `model`); `created_at timestamptz`; không có `id`/`user_id` |
| `ai_cache` | `input_hash text`; `kind text`; `result jsonb` | PK `input_hash`; `created_at timestamptz`; không có `id`/`user_id` |
| `content_reports` | `user_id uuid`; `ref text`; `note text`; `resolved boolean` | FK `user_id → profiles(id)` |

### S2 — Đề thi và lượt làm

Các bảng S2 là **thiết kế, chưa migrate**. Cột nền `id`, `created_at` và `user_id` áp dụng theo quy tắc trên.

| Bảng | Cột riêng ngoài cột nền | Khóa / ghi chú |
| --- | --- | --- |
| `tests` | `program text`; `skill text`; `module text?`; `series text?`; `test_no integer?`; `title text`; `source text?`; `license text?`; `kind text` | Nội dung dùng chung; `kind`: `full`/`placement` |
| `test_sections` | `test_id uuid`; `part_no smallint`; `title text`; `topic text?`; `q_from integer?`; `q_to integer?`; `paragraphs jsonb?`; `audio_path text?`; `transcript jsonb?`; `images text[]` | FK `test_id → tests(id)` |
| `question_groups` | `section_id uuid`; `sort_order integer`; `type text`; `instructions text`; `word_limit integer?`; `options jsonb?`; `layout jsonb?`; `diag_level text?` | FK `section_id → test_sections(id)` |
| `questions` | `group_id uuid`; `number integer`; `prompt text`; `choices jsonb?`; `answers text[]`; `select_count smallint?`; `explanation text?`; `evidence_span jsonb?`; `paraphrase_pairs jsonb?`; `keywords text[]`; `difficulty text?`; `translation_vi text?`; `cefr text?`; `topic text?` | FK `group_id → question_groups(id)` |
| `attempts` | `program text`; `test_id uuid?`; `parent_id uuid?`; `mode text`; `parts integer[]`; `feedback_mode text?`; `status text`; `started_at timestamptz`; `deadline_at timestamptz?`; `elapsed_sec integer?`; `submitted_at timestamptz?`; `raw_score numeric?`; `max_score numeric?`; `band numeric(2,1)?`; `band_is_floor boolean`; `band_pending boolean`; `notes text?`; `ui_state jsonb`; `sections text[]`; `current_section integer?`; `overall_band numeric(2,1)?`; `section_deadlines jsonb?`; `scaled_score jsonb?`; `is_review boolean` | FK `test_id → tests(id)`, `parent_id → attempts(id)`; check `mode`/`status` bằng `text` |
| `attempt_answers` | `attempt_id uuid`; `question_id uuid`; `value jsonb?`; `is_correct boolean?`; `flagged boolean`; `checked_at timestamptz?` | FK tới `attempts`, `questions`; unique (`attempt_id`, `question_id`) |
| `error_log` | `attempt_id uuid`; `question_id uuid`; `skill text`; `qtype text`; `user_answer text?`; `reason text`; `reason_source text` | FK tới `attempts`, `questions`; dữ liệu thuộc người dùng |

### S3 — Từ vựng, ngữ pháp và chính tả

Các bảng S3 là **thiết kế, chưa migrate**.

| Bảng | Cột riêng ngoài cột nền | Khóa / ghi chú |
| --- | --- | --- |
| `words` | `lemma text`; `pos text`; `cefr text`; `variants text[]`; `ngsl_rank integer?`; `ipa_us text?`; `ipa_uk text?`; `definition_en text?`; `example_en text?`; `meaning_vi text?`; `topic text?`; `audio_uk text?`; `audio_us text?`; `is_ready boolean`; `source text`; `license text`; `tatoeba_id text?` | Nội dung dùng chung; unique (`lemma`, `pos`) |
| `decks` | `program text`; `slug text`; `title text`; `cefr text?`; `topic text?`; `sort_order integer` | Nội dung dùng chung; unique (`program`, `slug`) |
| `deck_words` | `deck_id uuid`; `word_id uuid`; `sort_order integer` | FK tới `decks`, `words`; unique (`deck_id`, `word_id`) |
| `collocations` | `phrase text`; `topic text?`; `meaning_vi text?`; `example text?`; `cefr text?`; `word_ids uuid[]` | Nội dung dùng chung |
| `phrasal_verbs` | `phrase text`; `verb text`; `particle text`; `topic text?`; `pattern text?`; `type text?`; `register text?`; `formal_alt text?`; `band numeric(2,1)?`; `senses jsonb`; `freq_rank integer?` | Nội dung dùng chung |
| `ideas` | `topic text`; `side text`; `claim text`; `reason text?`; `example text?`; `explanation_vi text?`; `band numeric(2,1)?`; `use_for text[]`; `collocation_ids uuid[]` | Nội dung dùng chung |
| `user_ideas` | `idea_id uuid?`; `topic text?`; `text text` | FK `idea_id → ideas(id)` |
| `user_words` | `kind text`; `ref_id uuid?`; `custom_text text?`; `custom_meaning_vi text?`; `source text`; `source_ref text?`; `source_title text?`; `contexts text[]` | Người dùng tạo/lưu từ; `ref_id` là tham chiếu đa hình, không FK đơn |
| `srs_cards` | `user_word_id uuid`; `direction text`; `state text`; `due timestamptz`; `stability double precision`; `difficulty double precision`; `elapsed_days integer`; `scheduled_days integer`; `reps integer`; `lapses integer`; `last_review timestamptz?` | FK `user_word_id → user_words(id)`; unique (`user_word_id`, `direction`) |
| `review_logs` | `card_id uuid`; `rating smallint`; `exercise text`; `used_hint boolean`; `correct boolean`; `reviewed_at timestamptz`; `session_id uuid?` | FK `card_id → srs_cards(id)` |
| `grammar_tiers` | `program text`; `code text`; `name_vi text`; `name_en text`; `band_label text?`; `sort_order integer` | Nội dung dùng chung; unique (`program`, `code`) |
| `grammar_topics` | `tier_id uuid`; `slug text`; `name_en text`; `name_vi text`; `description text?`; `band_chip text?`; `skills text[]`; `sort_order integer` | FK `tier_id → grammar_tiers(id)`; unique (`tier_id`, `slug`) |
| `grammar_lessons` | `topic_id uuid`; `slug text`; `kind text`; `name_en text`; `name_vi text`; `focus text?`; `content_vi text?`; `content_en text?`; `high_band_examples text[]`; `set_lesson_ids uuid[]`; `status text`; `sort_order integer` | FK `topic_id → grammar_topics(id)`; unique (`topic_id`, `slug`) |
| `grammar_exercises` | `lesson_id uuid`; `sort_order integer`; `type text`; `prompt text`; `sentence text?`; `options jsonb?`; `answers text[]`; `already_correct boolean`; `explanation_vi text?`; `explanation_en text?`; `use_in_check boolean` | FK `lesson_id → grammar_lessons(id)` |
| `grammar_progress` | `lesson_id uuid`; `current_index integer`; `answers jsonb`; `correct_count integer`; `completed_at timestamptz?` | FK `lesson_id → grammar_lessons(id)`; unique (`user_id`, `lesson_id`) |
| `grammar_mistakes` | `exercise_id uuid`; `lesson_id uuid`; `user_answer text`; `wrong_count integer`; `resolved_at timestamptz?` | FK tới `grammar_exercises`, `grammar_lessons` |
| `grammar_checks` | `start_tier text`; `reached_tier text?`; `answers jsonb`; `finished_at timestamptz?` | Người dùng thực hiện bài kiểm tra |
| `dictation_items` | `program text`; `title text`; `cefr text?`; `topic text?`; `audio_url text?`; `sentences jsonb`; `toeic_test text?`; `toeic_part smallint?`; `source text`; `license text` | Nội dung dùng chung; đường dẫn audio trỏ Supabase Storage |
| `dictation_attempts` | `item_id uuid`; `mode text`; `current_index integer`; `results jsonb`; `accuracy numeric(5,2)?`; `finished_at timestamptz?` | FK `item_id → dictation_items(id)` |

### S4 — Viết, Nói và phản hồi

Các bảng S4 là **thiết kế, chưa migrate**.

| Bảng | Cột riêng ngoài cột nền | Khóa / ghi chú |
| --- | --- | --- |
| `writing_prompts` | `program text`; `test_id uuid?`; `task text`; `variant text?`; `type text`; `topic text?`; `prompt_text text`; `chart jsonb?`; `image_path text?`; `image_alt text?`; `min_words integer?`; `minutes integer?`; `sample_answer text?`; `source text`; `license text` | Nội dung dùng chung; FK `test_id → tests(id)` |
| `speaking_prompts` | `program text`; `test_id uuid?`; `part smallint`; `topic text?`; `category text?`; `examiner_intro text?`; `questions jsonb`; `cue_card jsonb?`; `impromptu boolean`; `toolkit jsonb?`; `source text`; `license text` | Nội dung dùng chung; FK `test_id → tests(id)` |
| `writing_submissions` | `attempt_id uuid?`; `prompt_id uuid`; `task text?`; `text text`; `word_count integer`; `status text`; `time_spent_s integer?`; `submitted_at timestamptz?`; `ai_job_id uuid?`; `origin text`; `toeic_sw_prompt_id uuid?` | FK tới attempt/prompt/AI job/TOEIC prompt khi có |
| `speaking_submissions` | `attempt_id uuid?`; `prompt_id uuid`; `part smallint`; `answer_index integer`; `question text?`; `audio_path text?`; `duration_ms integer?`; `status text`; `transcript text?`; `words jsonb?`; `metrics jsonb?`; `origin text`; `toeic_sw_prompt_id uuid?` | FK tới attempt/prompt/AI job/TOEIC prompt khi có; audio ở Storage |
| `feedback` | `skill text`; `kind text`; `writing_submission_id uuid?`; `attempt_id uuid?`; `ai_job_id uuid?`; `overall numeric(2,1)?`; `result jsonb`; `lang text` | FK các submission/attempt/job; kết quả có schema ở `ai.md` |
| `rewrite_attempts` | `feedback_id uuid`; `card_key text`; `input_mode text`; `text text?`; `audio_path text?`; `ai_job_id uuid?`; `fixed_count integer`; `total integer`; `revealed boolean`; `xp_awarded boolean` | FK `feedback_id → feedback(id)`; audio ở Storage |
| `ws_mistakes` | `skill text`; `criterion text`; `type text`; `count integer`; `last_seen_at timestamptz`; `last_quote text?`; `last_fix text?`; `feedback_id uuid?` | FK `feedback_id → feedback(id)` |

### S5 — Kế hoạch và tiến độ

Các bảng S5 là **thiết kế, chưa migrate**.

| Bảng | Cột riêng ngoài cột nền | Khóa / ghi chú |
| --- | --- | --- |
| `plans` | `program text`; `week_index integer`; `week_start date`; `tier text`; `milestone integer?`; `focus_skill text?`; `is_extension boolean` | Người dùng; unique (`user_id`, `program`, `week_index`) |
| `plan_items` | `plan_id uuid`; `day date`; `kind text`; `skill text`; `question_type text?`; `ref_type text?`; `ref_id uuid?`; `title text`; `minutes integer`; `optional boolean`; `makeup boolean`; `position integer`; `status text`; `done_at timestamptz?` | FK `plan_id → plans(id)`; `ref_id` đa hình |
| `mastery` | `group text`; `task_type text`; `band numeric(2,1)`; `passes integer`; `mastered_at timestamptz?` | Người dùng; unique (`user_id`, `group`, `task_type`, `band`) |

### S6 — Media, bài học, gia sư và phát âm

Các bảng S6 là **thiết kế, chưa migrate**.

| Bảng | Cột riêng ngoài cột nền | Khóa / ghi chú |
| --- | --- | --- |
| `media` | `user_id uuid?`; `program text`; `kind text`; `part smallint?`; `title text`; `series text?`; `cefr text?`; `duration_s integer?`; `audio_path text?`; `image_url text?`; `source text`; `license text`; `attribution text?`; `source_url text?`; `status text`; `published_at timestamptz?` | `user_id` null cho thư viện chung, có giá trị cho media tải lên; file ở Storage |
| `media_sentences` | `media_id uuid`; `idx integer`; `start_ms integer`; `end_ms integer`; `text text`; `words jsonb?`; `ipa text?`; `translation_vi text?` | FK `media_id → media(id)` |
| `media_saves` | `media_id uuid` | FK `media_id → media(id)`; unique (`user_id`, `media_id`) |
| `shadow_attempts` | `media_id uuid`; `sentence_id uuid?`; `transcript text?`; `result jsonb`; `score integer?` | FK tới `media`, `media_sentences` |
| `sounds` | `ipa text`; `family text`; `sort_order integer`; `video_url text?`; `video_duration_s integer?`; `tip_vi text?`; `minimal_pairs jsonb`; `audio_path text?` | Nội dung dùng chung; file ở Storage nếu có |
| `sound_words` | `sound_id uuid`; `word text`; `ipa text`; `audio_path text?`; `sort_order integer` | FK `sound_id → sounds(id)` |
| `pron_attempts` | `sound_id uuid`; `results jsonb`; `score integer?` | FK `sound_id → sounds(id)` |
| `lessons` | `program text`; `code text`; `tab text`; `title text`; `description text?`; `level text`; `tag text?`; `criterion text?`; `minutes integer`; `sort_order integer`; `content jsonb` | Nội dung dùng chung; unique (`program`, `code`) |
| `lesson_progress` | `lesson_id uuid`; `section_idx integer`; `step_idx integer`; `answers jsonb`; `first_try_correct integer`; `status text`; `completed_at timestamptz?` | FK `lesson_id → lessons(id)`; unique (`user_id`, `lesson_id`) |
| `chat_threads` | `program text`; `kind text`; `lesson_id uuid?`; `context jsonb`; `title text?` | FK `lesson_id → lessons(id)` |
| `chat_messages` | `thread_id uuid`; `role text`; `content text`; `rating smallint?`; `actions jsonb?`; `suggestions jsonb?`; `status text` | FK `thread_id → chat_threads(id)` |
| `tool_runs` | `tool text`; `input jsonb`; `ai_job_id uuid?`; `result jsonb?` | FK `ai_job_id → ai_jobs(id)` |
| `samples` | `program text`; `kind text`; `slug text`; `title text`; `keywords text[]`; `prompt jsonb`; `answer jsonb`; `word_count integer?`; `why jsonb?`; `phrases jsonb?`; `faq jsonb?`; `media_id uuid?`; `source text`; `license text` | Nội dung dùng chung; unique (`program`, `slug`); FK `media_id → media(id)` |

### S7 — TOEIC

Các bảng S7 là **thiết kế, chưa migrate**.

| Bảng | Cột riêng ngoài cột nền | Khóa / ghi chú |
| --- | --- | --- |
| `toeic_profiles` | `user_id uuid`; `purpose text?`; `scope text?`; `level text?`; `recent_score integer?`; `minutes_per_day integer`; `days_per_week integer`; `placement_attempt_id uuid?`; `skip_day_used_on date?`; `onboarded_at timestamptz?` | PK/FK `user_id → profiles(id)`; không có `id` |
| `toeic_sw_prompts` | `test_id uuid?`; `skill text`; `q_no integer`; `type text`; `body text`; `image_path text?`; `required_words text[]`; `info_table jsonb?`; `prep_sec integer`; `response_sec integer`; `max_score integer?`; `tips_md text?`; `sample_answer text?`; `source text`; `license text` | Nội dung dùng chung; FK `test_id → tests(id)` |

Kiểu số chưa được ấn định trực tiếp trong sprint spec (ví dụ `elapsed_sec`, điểm thô, `stability`, `difficulty`) là đề xuất thiết kế ở trên; cần xác nhận ranh giới tối đa và đơn vị trước khi migration. Tất cả FK ghi ở bảng đều là đề xuất từ quan hệ nghiệp vụ; migration phải thêm index cho FK hay cột lọc thường xuyên và ràng buộc `CHECK` tương ứng.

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
