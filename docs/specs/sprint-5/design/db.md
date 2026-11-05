# DB — Sprint 5

Thuộc: [Sprint 5](../index.md). Quy tắc chung: [S1 db.md](../../sprint-1/design/db.md). Migration: `<ts>_plan.sql`.

- Mọi bảng S5 thuộc project **Cá nhân**, của từng người. `id`, `user_id`, `created_at` không ghi lại dưới.
- Dùng lại: `attempts` (`mode = 'diagnostic'`), `feedback`, `srs_cards`, `review_logs`, `collocations`, `xp_events`, `streaks`, `notifications`.

## Thêm cột

| Bảng | Cột | Kiểu | Ghi chú |
| --- | --- | --- | --- |
| `ielts_profiles` | `plan_start_date` | `date null` | Thứ Hai của tuần 1 |
| `ielts_profiles` | `milestone_ext` | `int[]` | Số tuần kéo dài mỗi mốc; mặc định `{0,0,0,0}` |
| `user_settings` | `browser_notify` | `boolean` | Mặc định `true` |
| `tests.body` (Nội dung) | `groups[].diagnosticLevel` | — | `easy` · `medium` · `hard`; không có = không dùng cho đầu vào |
| `writing_submissions`, `speaking_submissions` | `origin` | `text` | `practice` · `exam` · `diagnostic` · `milestone` · `tool`; mặc định `practice` |

## `plans`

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

## `plan_items`

1 việc trong ngày.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `plan_id` | `uuid` | → `plans` |
| `day` | `date` | |
| `kind` | `text` | `vocab_review` · `vocab_new` · `grammar` · `grammar_check` · `error_log` · `reading` · `listening` · `writing_t1` · `writing_t2` · `speaking` · `shadowing` · `pronunciation` · `dictation` · `rewrite` · `weekly_check` · `milestone_check` · `warmup` |
| `skill` | `text` | |
| `question_type` | `text null` | Dạng đề |
| `content_type`, `content_ref` | `text null`, `uuid null` | Bài cụ thể bên Nội dung; null tới khi đến ngày |
| `title` | `text` | |
| `minutes` | `int` | |
| `optional` | `boolean` | Tuỳ chọn |
| `makeup` | `boolean` | Làm bù |
| `position` | `int` | Thứ tự |
| `status` | `text` | `pending` · `done` · `skipped` |
| `done_at` | `timestamptz null` | |

## `mastery`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `group` | `text` | `wt2` · `wt1` · `sp2` |
| `task_type` | `text` | Dạng đề |
| `band` | `numeric(2,1)` | Band vòng; unique cùng `user_id`, `group`, `task_type` |
| `passes` | `int` | 0–2 |
| `mastered_at` | `timestamptz null` | |

## Dữ liệu mẫu

- ≥ 2 testlet mỗi mức × kỹ năng (≥ 12 nhóm câu).
- 1 đề Task 2 + 1 bộ Nói đầu vào.
- Mẹo theo tầng: 4 tầng × 3 câu.
