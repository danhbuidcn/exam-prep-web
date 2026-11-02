# Nội dung

Thuộc: [Kiến trúc](index.md). Nạp thật ở [S8](../sprint-8/index.md); S1–S7 dùng seed mẫu (riêng từ vựng A1–B1 nạp thật ở S3: [content/vocab/README.md](../../../content/vocab/README.md)). Giấy phép kiểm tra ngày 2026-10-31; **[chưa xác minh]** = không đọc được trang chính thức.

## Nguồn và giấy phép

| Nguồn | Giấy phép | Cách dùng | Lưu |
| --- | --- | --- | --- |
| VOA Learning English | Công cộng (trừ bài AP/Reuters/AFP) | Tải về lưu DB; shadowing, chính tả, nghe mở rộng | `attribution` |
| CEFR-J 1.6 (A1–B2) | © Tono Lab, dùng được nếu trích dẫn | Gán cấp CEFR | Ghi nguồn |
| Octanove (C1/C2) | CC BY-SA 4.0 | Cấp C1/C2 | Giữ BY-SA |
| NGSL 1.2 · NAWL 1.2 | CC BY-SA 4.0 | Tần suất; từ học thuật IELTS | Giữ BY-SA |
| Wiktionary (kaikki.org) | CC BY-SA 4.0 | Nghĩa, IPA, link audio — chỉ phần giao với list (~10k từ) | Ghi nguồn |
| CMUdict | BSD | IPA dự phòng, đếm âm tiết | — |
| Tatoeba | CC BY 2.0 FR (audio: theo từng dòng) | Câu ví dụ; audio chỉ dòng có license | Ghi nguồn |
| Kokoro-82M | Apache-2.0 | Sinh audio đề nghe | — |
| ielts.org (band descriptors, sample test) | Cá nhân, phi thương mại, ghi nguồn | Prompt chấm; luyện local, giữ nguyên văn | IELTS Partners |
| Claude viết | Của dự án | Đề R/L/W/S, bài ngữ pháp, collocations, phrasal verbs, ý tưởng, nghĩa VI | `source = 'original'` |
| BBC Learning English · TED | Hạn chế | **Chỉ lưu link**, không bundle | URL + ghi chú |
| LibriVox · Spoken Wikipedia | Công cộng · CC BY-SA | Nghe mở rộng B2+, ưu tiên thấp (không làm ở S8) | Ghi nguồn |

**Không dùng:** Cambridge IELTS, ETS, web luyện thi thương mại khác, Oxford 3000/5000, AWL, English Vocabulary Profile.

- Mọi dòng `words`, `tests`, `media`, `dictation_items` có `source` + `license`.

## Chi tiết từng nguồn

### VOA Learning English

- Giấy phép: text, MP3, ảnh, video là công cộng; được in lại cho giáo dục và thương mại. Ghi nguồn `learningenglish.voanews.com`. Điều khoản: https://learningenglish.voanews.com/p/6861.html
- **Lọc:** bỏ bài, ảnh, video ghi nguồn AP, Reuters, AFP (có bản quyền riêng).
- Không có bài mới từ 03/2025 (USAGM đóng cửa). Kho cũ còn truy cập được, đủ dùng 15 tháng. Site có thể bị gỡ → **crawl 1 lần, lưu bản sao cục bộ**.
- 3 cấp: Beginning (`/p/5609.html`), Intermediate (`/p/5610.html`), Advanced (`/p/5611.html`). Khoá Let's Learn English Level 1 và 2, mỗi khoá 52 tuần.
- Không có API. Hơn 30 feed RSS dưới `/api/...`, danh sách ở https://learningenglish.voanews.com/rssfeeds
- Cách lấy: RSS → danh sách bài → đọc HTML trang bài. Enclosure trong RSS chỉ là ảnh. Trang bài có link MP3 trực tiếp (`voa-audio.voanews.eu/.../*_hq.mp3`, 128 kbps), transcript đầy đủ và mục "Words in This Story" (gợi ý từ vựng).

### Danh sách từ

| List | Giấy phép | Tải về | Ghi chú |
| --- | --- | --- | --- |
| CEFR-J 1.6 (A1–B2) | © Tono Lab, TUFS; nghiên cứu và thương mại được, phải trích dẫn; được tạo bản phái sinh | https://www.cefr-j.org/download.html → `CEFRJ_wordlist_ver1.6.zip` | Tải qua link trên trang; đoán thẳng URL zip trả lỗi 500 |
| CEFR-J 1.5 CSV | Như trên | `https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/cefrj-vocabulary-profile-1.5.csv` | Đang dùng (S3). 7.799 dòng: A1 1.164 · A2 1.411 · B1 2.446 · B2 2.778. Cột `headword, pos, CEFR, …` |
| Octanove C1/C2 1.0 | CC BY-SA 4.0 | `…/olp-en-cefrj/master/octanove-vocabulary-profile-c1c2-1.0.csv` | Cùng repo |
| CEFR-J Grammar Profile 20180315 | Như CEFR-J | `…/olp-en-cefrj/master/cefrj-grammar-profile-20180315.csv` | Gán cấp CEFR cho chủ đề ngữ pháp; dịch một phần từ tiếng Nhật |
| NGSL 1.2 (~2.8k) | CC BY-SA 4.0 | `https://www.newgeneralservicelist.com/s/NGSL_12_stats.csv` | 2.809 dòng; cột Lemma, SFI Rank, SFI, Adjusted Frequency per Million (U). Có thêm `_lemmatized_for_teaching.csv`, `_with_English_definitions.xlsx` |
| NAWL 1.2 (957 từ) | CC BY-SA 4.0 | https://www.newgeneralservicelist.com/new-academic-word-list (CSV/XLSX) | Từ học thuật cho IELTS |

- Câu trích dẫn CEFR-J: "CEFR-J Wordlist Version 1.6. Compiled by Yukio Tono, Tokyo University of Foreign Studies. Retrieved from http://www.cefr-j.org/download.html" (đổi số phiên bản theo file dùng).
- Câu ghi nguồn NGSL/NAWL: "Browne, C., Culligan, B., & Phillips, J. newgeneralservicelist.com. CC BY-SA 4.0".
- BY-SA: nếu phân phối list đã chỉnh sửa thì phải giữ license BY-SA.
- Không bundle: Oxford 3000/5000 (© OUP, không license mở **[chưa xác minh]**), AWL Coxhead (không ghi license **[chưa xác minh]**, dùng NAWL thay), English Vocabulary Profile (© Cambridge **[chưa xác minh]**).

### Từ điển, IPA, phát âm

- **Wiktionary qua kaikki.org** (Wiktextract): CC BY-SA 4.0 + GFDL. Dump đầy đủ 2,9 GB nén / 24,8 GB giải nén, cập nhật hằng tuần → **không tải cả dump**. Tải từng từ: `https://kaikki.org/dictionary/English/meaning/<chữ đầu>/<2 chữ đầu>/<từ>.jsonl` (cách làm trong `content/scripts/build-vocab.py`, cache ở `content/vocab/raw/kaikki-extract.jsonl`). Lấy nghĩa, IPA, trường `ogg_url`/`mp3_url` (audio phát âm trên Wikimedia Commons). Ghi nguồn: https://en.wiktionary.org, trích bởi https://kaikki.org; file dẫn xuất theo CC BY-SA 4.0.
- **CMUdict**: BSD (© CMU 1993–2015), dùng tự do kể cả thương mại. `https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict` (~3,6 MB). Ký âm ARPAbet → đổi sang IPA bằng bảng ánh xạ (trọng âm gần đúng). Dùng khi Wiktionary thiếu IPA, để đếm âm tiết, và tìm từ chứa 1 âm (phát âm 42 âm).

### Tatoeba

- Câu: CC BY 2.0 FR; một phần CC0; câu Anh/Nhật từ Tanaka Corpus là công cộng. Ghi nguồn: "Sentences from Tatoeba.org, CC BY 2.0 FR"; mỗi câu xem tác giả tại `https://tatoeba.org/en/sentences/show/<id>`.
- Audio: license do từng người đóng góp chọn. **Lọc: chỉ nhận dòng có cột license không trống**; trống = không được dùng ngoài Tatoeba.
- File (xuất hằng tuần, thứ Bảy 06:30 UTC, trang https://tatoeba.org/en/downloads):
  - Câu tiếng Anh: `https://downloads.tatoeba.org/exports/per_language/eng/eng_sentences.tsv.bz2` (~25 MB)
  - Cặp câu dịch: `https://downloads.tatoeba.org/exports/links.tar.bz2`
  - Audio: `https://downloads.tatoeba.org/exports/sentences_with_audio.tar.bz2` (có cột license)
- Ghép câu với từ theo dạng chữ (từ, +s/+ed/+ing), chưa kiểm từ loại → cần duyệt mẫu.

### ielts.org

- Tài liệu dùng được cho cá nhân, phi thương mại: copy, tải, in nếu ghi nguồn "IELTS Partners". **Cấm sửa và cấm đăng lại lên website khác.** Điều khoản: https://ielts.org/legal/ielts-copyright-and-trade-mark-statement
- Band descriptors (PDF): Writing https://ielts.org/cdn/Guides/ielts-writing-band-descriptors.pdf (bản 05/2023) · Speaking https://ielts.org/cdn/ielts-guides/ielts-speaking-band-descriptors.pdf. Đưa vào prompt chấm, giữ nguyên văn.
- Sample test: chỉ luyện trên máy local, giữ nguyên văn, ghi nguồn; **không nạp lên bản Vercel/Supabase Cloud** (là đăng lại lên web).

### Chỉ lưu link (không bundle)

| Nguồn | Lý do | Cách dùng |
| --- | --- | --- |
| BBC Learning English | Chỉ cho "personal non-commercial use" **[chưa xác minh]** | URL + ghi chú, mở trên trang BBC |
| TED / TED-Ed | CC BY-NC-ND 4.0; phải dùng player nhúng; cấm tải, cấm cắt clip; transcript chỉ dùng kèm video, không sửa | URL + metadata, nhúng player; không làm bài chép chính tả từ transcript |
| YouTube (video 42 âm…) | Bản quyền chủ kênh | Chỉ link/nhúng |

### Đề và audio do dự án tạo

| Công cụ | Giấy phép | Cài / chạy | Dùng |
| --- | --- | --- | --- |
| Kokoro-82M | Apache-2.0 | `pip install "kokoro>=0.9.2" soundfile` + `espeak-ng`; 54 giọng, có en-US, en-GB | **Chính:** sinh audio đề nghe, câu giám khảo, câu ví dụ. Sinh theo lô 1 lần |
| Piper (`pip install piper-tts`) | Code GPL-3.0; license từng giọng ghi trong MODEL_CARD | Local, giọng en_US/en_GB | Dự phòng; xem MODEL_CARD trước khi chọn giọng |
| faster-whisper | MIT | `pip install faster-whisper`, `word_timestamps=True` | Căn thời gian từng từ cho audio VOA và Kokoro (karaoke, chính tả). Model small int8 ~1,5 GB RAM |
| whisper.cpp | MIT | Xem [speech.md](speech.md) | Nhận giọng người học |

- Không dùng `speechSynthesis` của trình duyệt cho đề nghe thật (Linux dùng eSpeak, giọng kém); chỉ fallback "đọc từ".

### Định dạng IELTS (cho checklist duyệt đề)

| Phần | Định dạng |
| --- | --- |
| Listening | ~30 phút, 4 phần, 40 câu (1 điểm/câu). P1 hội thoại đời thường · P2 độc thoại đời thường · P3 hội thoại học thuật · P4 bài giảng. Dạng: MCQ, matching, plan/map/diagram labelling, form/note/table/flow-chart completion, sentence completion, short answer |
| Reading Academic | 60 phút, 3 bài đọc tổng 2.150–2.750 từ, 40 câu. Dạng: MCQ, T/F/NG, Y/N/NG, matching information/headings/features/sentence endings, sentence completion, summary/note/table/flow-chart completion, diagram label, short answer. Viết quá giới hạn từ → sai |
| Writing | 60 phút. Task 1 ~20 phút, ≥ 150 từ. Task 2 ~40 phút, ≥ 250 từ |
| Speaking | 11–14 phút. P1 4–5 phút · P2 chuẩn bị 1 phút + nói ~2 phút · P3 4–5 phút. 4 tiêu chí: Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, Pronunciation |

- Nguồn: các trang `ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-{listening,reading,writing,speaking}`.

## Quy trình nạp (seed)

```text
content/
  raw/         tải về (không commit file lớn)
  seed/        file seed do Claude viết (JSON/Markdown) — commit
  scripts/     import-wordlists · import-kaikki · fetch-voa · gen-audio-kokoro · align-whisper
        │
        ▼
 kiểm tra (checklist) ──▶ nạp vào Supabase (upsert theo khoá tự nhiên) ──▶ audio vào Storage
```

| Bước | Việc | Sprint |
| --- | --- | --- |
| 1 | Seed mẫu mỗi module đủ để học thử | S2–S7 |
| 2 | Nhập CEFR-J + Octanove + NGSL + NAWL → `words` | S8 |
| 3 | Lọc kaikki theo list → nghĩa, IPA, audio link; CMUdict bù IPA | S8 |
| 4 | Tatoeba → câu ví dụ (ghi nguồn) | S8 |
| 5 | Crawl VOA 1 lần qua RSS, đọc trang bài lấy MP3 + transcript, bỏ AP/Reuters/AFP | S8 |
| 6 | Sinh đề R/L/W/S; audio Kokoro; căn timestamp bằng whisper | S8 |
| 7 | Bài ngữ pháp A1 → Nâng cao | S8 |

- Checklist duyệt đề: đúng format IELTS (số câu, dạng câu, giới hạn từ), mỗi đáp án có `evidence_span`, độ dài bài đúng chuẩn, cấp CEFR phù hợp, nghĩa VI đúng.
- Nạp chạy lại được (upsert), không tạo trùng.
- VOA không còn nội dung mới từ 03/2025 → tải 1 lần, lưu cục bộ.

## Giới hạn lưu trữ

- Supabase Cloud Free: DB 500 MB, Storage 1 GB (mỗi file ≤ 50 MB), egress 5 GB/tháng. VOA ~1 MB/phút ở 128 kbps → vài trăm bài là đầy 1 GB.
- Vì vậy: audio nén mono 48 kbps (~0,36 MB/phút) trước khi tải lên; bản cloud chỉ chứa phần audio trong ngân sách ([S8](../sprint-8/index.md)); bản đầy đủ giữ ở Supabase local.
