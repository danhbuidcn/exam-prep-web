# DB — Sprint 4

Thuộc: [Sprint 4](../index.md). Quy tắc chung: [S1 db.md](../../sprint-1/design/db.md).

- Project **Nội dung**: `writing_prompts`, `speaking_prompts` (chỉ script nạp nội dung ghi). Project **Cá nhân**: còn lại, của từng người. Xem [two-projects.md](../../architecture/two-projects.md).
- `id`, `user_id`, `created_at` không ghi lại dưới.
- Storage project Cá nhân: bucket `speaking-audio` (riêng tư), file `<user_id>/<attempt_id>/<answer_index>.webm`.

## `attempts` — sửa

- `mode` thêm `impromptu`. `band` ghi band Viết/Nói của lượt.

## `writing_prompts`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `program` | `text` | |
| `test_id` | `uuid null` | → `tests` |
| `task` | `text` | `1` · `2` |
| `variant` | `text null` | `academic` · `general` |
| `type` | `text` | 1 trong 12 dạng |
| `topic` | `text null` | |
| `prompt_text` | `text` | Đề |
| `chart` | `jsonb null` | Biểu đồ ([F2](../F2-writing.md)) |
| `image_path`, `image_alt` | `text null` | Map / Process |
| `min_words`, `minutes` | `int null` | |
| `sample_answer` | `text null` | Bài mẫu band 9 |
| `source`, `license` | `text` | |

## `speaking_prompts`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `program` | `text` | |
| `test_id` | `uuid null` | → `tests` |
| `part` | `smallint` | 1–3 |
| `topic`, `category` | `text null` | |
| `examiner_intro` | `text null` | Lời giám khảo |
| `questions` | `jsonb` | `[{ text, type?, audio_path? }]` |
| `cue_card` | `jsonb null` | `{ title, bullets[4] }` |
| `impromptu` | `boolean` | Dùng cho Impromptu |
| `toolkit` | `jsonb null` | `{ phrases[], framework { name, steps[], when }, linkers[], openers[] }` |
| `source`, `license` | `text` | |

## `writing_submissions`

1 dòng / task.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `attempt_id` | `uuid null` | → `attempts` |
| `prompt_ref` | `uuid null` | Id `writing_prompts` bên Nội dung |
| `toeic_prompt_ref` | `uuid null` | S7, id `toeic_speaking_writing_prompts`; đúng 1 trong 2 cột đề có giá trị |
| `content_version` | `int` | |
| `task` | `text null` | |
| `text` | `text` | Bài viết |
| `word_count` | `int` | |
| `status` | `text` | `draft` · `submitted` · `too_short` · `grading` · `graded` · `failed` |
| `time_spent_seconds` | `int null` | |
| `submitted_at` | `timestamptz null` | |
| `ai_job_id` | `uuid null` | → `ai_jobs` |
| `origin` | `text` | `practice` · `exam` · `diagnostic` · `milestone` · `tool`; mặc định `practice` (S5–S6) |

## `speaking_submissions`

1 dòng / câu trả lời.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `attempt_id` | `uuid null` | → `attempts` |
| `prompt_ref` | `uuid null` | Id `speaking_prompts` bên Nội dung |
| `toeic_prompt_ref` | `uuid null` | S7 |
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
| `origin` | `text` | Như `writing_submissions` |

## `feedback`

Kết quả chấm.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `skill` | `text` | `writing` · `speaking` |
| `kind` | `text` | Loại job |
| `writing_submission_id` | `uuid null` | |
| `attempt_id` | `uuid null` | |
| `ai_job_id` | `uuid null` | |
| `overall` | `numeric(2,1) null` | |
| `result` | `jsonb` | [ai-result.md](ai-result.md) |
| `lang` | `text` | |

## `rewrite_attempts`

Lần tự sửa câu ([F6](../F6-rewrite.md)).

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

## `writing_speaking_mistakes`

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

## Dữ liệu mẫu

- Viết: ≥ 1 đề mỗi dạng (12), gom ≥ 6 đề đầy đủ Academic + 2 đề thư GT.
- Nói: ≥ 6 đề đủ 3 part, phủ 5 loại cue card và 8 dạng P3.
- Impromptu: ≥ 5 chủ đề mỗi part, có bộ công cụ.
- 2 kết quả mẫu: `content/seed/feedback-samples.json`.
