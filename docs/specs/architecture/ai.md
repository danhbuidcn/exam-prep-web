# Lớp AI

Thuộc: [Kiến trúc](index.md). Code: `web/src/lib/ai/`. Task: [S1 F4](../sprint-1/F4-ai-layer.md).

## Nguyên tắc

- Gemini free tier, **giới hạn không công bố** → thiết kế cho 20–100 lượt/ngày, có bộ đếm, cache, hàng chờ.
- Bài nộp luôn **lưu trước, chấm sau**; hết lượt không mất bài.
- Khoá `GEMINI_API_KEY` chỉ ở server; thiếu khoá → app vẫn chạy, hiện "Chưa cấu hình AI", job nằm `pending`.
- Mọi kết quả theo JSON schema cố định, kiểm bằng zod; sai schema = lỗi `invalid_json`, thử lại.

## `AiProvider`

```text
interface AiProvider
  name: string
  generateJson<T>({ model: 'grade'|'light', system, prompt, schema }) → T
  chat({ system, messages[] }) → AsyncIterable<string>
getProvider() → GeminiProvider | null   (null khi không có GEMINI_API_KEY)
```

| Cài đặt | Dùng khi |
| --- | --- |
| `GeminiProvider` (`@google/genai`, `responseMimeType: application/json`) | Chạy thật; HTTP 429 → `AiError('quota')`, mạng → `network` |
| `FakeProvider` | Test |

- Model: `grade` = `GEMINI_MODEL_GRADE` (`gemini-3.8-flash`, chấm Viết/Nói) · `light` = `GEMINI_MODEL_LIGHT` (`gemini-3.5-flash-lite`, giải thích, sinh câu). ID đọc từ env, không hardcode.

## Hàng chờ `ai_jobs`

```text
enqueue(kind, input)
  ├─ hash = sha256(kind + JSON khoá đã sắp xếp)
  ├─ ai_cache có hash → job tạo sẵn ở "done" (không tính lượt)
  └─ không có        → job "pending"
runPending(max)
  ├─ không có key               → skipped 'no_key', job giữ pending
  ├─ canCall(hôm nay) = false   → skipped 'quota', next_run_at = 0h sáng hôm sau (múi giờ hồ sơ)
  └─ gọi provider
       ├─ ok → kiểm schema → result, ai_cache, countCall → "done"
       └─ lỗi → attempts+1, giãn cách; quá 5 lần → "failed"
```

| Trạng thái | Ý nghĩa |
| --- | --- |
| `pending` | Chờ chạy (`next_run_at` ≤ giờ hiện tại) |
| `running` | Đang gọi |
| `done` | Có `result` |
| `failed` | Quá 5 lần; `last_error` ghi lý do, người dùng bấm "Chấm lại" để tạo job mới |

| Lần lỗi | Chờ thêm |
| --- | --- |
| 1 | 1 phút |
| 2 | 10 phút |
| 3 | 60 phút |
| 4 | 60 phút |
| 5 | → `failed` |

- Lỗi `quota` / hết trần **không** tính vào số lần thử; job chờ tới ngày sau.
- Worker: `GET /api/ai/run` chạy `runPending({ max: 5 })`; trang có job `pending` thì gọi mỗi 15 giây.

## Ngân sách

- `ai_usage(day, model, calls)`; `canCall(day)` so tổng `calls` trong ngày với `AI_DAILY_LIMIT` (mặc định 80); `countCall` sau mỗi lần gọi thành công.
- Ngày tính theo múi giờ hồ sơ (`Asia/Ho_Chi_Minh`).
- Cài đặt hiện `x / giới hạn`; màn nộp bài báo trước khi hết lượt ("Bài sẽ được chấm vào ngày mai").
- Cache hit không tính lượt.

## Cache

- `ai_cache(input_hash pk, kind, result jsonb)`; khoá = hash của `kind` + đầu vào đã chuẩn hoá (bài viết đã cắt khoảng trắng, đề, phiên bản prompt).
- Đổi prompt hoặc schema → tăng `promptVersion` trong đầu vào để không dùng nhầm cache cũ.

## JSON schema theo loại chấm

Mỗi loại là 1 `JobHandler { kind, schema, build(input) }` đăng ký bằng `registerHandler`. S1 chỉ dựng khung; handler thêm ở sprint dùng.

| `kind` | Sprint | Trường chính của kết quả |
| --- | --- | --- |
| `grade_writing` | S4 | `bands { task, coherence, lexical, grammar, overall }` · `strengths[]` · `issues[] { quote, type, fix, why }` · `improved_version` · `word_count` |
| `grade_speaking` | S4 | `bands { fluency, lexical, grammar, pronunciation, overall }` · `pronunciation_basis: 'transcript' \| 'audio'` · `issues[]` · `better_answers[]` |
| `rewrite_check` | S4 | `fixed: boolean` · `remaining_issues[]` · `feedback` |
| `explain_why` | S2 | `explanation` (câu viết lại bằng tiếng Anh đơn giản + bản dịch VI); đầu vào `{ sentence, paragraph }`, cache theo câu |
| `vocab_lookup` | S3 | `pos` · `ipa` · `cefr_guess` · `definition_en` · `meaning_vi` · `example` · `collocations[] { phrase, meaning_vi }` |
| `grammar_check` | S3 | `errors[] { quote, rule, fix }` · `score`; đầu vào có thể có `target` (từ cần dùng) → trả thêm `uses_target: boolean` |
| `tutor_chat` | S6 | stream chữ, không JSON, không cache |
| `generate_item` | S6 | theo loại sinh (`lookup_word`, `translate_sentences`, `lesson_check`, `sample_writing`, `sample_speaking`) — schema riêng mỗi loại |
| `toeic_explain` | S7 | `why_correct` · `why_wrong` · `memory_tip` · `related[] { term, meaning_vi }` |
| `toeic_grade_writing` | S7 | `items[] { q_no, score, max, criteria, issues[], improved_version }` · `summary` |
| `toeic_grade_speaking` | S7 | `items[] { q_no, score, max, criteria, better_answer }` · `pronunciation_basis` · `summary` |
| `transcribe` | S8 | `text` · `words[] { w, start, end, conf: null }` · `durationSec` (Gemini nhận giọng trên bản cloud; cache theo hash file) |

- `grade_writing`, `grade_speaking` có thêm trường chi tiết từ S4 (`cefr`, `sub_scores`, `criteria_comments`, `focus_next`, `improvement`, `sentence_upgrades`, `vocab_distribution`, `rephrase`…): xem [S4 — JSON kết quả chấm](../sprint-4/index.md#json-kết-quả-chấm).
- Chi tiết schema TOEIC: [S7 — Dữ liệu](../sprint-7/index.md#dữ-liệu). TOEIC: server kẹp `score` trong 0–`max`, tự tính tổng 0–200.
- Chấm phát âm từng từ (S6 Phát âm) chạy tại máy, không gọi AI → không có job; kết quả `{ word, ok, note }` lưu ở `pron_attempts`.

- Band: bước 0.5, 0–9; Viết/Nói luôn kèm `bands.overall` tính lại ở server (trung bình 4 tiêu chí làm tròn 0.5) — không tin số của model.
- Prompt chấm chứa band descriptors công khai của IELTS, giữ nguyên văn.
- Chặn trước khi tạo job: bài Viết dưới số từ tối thiểu, bản ghi Nói im lặng ([speech.md](speech.md)).
