# Nội dung

S1–S7 dùng seed mẫu (từ vựng A1–B1 nạp thật ở S3: [content/vocab/README.md](../../../content/vocab/README.md)). Nạp thật: [S8](../sprint-8/index.md). Giấy phép kiểm tra 2026-10-31; **[?]** = chưa xác minh.

## Nguồn

| Nguồn | Giấy phép | Dùng | Lấy ở |
| --- | --- | --- | --- |
| VOA Learning English | Công cộng (bỏ bài/ảnh AP, Reuters, AFP) | Shadowing, chính tả, nghe | RSS https://learningenglish.voanews.com/rssfeeds → trang bài có MP3 `*_hq.mp3` + transcript. Hết bài mới từ 03/2025 → crawl 1 lần |
| CEFR-J 1.5 CSV (A1–B2) | © Tono Lab, phải trích dẫn | Cấp CEFR (đang dùng) | `raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/cefrj-vocabulary-profile-1.5.csv` |
| Octanove C1/C2 | CC BY-SA 4.0 | Cấp C1/C2 | cùng repo, `octanove-vocabulary-profile-c1c2-1.0.csv` |
| CEFR-J Grammar Profile | Như CEFR-J | Cấp CEFR cho ngữ pháp | cùng repo, `cefrj-grammar-profile-20180315.csv` |
| NGSL 1.2 · NAWL 1.2 | CC BY-SA 4.0 | Tần suất, từ học thuật | newgeneralservicelist.com |
| Wiktionary (kaikki.org) | CC BY-SA 4.0 | Nghĩa, IPA, link audio | Từng từ: `kaikki.org/dictionary/English/meaning/<a>/<ab>/<từ>.jsonl` (không tải cả dump) |
| CMUdict | BSD | IPA dự phòng, đếm âm tiết | `raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict` |
| Tatoeba | CC BY 2.0 FR | Câu ví dụ; audio chỉ dòng có license | downloads.tatoeba.org/exports |
| ielts.org | Cá nhân, phi thương mại, không sửa, không đăng lại | Band descriptors trong prompt; sample test chỉ local | ielts.org |
| Kokoro-82M | Apache-2.0 | Sinh audio đề nghe | `pip install kokoro soundfile` + `espeak-ng` |
| faster-whisper | MIT | Căn thời gian từng từ cho audio | `pip install faster-whisper` |
| Claude viết | Của dự án | Đề, bài ngữ pháp, collocations, ý tưởng, nghĩa VI | `source = 'original'` |
| BBC, TED, YouTube | Hạn chế | Chỉ lưu link / nhúng | — |

- **Không dùng:** Cambridge IELTS, ETS, Oxford 3000/5000 [?], AWL [?], English Vocabulary Profile [?].
- Mọi dòng `words`, `tests`, `media`, `dictation_items` có `source` + `license` (+ `attribution` nếu cần).
- Trích dẫn CEFR-J: "CEFR-J Wordlist Version 1.6. Compiled by Yukio Tono, Tokyo University of Foreign Studies."
- Trích dẫn NGSL/NAWL: "Browne, C., Culligan, B., & Phillips, J. newgeneralservicelist.com. CC BY-SA 4.0".

## Định dạng IELTS (duyệt đề)

| Phần | Định dạng |
| --- | --- |
| Listening | ~30 phút, 4 phần, 40 câu |
| Reading Academic | 60 phút, 3 bài tổng 2.150–2.750 từ, 40 câu |
| Writing | 60 phút: Task 1 ≥ 150 từ, Task 2 ≥ 250 từ |
| Speaking | 11–14 phút: P1 4–5' · P2 1' chuẩn bị + 2' nói · P3 4–5' |

## Nạp

```text
content/raw/ (không commit) · content/seed/ (commit) · content/scripts/
  → checklist → upsert vào Supabase (chạy lại không trùng) → audio vào Storage
```

- Checklist đề: đúng format, mỗi đáp án có `evidence_span`, đúng cấp CEFR, nghĩa VI đúng.
- Supabase Free: DB 500 MB, Storage 1 GB. Audio nén mono 48 kbps trước khi tải lên.

## Lộ trình phát âm (F8)

Spec: [F8](../sprint-6/F8-pronunciation-path.md). Mỗi chặng 1 file `content/pronunciation/units/unit-<n>.json` (n = 0–7); mẫu: [unit-0.json](../../../content/pronunciation/units/unit-0.json).

```text
unit-<n>.json → node content/scripts/check-pronunciation.mjs (luật bên dưới)
  → scripts/gen-pronunciation-audio.sh (Kokoro bf_emma, en-gb) → content/seed/pronunciation-audio/<sha1>.mp3 (commit)
  → node content/scripts/seed-pronunciation.mjs [--cloud] → bảng pronunciation_* + bucket audio/pronunciation/
```

| Cấp | Trường |
| --- | --- |
| Chặng | `unit` · `name_vi` · `name_en` · `steps[]` (6–10) |
| Bước | `no` (1, 2, 3…) · `kind` learn / review / check · `title_vi` · `title_en` · `minutes` · `cards[]` · `items[]` |
| Thẻ luật | `heading` · `body`? · `split`? `[[chữ, "/âm/" hoặc "-" (câm)]]` · `examples[]` `{ word, ipa, note?, say?, say_ipa? }` |
| Câu (mọi dạng) | `type` · `why` (1 dòng "Vì sao") · `say`? (chữ để sinh audio) · `say_ipa`? (phiên âm để sinh audio, dùng khi TTS đọc chữ dễ sai: read, record, tear…) |

| `type` | Trường riêng | Đáp án |
| --- | --- | --- |
| count | `word` `ipa` `options` | `answer` = số âm (script đếm lại từ `ipa`) |
| group | `word` `parts` `[[chữ, âm]]` (ghép lại = `word`) | `target` = số thứ tự phần cần chạm |
| silent | `word` `ipa` | `silent` = vị trí chữ câm (đúng khi chạm 1 trong số đó) |
| hear-ipa | `say` `prompt` `reveal` `options` | `answer` |
| ipa-word | `ipa` `options` hoặc `typed: true` (+ `accept`?) | `answer` |
| word-ipa | `word` `options` (phiên âm) | `answer` |
| pair | `say` `options` `[[từ, phiên âm]]` | `answer` = từ |
| sort | `prompt` `bins` (âm, không có / /) `words` `[[từ, rổ]]` | rổ của từng từ |
| context | `sentence` `[trước, từ in đậm, sau]` `options` (phiên âm) | `answer` |
| spell | `say` `sentence` `[trước, "___", sau]` `options` | `answer` |
| stress | `word` `syllables` (ghép lại = từ, bỏ nhãn "(…)") `ipa` | `answer` = số thứ tự âm tiết |
| weak | `say` + `sentence` `[trước, "___", sau]` hoặc `count: true` · `options` | `answer` |
| say | `word` `ipa` `accept`? (từ đồng âm cũng tính đạt) | máy nghe ra đúng từ |

- Luật script: IPA Anh hợp lệ (44 âm + `i` `u` yếu; dấu `ˈ ˌ ː . ‿ ( )`; `ɡ` chứ không `g`); đáp án nằm trong lựa chọn; learn 2–4 thẻ; learn, check 8–10 câu; chỉ bước cuối là check (không thẻ); chặng 1–7 bước 1 là review (không thẻ, câu để trống: server lấy từ sổ lỗi chặng trước, thiếu thì lấy câu Kiểm tra chặng trước); hear-ipa, pair, spell, weak phải có audio. `--audio`: mọi audio đã sinh.
- Id cố định: `uid("pron-unit:<n>")`, `uid("pron-step:s<n>-<no>")`, `uid("pron-item:s<n>-<no>:<thứ tự>")`. Sửa câu giữ vị trí → giữ id (sổ lỗi vẫn trỏ đúng).
- Chữ hiển thị của nội dung (thẻ, vì sao) chỉ có tiếng Việt; tên chặng, tên bước có `_en`.
