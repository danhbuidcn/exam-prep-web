# Sprint 8 — Nạp nội dung thật + đưa lên mạng

Thuộc: [Spec tổng](../index.md) · S8. Nguồn, giấy phép, URL tải: [content.md](../architecture/content.md). Không thêm bảng ([database.md](../architecture/database.md)).

## Mục tiêu

- Thay toàn bộ seed mẫu bằng nội dung thật, có `source` + `license` từng dòng: ~10k từ, đề IELTS R/L/W/S + TOEIC, ngữ pháp A1 → Nâng cao, VOA.
- Audio đề nghe sinh bằng Kokoro, có thời điểm từng từ (căn bằng whisper) để tô chữ và làm chính tả.
- Mọi file seed qua kiểm tra tự động + checklist duyệt trước khi nạp; nạp chạy lại không tạo trùng.
- Đưa app lên mạng: Vercel Hobby + Supabase Cloud bản miễn phí, đăng nhập Google, nhận giọng nói bằng Gemini khi chạy trên Vercel.

## Phạm vi

| Mã | Chức năng | Kết quả chính |
| --- | --- | --- |
| F1 | Từ vựng đầy đủ | `words` ~10k dòng, đủ IPA, nghĩa EN/VI, ví dụ, chủ đề |
| F2 | VOA | `media`, `media_sentences`, `dictation_items` từ kho VOA |
| F3 | Đề IELTS Đọc + Nghe | `tests` … `questions`, audio nghe |
| F4 | Đề IELTS Viết + Nói, bài mẫu | `writing_prompts`, `speaking_prompts`, bài mẫu |
| F5 | Đề TOEIC | L&R, S&W, bài kiểm tra xếp lớp |
| F6 | Audio Kokoro + căn thời gian | file audio trong Storage, timestamp từng từ |
| F7 | Ngữ pháp A1 → Nâng cao | `grammar_*` đủ tầng, bài tập, Tìm lỗ hổng |
| F8 | Nội dung phụ | collocations, phrasal verbs, ý tưởng, 42 âm, bài học |
| F9 | Kiểm tra và duyệt | script kiểm seed, checklist, xử lý báo lỗi nội dung |
| F10 | Đưa lên mạng | Vercel + Supabase Cloud, Google OAuth, `SpeechProvider` Gemini, giữ DB không bị tạm dừng |

## Luồng tổng

```text
content/raw (tải về, không commit file lớn)        content/seed (Claude viết, commit)
        │ import-wordlists · import-kaikki · fetch-voa       │
        ▼                                                     ▼
              check-seed (tự động) ──▶ duyệt mẫu theo checklist
                                  │
              gen-audio-kokoro ──▶ align-whisper ──▶ nén audio
                                  │
              load-seed --target local | cloud  (upsert theo khoá tự nhiên)
                                  ▼
                 Supabase (bảng nội dung) + Storage (audio, ảnh)
```

## Quy ước chung cho nội dung

- Thư mục: `content/seed/<module>/<mã>.json` (vd `content/seed/ielts-reading/ac-r-01.json`). 1 file = 1 đề / 1 bài / 1 lô từ.
- Mỗi bản ghi có `source` (`original` · `cefr-j` · `voa` · `tatoeba` · `wiktionary` · `ielts.org`…) và `license`. Nội dung Claude viết: `source = 'original'`, `license = 'project'`.
- Khoá tự nhiên để upsert:

| Bảng | Khoá |
| --- | --- |
| `words` | `lemma` + `pos` |
| `tests` | `program` + `code` (vd `ielts-ac-r-01`, `toeic-lr-03`) |
| `test_sections`, `question_groups`, `questions` | khoá cha + `part_no` / `order` / `number` |
| `media` | `source_url` |
| `media_sentences` | `media_id` + `idx` |
| `dictation_items` | `code` |
| `grammar_topics`, `grammar_lessons` | `slug` |
| `lessons` | `code` |
| `writing_prompts`, `speaking_prompts`, `toeic_sw_prompts` | `code` |

- `load-seed` dùng service key; biến `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` quyết định nạp vào local hay cloud. Cờ `--target cloud` bỏ bản ghi có `cloud: false` (sample ielts.org) và audio ngoài ngân sách (F6).
- Cột `source`, `license` đã có từ sprint tạo bảng; thiếu (kể cả cột khoá `code` ở bảng trên) thì migration S8 chỉ thêm cột, không thêm bảng.
- Việc chia được (nghĩa VI theo lô 500 từ, đề theo cấp) chạy nhiều agent song song; mỗi lô phải qua `check-seed` trước khi gộp.

## F1. Từ vựng đầy đủ

- Nguồn: CEFR-J A1–B2 (7.799 dòng: A1 1.164 · A2 1.411 · B1 2.446 · B2 2.778) + Octanove C1/C2 + NAWL 1.2 (957 từ) + NGSL 1.2 (thứ hạng tần suất, 2.809 từ).
- A1–B1 đã có ở `content/vocab/a1-b1.jsonl` (S3). S8 làm thêm B2, C1/C2, từ NAWL chưa có trong list.
- Gộp: 1 dòng / (`lemma`, `pos`). Từ có ở nhiều list → giữ cấp CEFR-J; nếu chỉ có ở Octanove → C1/C2; chỉ có ở NAWL → gán B2 và cờ `academic = true` (giả định). Cột `sources` liệt kê mọi list chứa từ.
- Bù dữ liệu, theo thứ tự ưu tiên:

| Trường | Nguồn 1 | Nguồn 2 |
| --- | --- | --- |
| IPA (US) | Wiktionary (kaikki, tải từng từ) | CMUdict đổi ARPAbet → IPA |
| Link audio phát âm | Wiktionary `mp3_url` / `ogg_url` (Commons) | Không có → nút "đọc từ" bằng giọng trình duyệt |
| Nghĩa EN | Nghĩa đầu tiên của Wiktionary đúng từ loại | — |
| Ví dụ | Tatoeba (khớp dạng chữ: từ, +s, +ed, +ing) | Ví dụ Wiktionary |
| Nghĩa VI, chủ đề | Claude viết theo lô 500 từ (đúng từ loại, đúng nghĩa câu ví dụ) | — |

- Chủ đề: 12 chủ đề cố định của Thư viện từ vựng; gợi ý từ cột chủ đề của CEFR-J.
- Lỗi đã biết phải sửa khi duyệt: ví dụ Tatoeba sai từ loại (vd `leap` động từ → "leap year"); nghĩa Wiktionary là mảnh câu.
- **Đích:** ~10k dòng. IPA ≥ 99%, nghĩa EN ≥ 90%, ví dụ ≥ 95%, nghĩa VI 100%, chủ đề 100%. Script in bảng phủ (số dòng, % từng trường) như `content/vocab/README.md`.
- Bộ từ: deck "Cốt lõi" theo cấp (A1…C2), deck "Học thuật IELTS" (NAWL), deck theo chủ đề.

## F2. VOA

- `fetch-voa`: đọc RSS 3 cấp (Beginning / Intermediate / Advanced) + Let's Learn English 1–2 → mở trang bài → lấy MP3 (`*_hq.mp3`), transcript, "Words in This Story", ngày, cấp.
- Lọc: bỏ bài có chữ AP / Reuters / AFP ở dòng tác giả hoặc ghi nguồn; bỏ bài không có MP3 hoặc transcript.
- Crawl 1 lần, lưu `content/raw/voa/<id>/` (html, mp3, json). Chạy lại thì bỏ qua bài đã có. Giãn cách ≥ 1 giây/request.
- Tách câu transcript → `align-whisper` (faster-whisper, `word_timestamps=True`) → `media_sentences` (thời điểm bắt đầu/kết thúc, chữ, thời điểm từng từ).
- Câu căn lệch (khớp chữ < 85% với transcript) → không tạo câu đó, ghi vào báo cáo.
- `media`: tiêu đề, cấp CEFR (Beginning → A2, Intermediate → B1, Advanced → B2; giả định), thời lượng, `source = 'voa'`, `license = 'public-domain'`, URL gốc.
- `dictation_items`: câu 5–20 từ từ bài A2–B1, kèm đoạn audio (thời điểm đầu/cuối trong file MP3, không cắt file).
- IPA từng câu: ghép IPA từ `words`/CMUdict; dịch VI từng câu: không làm sẵn (Gemini khi người học bấm, có cache).
- **Đích:** local: toàn bộ bài lọc được. Cloud: 300 bài (ưu tiên A2–B1, ≤ 6 phút), 1.000 câu chính tả.

## F3. Đề IELTS Đọc + Nghe (Academic)

- Claude viết đề vào seed. Không chép, không phỏng theo sách Cambridge hay đề ETS.
- **Reading:** mỗi đề 3 bài đọc, tổng 2.150–2.750 từ, 40 câu (P1 Q1–13, P2 Q14–26, P3 Q27–40), 60 phút. Đoạn có nhãn A, B, C…
- **Listening:** mỗi đề 4 phần × 10 câu = 40 câu, ~30 phút audio. P1 hội thoại đời thường (2 người) · P2 độc thoại đời thường · P3 hội thoại học thuật (2–4 người) · P4 bài giảng.
- Mỗi câu: thứ tự, nội dung, lựa chọn (nếu có), đáp án + biến thể chấp nhận, `evidence_span` (vị trí đoạn/câu trong bài đọc hoặc mốc thời gian trong transcript), cặp paraphrase (câu hỏi ↔ bài), độ khó (1–3), chủ đề.
- `question_groups`: dạng câu, hướng dẫn, giới hạn từ ("NO MORE THAN TWO WORDS").
- Phủ đủ dạng: Reading 14 dạng, Listening 10 dạng (danh sách: mục "Định dạng IELTS" trong [content.md](../architecture/content.md)); mỗi dạng xuất hiện ở ≥ 3 đề.
- Chủ đề: 13 chủ đề của hub "Theo chủ đề"; mỗi chủ đề ≥ 2 bài đọc.
- Bài kiểm tra đầu vào (S5): gắn cờ `diagnostic` cho nhóm câu ở 3 mức dễ/vừa/khó, đủ 3 testlet × 3 mức × 2 kỹ năng.
- Sample test ielts.org: chỉ nạp local (`cloud: false`), giữ nguyên văn, `source = 'ielts.org'`, ghi "IELTS Partners".
- **Đích:** 10 đề Reading (30 bài đọc, 400 câu) + 10 đề Listening (40 phần, 400 câu, ~300 phút audio). Giả định — đủ cho Chế độ thi cuối 4 mốc + luyện theo dạng.

## F4. Đề IELTS Viết + Nói, bài mẫu

- **Writing Task 1 (Academic):** 7 dạng (Line, Bar, Pie, Table, Process, Map, Mixed); biểu đồ lưu JSON (app vẽ, không lưu ảnh). Đề ≥ 150 từ, 20 phút.
- **Writing Task 2:** 5 dạng (Opinion, Discussion, Two-part, Adv/disadv, Problem–solution), ≥ 250 từ, 40 phút.
- **Speaking:** P1 11 chủ đề, mỗi chủ đề 4–5 câu · P2 cue card 5 loại (Person, Place, Object, Event, Activity), mỗi thẻ 1 đề + 3–4 gợi ý · P3 mỗi cue card 3 câu, gắn 1 trong 8 dạng (Quan điểm, Nguyên nhân, Tác động, Ưu–nhược, So sánh, Thay đổi, Dự đoán, Giải pháp). Câu giám khảo có audio Kokoro (F6).
- **Bài mẫu:** Writing band 9 (~260 từ) + giải thích 4 tiêu chí + 6 collocation; Speaking P1 5 câu / P2 ~230 từ có nhãn chiến thuật.
- **Đích:** Task 1: 35 đề (7 dạng × 5) · Task 2: 50 đề (5 dạng × 10) · Speaking: 50 câu P1, 50 cue card, 150 câu P3 · bài mẫu: Writing 20, Speaking 15. Đủ để Mastery (2 bài đạt / dạng / band) có đề mới.

## F5. Đề TOEIC

- **L&R:** đề đủ 200 câu, 120 phút (Nghe 45' → Đọc 75'): P1 Ảnh 6 · P2 Hỏi–đáp 25 · P3 Hội thoại 39 (13 nhóm × 3) · P4 Bài nói ngắn 30 · P5 Điền câu 30 · P6 Điền đoạn 16 · P7 Đọc hiểu 54. Mỗi câu có cấp A2/B1/B2, giải thích, transcript EN.
- Giọng P2–P4: Kokoro, trộn giọng Mỹ/Anh, nhãn người nói (vd `W-Am`, `M-Br`).
- Ảnh P1: chỉ ảnh công cộng (ảnh VOA không thuộc AP/Reuters/AFP, hoặc ảnh CC0/công cộng trên Wikimedia Commons); lưu tác giả + license.
- **S&W:** 1 bộ = 19 câu, 80 phút. Writing Q1–5 câu theo tranh (2 từ bắt buộc) · Q6–7 email · Q8 luận ≥ 300 từ. Speaking 11 câu theo cấu trúc S7.
- Xếp lớp (S7): ~25 câu trộn các Part, 15 phút.
- Ngữ pháp TOEIC: 15 chủ đề (Word forms, Conjunctions, Adj/Adv, Prepositions, Pronouns, Tenses, Passive, Gerund/Inf, Relative…), dùng chung engine F7.
- **Đích:** 5 đề L&R (1.000 câu, ~225 phút audio) · 5 bộ S&W · 1 bài xếp lớp · ngữ pháp 15 chủ đề × 3 bài.

## F6. Audio Kokoro + căn thời gian

- `gen-audio-kokoro`: đọc transcript seed (có người nói, giọng, khoảng nghỉ) → WAV 24 kHz → nén MP3 mono 48 kbps (~0,36 MB/phút). Mỗi người nói 1 giọng cố định trong cả đề.
- Kokoro: `pip install "kokoro>=0.9.2" soundfile` + `espeak-ng`. Sinh theo lô, cache theo hash (chữ + giọng + tốc độ): chạy lại không sinh lại.
- `align-whisper`: chạy faster-whisper trên file đã sinh → thời điểm từng từ → ghi vào `test_sections` (transcript có timestamp) và mốc `evidence_span` của câu Nghe.
- Kiểm tra tự động: khớp chữ whisper ↔ transcript ≥ 95% mỗi phần; thấp hơn → sinh lại với giọng khác, vẫn thấp → báo cáo.
- File > 50 MB (trần mỗi file cloud) → tách theo phần.
- Ngân sách Storage cloud (trần 1 GB, giữ ≤ 900 MB):

| Nội dung | Ước tính |
| --- | --- |
| IELTS Listening 300 phút | ~110 MB |
| TOEIC Listening 225 phút | ~80 MB |
| Câu giám khảo IELTS + TOEIC S&W (~80 phút) | ~30 MB |
| VOA 300 bài × ≤ 6 phút | ~550 MB (nén lại 48 kbps) |
| Ảnh TOEIC P1 (30 ảnh × ~200 KB) | ~6 MB |
| **Tổng** | **~780 MB** |

- Audio phát âm từ: dùng link Commons, không lưu Storage. `load-seed --target cloud` dừng nếu tổng vượt 900 MB.

## F7. Ngữ pháp A1 → Nâng cao

- 4 tầng: A1–A2 · Nền tảng (band 5–6, 10 chủ đề) · Phát triển (6.5–7, 12 chủ đề) · Nâng cao (7.5+, 6 chủ đề). Cấp CEFR chủ đề tra theo CEFR-J Grammar Profile.
- Phần S3 đã làm (A1–B1) giữ nguyên; S8 viết phần còn thiếu cho đủ cấu trúc dưới đây.
- Bài học (Markdown có cấu trúc): ngữ cảnh IELTS · bảng cấu trúc · bảng so sánh · "Không nói" (sai → đúng) · "Vì sao" (đối chiếu tiếng Việt) · "Mẹo lấy band" · 4 ví dụ band cao. Giải thích có bản VI và EN.
- Bài tập: 27 câu/bài, 4 dạng: nhận diện A–D, điền từ, sửa lỗi (có câu "Câu đã đúng"), biến đổi câu. Mỗi câu có danh sách đáp án chấp nhận + giải thích.
- Tìm lỗ hổng: 1 câu/bài (A–D + "Tôi không biết"); Nền tảng 28 câu, Phát triển 25, Nâng cao 12.
- Luyện tổng hợp: Nền tảng 7 bộ, Phát triển 5, Nâng cao 2; mỗi bộ 12 câu.
- **Đích:** 28 chủ đề / 65 bài cho 3 tầng IELTS + tầng A1–A2 (giả định 10 chủ đề / 20 bài) → ~85 bài, ~2.300 câu bài tập.

## F8. Nội dung phụ

| Nội dung | Bảng | Đích (giả định) | Ghi chú |
| --- | --- | --- | --- |
| Collocations | `collocations` | 12 chủ đề × 50 | Ví dụ + nghĩa VI |
| Phrasal verbs | `phrasal_verbs` | 300 | Loại (tách được / không / không tân ngữ), "dùng trong Task 2" hay "chỉ khi nói" |
| Ý tưởng | `ideas` | 12 chủ đề × 10 luận điểm Ủng hộ/Phản đối | Cho Task 2 và Speaking P3 |
| 42 âm | `sounds`, `sound_words` | 42 âm × 10 từ + 4 cặp minimal pair | Từ chọn bằng CMUdict; video chỉ lưu link YouTube |
| Bài học dạng chat | `lessons` | IELTS 4 kỹ năng × 6 bài · TOEIC 4 × 6 | Mỗi bài 3–4 phần, 15–20 phút |

## F9. Kiểm tra và duyệt

- `check-seed` (chạy trong CI + trước `load-seed`), lỗi → dừng, in file + dòng:
  - Đúng schema (zod dùng chung với app).
  - Reading: 3 bài, tổng 2.150–2.750 từ, 40 câu. Listening: 4 phần × 10 câu. TOEIC L&R: số câu từng Part như F5.
  - `evidence_span` có thật trong bài (chuỗi con của văn bản hoặc mốc trong transcript).
  - Đáp án nằm trong lựa chọn (MCQ); câu điền có đáp án ≤ giới hạn từ.
  - Khoá tự nhiên không trùng; mọi bản ghi có `source` + `license`.
  - Từ vựng: cấp CEFR hợp lệ; nghĩa VI không rỗng.
- Checklist duyệt tay (chủ dự án hoặc agent review, mỗi lô đọc 10%, tối thiểu 3 mục):
  - [ ] Đúng format IELTS / TOEIC (số câu, dạng câu, giới hạn từ, thời gian).
  - [ ] Đáp án đúng, duy nhất; `evidence_span` chỉ đúng chỗ.
  - [ ] Độ dài bài đúng chuẩn; cấp CEFR hợp với người học.
  - [ ] Nghĩa VI đúng từ loại, đúng ngữ cảnh ví dụ.
  - [ ] Không có câu chép từ sách / đề có bản quyền.
  - [ ] Audio nghe rõ, đúng người nói, không đọc sai chữ.
- Báo lỗi nội dung: người học bấm "Báo lỗi" → `content_reports`. Cài đặt → Quản trị có danh sách báo lỗi (nội dung, lý do, ngày, trạng thái mở/đã sửa). Sửa trong seed → nạp lại → đánh dấu đã sửa.

## F10. Đưa lên mạng

### Hạ tầng

| Phần | Cấu hình |
| --- | --- |
| Supabase Cloud (miễn phí) | 1 project, vùng Singapore. Giới hạn: DB 500 MB, Storage 1 GB (file ≤ 50 MB), egress 5 GB/tháng, **tạm dừng sau 1 tuần không hoạt động** |
| Migration | `supabase link` + `supabase db push` (cùng migration với local); bucket Storage cùng tên |
| Nội dung | `load-seed --target cloud` |
| Vercel Hobby | 1 project, thư mục gốc là app web (sau Task 9c: `apps/web`, API Hono gắn trong route). Dùng cá nhân, phi thương mại |

- Biến môi trường trên Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (chỉ server), `GEMINI_API_KEY`, `GEMINI_MODEL_GRADE`, `GEMINI_MODEL_LIGHT`, `GEMINI_MODEL_SPEECH`, `AI_DAILY_LIMIT`, `SPEECH_PROVIDER=gemini`, `CRON_SECRET`, `NEXT_PUBLIC_GOOGLE_AUTH=1`.
- Không commit khoá; `.env.local` chỉ ở máy.

### Đăng nhập Google

- Google Cloud Console → OAuth client loại Web → redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`.
- Supabase → Auth → bật Google (client id/secret). Site URL = domain Vercel; thêm redirect `https://<domain>/auth/callback`.
- Màn `/login`: nút "Đăng nhập với Google" hiện khi `NEXT_PUBLIC_GOOGLE_AUTH=1` (ẩn ở local). Người dùng Google lần đầu → trigger tạo `profiles` như email → khảo sát đầu vào.
- Email + mật khẩu vẫn giữ. Mail xác nhận dùng mail mặc định của Supabase (giới hạn số thư/giờ thấp).

### `SpeechProvider`

```text
interface SpeechProvider
  transcribe(audio: Blob, mime) → { text, words: [{ w, start, end, conf | null }], durationSec }
getSpeechProvider() → Whisper (SPEECH_PROVIDER=whisper, mặc định) | Gemini
```

- `WhisperSpeechProvider`: như [speech.md](../architecture/speech.md) (máy cá nhân).
- `GeminiSpeechProvider` (Vercel): gửi audio inline (webm/opus; trần 20 MB; ~32 token/giây audio), yêu cầu JSON gồm chữ + thời điểm bắt đầu/kết thúc từng từ; kiểm bằng zod. `conf = null`.
- Mỗi lần nhận giọng = 1 lượt AI: chạy qua `ai_jobs` loại `transcribe` (migration S8 chỉ mở rộng `check` của cột loại job), tính vào `ai_usage`, có cache theo hash file.
- Kiểm tra im lặng vẫn chạy trước (trình duyệt + server) → không tốn lượt. Transcript < 5 từ → không chấm.
- Số đo: từ/phút, ngập ngừng tính từ thời điểm Gemini trả; độ tin = trống → tiêu chí Phát âm ghi "ước lượng từ transcript".
- Riêng tư: trên Vercel, audio luôn gửi lên Google để nhận giọng. Lần ghi âm đầu hiện thông báo 1 lần: "Bản ghi âm được gửi tới Google để chuyển thành chữ; Google có thể dùng dữ liệu để cải thiện dịch vụ." Công tắc "Gửi audio cho AI chấm phát âm" giữ ý nghĩa: có gửi audio vào bước chấm hay không.

### Chạy việc nền trên Vercel

- Vercel không chạy tiến trình nền lâu → worker `ai_jobs` chạy theo yêu cầu: xử lý ngay sau khi nộp bài (sau khi trả phản hồi) + trang kết quả hỏi lại mỗi 3 giây, mỗi lần xử lý tối đa 1 job đến hạn.
- Cron Vercel 1 lần/ngày `/api/cron/keepalive` (kiểm `CRON_SECRET`): truy vấn nhẹ vào DB để Supabase không tạm dừng; dọn job `failed` quá 30 ngày.
- Sao lưu: `backup.sh` nhận `SUPABASE_DB_URL` (chuỗi kết nối cloud) → `pg_dump` + tải bucket Storage về `BACKUP_DIR`. Chạy tay hằng tuần từ máy cá nhân.

## Dữ liệu

- Không thêm bảng. Dùng bảng S2–S7: `words`, `decks`, `deck_words`, `collocations`, `phrasal_verbs`, `ideas`, `tests`, `test_sections`, `question_groups`, `questions`, `writing_prompts`, `speaking_prompts`, `toeic_sw_prompts`, `grammar_tiers`, `grammar_topics`, `grammar_lessons`, `grammar_exercises`, `media`, `media_sentences`, `dictation_items`, `sounds`, `sound_words`, `lessons`, `content_reports`, `ai_jobs`.
- Migration S8 (nếu cần): thêm cột `source`, `license` còn thiếu; mở rộng loại job `transcribe`. Không đổi dữ liệu người học.
- Seed mẫu S1–S7 (`source = 'original'`, nhận theo khoá tự nhiên có trong file seed mẫu của sprint): xoá khỏi DB khi nạp thật, trừ dòng người học đã có lượt làm bài (giữ để lịch sử không gãy).

## Không làm ở sprint này

- Nội dung IELTS General Training (Reading GT, thư Task 1 GT) — để sau.
- Nghe mở rộng LibriVox, Spoken Wikipedia; tải video TED/BBC (chỉ link).
- Sinh nội dung bằng Gemini lúc chạy để đổ vào kho đề (Gemini chỉ chấm, gia sư, giải thích).
- Chuyển dữ liệu học từ Supabase local lên cloud (giả định: bắt đầu lại trên cloud).
- Tên miền riêng; thanh toán; bảng xếp hạng; Google Calendar; Talk voice thời gian thực.

## Bạn chuẩn bị

1. Python 3.11+, `espeak-ng`, `ffmpeg` trên máy (sinh và nén audio).
2. Tài khoản Supabase (tạo 1 project) và Vercel (nối repo GitHub).
3. OAuth client Google trong Google Cloud Console.
4. Tải tay `CEFRJ_wordlist_ver1.6.zip` từ trang download CEFR-J (nếu muốn bản 1.6 thay 1.5).
5. Duyệt mẫu nội dung theo checklist F9.

## Xong khi (DoD)

- [ ] `check-seed` xanh trên toàn bộ `content/seed/`; test của script: đề Reading 39 câu → lỗi; `evidence_span` không có trong bài → lỗi; đáp án 3 từ với giới hạn 2 → lỗi; thiếu `license` → lỗi.
- [ ] `load-seed --target local` chạy 2 lần liên tiếp → số dòng các bảng không đổi lần 2.
- [ ] `words` ~10k dòng; bảng phủ in ra đạt đích F1 (IPA ≥ 99%, nghĩa VI 100%…); mọi dòng có `source` + `license`.
- [ ] VOA: không bài nào chứa AP/Reuters/AFP; bấm thử 1 bài shadowing → chữ tô theo audio đúng từng câu.
- [ ] Đủ số đề F3–F5; mỗi dạng câu Reading/Listening có ≥ 3 đề; làm thử 1 đề Reading, 1 đề Listening, 1 đề TOEIC L&R ở Chế độ thi → điểm và band tính đúng.
- [ ] Audio: mọi phần nghe khớp whisper ≥ 95%; tổng audio cloud ≤ 900 MB.
- [ ] Ngữ pháp: đủ 4 tầng, 27 câu/bài; Tìm lỗ hổng chạy đủ số câu từng tầng.
- [ ] Checklist duyệt F9 ghi kết quả từng lô (người duyệt, số mục, lỗi đã sửa).
- [ ] Bản Vercel: mở domain → đăng nhập Google → khảo sát đầu vào → dashboard; đăng nhập email vẫn chạy; user A không đọc được dữ liệu user B (RLS trên cloud).
- [ ] Nói trên Vercel: ghi âm 1 câu Part 1 → hiện thông báo gửi audio (lần đầu) → có transcript + chấm; ghi âm im lặng → "Không nghe thấy giọng", `ai_usage` không tăng.
- [ ] `SpeechProvider` test: `FakeProvider` trả JSON sai → job thử lại; `SPEECH_PROVIDER` không đặt → dùng whisper.
- [ ] Gọi `/api/cron/keepalive` không có `CRON_SECRET` → 401; có → 200.
- [ ] `SUPABASE_DB_URL=<cloud> bash backup.sh` → có `db.sql` trong file sao lưu.
- [ ] `npm test` + `npm run build` xanh; sample ielts.org không có trên bản cloud.
