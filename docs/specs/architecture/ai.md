# Lớp AI

Code: `web/src/lib/ai/`.

## Provider

```text
AiProvider
  generateJson<T>({ model: 'grade'|'light', system, prompt, schema }) → T
  chat({ system, messages[] }) → AsyncIterable<string>
getProvider() → GeminiProvider | null   (null khi thiếu GEMINI_API_KEY)
```

- `grade` = `GEMINI_MODEL_GRADE` (chấm Viết/Nói) · `light` = `GEMINI_MODEL_LIGHT` (việc nhẹ).
- `FakeProvider` cho test.
- Kết quả kiểm bằng zod; sai schema → lỗi `invalid_json`, thử lại.

## Hàng chờ `ai_jobs`

```text
enqueue(kind, input)
  hash = sha256(kind + JSON khoá đã sắp xếp)
  có trong ai_cache → job "done" (không tính lượt) · không → "pending"
runPending(max)
  thiếu key   → giữ pending
  hết lượt    → next_run_at = 0h hôm sau (múi giờ hồ sơ)
  gọi Gemini  → ok: result + cache + đếm lượt → "done"
              → lỗi: chờ 1 / 10 / 60 / 60 phút; lần 5 → "failed"
```

- Lỗi hết lượt không tính vào số lần thử.
- Worker: `GET /api/ai/run` (`max: 5`); trang có job `pending` gọi mỗi 15 giây.
- Hạn mức: chung `AI_DAILY_LIMIT` (80/ngày) + mỗi người `profiles.ai_daily_limit` (8/ngày).
- Đổi prompt/schema → tăng `promptVersion` trong input để bỏ cache cũ.

## Kết quả theo `kind`

| `kind` | Sprint | Trường chính |
| --- | --- | --- |
| `grade_writing` | S4 | `bands { task, coherence, lexical, grammar, overall }`, `strengths[]`, `issues[] { quote, type, fix, why }`, `improved_version`, `word_count` |
| `grade_speaking` | S4 | `bands { fluency, lexical, grammar, pronunciation, overall }`, `pronunciation_basis`, `issues[]`, `better_answers[]` |
| `rewrite_check` | S4 | `fixed`, `remaining_issues[]`, `feedback` |
| `explain_why` | S2 | `explanation` |
| `vocab_lookup` | S3 | `pos`, `ipa`, `cefr_guess`, `definition_en`, `meaning_vi`, `example`, `collocations[]` |
| `grammar_check` | S3 | `errors[] { quote, rule, fix }`, `score`, `uses_target?` |
| `tutor_chat` | S6 | stream chữ, không cache |
| `generate_item` | S6 | schema riêng mỗi loại sinh |
| `toeic_explain` | S7 | `why_correct`, `why_wrong`, `memory_tip`, `related[]` |
| `toeic_grade_writing` | S7 | `items[] { q_no, score, max, criteria, issues[], improved_version }`, `summary` |
| `toeic_grade_speaking` | S7 | `items[] { q_no, score, max, criteria, better_answer }`, `pronunciation_basis`, `summary` |
| `transcribe` | S8 | `text`, `words[] { w, start, end }`, `durationSec` |

- Trường chi tiết S4: [S4 — JSON kết quả chấm](../sprint-4/index.md#json-kết-quả-chấm).
- Server tự tính `bands.overall` (trung bình 4 tiêu chí, làm tròn 0.5) và tổng TOEIC; không tin số của model.
- Prompt chấm chứa nguyên văn band descriptors của IELTS.
