# DB Nội dung

Thuộc: [Kiến trúc](index.md). Nhóm bảng **Nội dung** trong project Supabase duy nhất (luật chia, cache, tốc độ: [one-project.md](one-project.md)). Bảng Cá nhân: [db-personal.md](db-personal.md).

`(Sn)` = sprint thêm bảng hoặc cột. Migration: `supabase/migrations/` (file `*_content_*`).

## Quy tắc chung

- Mọi người đọc (RLS `select`); chỉ script nạp nội dung ghi (khoá service, chạy trên máy).
- Mọi bảng có `id uuid` PK cố định (ghi trong file seed, nạp lại = upsert), `version int` (mặc định `1`; PK thật là `id` + `version`), `archived_at timestamptz null` (bản cũ / ẩn), `created_at`. Sửa nội dung → tạo bản mới, không sửa đè, không xoá.
- FK thật (`→`) giữa các bảng Nội dung. Bảng Cá nhân trỏ sang đây bằng `<tên>_ref`, chưa phải FK (đổi sang FK để sau).
- `sort_order int` = thứ tự hiện. `source`, `license` = nguồn, giấy phép ([content.md](content.md)).
- Storage: audio (Opus/MP3 64 kbps mono), ảnh; tên file có mã băm; link công khai.

## Danh sách bảng

| Nhóm | Bảng |
| --- | --- |
| Đề thi (S2) | `tests` |
| Từ vựng (S3) | `words` · `word_groups` · `word_roots` · `decks` · `deck_words` · `collocations` · `phrasal_verbs` · `ideas` |
| Ngữ pháp, chính tả (S3) | `grammar_tiers` · `grammar_topics` · `grammar_lessons` · `grammar_exercises` · `dictation_items` |
| Đề Viết, Nói (S4, S7) | `writing_prompts` · `speaking_prompts` · `toeic_speaking_writing_prompts` |
| Luyện tập (S6) | `media` · `media_sentences` · `sounds` · `sound_words` · `pronunciation_units` · `pronunciation_steps` · `pronunciation_items` · `lessons` · `samples` |

Bảng lọc theo `program` (`ielts` · `toeic`): `tests`, `decks`, `dictation_items`, `media`, `lessons`, `samples`, các bảng đề.

## Đề thi

### `tests` (S2)

Dùng chung IELTS/TOEIC qua `program`. 1 đề = 1 dòng, cả đề trong `body` → mở đề 1 truy vấn.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `program` | `text` | `ielts` · `toeic` |
| `skill` | `text` | `listening` · `reading` |
| `module` | `text null` | `academic` · `general` |
| `series` | `text null` | Tên bộ đề |
| `test_no` | `int null` | Test số mấy trong bộ |
| `title` | `text` | |
| `kind` | `text` | `full` · `placement` (S7) |
| `topics` | `text[]` | Chủ đề các phần, để lọc không cần đọc `body` |
| `question_count` | `int` | |
| `asset_paths` | `text[]` | Mọi audio/ảnh của đề → trình duyệt tải trước |
| `source`, `license` | `text null` | |
| `body` | `jsonb` | Cả đề, cấu trúc dưới |

`tests.body`:

```text
body.sections[]                        1 Part (Nghe) hoặc 1 Passage (Đọc); TOEIC: partNumber 1–7
  partNumber, title, topic?            topic: 1 trong 13 chủ đề
  questionFrom, questionTo
  paragraphs?   [{label, text}]        Bài đọc
  audioPath?                           File trong Storage Nội dung
  transcript?   [{speaker, text, start, end}]   TOEIC: lời có nhãn giọng
  images[]
  groups[]                             Nhóm câu cùng dạng, cùng hướng dẫn
    id, sortOrder, type, instructions
    wordLimit?, options?, layout?      layout: khuôn ghi chú / bảng / sơ đồ, chỗ trống `{n}`
    diagnosticLevel?                   (S5) easy · medium · hard; không có = không dùng cho đầu vào
    questions[]
      id, number (1–40), prompt, choices?     TOEIC: 3–4 lựa chọn
      answers[]                        Đáp án + cách viết khác
      selectCount?                     1 hoặc 2
      explanation?                     Vì sao (viết sẵn, không gọi AI)
      evidenceSpan?  {sectionIndex, start, end, text}
      paraphrasePairs? [{question, passage}]
      keywords[], difficulty?
      translationVi?, cefr?, topic?    (S7) TOEIC: giải thích VI, A2/B1/B2
```

- `id` của nhóm và câu cố định giữa các bản đề → `attempts.answers` (Cá nhân) dùng làm khoá.
- Server bỏ `answers`, `explanation`, `evidenceSpan` khỏi `body` ở Chế độ thi; gửi sau khi nộp.

## Từ vựng (S3)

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
| `entry` | `jsonb null` | Mục từ kiểu từ điển (F9): IPA UK/US, nghĩa, ví dụ, collocation, họ từ… Định dạng: [word-groups-format.md](../../../content/seed/vocab/word-groups-format.md). null → thẻ cũ |

### `word_groups` (F9)

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `program` | `text` | Unique cùng `slug` |
| `slug`, `title_en`, `title_vi` | `text` | |
| `cefr`, `topic` | `text` | |
| `sort_order` | `int` | Thứ tự học: A2 → B1 → B2 → C1, xen kẽ chủ đề |
| `word_ids` | `uuid[]` | 6–8 từ → `words` |
| `passage_en`, `passage_vi` | `text` | Đoạn 80–120 từ; từ nhóm đánh dấu `[[dạng\|lemma]]` |
| `contrast` | `jsonb null` | Bảng phân biệt: `{ title_vi, rows: [{ label, note_vi, example_en }] }` (nhóm cũ: mảng `[{ word, note_vi, example_en }]`) |
| `type` | `text null` | v2: `root` · `topic` · `family` · `collocation` · `synonym`; null = nhóm cũ, hiện như chủ đề |
| `hook_vi`, `link_vi` | `text null` | v2: câu hỏi mở đầu; 1–2 câu lý do gom nhóm |
| `diagram` | `jsonb null` | v2: dữ liệu sơ đồ theo `type` (`buckets` · `family` · `verbs` · `scale`); null với `root` |
| `exercises` | `jsonb null` | v2: `{ fill, coll, form, listen, recall, write }`; mỗi bài có `options`, `answer` (chỉ số), `why_vi` |
| `minutes` | `int null` | v2: số phút học ước tính (3–15) |
| `root_slug`, `root_part` | `text null` | Nhóm `root`: gốc từ (→ `word_roots.slug`) và phần, vd `1/2` |
| `source`, `license` | `text` | |

Mục từ (`words.entry`) v2 thêm: `parts` (tách gốc/tiền tố/hậu tố, nghĩa từng phần), `why_vi` (vì sao ra nghĩa), `memo_vi` (chỉ là mẹo nhớ), `core`, `idea_vi`, `scene_vi`, `take_vi`. Chi tiết: [word-groups-format.md](../../../content/seed/vocab/word-groups-format.md).

### `word_roots` (F9 v2)

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `program` | `text` | Unique cùng `slug` |
| `slug` | `text` | Mã gốc, vd `pend`; nhóm `root` trỏ tới bằng `word_groups.root_slug` |
| `form`, `alt` | `text` | Gốc hiển thị (`-pend-`) và dạng khác (`-pens-`, có thể rỗng) |
| `forms` | `text[]` | Chữ viết thường trong từ (`pend`, `pens`) |
| `meaning_vi`, `origin_note_vi` | `text` | Nghĩa gốc; ghi chú nguồn gốc (Latin…) |
| `cefr` | `text` | Cấp bắt đầu hữu ích |
| `sort_order` | `int` | |
| `word_ids` | `uuid[]` | Bảng từ tổng quan, theo thứ tự hiển thị → `words` |
| `affixes` | `jsonb` | `[{ text, gloss_vi }]` tiền tố/hậu tố dùng trong bảng |
| `source`, `license` | `text` | |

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

## Ngữ pháp, chính tả (S3)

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
| `tier_id` | `uuid null` | → `grammar_tiers`; tầng của bộ tổng hợp |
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

### `dictation_items`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `program`, `title` | `text` | |
| `title_vi` | `text null` | Tên tiếng Việt |
| `cefr`, `topic` | `text null` | |
| `audio_url` | `text null` | File trong Storage |
| `sentences` | `jsonb` | `[{text, start_ms, end_ms, blanks, variants, vi}]` |
| `toeic_test` | `text null` | (S7) |
| `toeic_part` | `smallint null` | (S7) |
| `source`, `license` | `text` | |

## Đề Viết, Nói

### `writing_prompts` (S4)

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `program` | `text` | |
| `test_id` | `uuid null` | → `tests` |
| `task` | `text` | `1` · `2` |
| `variant` | `text null` | `academic` · `general` |
| `type` | `text` | 1 trong 12 dạng |
| `topic` | `text null` | |
| `prompt_text` | `text` | Đề |
| `chart` | `jsonb null` | Biểu đồ |
| `image_path`, `image_alt` | `text null` | Map / Process |
| `min_words`, `minutes` | `int null` | |
| `sample_answer` | `text null` | Bài mẫu band 9 |
| `source`, `license` | `text` | |

### `speaking_prompts` (S4)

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

### `toeic_speaking_writing_prompts` (S7)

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

## Luyện tập (S6)

### `media`

Bài nghe shadowing của thư viện chung. Bài người dùng tự tải lên: `user_media` (Cá nhân).

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `program` | `text` | |
| `kind` | `text` | `news` · `conversation` · `story` · `lesson` · `pronunciation` · `speaking_mock` |
| `part` | `smallint null` | Speaking mẫu |
| `title` | `text` | |
| `series`, `cefr` | `text null` | |
| `duration_s` | `int null` | |
| `audio_path`, `image_url` | `text null` | |
| `source` | `text` | `voa` · `original` |
| `license` | `text` | |
| `attribution`, `source_url` | `text null` | Ghi nguồn |
| `status` | `text` | `processing` · `ready` · `failed` |
| `published_at` | `timestamptz null` | |

### `media_sentences`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `media_id` | `uuid` | → `media` |
| `sentence_index` | `int` | Câu số mấy |
| `start_ms`, `end_ms` | `int` | |
| `text` | `text` | |
| `words` | `jsonb null` | `[{ word, startMs, endMs }]` |
| `ipa`, `translation_vi` | `text null` | |

### `sounds`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `ipa` | `text` | |
| `family` | `text` | `consonant` · `vowel` · `diphthong` |
| `sort_order` | `int` | 1–42 |
| `video_url` | `text null` | YouTube — ngoại lệ gọi ra ngoài (video không vừa Storage Free) |
| `video_duration_s` | `int null` | |
| `tip_vi` | `text null` | Mẹo khẩu hình |
| `minimal_pairs` | `jsonb` | 4 cặp `[a, b]` |
| `audio_path` | `text null` | |

### `sound_words`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `sound_id` | `uuid` | → `sounds` |
| `word`, `ipa` | `text` | |
| `audio_path` | `text null` | |
| `sort_order` | `int` | 1–10 |

### `pronunciation_units`, `pronunciation_steps`, `pronunciation_items` (F8)

Nạp từ `content/pronunciation/units/unit-<n>.json` bằng `content/scripts/seed-pronunciation.mjs`; định dạng ở [content.md](content.md#lộ-trình-phát-âm-f8).

| Bảng | Cột chính |
| --- | --- |
| `pronunciation_units` | `unit_no` 0–7 · `name_vi` · `name_en` |
| `pronunciation_steps` | `unit_id` · `unit_no` · `step_no` · `code` (`s0-1`) · `kind` learn / review / check · `title_vi` · `title_en` · `minutes` · `cards jsonb` (ví dụ có `audio_path`) · `item_types` · `item_count` |
| `pronunciation_items` | `step_id` · `step_code` · `position` · `type` (13 dạng) · `body jsonb` (cả đáp án; API bỏ đáp án trước khi gửi) · `audio_path` |

### `lessons`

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

### `samples`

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
| `media_id` | `uuid null` | → `media` |
| `source`, `license` | `text` | |

## Dữ liệu mẫu (seed)

| Sprint | Nội dung |
| --- | --- |
| S2 | Claude viết (`source = 'original'`): Listening 2 đề, Reading Academic 2 đề, Reading General 1 đề. Đủ 10 dạng L, 14 dạng R. Mỗi câu có đáp án, Vì sao, đoạn chứa đáp án, từ khoá; ≥ 50% câu có cặp paraphrase. 2 bộ đề để thử Chế độ thi L+R |
| S4 | Viết: ≥ 1 đề mỗi dạng (12), ≥ 6 đề đầy đủ Academic + 2 đề thư GT. Nói: ≥ 6 đề đủ 3 part, 5 loại cue card, 8 dạng P3. Impromptu: ≥ 5 chủ đề mỗi part, có bộ công cụ. 2 kết quả mẫu `content/seed/feedback-samples.json` |
| S5 | ≥ 2 testlet mỗi mức × kỹ năng (≥ 12 nhóm câu). 1 đề Task 2 + 1 bộ Nói đầu vào. Mẹo theo tầng: 4 tầng × 3 câu |
| S6 | ~20 bài VOA (5 loại, A2–B2). 42 âm đủ IPA, nhóm, mẹo, 4 cặp từ, video nếu có; mỗi âm 10 từ từ CMUdict. 6 bài học đủ (1 bài / tab, 3–4 phần, ≥ 2 bài tập / phần, có `dictation` và `open`; đủ 119 bài ở S8). 18 bài mẫu (3 × 6 loại; đủ ở S8) |
| S7 | 1 đề Nghe & Đọc 200 câu (Đề 01), giọng trình duyệt; 6 ảnh Part 1. 1 bài đánh giá 25 câu. 1 đề Nói & Viết 19 câu (5 ảnh Q1–5 Viết, 2 ảnh Q3–4 Nói). Ảnh: VOA (bỏ ảnh AP/Reuters/AFP) hoặc Wikimedia CC0/CC BY, ghi nguồn. Khoá học: 1 bài Chiến lược + 1 bài Luyện tập mỗi kỹ năng. Ngữ pháp: 15 chủ đề, 3 có bài. Từ vựng: 2 bộ × 20 từ. 5 mẹo mỗi Part |
