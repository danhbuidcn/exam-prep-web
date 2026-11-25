# DB Cá nhân

Thuộc: [Kiến trúc](index.md). Nhóm bảng **Cá nhân** trong project Supabase duy nhất (luật chia: [one-project.md](one-project.md)). Bảng Nội dung: [db-content.md](db-content.md).

`(Sn)` = sprint thêm bảng hoặc cột. Migration: `web/supabase/migrations/`.

## Quy tắc chung

- Mỗi bảng có `created_at timestamptz` (mặc định `now()`). Bảng người dùng có `id uuid` PK và `user_id uuid` → `profiles.user_id`, xoá theo user; không ghi lại ở dưới. Riêng `profiles`, `user_settings`, `ielts_profiles`, `toeic_profiles`, `streaks`: `id int` tăng dần + `user_id uuid` unique.
- RLS bật mọi bảng: người dùng chỉ đọc/ghi dòng của mình. `ai_usage`, `ai_cache`: chỉ server (service key).
- Cột trỏ sang Nội dung: `<tên>_ref uuid`, chưa phải FK (cùng DB, có thể đổi sau); bảng lưu đáp án thêm `content_version int`.
- Code đọc/ghi hồ sơ qua `lib/profile/repo.ts`: gộp `profiles`, `user_settings`, `ielts_profiles`, `toeic_profiles` thành 1 object.
- `sort_order int` = thứ tự hiện.
- Trigger: đăng ký (`auth.users` insert) → tạo `profiles`, `user_settings`, `ielts_profiles`, `toeic_profiles`, `streaks`. Sửa `profiles` từ app → chặn đổi `ai_daily_limit`.

## Danh sách bảng

| Nhóm | Bảng |
| --- | --- |
| Hồ sơ (S1) | `profiles` · `user_settings` · `ielts_profiles` · `toeic_profiles` · `consents` |
| Động lực (S1) | `xp_events` · `streaks` · `badges` · `notifications` |
| AI (S1) | `ai_jobs` · `ai_usage` · `ai_cache` |
| Khác (S1) | `content_reports` |
| Làm bài (S2) | `attempts` |
| Từ vựng, ngữ pháp, chính tả (S3) | `user_ideas` · `user_words` · `srs_cards` · `review_logs` · `grammar_progress` · `grammar_mistakes` · `grammar_checks` · `dictation_attempts` |
| Viết, Nói (S4) | `writing_submissions` · `speaking_submissions` · `feedback` · `rewrite_attempts` · `writing_speaking_mistakes` |
| Lộ trình (S5) | `plans` · `plan_items` · `mastery` |
| Luyện tập, gia sư (S6) | `user_media` · `media_saves` · `shadow_attempts` · `sound_practice_attempts` · `pronunciation_progress` · `pronunciation_attempts` · `pronunciation_mistakes` · `lesson_progress` · `chat_threads` · `chat_messages` · `tool_runs` |

Storage: bucket `speaking-audio` (riêng tư, S4) file `<user_id>/<attempt_id>/<answer_index>.webm`; audio người dùng tải lên `<user_id>/<id>.webm` (S6).

## Hồ sơ và cài đặt

### `auth.users` (Supabase Auth)

| Cột chính | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `uuid` PK | = `profiles.user_id` |
| `email` | `text` | Email đăng nhập |
| `encrypted_password` | `text` | Đã mã hoá (bcrypt) |
| `email_confirmed_at` | `timestamptz null` | null = chưa xác nhận email |

### `profiles`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `int` PK | Tăng dần |
| `user_id` | `uuid` unique | 1-1 `auth.users.id` |
| `display_name` | `text null` | Mặc định: phần trước `@` của email |
| `program` | `text` | Đang học `ielts` · `toeic`; mặc định `ielts` |
| `onboarded_at` | `timestamptz null` | Đặt khi xong khảo sát |
| `ai_daily_limit` | `int` | Lượt AI/ngày; mặc định `80`; người dùng không tự sửa |

### `user_settings`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `int` PK | Tăng dần |
| `user_id` | `uuid` unique | 1-1 `auth.users.id` |
| `locale` | `text` | `vi` · `en`; mặc định `vi` |
| `theme` | `text` | `system` · `light` · `dark`; mặc định `system` |
| `timezone` | `text` | Mặc định `Asia/Ho_Chi_Minh` |
| `reminder_time` | `time null` | Giờ nhắc 08:00–22:00; mặc định `20:00` |
| `minutes_per_day` | `int` | Chung IELTS + TOEIC; 15–240; mặc định `120` |
| `days_per_week` | `int` | Chung IELTS + TOEIC; 3–7; mặc định `7` |
| `send_audio_to_ai` | `boolean` | Mặc định `false` |
| `vocab_mode` | `text` | (S3) `recognition` · `production` · `mixed`; mặc định `mixed` |
| `vocab_batch` | `int` | (S3) Mặc định `40`; `0` = tất cả |
| `vocab_exercises` | `text[]` | (S3) Loại bài tập bật |
| `grammar_explain_lang` | `text` | (S3) `vi` · `en`; mặc định `vi` |
| `browser_notify` | `boolean` | (S5) Mặc định `true` |

### `ielts_profiles`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `int` PK | Tăng dần |
| `user_id` | `uuid` unique | 1-1 `auth.users.id` |
| `module` | `text` | `academic` · `general`; mặc định `academic` |
| `purpose` | `text null` | `study` · `immigration` · `work` · `personal` — chưa migrate |
| `exam_experience` | `text null` | `first` · `mock` · `real` — chưa migrate |
| `difficulties` | `text[]` | Mặc định `{}` — chưa migrate |
| `target_overall` | `numeric(2,1) null` | Mặc định `7.0`; Cài đặt 4.0–9.0, khảo sát 5.5–9.0 |
| `target_l`, `target_r`, `target_w`, `target_s` | `numeric(2,1) null` | Band mục tiêu từng kỹ năng |
| `current_band` | `numeric(2,1) null` | Band hiện tại |
| `exam_date` | `date null` | Ngày thi |
| `plan_start_date` | `date null` | (S5) Thứ Hai của tuần 1 |
| `milestone_ext` | `int[]` | (S5) Số tuần kéo dài mỗi mốc; mặc định `{0,0,0,0}` |

### `toeic_profiles`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `int` PK | Tăng dần |
| `user_id` | `uuid` unique | 1-1 `auth.users.id` |
| `target_score` | `int null` | 10–990 |
| `exam_date` | `date null` | Ngày thi |
| `purpose` | `text null` | (S7) `job` · `graduation` · `promotion` · `study_abroad` · `self` |
| `scope` | `text null` | (S7) `lr` · `sw` · `both` |
| `level` | `text null` | (S7) `beginner` · `intermediate` · `advanced` · `unsure` |
| `recent_score` | `int null` | (S7) 10–990 |
| `placement_attempt_id` | `uuid null` | (S7) → `attempts`, lượt bài đánh giá |
| `skip_day_used_on` | `date null` | (S7) Ngày đã dùng "Nghỉ hôm nay" |
| `onboarded_at` | `timestamptz null` | (S7) Xong khảo sát TOEIC |

## Động lực

### `xp_events`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `kind` | `text` | Loại việc, vd `vocab_session` |
| `amount` | `int` | Số XP |
| `ref` | `text null` | Id việc liên quan |

### `streaks`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `int` PK | Tăng dần |
| `user_id` | `uuid` unique | 1-1 `auth.users.id` |
| `current` | `int` | Mặc định `0` |
| `longest` | `int` | Mặc định `0` |
| `last_day` | `date null` | Ngày học gần nhất |

### `badges`

Mỗi mã 1 lần / người.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `code` | `text` | Vd `streak_7`; unique cùng `user_id` |
| `earned_at` | `timestamptz` | Mặc định `now()` |

### `notifications`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `kind` | `text` | Loại thông báo |
| `title`, `body` | `text` | |
| `link` | `text null` | Bấm vào thì mở |
| `read_at` | `timestamptz null` | null = chưa đọc |

### `consents`

Bằng chứng người dùng đồng ý hoặc rút lại. Chỉ thêm dòng mới, không sửa dòng cũ; trạng thái hiện tại = dòng mới nhất của mỗi `kind`.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `kind` | `text` | `terms` (Điều khoản + Chính sách) · `voice` (gửi giọng nói cho Google AI) |
| `granted` | `boolean` | true = đồng ý, false = rút lại |
| `policy_version` | `text` | Phiên bản văn bản lúc đồng ý, vd `2026-11` |

- Đăng ký: ghi `terms` (bắt buộc) và `voice` (nếu tick). Công tắc giọng nói ở Cài đặt ghi thêm dòng mới.
- `user_settings.send_audio_to_ai` giữ bản sao để app đọc nhanh; nguồn đúng là `consents`.
- Server chỉ gửi giọng nói cho AI khi dòng `voice` mới nhất có `granted = true`.
- Xoá tài khoản → xoá hết dòng của user.

## AI

Thiết kế: [ai.md](ai.md).

### `ai_jobs`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `kind` | `text` | Vd `grade_writing` |
| `input` | `jsonb` | Đầu vào |
| `input_hash` | `text` | Khoá cache |
| `status` | `text` | `pending` · `running` · `done` · `failed`; mặc định `pending` |
| `attempts` | `int` | Số lần lỗi; mặc định `0` |
| `next_run_at` | `timestamptz` | Chạy lại từ lúc này |
| `started_at`, `finished_at` | `timestamptz null` | |
| `last_error` | `text null` | |
| `result` | `jsonb null` | Kết quả |

### `ai_usage`

Số lượt AI đã dùng mỗi ngày, chung cả hệ thống.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `day` | `date` | PK cùng `model` |
| `model` | `text` | |
| `calls` | `int` | Mặc định `0` |

### `ai_cache`

Kết quả AI đã có, dùng lại không tốn lượt.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `input_hash` | `text` PK | |
| `kind` | `text` | |
| `result` | `jsonb` | |

### `content_reports`

Người học báo nội dung sai.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `content_ref` | `text` | Id nội dung bị báo (không phải FK) |
| `note` | `text` | |
| `resolved` | `boolean` | Mặc định `false` |

## Làm bài

### `attempts` (S2)

1 lượt làm bài.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `program` | `text` | |
| `test_ref` | `uuid null` | Id đề (bảng Nội dung) |
| `content_version` | `int null` | Bản đề lúc làm |
| `parent_id` | `uuid null` | → `attempts`; lượt Chế độ thi chứa lượt này |
| `mode` | `text` | `practice` · `drill` · `exam` · `diagnostic` · `impromptu` (S4) |
| `parts` | `int[]` | Phần đã chọn |
| `feedback_mode` | `text null` | `instant` · `end` |
| `status` | `text` | `in_progress` · `submitted` |
| `answers` | `jsonb` | `{ "<id câu>": { "value": "B", "flagged": true, "reason": "trap" } }`; `reason` chỉ có khi người học tự đổi lý do sai |
| `started_at`, `deadline_at`, `submitted_at` | `timestamptz` | `deadline_at`, `submitted_at` có thể null |
| `elapsed_seconds` | `int null` | |
| `raw_score`, `max_score` | `numeric null` | Lưu khi nộp |
| `band` | `numeric(2,1) null` | Lượt Viết/Nói (S4): band Viết/Nói của lượt |
| `band_is_floor` | `boolean` | Điểm rơi vào sàn |
| `band_pending` | `boolean` | Đã xem đáp án trong 24 giờ |
| `notes` | `text null` | Ghi chú của người học |
| `sections` | `text[]` | Lượt Chế độ thi: các kỹ năng |
| `current_section` | `int null` | Lượt Chế độ thi: phần đang làm |
| `overall_band` | `numeric(2,1) null` | Lượt Chế độ thi |
| `section_deadlines`, `scaled_score` | `jsonb null` | (S7) `scaled_score` = `{ l, r, total, estimated: true }` hoặc `{ s, w }` |
| `is_review` | `boolean` | (S7) Lượt ôn lại |

- Mỗi người, mỗi đề, mỗi chế độ: tối đa 1 lượt `in_progress`.
- Trong lúc làm, `answers` chỉ ở `localStorage`. Ghi DB: lúc nộp (1 request). Lượt `in_progress` chỉ ghi khi bắt đầu và khi rời trang.
- Tô sáng, Part đang mở: chỉ ở `localStorage`.
- Nhật ký lỗi: đọc `attempts` 30 ngày + đề trong cache → câu sai, lý do tự gán. Không có bảng riêng.

## Từ vựng (S3)

### `user_ideas`

Kho ý của tôi.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `idea_ref` | `uuid null` | Id `ideas` (bảng Nội dung) |
| `topic` | `text null` | |
| `text` | `text` | ≤ 600 ký tự |

### `user_words`

Từ người học đã lưu.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `kind` | `text` | `word` · `collocation` · `phrasal` |
| `content_ref` | `uuid null` | Id trong bảng Nội dung tương ứng |
| `custom_text`, `custom_meaning_vi` | `text null` | Từ tự thêm; `custom_meaning_vi` cũng là nghĩa riêng ghi đè nghĩa thư viện (F2 Sửa nghĩa). Null cả 2 nghĩa → "Thiếu nghĩa" |
| `source` | `text` | `library` · `deck` · `reading` · `listening` · `writing` · `speaking` · `shadowing` · `dictation` · `manual` · `import` · `feedback` · `misses` |
| `source_ref`, `source_title` | `text null` | |
| `contexts` | `text[]` | Câu ngữ cảnh |

### `srs_cards`

2 thẻ / mục (2 hướng).

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `user_word_id` | `uuid` | → `user_words` (xoá từ → xoá thẻ); unique cùng `direction` |
| `direction` | `text` | `recognition` · `production` |
| `state` | `text` | Trạng thái FSRS |
| `due` | `timestamptz` | Hạn ôn |
| `stability`, `difficulty` | `float8` | Số FSRS |
| `elapsed_days`, `scheduled_days`, `reps`, `lapses` | `int` | |
| `last_review` | `timestamptz null` | |

### `review_logs`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `card_id` | `uuid` | → `srs_cards` |
| `rating` | `smallint` | again · hard · good · easy |
| `exercise` | `text` | Loại bài tập |
| `used_hint`, `correct` | `boolean` | |
| `reviewed_at` | `timestamptz` | |
| `session_id` | `uuid null` | |

## Ngữ pháp, chính tả (S3)

### `grammar_progress`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `lesson_ref` | `uuid` | Id `grammar_lessons` (bảng Nội dung); unique cùng `user_id` |
| `content_version` | `int` | |
| `current_index` | `int` | Câu đang làm |
| `answers` | `jsonb` | Chỉ lựa chọn: `{ "<id bài tập>": "<đáp án>" }` |
| `correct_count` | `int` | |
| `completed_at` | `timestamptz null` | |

### `grammar_mistakes`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `exercise_ref` | `uuid` | Id `grammar_exercises`; unique cùng `user_id` |
| `lesson_ref` | `uuid` | |
| `user_answer` | `text` | |
| `wrong_count` | `int` | |
| `resolved_at` | `timestamptz null` | null = chưa sửa |

### `grammar_checks`

1 lần Tìm lỗ hổng.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `start_tier`, `reached_tier` | `text` | `reached_tier` có thể null |
| `answers` | `jsonb` | `[{exerciseRef, choice, correct}]` |
| `finished_at` | `timestamptz null` | |

### `dictation_attempts`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `item_ref` | `uuid` | Id `dictation_items` (bảng Nội dung) |
| `content_version` | `int` | |
| `mode` | `text` | `full` · `blanks` |
| `current_index` | `int` | |
| `results` | `jsonb` | `[{answers, correct, total, hints, xp}]` |
| `accuracy` | `numeric(5,2) null` | |
| `finished_at` | `timestamptz null` | |

## Viết, Nói (S4)

### `writing_submissions`

1 dòng / task.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `attempt_id` | `uuid null` | → `attempts` |
| `prompt_ref` | `uuid null` | Id `writing_prompts` (bảng Nội dung) |
| `toeic_prompt_ref` | `uuid null` | (S7) Id `toeic_speaking_writing_prompts`; đúng 1 trong 2 cột đề có giá trị |
| `content_version` | `int` | |
| `task` | `text null` | |
| `text` | `text` | Bài viết |
| `word_count` | `int` | |
| `status` | `text` | `draft` · `submitted` · `too_short` · `grading` · `graded` · `failed` |
| `time_spent_seconds` | `int null` | |
| `submitted_at` | `timestamptz null` | |
| `ai_job_id` | `uuid null` | → `ai_jobs` |
| `origin` | `text` | (S5) `practice` · `exam` · `diagnostic` · `milestone` · `tool`; mặc định `practice` |

### `speaking_submissions`

1 dòng / câu trả lời.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `attempt_id` | `uuid null` | → `attempts` |
| `prompt_ref` | `uuid null` | Id `speaking_prompts` (bảng Nội dung) |
| `toeic_prompt_ref` | `uuid null` | (S7) Như trên |
| `content_version` | `int` | |
| `part` | `smallint` | |
| `answer_index` | `int` | Câu số mấy |
| `question` | `text null` | |
| `audio_path` | `text null` | Storage |
| `duration_ms` | `int null` | |
| `status` | `text` | `recorded` · `silent` · `waiting_whisper` · `too_short` · `transcribed` · `skipped` |
| `transcript` | `text null` | |
| `words` | `jsonb null` | Từ, thời điểm, độ tin |
| `metrics` | `jsonb null` | Số đo |
| `origin` | `text` | (S5) Như `writing_submissions` |

### `feedback`

Kết quả chấm. Cấu trúc `result`: [ai-result.md](../design/ai-result.md).

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `skill` | `text` | `writing` · `speaking` |
| `kind` | `text` | Loại job |
| `writing_submission_id` | `uuid null` | |
| `attempt_id` | `uuid null` | |
| `ai_job_id` | `uuid null` | |
| `overall` | `numeric(2,1) null` | |
| `result` | `jsonb` | |
| `lang` | `text` | |

### `rewrite_attempts`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `feedback_id` | `uuid` | → `feedback` |
| `card_key` | `text` | Thẻ nào |
| `input_mode` | `text` | `typed` · `spoken` |
| `text` | `text null` | |
| `audio_path` | `text null` | |
| `ai_job_id` | `uuid null` | |
| `fixed_count`, `total` | `int` | Đã sửa x/y |
| `revealed` | `boolean` | Đã xem đáp án |
| `xp_awarded` | `boolean` | Đã cộng XP |

### `writing_speaking_mistakes`

Lỗi Viết/Nói lặp lại.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `skill` | `text` | Unique cùng `user_id`, `type` |
| `criterion` | `text` | |
| `type` | `text` | Loại lỗi |
| `count` | `int` | Số bài mắc |
| `last_seen_at` | `timestamptz` | |
| `last_quote`, `last_fix` | `text null` | |
| `feedback_id` | `uuid null` | |

## Lộ trình (S5)

### `plans`

1 tuần.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `program` | `text` | |
| `week_index` | `int` | Tuần 1, 2, … |
| `week_start` | `date` | Thứ Hai; unique cùng `user_id` |
| `tier` | `text` | `pre` · `foundation` · `format` · `precision` |
| `milestone` | `int null` | 1–4 |
| `focus_skill` | `text null` | `r` · `l` · `w` · `s` |
| `is_extension` | `boolean` | Tuần kéo dài mốc |

### `plan_items`

1 việc trong ngày.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `plan_id` | `uuid` | → `plans` |
| `day` | `date` | |
| `kind` | `text` | `vocab_review` · `vocab_new` · `grammar` · `grammar_check` · `error_log` · `reading` · `listening` · `writing_t1` · `writing_t2` · `speaking` · `shadowing` · `pronunciation` · `dictation` · `rewrite` · `weekly_check` · `milestone_check` · `warmup` |
| `skill` | `text` | |
| `question_type` | `text null` | Dạng đề |
| `content_type`, `content_ref` | `text null`, `uuid null` | Bài cụ thể (bảng Nội dung); null tới khi đến ngày |
| `title` | `text` | |
| `minutes` | `int` | |
| `optional` | `boolean` | Tuỳ chọn |
| `makeup` | `boolean` | Làm bù |
| `position` | `int` | Thứ tự |
| `status` | `text` | `pending` · `done` · `skipped` |
| `done_at` | `timestamptz null` | |

### `mastery`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `group` | `text` | `wt2` · `wt1` · `sp2` |
| `task_type` | `text` | Dạng đề |
| `band` | `numeric(2,1)` | Band vòng; unique cùng `user_id`, `group`, `task_type` |
| `passes` | `int` | 0–2 |
| `mastered_at` | `timestamptz null` | |

## Luyện tập, gia sư (S6)

### `user_media`

Bài nghe người dùng tự tải lên.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `title` | `text` | |
| `duration_seconds` | `int null` | |
| `audio_path` | `text` | `<user_id>/<id>.webm` |
| `sentences` | `jsonb` | Như `media_sentences`: `[{ index, startMs, endMs, text }]` |
| `status` | `text` | `processing` · `ready` · `failed` |

### `media_saves`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `media_ref` | `uuid` | Id `media` (bảng Nội dung); unique cùng `user_id` |

### `shadow_attempts`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `media_ref` | `uuid` | Id `media` (Nội dung) hoặc `user_media` |
| `sentence_ref` | `uuid null` | |
| `transcript` | `text null` | Lời người học nói |
| `result` | `jsonb` | `[{ word, status }]` |
| `score` | `int null` | 0–100 |

### `sound_practice_attempts` (F3, chưa làm)

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `sound_ref` | `uuid` | Id `sounds` (bảng Nội dung) |
| `results` | `jsonb` | `[{ word, ok, score, note }]` |
| `score` | `int null` | 0–100 |

### `pronunciation_progress` (F8)

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `step_ref`, `step_code` | `uuid`, `text` | Bước bên Nội dung (`s<chặng>-<số>`); unique cùng `user_id` |
| `best_percent`, `last_percent` | `int` | 0–100 |
| `tries` | `int` | Số lần nộp |
| `passed_at` | `timestamptz null` | Lần đầu đạt ≥ 80% (mở bước sau) |

### `pronunciation_attempts` (F8)

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `step_ref`, `step_code`, `content_version` | | Bước đang làm |
| `item_refs` | `uuid[]` | Câu của lần làm này (Ôn tập ghép lúc mở bài) |
| `answers` | `jsonb` | `{ "<thứ tự>": { value, correct, counted } }`: chỉ lần trả lời đầu, server chấm |
| `percent`, `passed`, `finished_at` | | Có khi nộp |

### `pronunciation_mistakes` (F8)

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `item_ref` | `uuid` | Câu bên Nội dung; unique cùng `user_id` |
| `step_code`, `unit_no` | | Ôn tập chặng sau lấy câu theo `unit_no` |
| `label` | `text` | Từ / câu hiện ở thẻ Sổ lỗi |
| `wrong_count`, `last_wrong_at`, `fixed_at` | | `fixed_at`: trả lời đúng lần đầu ở lần sau |

### `lesson_progress`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `lesson_ref` | `uuid` | Id `lessons` (bảng Nội dung); unique cùng `user_id` |
| `content_version` | `int` | |
| `section_index`, `step_index` | `int` | Đang ở đâu |
| `answers` | `jsonb` | Chỉ lựa chọn của người học |
| `first_try_correct` | `int` | |
| `status` | `text` | `in_progress` · `done` |
| `completed_at` | `timestamptz null` | |

### `chat_threads`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `program` | `text` | |
| `kind` | `text` | `tutor` · `context` · `lesson` |
| `lesson_ref` | `uuid null` | Id `lessons` (bảng Nội dung) |
| `context` | `jsonb` | Ngữ cảnh panel |
| `title` | `text null` | |

### `chat_messages`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `thread_id` | `uuid` | → `chat_threads` |
| `role` | `text` | `user` · `assistant` |
| `content` | `text` | |
| `rating` | `smallint null` | -1 · 0 · 1 |
| `actions`, `suggestions` | `jsonb null` | |
| `status` | `text` | `ok` · `stopped` · `error` · `pending_quota` |

### `tool_runs`

Lần sinh bài mẫu.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `tool` | `text` | Vd `writing-task-2-sample` |
| `input` | `jsonb` | Đề, band, ý |
| `ai_job_id` | `uuid null` | |
| `result` | `jsonb null` | |

## AI kinds

| Sprint | `kind` / việc | Ghi chú |
| --- | --- | --- |
| S6 | `generate_item`: `lookup_word`, `translate_sentences`, `lesson_check`, `sample_writing`, `sample_speaking` | XP mới: `lesson_done` = 30 |
| S7 | `toeic_explain` (`light`) | `why_correct`, `why_wrong`, `memory_tip`, `related[] { term, meaning_vi }` |
| S7 | `toeic_grade_writing` (`grade`) | `items[] { q_no, score, max, criteria { grammar, vocabulary, coherence, task } (0–5), issues[] { quote, fix, why }, improved_version }`, `summary` |
| S7 | `toeic_grade_speaking` (`grade`) | `items[] { q_no, score, max, criteria { pronunciation, delivery, grammar, vocabulary, content }, better_answer }`, `pronunciation_basis`, `summary` |

- Server kẹp `score` trong 0–`max`, tự tính 0–200. Hướng dẫn chấm chứa mô tả mức điểm công khai của ETS.

## Kiểm tra

- `web/src/lib/db/schema.int.test.ts`: user mới có đủ 4 bảng hồ sơ; `minutes_per_day = 300` → lỗi; 2 huy hiệu cùng mã → lỗi; user A không đọc/ghi dòng user B.
- `npm run check:content-refs`: không có `_ref` trỏ tới nội dung không còn.
