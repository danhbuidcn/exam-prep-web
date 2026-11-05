# Sprint 4 — Viết + Nói + chấm AI + Impromptu

Thuộc: [Spec tổng](../index.md) · S4.

## Mục tiêu

- Làm được bài Viết IELTS Task 1 (biểu đồ vẽ từ JSON, thư GT) và Task 2, có đồng hồ, đếm từ, tự lưu.
- Ghi âm Nói Part 1–3, nhận giọng bằng whisper.cpp, chặn chấm khi im lặng hoặc transcript < 5 từ.
- AI chấm Viết/Nói theo 4 tiêu chí IELTS, kết quả đủ trường; người học tự sửa từng câu ("Nâng cấp cách diễn đạt").
- Impromptu: quay chủ đề ngẫu nhiên, nói ngay, chấm theo lô.
- Trang Nhận xét liệt kê mọi bài đã chấm; lỗi lặp gom vào `ws_mistakes`.

## Phạm vi

| Mã | Chức năng | Màn / route |
| --- | --- | --- |
| F1 | Chọn đề Viết/Nói | Tab Writing, Speaking trong Đề thi thử (`/ielts/mock-tests`, khung từ S2) · Theo chủ đề · Theo dạng đề · hộp chọn phạm vi |
| F2 | Màn Viết | `/ielts/writing/[id]?task=1\|2` |
| F3 | Chấm Viết + kết quả | `/ielts/feedback/writing/[submissionId]` |
| F4 | Màn Nói (ghi âm Part 1–3) | `/ielts/speaking/[id]?parts=1,2,3` |
| F5 | Nhận giọng + chấm Nói + kết quả | `/ielts/feedback/speaking/[attemptId]` |
| F6 | Nâng cấp cách diễn đạt | Khối cuối trang kết quả F3, F5 |
| F7 | Impromptu | `/ielts/impromptu`, `/ielts/impromptu/history` |
| F8 | Danh sách Nhận xét + lỗi W/S | `/ielts/feedback` · tab "Viết & Nói" trong Nhật ký lỗi (S2) |

Màn Viết (F2) và Nói (F4) dùng lại trong Chế độ thi (S2) và bài kiểm tra đầu vào S&W (S5).

## Luồng tổng

```text
Đề thi thử → tab Writing/Speaking → đề → hộp phạm vi
  ├─ Đề đầy đủ (tính band)  → attempts.mode = 'practice'
  └─ Tick Task/Part (luyện)  → attempts.mode = 'drill' (không tính band)
Viết: soạn (tự lưu) → Nộp → lưu writing_submissions → [đủ từ?] → enqueue grade_writing → Nhận xét
Nói: mỗi câu ghi âm → lưu Storage + speaking_submissions → [im lặng?] → whisper → [< 5 từ?] → số đo
     → câu cuối xong → enqueue grade_speaking (1 job cả lượt) → Nhận xét
Kết quả → Nâng cấp cách diễn đạt (rewrite_check) → +XP → ws_mistakes cập nhật
```

## F1 — Chọn đề Viết/Nói

- Tab Writing / Speaking trên hub Đề thi thử: công tắc Academic / General; thẻ "Đề ngẫu nhiên" (ưu tiên đề chưa làm); lưới thẻ đề: tên, "2 task · 60 phút" hoặc "3 part · ~14 phút", nhãn "Mới" nếu chưa làm, nút "Bắt đầu".
- Hộp phạm vi:
  - Viết: "Đề đầy đủ — 2 task · 60 phút · tính vào band" (mặc định) · hoặc tick Task 1 (≥150 từ, 20 phút) / Task 2 (≥250 từ, 40 phút). Tick → nút "Luyện 1 phần", ghi chú "Lưu dưới dạng bài luyện (không tính band)".
  - Nói: "Đề đầy đủ — 3 part · ~14 phút" · hoặc tick Part 1 (4–5 phút) / Part 2 (3–4 phút) / Part 3 (4–5 phút), chọn được nhiều.
- Theo chủ đề: chip chủ đề (dùng chung danh sách chủ đề S2) → danh sách task/part lẻ, nút "Luyện".
- Theo dạng đề:
  - Viết 12 dạng. Task 1: Line, Bar, Pie, Table, Map, Process, Mixed. Task 2: Opinion, Discussion, Problem–solution, Two-part, Advantages–disadvantages. Mỗi dạng: mô tả 1 dòng, "đã làm x / tổng", nút "Luyện một đề mới" (ngẫu nhiên, ưu tiên chưa làm).
  - Nói 3 part. Lọc P1 theo 11 chủ đề (Bản thân & nơi ở, Học tập & công việc, Truyền thông & công nghệ, Thời gian rảnh & sở thích, Mua sắm & tiền, Con người & dịp lễ, Thiên nhiên & thời tiết, Du lịch & đi lại, Ăn uống, Thể thao & sức khoẻ, Đời sống hằng ngày); P2 theo 5 loại cue card (Sự kiện, Đồ vật, Địa điểm, Người, Hoạt động); P3 theo 8 dạng câu (Quan điểm, Nguyên nhân, Tác động, Ưu–nhược, So sánh, Thay đổi, Dự đoán, Giải pháp). Chọn dạng P3 → hiện giải thích + khung trả lời gợi ý (vd So sánh: "Back then… whereas nowadays…").
- Còn lượt AI hôm nay = 0 → vẫn cho làm; hộp phạm vi báo "Hết lượt AI hôm nay — bài sẽ được chấm vào ngày mai".
- Rỗng: "Chưa có đề cho bộ lọc này".
- Dữ liệu: `writing_prompts`, `speaking_prompts`, `tests` (S2, `skill`), `attempts`.

## F2 — Màn Viết

- Header: "✕ Thoát" · chip WRITING · đồng hồ · nút "Nộp bài". Đề đầy đủ có tab "Task 1 · min 150 · 20m" / "Task 2 · min 250 · 40m", chuyển qua lại tự do.
- 2 cột, thanh kéo đổi độ rộng (lưu tỉ lệ ở localStorage):
  - Trái: đề; Task 1 Academic có biểu đồ (vẽ từ `writing_prompts.chart`) hoặc ảnh (`image_path`, cho Map/Process); Task 1 General có tình huống + 3 gạch đầu dòng; mẹo "Lập dàn ý 5' · viết 30' · soát 5'" (Task 1: "3' · 15' · 2'").
  - Phải: ô soạn, chip "x / 150 words" hoặc "x / 250 words", chân "Đã tự lưu hh:mm" và "Dưới số từ tối thiểu sẽ bị trừ điểm".
- Đồng hồ đếm ngược: đề đầy đủ 60:00 chung 2 task; luyện Task 1 20:00, Task 2 40:00. Còn 5 phút → đồng hồ đổi màu cảnh báo.
  - Đề đầy đủ, Chế độ thi: hết giờ → tự nộp.
  - Luyện: hết giờ → báo "Hết giờ", vẫn viết tiếp được, đồng hồ đếm âm (ghi `time_spent_s`).
- Đếm từ (`countWords`, `lib/ws/words.ts`): tách theo khoảng trắng, chỉ tính token có chữ hoặc số; "well-known" = 1; "25%" = 1.
- Tự lưu: debounce 3 giây và khi rời ô soạn → `writing_submissions` (`status = 'draft'`). Mở lại đề đang dở → khôi phục chữ và giờ còn lại; Đề thi thử hiện thẻ "Tiếp tục bài đang làm dở".
- Nộp: không hỏi lại (trừ khi còn task trống ở đề đầy đủ: "Task 2 còn trống — vẫn nộp?"). Mỗi task 1 dòng `writing_submissions` (`status = 'submitted'`).
- Ngưỡng chấm (`MIN_WORDS_TO_GRADE`): Task 1 < 75 từ, Task 2 < 125 từ → `status = 'too_short'`, không tạo job, báo "Bài quá ngắn để chấm (cần ít nhất N từ)". Từ ngưỡng này tới 150/250 → vẫn chấm, prompt ghi rõ số từ để trừ điểm tiêu chí Task.
- Thoát giữa chừng: hỏi "Lưu nháp và thoát?"; nháp giữ nguyên.
- Lỗi lưu (mất mạng): chip "Chưa lưu — đang thử lại", giữ bản ở localStorage tới khi lưu được.

### Biểu đồ Task 1 từ JSON

```text
writing_prompts.chart (jsonb, null với Map/Process/GT)
{ type: 'line'|'bar'|'pie'|'table'|'mixed',
  title: string, unit: string, x_label?: string, y_label?: string,
  categories: string[],                       // trục x hoặc nhãn lát bánh
  series: [{ name: string, values: number[], chart?: 'line'|'bar'|'pie' }] }   // chart chỉ dùng khi type = 'mixed'
```

- `ChartView` vẽ bằng thư viện builder chọn; `table` vẽ thành bảng HTML. Số `values.length` phải bằng `categories.length` (zod kiểm khi seed).
- Prompt chấm nhận JSON biểu đồ dạng chữ (không gửi ảnh); Map/Process gửi mô tả chữ `image_alt` lưu cùng đề.

## F3 — Chấm Viết + kết quả

- Mỗi task 1 job `grade_writing` (đề đầy đủ = 2 job). Đầu vào: `{ promptVersion, task, variant, prompt_text, chart | image_alt, essay, word_count, lang: 'vi' }`.
- Server sau khi nhận kết quả: ghi đè `word_count` bằng số tự đếm; tính lại `bands.overall = roundBand(trung bình 4 tiêu chí)`.
- `roundBand(x) = Math.round(x * 2) / 2` (7.25 → 7.5, 7.75 → 8, 7.1 → 7).
- Band Viết của đề đầy đủ = `roundBand((T1 + 2 × T2) / 3)`; thiếu 1 task → không có band đề, chỉ band từng task.
- Band tổng đầy đủ ghi vào `attempts.band` (chỉ `mode = 'practice' | 'exam'`).

### Trang kết quả Viết (trên → dưới)

1. Thẻ band: vòng band task, CEFR, số từ, tag phạm vi (Đề đầy đủ / Luyện / Chế độ thi / Kiểm tra đầu vào), 4 ô: Task · Coherence · Lexical · Grammar.
2. "Mạnh nhất" (tiêu chí cao nhất + `strengths[0]`) và "Tập trung tiếp theo" (`focus_next`). Hoà điểm → lấy theo thứ tự Task, Coherence, Lexical, Grammar.
3. Bốn tiêu chí (accordion): band + nhận xét + điểm thành phần (13 điểm), ghi "Điểm thành phần chỉ để tham khảo".
4. "Hướng tới Band X" (X = overall + 0.5, tối đa 9): 3 khối `improvement[]`, khối `priority` đặt đầu, nhãn "Ưu tiên".
5. Phản hồi chi tiết: đề đầy đủ; tab Task · Coherence · Vocabulary · Grammar.
   - Cột trái, 5 chế độ: Bản gốc · Nhận xét (đánh số lỗi theo tab đang chọn, tô vị trí `quote`) · Viết lại band +1 (`improved_version`) · Dàn ý của tôi (`outline[]`: ý gốc → ý nâng cấp) · Bài mẫu (`writing_prompts.sample_answer`, band 9; rỗng → "Đề này chưa có bài mẫu").
   - Cột phải: band + nhận xét tiêu chí + danh sách lỗi của tiêu chí (số, loại, `quote` gạch đỏ → `fix` xanh, `why` tiếng Việt). Vocabulary có tab con "Phân bố từ vựng" (thanh A1–C2 %) và "Gợi ý diễn đạt lại" (cụm lặp + "dùng N×" + 2 chip thay thế, bấm chip → lưu vào Từ của tôi, `user_words.source = 'feedback'`). Grammar có chip bài ngữ pháp liên quan (F3a).
6. Nâng cấp cách diễn đạt (F6).
7. Hộp mẹo: "Tiêu chí kéo band xuống nhiều nhất: <tiêu chí thấp nhất>" + nút "Đến lộ trình" (`/ielts/plan`).

- F3a — chip bài ngữ pháp: bảng tĩnh `lib/ws/grammar-map.ts` map `issues[].type` → `grammar_topics.slug` (S3). Không khớp → không hiện chip. Không gọi AI.

### Trạng thái chờ chấm

| `ai_jobs.status` | Trang kết quả hiện |
| --- | --- |
| `pending` (còn lượt) | "Đang chấm…" + skeleton; gọi `GET /api/ai/run` mỗi 15 giây |
| `pending` (hết lượt / chưa có key) | "Hết lượt AI hôm nay — bài sẽ được chấm vào ngày mai" / "Chưa cấu hình AI"; bài gốc vẫn xem được |
| `failed` | "Chấm lỗi: <last_error>" + nút "Chấm lại" (tạo job mới) |
| `done` | Đủ khối như trên |

## F4 — Màn Nói (ghi âm Part 1–3)

- Lần đầu: màn "Cho phép truy cập micro — audio chỉ dùng để chấm bài" + nút "Cấp quyền micro". Bị từ chối → hướng dẫn mở quyền trong Chrome, không vào màn ghi.
- Header: "✕ Thoát" · chip SPEAKING · tab Part 1 · Part 2 · Part 3 (part xong có ✓) · nút "Hoàn thành".
- Cột trái: câu dẫn giám khảo, thẻ câu hỏi, nút "Nghe lại". Audio giám khảo = `audio_path` (Kokoro) hoặc `speechSynthesis` nếu chưa có. Phát lỗi → "Không phát được giọng giám khảo — đọc câu hỏi bên dưới".
- Cột phải: đồng hồ, nút ghi, sóng âm, "N đã ghi · x / y câu", gợi ý độ dài (P1: "2–3 câu: trả lời, lý do, 1 chi tiết"; P3: "3–5 câu: quan điểm, lý do, ví dụ").

| Part | Số câu (theo seed) | Chuẩn bị | Ghi tối đa | Sau khi dừng |
| --- | --- | --- | --- | --- |
| 1 | 2–3 chủ đề × 3–4 câu | — | 30 giây / câu | Tải lên, tự sang câu sau |
| 2 | 1 cue card (đề + "You should say" 4 ý) | 1:00 đếm ngược, nút "Sẵn sàng — ghi ngay" | 2:00 | "Đã ghi 0:43" + "Ghi lại"; bấm "Phần tiếp theo" |
| 3 | 4–6 câu | — | 60 giây / câu | Tải lên, tự sang câu sau |

- Ghi: `MediaRecorder` webm/opus; đồng hồ đếm lên (P2 hiện "0:21 / 2:00"); nút "Dừng". Tự dừng khi chạm giới hạn, hoặc im lặng liên tục 5 giây sau khi đã có tiếng.
- Hết 1:00 chuẩn bị P2 → không tự ghi; nút đổi thành "Bắt đầu nói · tối đa 2:00".
- "Bỏ qua câu" → lưu câu đó `status = 'skipped'`, không chấm.
- Câu cuối của part cuối tải xong → tự nộp, sang trang kết quả. Thoát giữa chừng → các câu đã ghi giữ lại, `attempts.status = 'in_progress'`, có thẻ "Tiếp tục".
- Tải lên lỗi → giữ blob trong bộ nhớ, nút "Thử tải lại"; không sang câu sau khi chưa lưu được.

## F5 — Nhận giọng + chấm Nói + kết quả

Theo [speech.md](../architecture/speech.md). Mỗi câu xử lý độc lập ngay sau khi tải lên:

| Bước | Điều kiện | `speaking_submissions.status` | Báo người học |
| --- | --- | --- | --- |
| Kiểm tra im lặng | RMS năng lượng dưới ngưỡng (Web Audio khi ghi + kiểm lại ở server) | `silent` | "Không nghe thấy giọng" + nút "Ghi lại" |
| whisper.cpp | `WHISPER_URL` không trả lời | `waiting_whisper` | "Chưa chạy whisper" + lệnh chạy; bài vẫn lưu |
| Đếm từ | transcript < 5 từ | `too_short` | "Câu trả lời quá ngắn để chấm" + "Ghi lại" |
| Số đo | còn lại | `transcribed` | — |

- Số đo mỗi câu (`lib/speech/metrics.ts`, lưu `metrics` jsonb): `wpm` = số từ ÷ (giờ từ cuối − giờ từ đầu) × 60; `pauses` = khoảng lặng ≥ 0,6 giây; `fillers` = đếm uh/um/er/ah; `linkers` = `{ từ: số lần }` theo danh sách (however, because, although, so, and then, moreover, for example…); `confidence` = trung bình độ tin từng từ.
- Tạo job khi mọi câu đã xử lý xong: 1 job `grade_speaking` cho cả lượt, chỉ gửi câu `transcribed`. Không có câu nào `transcribed` → không tạo job, báo "Không có câu nào đủ để chấm".
- Đầu vào: `{ promptVersion, parts, answers: [{ answer_index, part, question, transcript, metrics }], lang, audio?: base64 }`; `audio` chỉ khi `user_settings.send_audio_to_ai = true` (≤ 20 MB).
- Server: tính lại `bands.overall = roundBand(trung bình 4 tiêu chí)`; ghi `pronunciation_basis` theo công tắc (không tin model).

### Trang kết quả Nói

1. Thẻ band: band tổng, CEFR, tag phạm vi, "Đã chấm x/y part", 4 ô Fluency · Lexical · Grammar · Pronunciation; Phát âm dựa transcript → nhãn "ước lượng từ transcript".
2. Mạnh nhất / Tập trung tiếp theo; bốn tiêu chí (accordion, 11 điểm thành phần).
3. "Hướng tới Band X": khối `improvement[]`, mỗi khối có gạch đầu dòng trỏ đúng câu ("Ở câu 3…").
4. Phản hồi chi tiết: tab Part (chỉ part đã làm) → tab Fluency · Vocabulary · Pronunciation · Grammar.
   - Cột trái, 3 chế độ: Bản gốc (câu hỏi + transcript + ▷ phát lại audio từng câu) · Nhận xét (tô lỗi, đánh số) · Câu trả lời band +1 (`better_answers`).
   - Fluency: tốc độ nói (trung bình `wpm` có trọng số theo thời lượng); thanh 60–200, < 120 "Chậm", 120–150 "Lý tưởng", > 150 "Nhanh"; chip từ nối × số lần (từ `metrics`); số lần ngập ngừng.
   - Vocabulary: phân bố A1–C2 %, gợi ý diễn đạt lại (lưu chip như F3).
   - Pronunciation: lỗi `type` ∈ Word stress · Missing ending sound · Sound substitution · Intonation; từ + `ipa` hoặc dạng nhấn ("lo-CA-ted") + giải thích. Câu có `confidence` < 0,6 tô vàng "whisper nghe không rõ".
   - Grammar: tab con "Lỗi" / "Đã sửa"; chip bài ngữ pháp (F3a). Không lỗi → "Không có lỗi Grammar nào — làm tốt lắm."
5. Nâng cấp cách diễn đạt (F6) · hộp mẹo + "Đến lộ trình".

- Câu `silent` / `too_short` / `skipped` hiện trong transcript với nhãn xám "Không chấm".
- Trạng thái chờ chấm: như bảng ở F3; thêm `waiting_whisper` → "Chờ nhận giọng".

## JSON kết quả chấm

Khớp [ai.md](../architecture/ai.md) (trường chính) và [speech.md](../architecture/speech.md); zod schema ở `lib/ai/handlers/`. Band: số 0–9 bước 0.5. `criterion` ∈ `task | coherence | lexical | grammar` (Viết) hoặc `fluency | lexical | grammar | pronunciation` (Nói). Chữ nhận xét theo `lang` (mặc định `vi`); bài mẫu, câu sửa luôn tiếng Anh.

```text
grade_writing
  word_count: number                       // server ghi đè
  bands: { task, coherence, lexical, grammar, overall: number }   // overall server tính lại
  cefr: 'A1'|'A2'|'B1'|'B2'|'C1'|'C2'
  sub_scores: { task: { addressing, development, position, format },
                coherence: { organisation, paragraphing, linking },
                lexical: { range, accuracy, collocation },
                grammar: { range, accuracy, punctuation } }       // 13 số, 0–9
  criteria_comments: { task, coherence, lexical, grammar: string }
  strengths: string[]                      // 1–3
  focus_next: { criterion, comment: string }
  improvement: [{ title: string, detail: string, priority: boolean }]   // đúng 3, 1 priority
  issues: [{ id: string, criterion, type: string, sentence_index: number,
             quote: string, fix: string, why: string }]
  sentence_upgrades: [{ sentence_index: number, original: string, upgraded: string,
                        keep_phrases: [{ phrase: string, meaning_vi: string }] }]
  vocab_distribution: { A1, A2, B1, B2, C1, C2: number }   // %, tổng 100 (server chuẩn hoá)
  rephrase: [{ phrase: string, count: number, alternatives: string[] }]  // 2 phương án
  outline: [{ idea: string, upgraded: string }]
  improved_version: string                 // cả bài, cùng ý, band +1

grade_speaking
  bands: { fluency, lexical, grammar, pronunciation, overall: number }
  pronunciation_basis: 'transcript' | 'audio'          // server ghi theo công tắc
  cefr, criteria_comments, strengths, focus_next       // như trên, theo 4 tiêu chí Nói
  sub_scores: { fluency: { fluency, cohesion, development },
                lexical: { range, accuracy, collocation },
                grammar: { range, accuracy },
                pronunciation: { sounds, stress_rhythm, intonation } }   // 11 số
  improvement: [{ title: string, points: string[], priority: boolean }]
  issues: [{ id, criterion, type, answer_index: number, quote, fix, why, ipa?: string }]
  better_answers: [{ answer_index: number, text: string }]
  sentence_upgrades: [{ answer_index, original, upgraded, structure?: string, keep_phrases[] }]
  vocab_distribution, rephrase                         // như trên
  parts_graded: number[]

rewrite_check   (model 'light')
  fixed: boolean                           // true khi remaining_issues rỗng
  remaining_issues: string[]               // id lỗi chưa sửa
  feedback: string                         // 1 câu
```

- Tốc độ nói, từ nối, ngập ngừng, độ tin: lấy từ `metrics` (tính tại máy), không lấy từ AI.
- JSON sai schema → `invalid_json`, thử lại theo [ai.md](../architecture/ai.md). `quote` không có trong bài → bỏ lỗi đó (không làm hỏng cả kết quả).

## F6 — Nâng cấp cách diễn đạt

- Khối "Tự chỉnh câu của bạn": mỗi câu có lỗi = 1 thẻ (gom `issues` theo `sentence_index` / `answer_index`). Nút "Hiện hết"; mặc định hiện 3 thẻ. Thẻ đầu (câu có nhiều tiêu chí bị trừ nhất) nhãn "Bắt đầu từ đây".
- Thẻ lỗi câu: "Bạn đã viết/nói" + chip tiêu chí; câu gốc có số mũ; hộp "N lỗi trong câu này" (loại + giải thích); ô viết lại; với Nói có thêm nút "Nói lại cả câu" (ghi tối đa 45 giây → whisper → transcript vào ô); nút "Kiểm tra câu của tôi" (Ctrl+Enter) và "Xem đáp án".
- Thẻ từ vựng (từ `rephrase`): cụm yếu → "Bản nâng cấp mẫu" + nút lưu; "Biến nó thành của bạn — viết 1 câu dùng <cụm>"; "Kiểm tra" / "Bỏ qua".
- "Kiểm tra câu của tôi" → job `rewrite_check` (đầu vào: câu gốc, các lỗi của thẻ, câu mới). Kết quả: mỗi lỗi "✓ Đã sửa" hoặc "Chưa sửa"; dòng "Đã sửa x/y"; nhãn Đã sửa (x = y) / Một phần / Chưa sửa (x = 0); `feedback`; "Bản nâng cấp mẫu" (`sentence_upgrades.upgraded`) + "Cụm nên giữ" (lưu được); nút "Thử lại".
- XP khi nộp bài (dùng `awardXp`, S1 F3): mỗi lần nộp Viết `writing_submit` +20, Nói `speaking_submit` +20; tính chuỗi ngày.
- XP (dùng `awardXp`, S1 F3): lần đầu thẻ đạt x = y → gõ: `rewrite_fixed` +10, nói: `rewrite_spoken` +20. Mỗi thẻ cộng tối đa 1 lần.
- "Xem đáp án": hiện bản nâng cấp + cách sửa từng lỗi; không gọi AI, không XP; thẻ đánh dấu `revealed`.
- Thẻ chưa sửa (chưa đạt x = y) hiện lại ở đầu khối Nâng cấp của bài chấm kế tiếp cùng kỹ năng (tối đa 3 thẻ cũ).
- Hết lượt AI → nút "Kiểm tra" khoá, ghi "Hết lượt AI hôm nay"; "Xem đáp án" vẫn dùng được.
- Dữ liệu: `rewrite_attempts`.

## F7 — Impromptu

- Toàn màn hình, không sidebar. Header: "← Thoát" (lần 1 về trạng thái Sẵn sàng, lần 2 về Dashboard), Lịch sử, sáng/tối, Cài đặt.
- Sẵn sàng: chọn Part 1 / 2 / 3 + danh mục; chữ lớn "Nhấn Quay để nhận chủ đề"; nút "Quay".
  - Danh mục P1, P3: Ngẫu nhiên · Đời sống hằng ngày · Con người · Du lịch & địa điểm · Công việc & tiền bạc · Công nghệ & truyền thông · Học tập.
  - Danh mục P2: Ngẫu nhiên · Một người · Một địa điểm · Một đồ vật · Một sự kiện · Một hoạt động.
- Quay: hiệu ứng ~1 giây (âm thanh nếu bật) → chủ đề ngẫu nhiên, không lặp 5 chủ đề gần nhất. Nút "Bắt đầu" / "Quay chủ đề khác".

| Part | Nội dung | Khung | Ghi tối đa |
| --- | --- | --- | --- |
| 1 | 4 câu nhanh, không chuẩn bị; link "Xem một hướng mở đầu" (2 câu mẫu + "Đừng học thuộc — nói theo cách của bạn") | ARE: Trả lời → Lý do → Ví dụ | 30 giây / câu |
| 2 | Cue card + bộ công cụ: ~6 cụm từ, khung PPF (Quá khứ → Hiện tại → Tương lai, kèm khi nào dùng), ~4 từ nối; hẹn giờ chuẩn bị theo cài đặt | PPF | 2:00 đếm ngược |
| 3 | 3 câu thảo luận | PEEL: Ý chính → Giải thích → Ví dụ → Liên kết | 60 giây / câu |

- Mỗi câu P1/P3 hiện "Câu n/4" (hoặc n/3), gợi ý độ dài, khung, 3 chip "Thử dùng" (`toolkit.phrases`). Bấm chip → chèn vào ô ghi chú bên cạnh để nhìn khi nói.
- Ghi âm, chặn im lặng / < 5 từ: như F4–F5. Sau câu cuối → 1 job `grade_speaking` cho cả lượt; kết quả mở ở `/ielts/feedback/speaking/[attemptId]`.
- Cài đặt (localStorage): Âm thanh khi quay (bật) · Hẹn giờ chuẩn bị P2 (Tắt / 30 giây / 1 phút, mặc định 1 phút) · Nhận xét tiếng Việt (bật → `lang = 'vi'`, tắt → `'en'`).
- Lịch sử: danh sách lượt Impromptu (ngày, part, chủ đề, band hoặc trạng thái). Rỗng: "Chưa có lượt nào. Quay một chủ đề và ghi âm để bắt đầu."
- Thoát giữa chừng: các câu đã ghi giữ lại nhưng không chấm.
- Dữ liệu: `speaking_prompts` (`impromptu = true`, `toolkit`), `attempts.mode = 'impromptu'`, `speaking_submissions`.

## F8 — Danh sách Nhận xét + lỗi W/S

- `/ielts/feedback`: lọc Tất cả · Viết · Nói; thẻ bài: kỹ năng, task/part, tag phạm vi, ngày, band hoặc chip trạng thái (Đang chấm / Chờ lượt AI / Chờ nhận giọng / Lỗi — Chấm lại). Mới nhất trước, 20 thẻ/trang. Bấm thẻ → trang kết quả F3/F5.
- Rỗng: hiện 1 bài Viết + 1 bài Nói mẫu (nhãn "Mẫu", đọc từ file seed `content/seed/feedback-samples.json`, không phải dòng DB) + nút "Làm một đề". Có bài thật → ẩn mẫu.
- `ws_mistakes`: khi job chấm `done` → mỗi `issues[]` upsert theo (`user_id`, `skill`, `type`): `count += 1`, cập nhật `last_seen_at`, `last_quote`, `last_fix`, `feedback_id`. Cùng 1 bài chỉ +1 cho mỗi `type`.
- Tab "Viết & Nói" trong Nhật ký lỗi (màn S2): "N lỗi lặp từ M chỗ sửa"; thẻ: kỹ năng, loại, số lần, lần gần nhất, câu gốc → sửa, tiêu chí, chip bài ngữ pháp (F3a), nút "Luyện ngay" (mở dạng đề có lỗi đó). Sắp theo `count` giảm dần. Rỗng: "Chưa có lỗi Viết/Nói nào được ghi".

## Dữ liệu (bảng mới S4)

Tên bảng chốt ở [database.md](../architecture/database.md); cột dưới là cột chính, builder chốt khi viết migration. Mọi bảng người dùng có `user_id` + RLS.

| Bảng | Cột chính |
| --- | --- |
| `writing_prompts` (nội dung) | `program`, `test_id` null, `task` (1\|2), `variant` (academic\|general), `type` (12 dạng), `topic`, `prompt_text`, `chart` jsonb null, `image_path` null, `image_alt` null, `min_words`, `minutes`, `sample_answer` null, `source`, `license` |
| `speaking_prompts` (nội dung) | `program`, `test_id` null, `part` (1–3), `topic`, `category`, `examiner_intro`, `questions` jsonb `[{ text, type?, audio_path? }]`, `cue_card` jsonb `{ title, bullets[4] }` null, `impromptu` bool, `toolkit` jsonb `{ phrases[], framework{ name, steps[], when }, linkers[], openers[] }` null, `source`, `license` |
| `writing_submissions` | `attempt_id`, `prompt_id`, `task`, `text`, `word_count`, `status` (draft\|submitted\|too_short\|grading\|graded\|failed), `time_spent_s`, `submitted_at`, `ai_job_id` null |
| `speaking_submissions` (1 dòng / câu) | `attempt_id`, `prompt_id`, `part`, `answer_index`, `question`, `audio_path`, `duration_ms`, `status` (recorded\|silent\|waiting_whisper\|too_short\|transcribed\|skipped), `transcript`, `words` jsonb (từ, giờ, độ tin), `metrics` jsonb |
| `feedback` | `skill` (writing\|speaking), `kind`, `writing_submission_id` null, `attempt_id` null, `ai_job_id`, `overall` numeric(2,1), `result` jsonb (schema trên), `lang` |
| `rewrite_attempts` | `feedback_id`, `card_key`, `input_mode` (typed\|spoken), `text`, `audio_path` null, `ai_job_id` null, `fixed_count`, `total`, `revealed` bool, `xp_awarded` bool |
| `ws_mistakes` | `skill`, `criterion`, `type`, `count`, `last_seen_at`, `last_quote`, `last_fix`, `feedback_id`; unique (`user_id`, `skill`, `type`) |

- Sửa bảng có sẵn: `attempts.mode` thêm giá trị `impromptu` (sửa `check`); `attempts.band` ghi band Viết/Nói của lượt.
- Storage: bucket `speaking-audio` (riêng tư), đường dẫn `<user_id>/<attempt_id>/<answer_index>.webm`; ảnh đề ở bucket nội dung.
- Seed mẫu: ≥ 1 đề mỗi dạng Viết (12) gom thành ≥ 6 đề đầy đủ Academic + 2 đề GT Task 1; ≥ 6 đề Nói đủ 3 part phủ 5 loại cue card và 8 dạng P3; Impromptu ≥ 5 chủ đề mỗi part có `toolkit`; 2 kết quả mẫu (`feedback-samples.json`).

## Không làm ở sprint này

- Gia sư AI trong màn Viết ("Cần trợ giúp khi viết?") và bài học theo tiêu chí yếu — S6.
- Công cụ chấm bài dán từ ngoài, thư viện bài mẫu — S6. TOEIC Speaking & Writing — S7.
- Chấm phát âm từng âm (42 âm) — S6. Talk voice thời gian thực, chia sẻ kết quả, bảng xếp hạng.
- Nội dung thật số lượng lớn — S8.

## Xong khi (DoD)

- [ ] `countWords`: "It's a well-known fact." = 4; "25% rose." = 2; chuỗi rỗng = 0.
- [ ] `roundBand`: 7.25 → 7.5, 7.75 → 8, 7.1 → 7, 6.9 → 7; band đề Viết (T1 6, T2 7) → `roundBand(20/3)` = 6.5.
- [ ] `grade_writing` handler: kết quả mẫu qua zod; model trả `overall` 9 với 4 tiêu chí 6/6/6/6 → lưu 6; `word_count` model sai → ghi đè; `quote` không có trong bài → lỗi đó bị bỏ.
- [ ] Bài Task 2 dưới 125 từ → `too_short`, không có dòng `ai_jobs`; 130 từ → có job.
- [ ] `metrics`: transcript mẫu 10 từ trong 5 giây → `wpm` = 120; khoảng lặng 0,7 giây đếm 1, 0,5 giây không đếm; "however … because" → `linkers` đủ 2 khoá.
- [ ] Audio im lặng → `silent`, không gọi whisper; transcript "yes I do" (3 từ) → `too_short`, không job; tắt whisper → `waiting_whisper`, bài vẫn lưu.
- [ ] Công tắc audio tắt → input không có `audio`, `pronunciation_basis = 'transcript'`, trang hiện "ước lượng từ transcript".
- [ ] Nộp bài Viết → +20 XP `writing_submit`; nộp bài Nói → +20 `speaking_submit`; chuỗi ngày tăng.
- [ ] `rewrite_check` `fixed = true` → +10 XP (gõ) hoặc +20 (nói) đúng 1 lần; bấm lại không cộng; "Xem đáp án" không tạo job.
- [ ] `ws_mistakes`: 2 bài cùng lỗi `Subject-Verb Agreement` → `count = 2`; 1 bài có 3 lỗi cùng loại → +1.
- [ ] RLS: user A không đọc `writing_submissions`, `speaking_submissions`, `feedback`, audio của user B.
- [ ] Bấm thử: đề đầy đủ Viết — biểu đồ line/bar/pie/table hiện đúng, chuyển Task 1 ↔ 2, đồng hồ 60:00 chạy, tải lại trang giữ chữ, nộp → "Đang chấm" → đủ khối kết quả.
- [ ] Bấm thử: Nói đủ 3 part với giọng thật — P1 tự dừng 30 giây, P2 chuẩn bị 1:00 rồi ghi ≤ 2:00 và "Ghi lại", câu cuối tự nộp, transcript + phát lại từng câu.
- [ ] Bấm thử: hết lượt AI → bài vẫn lưu, báo "chấm vào ngày mai"; job `failed` → "Chấm lại" tạo job mới.
- [ ] Bấm thử: Impromptu P1 (4 câu ARE), P2 (bộ công cụ + hẹn giờ 30 giây), P3 (3 câu PEEL) → chấm → có trong Lịch sử và Nhận xét.
- [ ] Nhận xét: chưa có bài → 2 thẻ "Mẫu"; có bài → ẩn mẫu; lọc Viết/Nói đúng.
- [ ] `npm test` xanh, `npm run build` thành công.
