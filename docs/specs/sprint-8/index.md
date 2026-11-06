# Sprint 8 — Nạp nội dung thật + đưa lên mạng

Thuộc: [Spec tổng](../index.md) · S8. Nguồn, giấy phép, link tải: [content.md](../architecture/content.md).

## Mục tiêu

- Thay seed mẫu bằng nội dung thật, mỗi dòng có nguồn + giấy phép: ~10k từ, đề IELTS + TOEIC, ngữ pháp A1 → Nâng cao, VOA.
- Audio đề nghe sinh bằng Kokoro, có thời điểm từng từ.
- Mọi file seed qua kiểm tra tự động + duyệt trước khi nạp; nạp lại không trùng.
- Đưa lên mạng: Vercel + Supabase Cloud miễn phí, đăng nhập Google, nhận giọng bằng Gemini trên Vercel.

## Phạm vi

| Mã | Chức năng | Chi tiết |
| --- | --- | --- |
| F1 | Từ vựng đầy đủ (~10k) | [F1](F1-vocab.md) |
| F2 | VOA | [F2](F2-voa.md) |
| F3 | Đề IELTS Đọc + Nghe | [F3](F3-ielts-reading-listening.md) |
| F4 | Đề IELTS Viết + Nói, bài mẫu | [F4](F4-ielts-writing-speaking.md) |
| F5 | Đề TOEIC | [F5](F5-toeic.md) |
| F6 | Audio Kokoro + căn giờ | [F6](F6-audio.md) |
| F7 | Ngữ pháp A1 → Nâng cao | [F7](F7-grammar.md) |
| F8 | Nội dung phụ | [F8](F8-extra-content.md) |
| F9 | Kiểm tra và duyệt | [F9](F9-review.md) |
| F10 | Đưa lên mạng | [F10](F10-deploy.md) |

**Không làm ở S8:** IELTS General Training · LibriVox, Spoken Wikipedia, tải video TED/BBC · AI sinh đề lúc chạy · chuyển dữ liệu học từ local lên cloud · tên miền riêng.

## Luồng tổng

### Chuẩn bị

```mermaid
flowchart TD
  A["content/raw · tải về, không commit"] --> C["check-seed"]
  B["content/seed · Claude viết, commit"] --> C
  C --> D["Duyệt mẫu"]
```

### Xử lý và nạp

```mermaid
flowchart TD
  A["gen-audio-kokoro"] --> B["align-whisper"] --> C["Nén audio"] --> D["load-seed --target local | cloud"] --> E[("Supabase: bảng nội dung + Storage")]
```


## Quy ước nội dung

- File: `content/seed/<module>/<mã>.json`, 1 file = 1 đề / 1 bài / 1 lô từ.
- Mỗi bản ghi có `source` (`original` · `cefr-j` · `voa` · `tatoeba` · `wiktionary` · `ielts.org`…) và `license`. Claude viết: `original` / `project`.
- `load-seed` dùng service key; `SUPABASE_URL` quyết định local hay cloud. `--target cloud` bỏ bản ghi `cloud: false` và audio ngoài ngân sách.
- Việc chia được (nghĩa VI theo lô 500 từ, đề theo cấp) chạy nhiều agent song song; mỗi lô qua `check-seed` trước khi gộp.
- Không thêm bảng. Migration S8 (nếu cần) chỉ thêm cột `source`, `license`, `code` còn thiếu và loại job `transcribe`.
- Seed mẫu S1–S7: xoá khi nạp thật, trừ dòng đã có người làm bài.

| Bảng | Khoá để nạp lại không trùng |
| --- | --- |
| `words` | `lemma` + `pos` |
| `tests` | `program` + `code` (vd `ielts-ac-r-01`) |
| `tests.body` (phần, nhóm, câu) | `id` cố định trong file seed |
| `media` | `source_url` |
| `media_sentences` | `media_id` + `idx` |
| `dictation_items`, `lessons`, `writing_prompts`, `speaking_prompts`, `toeic_speaking_writing_prompts` | `code` |
| `grammar_topics`, `grammar_lessons` | `slug` |

## Bạn chuẩn bị

1. Python 3.11+, `espeak-ng`, `ffmpeg`.
2. Tài khoản Supabase và Vercel.
3. OAuth client Google.
4. (Tuỳ chọn) Tải tay `CEFRJ_wordlist_ver1.6.zip`.
5. Duyệt mẫu theo checklist [F9](F9-review.md).

## Xong khi (DoD)

- [ ] `check-seed` xanh; đề Reading 39 câu → lỗi; `evidence_span` không có trong bài → lỗi; thiếu `license` → lỗi.
- [ ] `load-seed --target local` chạy 2 lần → số dòng không đổi.
- [ ] `words` ~10k, đạt đích F1; mọi dòng có nguồn + giấy phép.
- [ ] VOA không có bài AP/Reuters/AFP; shadowing tô chữ đúng nhịp.
- [ ] Đủ số đề F3–F5; mỗi dạng câu ≥ 3 đề; thi thử tính điểm đúng.
- [ ] Audio khớp whisper ≥ 95%; tổng audio cloud ≤ 900 MB.
- [ ] Ngữ pháp đủ 4 tầng, 27 câu / bài.
- [ ] Bản Vercel: đăng nhập Google → khảo sát → dashboard; user A không đọc dữ liệu B.
- [ ] Nói trên Vercel: có thông báo gửi audio lần đầu; im lặng → không tốn lượt.
- [ ] `/api/cron/keepalive` không có `CRON_SECRET` → 401; có → 200.
- [ ] `npm test`, `npm run build` xanh.

- [ ] Release cuối sprint: làm theo [release.md](../../release.md) (`scripts/release.sh <version> <versionCode>`).
