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
