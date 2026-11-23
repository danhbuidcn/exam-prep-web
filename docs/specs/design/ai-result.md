# JSON kết quả chấm — Sprint 4

Thuộc: [Sprint 4](../sprint-4/index.md). Trường chung: [ai.md](../architecture/ai.md). Schema zod: `lib/ai/handlers/`.

- Band: 0–9, bước 0.5.
- `criterion`: Viết `task · coherence · lexical · grammar`; Nói `fluency · lexical · grammar · pronunciation`.
- Nhận xét theo `lang` (mặc định `vi`); câu mẫu, câu sửa luôn tiếng Anh.
- Tốc độ, từ nối, ngập ngừng, độ tin: tính tại máy, không lấy từ AI.
- Sai schema → thử lại. `quote` không có trong bài → bỏ lỗi đó.

## `grade_writing`

```text
word_count                 server ghi đè
bands { task, coherence, lexical, grammar, overall }      overall server tính lại
cefr                       A1 … C2
sub_scores                 13 số: task { addressing, development, position, format }
                                  coherence { organisation, paragraphing, linking }
                                  lexical { range, accuracy, collocation }
                                  grammar { range, accuracy, punctuation }
criteria_comments { task, coherence, lexical, grammar }
strengths[]                1–3
focus_next { criterion, comment }
improvement[] { title, detail, priority }                 đúng 3, 1 ưu tiên
issues[] { id, criterion, type, sentence_index, quote, fix, why }
sentence_upgrades[] { sentence_index, original, upgraded, keep_phrases[] { phrase, meaning_vi } }
vocab_distribution { A1 … C2 }                            %, tổng 100
rephrase[] { phrase, count, alternatives[2] }
outline[] { idea, upgraded }
improved_version           cả bài, band +1
```

## `grade_speaking`

```text
bands { fluency, lexical, grammar, pronunciation, overall }
pronunciation_basis        'transcript' | 'audio' (server ghi)
cefr, criteria_comments, strengths, focus_next            như trên
sub_scores                 11 số: fluency { fluency, cohesion, development }
                                  lexical { range, accuracy, collocation }
                                  grammar { range, accuracy }
                                  pronunciation { sounds, stress_rhythm, intonation }
improvement[] { title, points[], priority }
issues[] { id, criterion, type, answer_index, quote, fix, why, ipa? }
better_answers[] { answer_index, text }
sentence_upgrades[] { answer_index, original, upgraded, structure?, keep_phrases[] }
vocab_distribution, rephrase                              như trên
parts_graded[]
```

## `rewrite_check` (model `light`)

```text
fixed                      true khi remaining_issues rỗng
remaining_issues[]         id lỗi chưa sửa
feedback                   1 câu
```
