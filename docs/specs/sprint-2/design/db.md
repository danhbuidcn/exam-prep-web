# DB — Sprint 2

Thuộc: [Sprint 2](../index.md). Quy tắc chung: [S1 db.md](../../sprint-1/design/db.md). 2 project: [two-projects.md](../../architecture/two-projects.md).

- `tests` → project **Nội dung**: dùng chung IELTS/TOEIC qua cột `program`. 1 đề = 1 dòng, cả đề trong `body` → mở đề 1 truy vấn.
- `attempts` → project **Cá nhân**: chỉ lưu đáp án đã chọn + điểm.
- Bỏ so với thiết kế cũ: `test_sections`, `question_groups`, `questions` (gộp vào `tests.body`); `attempt_answers` (gộp vào `attempts.answers`); `error_log` (tính lại từ `answers` + đề).

## `tests` (Nội dung)

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `uuid` PK | Cố định, ghi trong file seed |
| `version` | `int` | Mặc định `1`; sửa đề → bản mới; PK thật là (`id`, `version`) |
| `archived_at` | `timestamptz null` | Bản cũ / đề ẩn |
| `program` | `text` | `ielts` · `toeic` |
| `skill` | `text` | `listening` · `reading` |
| `module` | `text null` | `academic` · `general` |
| `series` | `text null` | Tên bộ đề |
| `test_no` | `int null` | Test số mấy trong bộ |
| `title` | `text` | |
| `kind` | `text` | `full` · `placement` (S7) |
| `topics` | `text[]` | Chủ đề các phần, để lọc ở [F1](../F1-mock-test-hub.md) không cần đọc `body` |
| `question_count` | `int` | |
| `asset_paths` | `text[]` | Mọi audio/ảnh của đề → trình duyệt tải trước |
| `source`, `license` | `text null` | Nguồn, giấy phép |
| `body` | `jsonb` | Cả đề, cấu trúc dưới |

### `tests.body`

```text
body.sections[]                        1 Part (Nghe) hoặc 1 Passage (Đọc)
  partNumber, title, topic?            topic: 1 trong 13 chủ đề (F1)
  questionFrom, questionTo
  paragraphs?   [{label, text}]        Bài đọc
  audioPath?                           File trong Storage Nội dung
  transcript?   [{speaker, text, start, end}]
  images[]
  groups[]                             Nhóm câu cùng dạng, cùng hướng dẫn
    id, sortOrder, type, instructions
    wordLimit?, options?, layout?      layout: khuôn ghi chú / bảng / sơ đồ, chỗ trống `{n}`
    diagnosticLevel?                   easy · medium · hard (S5)
    questions[]
      id, number (1–40), prompt, choices?
      answers[]                        Đáp án + cách viết khác
      selectCount?                     1 hoặc 2
      explanation?                     Vì sao (viết sẵn, không gọi AI)
      evidenceSpan?  {sectionIndex, start, end, text}
      paraphrasePairs? [{question, passage}]
      keywords[], difficulty?
      translationVi?, cefr?, topic?    TOEIC (S7)
```

- `id` của nhóm và câu cố định giữa các bản đề → `attempts.answers` dùng làm khoá.
- Server bỏ `answers`, `explanation`, `evidenceSpan` khỏi `body` trước khi gửi xuống ở Chế độ thi; gửi sau khi nộp.

## `attempts` (Cá nhân)

1 lượt làm bài.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id`, `user_id` | `uuid` | |
| `program` | `text` | |
| `test_ref` | `uuid null` | Id đề bên Nội dung (không phải FK) |
| `content_version` | `int null` | Bản đề lúc làm |
| `parent_id` | `uuid null` | → `attempts`; lượt Chế độ thi chứa lượt này |
| `mode` | `text` | `practice` · `drill` · `exam` · `diagnostic` |
| `parts` | `int[]` | Phần đã chọn |
| `feedback_mode` | `text null` | `instant` · `end` |
| `status` | `text` | `in_progress` · `submitted` |
| `answers` | `jsonb` | `{ "<id câu>": { "value": "B", "flagged": true, "reason": "trap" } }`; `reason` chỉ có khi người học tự đổi lý do sai ([F7](../F7-error-log.md)) |
| `started_at`, `deadline_at`, `submitted_at` | `timestamptz` | `deadline_at`, `submitted_at` có thể null |
| `elapsed_seconds` | `int null` | |
| `raw_score`, `max_score` | `numeric null` | Lưu khi nộp, để thống kê nhanh |
| `band` | `numeric(2,1) null` | |
| `band_is_floor` | `boolean` | Điểm rơi vào sàn |
| `band_pending` | `boolean` | Đã xem đáp án trong 24 giờ |
| `notes` | `text null` | Ghi chú của người học |
| `sections` | `text[]` | Lượt Chế độ thi: các kỹ năng |
| `current_section` | `int null` | Lượt Chế độ thi: phần đang làm |
| `overall_band` | `numeric(2,1) null` | Lượt Chế độ thi |
| `section_deadlines`, `scaled_score` | `jsonb null` | TOEIC (S7) |
| `is_review` | `boolean` | Lượt ôn lại (S7) |

- Mỗi người, mỗi đề, mỗi chế độ: tối đa 1 lượt `in_progress`.
- Trong lúc làm, `answers` chỉ ở `localStorage`. Ghi DB: lúc nộp (1 request). Lượt `in_progress` chỉ ghi khi bắt đầu và khi rời trang (để làm tiếp trên máy khác).
- Tô sáng, Part đang mở: chỉ ở `localStorage`.
- Nhật ký lỗi ([F7](../F7-error-log.md)): đọc `attempts` 30 ngày + đề trong cache → câu sai, lý do tự gán. Không có bảng riêng.

## Dữ liệu mẫu

- Claude viết (`source = 'original'`): Listening 2 đề, Reading Academic 2 đề, Reading General 1 đề.
- Đủ 10 dạng L và 14 dạng R. Mỗi câu có đáp án, Vì sao, đoạn chứa đáp án, từ khoá; ≥ 50% câu có cặp paraphrase.
- 2 bộ đề để thử Chế độ thi L+R.
