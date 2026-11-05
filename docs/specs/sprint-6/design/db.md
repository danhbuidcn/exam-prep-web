# DB — Sprint 6

Thuộc: [Sprint 6](../index.md). Quy tắc chung: [S1 db.md](../../sprint-1/design/db.md). Migration: `<ts>_s6_practice_tutor.sql`.

- Dùng chung (mọi người đọc, chỉ server ghi): `sounds`, `sound_words`, `lessons`, `samples`, `media` có `user_id` null.
- Còn lại: của từng người. `id`, `user_id`, `created_at` không ghi lại dưới.
- XP mới: `lesson_done` = 30. AI mới (`generate_item`): `lookup_word`, `translate_sentences`, `lesson_check`, `sample_writing`, `sample_speaking`.

## `media`

Bài nghe shadowing.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `user_id` | `uuid null` | null = thư viện chung; có = bài người dùng tải lên |
| `program` | `text` | |
| `kind` | `text` | `news` · `conversation` · `story` · `lesson` · `pronunciation` · `speaking_mock` · `user` |
| `part` | `smallint null` | Speaking mẫu |
| `title` | `text` | |
| `series`, `cefr` | `text null` | |
| `duration_s` | `int null` | |
| `audio_path`, `image_url` | `text null` | |
| `source` | `text` | `voa` · `original` · `user` |
| `license` | `text` | |
| `attribution`, `source_url` | `text null` | Ghi nguồn |
| `status` | `text` | `processing` · `ready` · `failed` |
| `published_at` | `timestamptz null` | |

## `media_sentences`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `media_id` | `uuid` | → `media` |
| `idx` | `int` | Câu số mấy |
| `start_ms`, `end_ms` | `int` | |
| `text` | `text` | |
| `words` | `jsonb null` | `[{ w, start_ms, end_ms }]` |
| `ipa`, `translation_vi` | `text null` | |

## `media_saves`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `media_id` | `uuid` | Unique cùng `user_id` |

## `shadow_attempts`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `media_id` | `uuid` | |
| `sentence_id` | `uuid null` | |
| `transcript` | `text null` | Lời người học nói |
| `result` | `jsonb` | `[{ w, status }]` |
| `score` | `int null` | 0–100 |

## `sounds`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `ipa` | `text` | |
| `family` | `text` | `consonant` · `vowel` · `diphthong` |
| `sort_order` | `int` | 1–42 |
| `video_url` | `text null` | YouTube |
| `video_duration_s` | `int null` | |
| `tip_vi` | `text null` | Mẹo khẩu hình |
| `minimal_pairs` | `jsonb` | 4 cặp `[a, b]` |
| `audio_path` | `text null` | |

## `sound_words`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `sound_id` | `uuid` | → `sounds` |
| `word`, `ipa` | `text` | |
| `audio_path` | `text null` | |
| `sort_order` | `int` | 1–10 |

## `pron_attempts`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `sound_id` | `uuid` | |
| `results` | `jsonb` | `[{ word, ok, score, note }]` |
| `score` | `int null` | 0–100 |

## `lessons`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `program` | `text` | |
| `code` | `text` | Unique cùng `program` |
| `tab` | `text` | `wt2` · `wt1a` · `wt1g` · `speaking` · `reading` · `listening` |
| `title` | `text` | |
| `description`, `tag`, `criterion` | `text null` | |
| `level` | `text` | `foundation` · `advanced` |
| `minutes`, `sort_order` | `int` | |
| `content` | `jsonb` | Mục tiêu + phần + bước |

## `lesson_progress`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `lesson_id` | `uuid` | Unique cùng `user_id` |
| `section_idx`, `step_idx` | `int` | Đang ở đâu |
| `answers` | `jsonb` | |
| `first_try_correct` | `int` | |
| `status` | `text` | `in_progress` · `done` |
| `completed_at` | `timestamptz null` | |

## `chat_threads`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `program` | `text` | |
| `kind` | `text` | `tutor` · `context` · `lesson` |
| `lesson_id` | `uuid null` | |
| `context` | `jsonb` | Ngữ cảnh panel |
| `title` | `text null` | |

## `chat_messages`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `thread_id` | `uuid` | → `chat_threads` |
| `role` | `text` | `user` · `assistant` |
| `content` | `text` | |
| `rating` | `smallint null` | -1 · 0 · 1 |
| `actions`, `suggestions` | `jsonb null` | |
| `status` | `text` | `ok` · `stopped` · `error` · `pending_quota` |

## `tool_runs`

Lần sinh bài mẫu.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `tool` | `text` | vd `writing-task-2-sample` |
| `input` | `jsonb` | Đề, band, ý |
| `ai_job_id` | `uuid null` | |
| `result` | `jsonb null` | |

## `samples`

Bài mẫu band 9.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `program` | `text` | |
| `kind` | `text` | `wt2` · `wt1a` · `wt1g` · `sp1` · `sp2` · `sp3` |
| `slug` | `text` | Unique cùng `program` |
| `title` | `text` | |
| `keywords` | `text[]` | |
| `prompt`, `answer` | `jsonb` | |
| `word_count` | `int null` | |
| `why` | `jsonb null` | 4 tiêu chí |
| `phrases` | `jsonb null` | 6 cụm |
| `faq` | `jsonb null` | |
| `media_id` | `uuid null` | Bài nghe shadowing |
| `source`, `license` | `text` | |

## Dữ liệu mẫu

- ~20 bài VOA (5 loại, A2–B2).
- 42 âm đủ IPA, nhóm, mẹo, 4 cặp từ, video nếu có; mỗi âm 10 từ từ CMUdict.
- 6 bài học đủ (1 bài / tab, 3–4 phần, ≥ 2 bài tập / phần, có `dictation` và `open`). Đủ 119 bài ở S8.
- 18 bài mẫu (3 × 6 loại). Đủ ở S8.
