# DB — Sprint 3

Thuộc: [Sprint 3](../index.md). Quy tắc chung: [S1 db.md](../../sprint-1/design/db.md).

- Project **Nội dung** ([two-projects.md](../../architecture/two-projects.md)): `words`, `decks`, `deck_words`, `collocations`, `phrasal_verbs`, `ideas`, `grammar_tiers/topics/lessons/exercises`, `dictation_items`. Mọi người đọc, chỉ script nạp nội dung ghi.
- Project **Cá nhân**: còn lại, của từng người (`id`, `user_id`, `created_at` không ghi lại dưới).
- Cột `sort_order int` = thứ tự hiện.

## `user_settings` — thêm cột

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `vocab_mode` | `text` | `recognition` · `production` · `mixed`; mặc định `mixed` |
| `vocab_batch` | `int` | Mặc định `40`; `0` = tất cả |
| `vocab_exercises` | `text[]` | Loại bài tập bật |
| `grammar_explain_lang` | `text` | `vi` · `en`; mặc định `vi` |

## Từ vựng

### `words`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `lemma` | `text` | Từ gốc; unique cùng `pos` |
| `pos` | `text` | Loại từ |
| `cefr` | `text` | A1–C2 |
| `variants` | `text[]` | Biến thể |
| `ngsl_rank` | `int null` | Độ thường gặp |
| `ipa_us`, `ipa_uk` | `text null` | |
| `definition_en`, `example_en`, `meaning_vi` | `text null` | |
| `topic` | `text null` | 1 trong 12 chủ đề |
| `audio_us`, `audio_uk` | `text null` | |
| `is_ready` | `boolean` | Đủ nghĩa để học |
| `source`, `license` | `text` | |
| `tatoeba_id` | `text null` | Câu ví dụ |

### `decks`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `program` | `text` | Unique cùng `slug` |
| `slug`, `title` | `text` | |
| `cefr`, `topic` | `text null` | |
| `sort_order` | `int` | |

### `deck_words`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `deck_id` | `uuid` | → `decks`; unique cùng `word_id` |
| `word_id` | `uuid` | → `words` |
| `sort_order` | `int` | |

### `collocations`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `phrase` | `text` | |
| `topic`, `meaning_vi`, `example`, `cefr` | `text null` | |
| `word_ids` | `uuid[]` | Từ trong cụm |

### `phrasal_verbs`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `phrase`, `verb`, `particle` | `text` | |
| `topic`, `pattern` | `text null` | Mẫu, vd "verb sth out (to sb)" |
| `type` | `text null` | `separable` · `inseparable` · `intransitive` |
| `register` | `text null` | `writing_ok` · `speaking_only` |
| `formal_alt` | `text null` | Từ trang trọng thay thế |
| `band` | `numeric(2,1) null` | |
| `senses` | `jsonb` | `[{definition_en, meaning_vi, example}]` |
| `freq_rank` | `int null` | |

### `ideas`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `topic` | `text` | |
| `side` | `text` | `for` · `against` |
| `claim` | `text` | Luận điểm |
| `reason`, `example`, `explanation_vi` | `text null` | |
| `band` | `numeric(2,1) null` | |
| `use_for` | `text[]` | `w2` · `s3` |
| `collocation_ids` | `uuid[]` | |

### `user_ideas`

Kho ý của tôi.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `idea_ref` | `uuid null` | Id `ideas` bên Nội dung |
| `topic` | `text null` | |
| `text` | `text` | ≤ 600 ký tự |

### `user_words`

Từ người học đã lưu.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `kind` | `text` | `word` · `collocation` · `phrasal` |
| `content_ref` | `uuid null` | Id trong bảng Nội dung tương ứng |
| `custom_text`, `custom_meaning_vi` | `text null` | Từ tự thêm |
| `source` | `text` | `library` · `deck` · `reading` · `listening` · `writing` · `speaking` · `shadowing` · `dictation` · `manual` · `import` · `feedback` · `misses` |
| `source_ref`, `source_title` | `text null` | |
| `contexts` | `text[]` | Câu ngữ cảnh |

### `srs_cards`

2 thẻ / mục (2 hướng).

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `user_word_id` | `uuid` | → `user_words`; unique cùng `direction` |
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

## Ngữ pháp

### `grammar_tiers`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `program` | `text` | Unique cùng `code` |
| `code` | `text` | `a1a2` · `foundation` · `developing` · `advanced` |
| `name_vi`, `name_en` | `text` | |
| `band_label` | `text null` | |
| `sort_order` | `int` | |

### `grammar_topics`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `tier_id` | `uuid` | → `grammar_tiers`; unique cùng `slug` |
| `slug`, `name_en`, `name_vi` | `text` | |
| `description`, `band_chip` | `text null` | |
| `skills` | `text[]` | `w1` · `w2` · `speaking` |
| `sort_order` | `int` | |

### `grammar_lessons`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `topic_id` | `uuid` | → `grammar_topics`; null với bộ tổng hợp |
| `slug`, `name_en`, `name_vi` | `text` | |
| `kind` | `text` | `lesson` · `set` (tổng hợp) |
| `focus` | `text null` | Trọng tâm |
| `content_vi`, `content_en` | `text null` | Markdown |
| `high_band_examples` | `text[]` | |
| `set_lesson_ids` | `uuid[]` | Bài nguồn của bộ tổng hợp |
| `status` | `text` | `ready` · `coming_soon` |
| `sort_order` | `int` | |

### `grammar_exercises`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `lesson_id` | `uuid` | → `grammar_lessons` |
| `sort_order` | `int` | |
| `type` | `text` | `recognition` · `fill` · `correct` · `transform` |
| `prompt` | `text` | |
| `sentence` | `text null` | |
| `options` | `jsonb null` | |
| `answers` | `text[]` | |
| `already_correct` | `boolean` | Câu sửa lỗi vốn đã đúng |
| `explanation_vi`, `explanation_en` | `text null` | |
| `use_in_check` | `boolean` | Dùng cho Tìm lỗ hổng |

### `grammar_progress`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `lesson_ref` | `uuid` | Id `grammar_lessons` bên Nội dung; unique cùng `user_id` |
| `content_version` | `int` | |
| `current_index` | `int` | Câu đang làm |
| `answers` | `jsonb` | Chỉ lựa chọn: `{ "<id bài tập>": "<đáp án>" }` |
| `correct_count` | `int` | |
| `completed_at` | `timestamptz null` | |

### `grammar_mistakes`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `exercise_ref` | `uuid` | Id `grammar_exercises` bên Nội dung; unique cùng `user_id` |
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

## Chính tả

### `dictation_items`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `program`, `title` | `text` | |
| `cefr`, `topic` | `text null` | |
| `audio_url` | `text null` | File trong Storage |
| `sentences` | `jsonb` | `[{text, start_ms, end_ms, blanks, variants, vi}]` |
| `toeic_test` | `text null` | S7 |
| `toeic_part` | `smallint null` | S7 |
| `source`, `license` | `text` | |

### `dictation_attempts`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `item_ref` | `uuid` | Id `dictation_items` bên Nội dung |
| `content_version` | `int` | |
| `mode` | `text` | `full` · `blanks` |
| `current_index` | `int` | |
| `results` | `jsonb` | `[{answers, correct, total, hints, xp}]` |
| `accuracy` | `numeric(5,2) null` | |
| `finished_at` | `timestamptz null` | |
