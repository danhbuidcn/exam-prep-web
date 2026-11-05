# DB — Sprint 7

Thuộc: [Sprint 7](../index.md). Quy tắc chung: [S1 db.md](../../sprint-1/design/db.md). Migration: `<ts>_toeic.sql`.

- `toeic_speaking_writing_prompts`: project **Nội dung**, chỉ script nạp nội dung ghi. `toeic_profiles`: project **Cá nhân**.
- `id`, `user_id`, `created_at` không ghi lại dưới.

## `toeic_profiles` — thêm cột

Bảng có từ S1 (`user_id`, `target_score`, `exam_date`). S7 thêm:

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `purpose` | `text null` | `job` · `graduation` · `promotion` · `study_abroad` · `self` |
| `scope` | `text null` | `lr` · `sw` · `both` |
| `level` | `text null` | `beginner` · `intermediate` · `advanced` · `unsure` |
| `recent_score` | `int null` | 10–990 |
| `minutes_per_day` | `int` | 10–240; mặc định `30` |
| `days_per_week` | `int` | 3–7; mặc định `5` |
| `placement_attempt_id` | `uuid null` | → `attempts`, lượt bài đánh giá |
| `skip_day_used_on` | `date null` | Ngày đã dùng "Nghỉ hôm nay" |
| `onboarded_at` | `timestamptz null` | Xong khảo sát TOEIC |

## `toeic_speaking_writing_prompts`

Đề Nói & Viết.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `test_id` | `uuid null` | → `tests` |
| `skill` | `text` | `writing` · `speaking` |
| `question_number` | `int` | 1–11 |
| `type` | `text` | `q1_5` · `q6_7` · `q8` · `q1_2` · `q3_4` · `q5_7` · `q8_10` · `q11` |
| `body` | `text` | Đoạn văn / email / câu hỏi |
| `image_path` | `text null` | |
| `required_words` | `text[]` | Q1–5 |
| `info_table` | `jsonb null` | Q8–10 |
| `prepare_seconds`, `response_seconds` | `int` | |
| `max_score` | `int null` | |
| `tips_md`, `sample_answer` | `text null` | |
| `source`, `license` | `text` | |

## Bảng có sẵn — dùng cho TOEIC

- `tests`: `program = 'toeic'`, `kind` `full` · `placement`.
- `tests.body.sections`: `partNumber` 1–7, audio, ảnh, lời có nhãn giọng.
- `tests.body…questions`: 3–4 lựa chọn, giải thích VI, `translation_vi`, `cefr` A2/B1/B2, `topic`.
- `attempts`: `notes`, `section_deadlines`, `scaled_score` (`{ l, r, total, estimated: true }` hoặc `{ s, w }`), `is_review` (lượt ôn lại).
- `writing_submissions`, `speaking_submissions`: `toeic_prompt_ref`; đúng 1 trong 2 cột đề có giá trị.
- `plans`, `plan_items`, `lessons`, `decks`, `dictation_items`, `media`, `chat_threads`: lọc theo `program`.

## AI mới

| `kind` | Model | Kết quả |
| --- | --- | --- |
| `toeic_explain` | `light` | `why_correct`, `why_wrong`, `memory_tip`, `related[] { term, meaning_vi }` |
| `toeic_grade_writing` | `grade` | `items[] { q_no, score, max, criteria { grammar, vocabulary, coherence, task } (0–5), issues[] { quote, fix, why }, improved_version }`, `summary` |
| `toeic_grade_speaking` | `grade` | `items[] { q_no, score, max, criteria { pronunciation, delivery, grammar, vocabulary, content }, better_answer }`, `pronunciation_basis`, `summary` |

- Server kẹp `score` trong 0–`max`, tự tính 0–200. Hướng dẫn chấm chứa mô tả mức điểm công khai của ETS.

## Dữ liệu mẫu

- 1 đề Nghe & Đọc 200 câu (Đề 01), giọng trình duyệt; 6 ảnh Part 1.
- 1 bài đánh giá 25 câu.
- 1 đề Nói & Viết 19 câu (5 ảnh Q1–5 Viết, 2 ảnh Q3–4 Nói).
- Ảnh: VOA (bỏ ảnh AP/Reuters/AFP) hoặc Wikimedia CC0/CC BY, ghi nguồn.
- Khoá học: 1 bài Chiến lược + 1 bài Luyện tập mỗi kỹ năng. Ngữ pháp: 15 chủ đề, 3 có bài. Từ vựng: 2 bộ × 20 từ. 5 mẹo mỗi Part.
