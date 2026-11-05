# DB — Sprint 2

Thuộc: [Sprint 2](../index.md). Quy tắc chung: [S1 db.md](../../sprint-1/design/db.md).

- Bảng đề (`tests` … `questions`): dùng chung, mọi người đọc được, chỉ server ghi. Dùng chung IELTS/TOEIC qua cột `program`.
- Bảng lượt làm (`attempts` …): của từng người.

## `tests`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `program` | `text` | `ielts` · `toeic` |
| `skill` | `text` | `listening` · `reading` |
| `module` | `text null` | `academic` · `general` |
| `series` | `text null` | Tên bộ đề |
| `test_no` | `int null` | Test số mấy trong bộ |
| `title` | `text` | |
| `kind` | `text` | `full` · `placement` (S7) |
| `source`, `license` | `text null` | Nguồn, giấy phép |

## `test_sections`

1 Part (L) hoặc 1 Passage (R).

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `test_id` | `uuid` | → `tests` |
| `part_no` | `smallint` | |
| `title` | `text` | |
| `topic` | `text null` | 1 trong 13 chủ đề ([F1](../F1-mock-test-hub.md)) |
| `q_from`, `q_to` | `int null` | Câu từ … đến |
| `paragraphs` | `jsonb null` | Bài đọc `[{label, text}]` |
| `audio_path` | `text null` | File trong Storage |
| `transcript` | `jsonb null` | Lời thoại `[{speaker, text, start, end}]` |
| `images` | `text[]` | |

## `question_groups`

Nhóm câu cùng dạng, cùng hướng dẫn.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `section_id` | `uuid` | → `test_sections` |
| `sort_order` | `int` | |
| `type` | `text` | Mã dạng câu |
| `instructions` | `text` | |
| `word_limit` | `int null` | Giới hạn số từ |
| `options` | `jsonb null` | Lựa chọn / danh sách tiêu đề |
| `layout` | `jsonb null` | Khuôn ghi chú / bảng / sơ đồ, chỗ trống ghi `{n}` |
| `diag_level` | `text null` | `easy` · `medium` · `hard` (S5) |

## `questions`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `group_id` | `uuid` | → `question_groups` |
| `number` | `int` | 1–40 |
| `prompt` | `text` | |
| `choices` | `jsonb null` | |
| `answers` | `text[]` | Đáp án + cách viết khác |
| `select_count` | `smallint null` | 1 hoặc 2 |
| `explanation` | `text null` | Vì sao |
| `evidence_span` | `jsonb null` | Đoạn chứa đáp án `{section_id, start, end, text}` |
| `paraphrase_pairs` | `jsonb null` | `[{question, passage}]` |
| `keywords` | `text[]` | |
| `difficulty` | `text null` | |
| `translation_vi`, `cefr`, `topic` | `text null` | TOEIC (S7) |

## `attempts`

1 lượt làm bài.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id`, `user_id` | `uuid` | |
| `program` | `text` | |
| `test_id` | `uuid null` | → `tests` |
| `parent_id` | `uuid null` | Lượt Chế độ thi chứa lượt này |
| `mode` | `text` | `practice` · `drill` · `exam` · `diagnostic` |
| `parts` | `int[]` | Phần đã chọn |
| `feedback_mode` | `text null` | `instant` · `end` |
| `status` | `text` | `in_progress` · `submitted` |
| `started_at`, `deadline_at`, `submitted_at` | `timestamptz` | `deadline_at`, `submitted_at` có thể null |
| `elapsed_sec` | `int null` | |
| `raw_score`, `max_score` | `numeric null` | |
| `band` | `numeric(2,1) null` | |
| `band_is_floor` | `boolean` | Điểm rơi vào sàn |
| `band_pending` | `boolean` | Đã xem đáp án trong 24 giờ |
| `notes` | `text null` | Ghi chú của người học |
| `ui_state` | `jsonb` | Tô sáng, cờ, Part đang mở |
| `sections` | `text[]` | Lượt Chế độ thi: các kỹ năng |
| `current_section` | `int null` | Lượt Chế độ thi: phần đang làm |
| `overall_band` | `numeric(2,1) null` | Lượt Chế độ thi |
| `section_deadlines`, `scaled_score` | `jsonb null` | TOEIC (S7) |
| `is_review` | `boolean` | Lượt ôn lại (S7) |

- Mỗi người, mỗi đề, mỗi chế độ: tối đa 1 lượt `in_progress`.

## `attempt_answers`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `attempt_id` | `uuid` | → `attempts`; unique cùng `question_id` |
| `question_id` | `uuid` | → `questions` |
| `value` | `jsonb null` | Đáp án đã nhập |
| `is_correct` | `boolean null` | |
| `flagged` | `boolean` | Gắn cờ |
| `checked_at` | `timestamptz null` | Lúc bấm Kiểm tra |

## `error_log`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id`, `user_id` | `uuid` | |
| `attempt_id`, `question_id` | `uuid` | unique cặp này |
| `skill` | `text` | |
| `qtype` | `text` | Dạng câu |
| `user_answer` | `text null` | |
| `reason` | `text` | `paraphrase` · `trap` · `vocab` · `time` |
| `reason_source` | `text` | `auto` · `user` |

## Dữ liệu mẫu

- Claude viết (`source = 'original'`): Listening 2 đề, Reading Academic 2 đề, Reading General 1 đề.
- Đủ 10 dạng L và 14 dạng R. Mỗi câu có đáp án, Vì sao, đoạn chứa đáp án, từ khoá; ≥ 50% câu có cặp paraphrase.
- 2 bộ đề để thử Chế độ thi L+R.
