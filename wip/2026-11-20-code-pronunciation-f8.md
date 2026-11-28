# Code Lộ trình phát âm F8 + nội dung 8 chặng
Nhánh: .

Trạng thái: 🔄 chạy bằng coord-run (owner ok 2026-11-20: "worker 2 xong thì làm code luôn")

## Input
Owner (2026-11-20): code luôn sau mockup. Spec + mockup đã chốt: [F8](../docs/specs/sprint-6/F8-pronunciation-path.md), [F3](../docs/specs/sprint-6/F3-pronunciation.md), demo chung `#/ielts/pronunciation` (`docs/specs/design/demo/js/screens/s6-pron.js`, `css/s6-pron.css`), danh sách màn [s6-practice.md](../docs/specs/design/screens/s6-practice.md), ảnh `docs/specs/design/screenshots/s6-pron-*`.

## Context
- Monorepo: `apps/web` (Next.js), `apps/api` (Hono `/api/v1`), `packages/core`, `packages/shared`; DB Cá nhân `supabase/`, DB Nội dung `supabase-content/`. Web không gọi thẳng Supabase. Chữ hiển thị ở file i18n riêng (`lib/i18n-s6/pronunciation.ts`), không viết tiếng Việt trong code.
- Migration: dùng timestamp `202611201000xx` (DB Cá nhân) và `202611201100xx` (DB Nội dung) để không trùng việc chạy song song.
- KHÔNG sửa Đường học (`packages/core/src/road/*`, `components/road/*`): việc `pronunciation` trên đường do [code-road-tiers](2026-11-20-code-road-tiers.md) làm. Ở đây chỉ cung cấp route `/ielts/pronunciation/step/next?from=road&node=…` và gọi `RoadFinish` khi xong bài (như các màn đã có).
- Audio: dùng đường Kokoro của C1 (`content/scripts/gen-dictation-audio.py`, giọng `bf_emma`, mp3 commit vào `content/seed/`, seed lên bucket `audio`). Từ chặng 4 (read, record, tear…) sinh từ phiên âm, không từ chữ; kiểm bằng cách nghe thử vài file. Chấm "đọc to" = whisper tại máy như F3.
- Chạy song song với F9 (Từ vựng) và code-road-tiers: không sửa file chung ngoài nav + i18n riêng.

## Mục: Code F8

### Plan chi tiết (worker đọc code xong, 2026-11-20)
- Nội dung: `content/pronunciation/units/unit-<n>.json`; kiểm bằng `node content/scripts/check-pronunciation.mjs`; audio `content/scripts/gen-pronunciation-audio.py` (Kokoro `bf_emma`, câu có `say_ipa` sinh từ phiên âm) → `content/seed/pronunciation-audio/<sha1>.mp3`; seed `content/scripts/seed-pronunciation.mjs` (upsert + tải audio lên bucket `audio/pronunciation/`).
- Bước Ôn tập không viết câu trong file: server ghép lúc mở bài (sổ lỗi chặng trước, thiếu thì lấy câu Kiểm tra chặng trước).
- Thêm bảng `pronunciation_attempts` (Cá nhân) để giữ đáp án lần đầu từng câu → server chấm và tính %, trình duyệt không gửi điểm.
- Đọc to: tải audio lên `POST /ielts/pronunciation/attempts/:id/say` → whisper (như S4) → chấm ở server. Máy không có whisper → câu không tính vào tổng (không phạt).
- Bảng 44 âm: dữ liệu tĩnh trong `packages/core/src/pronunciation/sounds.ts`; trang âm + trang luyện F3 để sau.
- Không sửa `components/road/*`: chỉ dùng lại `road.css`, `RoadFinish`, `roadNodeOf`.

- [x] Định dạng nội dung: `content/pronunciation/units/<chặng>.json` (chặng, bước, thẻ luật, câu theo 13 dạng), script kiểm tra (IPA hợp lệ, đáp án nằm trong lựa chọn, mỗi bước 8–10 câu) + spec định dạng ngắn trong `docs/specs/architecture/content.md`
  - Kết quả: [pronunciation-format.mjs](../content/scripts/pronunciation-format.mjs) (luật, dùng chung cho seed + test), `node content/scripts/check-pronunciation.mjs` → `1 units, 58 items, 0 problems`; spec ở [content.md](../docs/specs/architecture/content.md#lộ-trình-phát-âm-f8). Script đếm lại số âm từ `ipa` cho dạng count.
- [x] DB: migration Nội dung (`pronunciation_units`, `pronunciation_steps`, `pronunciation_items`) + Cá nhân (`pronunciation_progress`, `pronunciation_mistakes`, RLS), db-types, seed
  - Kết quả: [Nội dung](../supabase/migrations/20261120110001_pronunciation.sql) (migration Nội dung nay nằm chung `supabase/`), [Cá nhân](../supabase/migrations/20261120100001_pronunciation.sql) (thêm `pronunciation_attempts`), db-types sửa tay (chỉ 3 bảng mới), [seed-pronunciation.mjs](../content/scripts/seed-pronunciation.mjs) → local `1 units · 7 steps · 58 items`. Đã chạy 2 migration trên DB local bằng psql (CLI báo lệch vì DB chung có migration của nhánh khác). Doc: db-personal.md, db-content.md (bảng F3 cũ đổi tên `sound_practice_attempts`).
- [x] core + API: lộ trình, mở bước (≥ 80%), chấm 13 dạng ở server, sổ lỗi, Ôn tập đầu chặng, bước tiếp theo (có test)
  - Kết quả: `packages/core/src/pronunciation/` ([grade.ts](../packages/core/src/pronunciation/grade.ts) chấm + bỏ đáp án, [path.ts](../packages/core/src/pronunciation/path.ts) mở bước + ghép Ôn tập, [sounds.ts](../packages/core/src/pronunciation/sounds.ts), [service.ts](../packages/core/src/pronunciation/service.ts)); API [pronunciation-routes.ts](../apps/api/src/pronunciation-routes.ts): `GET /ielts/pronunciation`, `/next`, `/steps/:code`, `POST /steps/:code/attempts`, `/attempts/:id/answer|say|finish`. Test: unit 16/16 (mọi câu chặng 0 tự chấm đúng đáp án của nó), API int 6/6 (88% đạt → mở s0-2, sổ lỗi, RLS, làm lại không đổi điểm). Chặng chưa có nội dung dùng số bước dự kiến (7·9·10·6·7·7·7·7 = 60).
- [x] Web: lộ trình, bài (thẻ luật → bài tập → kết quả), Bảng 44 âm (F3 chuyển route), giống mockup 390/768/1440 × sáng/tối
  - Kết quả: `apps/web/src/components/pronunciation/` ([path-view.tsx](../apps/web/src/components/pronunciation/path-view.tsx) dùng lại class `road.css` + màu `--pron`, [lesson.tsx](../apps/web/src/components/pronunciation/lesson.tsx) thẻ luật → bài tập → kết quả, [items.tsx](../apps/web/src/components/pronunciation/items.tsx) 13 dạng, [pron.css](../apps/web/src/components/pronunciation/pron.css), [actions.ts](../apps/web/src/components/pronunciation/actions.ts)); route `/ielts/pronunciation`, `/ielts/pronunciation/step/[code]` (`next` → bước hiện tại, giữ `from=road&node`; xong đạt → `RoadFinish`), `/ielts/pronunciation/sounds[?family=]`; chữ ở [i18n-s6/pronunciation.ts](../apps/web/src/lib/i18n-s6/pronunciation.ts). Không sửa `components/road/*`, nav đã có tab Phát âm. E2E [e2e-pron.mjs](../apps/web/scripts/e2e-pron.mjs): 1440 sáng 52 ✓, 390 sáng 51 ✓, 768 tối 52 ✓; so ảnh mockup 01/05/43 khớp.
- [x] Nội dung + audio chặng 0 đủ bước (mẫu cho 2 mục nội dung sau)
  - Kết quả: nội dung chặng 0 đã đủ 7 bước / 58 câu từ bước 1. Thêm [gen-pronunciation-audio.py](../content/scripts/gen-pronunciation-audio.py) + [scripts/gen-pronunciation-audio.sh](../scripts/gen-pronunciation-audio.sh) (Kokoro `bf_emma`, Docker; `say_ipa` → đổi IPA Anh sang bộ âm Kokoro rồi đọc theo âm) → 57 mp3 (460 KB) trong `content/seed/pronunciation-audio/`; `check-pronunciation.mjs --audio` 0 lỗi; seed local `57 uploaded, 0 missing`, URL audio trả 200. Đường đọc từ IPA chạy được (read /red/, /riːd/, record n/v, tear…), nhưng máy không có whisper nên chưa nghe kiểm tự động.
- [x] e2e + ảnh `docs/reviews/2026-11-20-pronunciation-f8/`; `npm test`, `tsc`, `lint` xanh; tự review, sửa Critical/Important
  - Kết quả: e2e 6 cỡ (390/768/1440 × sáng/tối) xanh, 54–55 kiểm tra mỗi cỡ, 66 ảnh trong [docs/reviews/2026-11-20-pronunciation-f8/](../docs/reviews/2026-11-20-pronunciation-f8/); `npm test` xanh (web 33 file/306 test, có [items.test.tsx](../apps/web/src/components/pronunciation/items.test.tsx)); `tsc` web/api/core sạch; lint 0 lỗi (4 cảnh báo cũ ở `apps/mobile`). Tự review: [2026-11-20-pronunciation-f8.md](../docs/reviews/2026-11-20-pronunciation-f8.md), không có Critical/Important.

### Kết quả
- **Đã đổi:** web F8 đủ 3 màn (lộ trình, bài 13 dạng, Bảng 44 âm), nối Đường học qua `step/next?from=road&node=…` + `RoadFinish`; script audio Kokoro + 57 mp3 chặng 0; e2e + ảnh + unit test web.
- **Tự quyết:**
  - Bảng 44 âm chưa có "Đã luyện x/44", thẻ "Âm cần luyện" và trang âm/trang luyện: chưa có dữ liệu luyện F3, làm cùng F3 (đúng plan).
  - Chặng chưa có nội dung hiện đủ số bước dự kiến, khoá, banner "Sắp có · n bước"; bấm → toast "Chặng này đang được soạn".
  - Câu nghe không có audio thì ẩn nút nghe (không dùng giọng trình duyệt, vì có thể lộ đáp án và sai với chặng 4).
  - Đọc to dùng lại bộ ghi S4 (`use-recorder.ts`), tự dừng sau 5 giây im lặng.
  - Audio từ `say_ipa`: đổi IPA Anh sang bộ âm Kokoro (eɪ→A, əʊ→Q, r→ɹ, tʃ→ʧ…) rồi đọc bằng `is_phonemes`.
  - DB Cá nhân local đã bị dựng lại (mất 3 bảng phát âm): chạy lại migration `20261120100001` bằng psql trong container.
- **Còn lại:** nghe kiểm audio từ phiên âm (chặng 4) khi viết nội dung; máy chưa có whisper nên câu Đọc to chưa được chấm thật ở local (không tính điểm, không phạt). Nội dung chặng 1–7 thuộc 2 mục sau.

## Mục: Nội dung chặng 1–3
Phụ thuộc: Code F8

### Plan chi tiết (worker đọc code xong, 2026-11-23)
- Số bước + tên bước theo mockup `s6-pron.js`: chặng 1 = 9 bước, chặng 2 = 10, chặng 3 = 6. Bước 1 = Ôn tập (`review`, không thẻ, không câu: server ghép từ sổ lỗi / Kiểm tra chặng trước), bước cuối = Kiểm tra chặng (10 câu, không thẻ).
- Dạng bài: chặng 1 `ipa-word` (chọn + gõ), `word-ipa`, `hear-ipa`; chặng 2 `pair`, `hear-ipa`, `count` (cụm phụ âm), `say`; chặng 3 `sort`, `hear-ipa`, `word-ipa`, `ipa-word`, `say`.
- Audio: đọc từ chữ; chữ đọc 2 kiểu (live, desert) dùng `say_ipa`. Chỉ thêm file JSON + mp3, không sửa code.

- [x] Đọc code + định dạng chặng 0, chốt plan chi tiết (trên)
- [x] `unit-1.json`, `unit-2.json`, `unit-3.json`; `node content/scripts/check-pronunciation.mjs` xanh; test core (`pronunciation.test.ts`: mọi câu tự chấm đúng) xanh
  - Kết quả: [unit-1](../content/pronunciation/units/unit-1.json) 9 bước / 71 câu, [unit-2](../content/pronunciation/units/unit-2.json) 10 bước / 83 câu, [unit-3](../content/pronunciation/units/unit-3.json) 6 bước / 47 câu; check 0 lỗi; core 16/16.
- [x] Audio: `scripts/gen-pronunciation-audio.sh` → mp3 mới; `check-pronunciation.mjs --audio` xanh; nghe thử vài file (kiểm độ dài / phiên âm)
  - Kết quả: mp3 chặng 1–3 đã có sẵn trong `content/seed/pronunciation-audio/` (590 file); `check-pronunciation.mjs --audio` → `8 units, 498 items, 0 problems`. Nghe kiểm bằng faster-whisper small trên 40 clip chữ ngẫu nhiên chặng 1–3: 19 khớp hệt, ~14 chỉ thêm từ đệm (the/a/it), ~7 từ đơn ngắn bị nghe lệch (sheep, she, sad, thumb, wine, shoe, low) — whisper hay đoán sai từ đơn cô lập, không thấy clip rỗng/hỏng; chấp nhận.
- [x] Seed local `node content/scripts/seed-pronunciation.mjs` chạy được; API trả bước chặng 1–3
  - Kết quả: seed local `8 units · 60 steps · 498 items · 589 audio uploaded, 0 missing`; test API tạm (đã xoá) gọi `GET /ielts/pronunciation/steps/s1-1…s3-6` → 25/25 bước trả 200, `kind` khớp file; core 16/16.
- [x] Viết nội dung + audio chặng 1 (Đọc IPA, 44 âm dễ → khó với người Việt), 2 (cặp âm dễ nhầm, âm cuối, cụm phụ âm), 3 (đuôi -s/-es, -ed) theo định dạng của chặng 0; script kiểm tra xanh; seed local chạy được

## Mục: Nội dung chặng 4–7
Phụ thuộc: Code F8
- [x] Viết nội dung + audio chặng 4 (1 chữ nhiều cách đọc: thì, từ loại, nghĩa), 5 (đồng âm khác chữ), 6 (trọng âm), 7 (âm trong câu); audio chặng 4 sinh từ phiên âm và nghe kiểm; script kiểm tra xanh; seed local chạy được

### Plan chi tiết (worker đọc code xong, 2026-11-23)
- Mỗi chặng 7 bước như mockup: 1 Ôn tập (không câu, server ghép) · 5 bài học (tên bước theo mockup `s6-pron.js`) · 1 Kiểm tra chặng 10 câu.
- Audio: câu/ví dụ có từ đọc nhiều cách (read, record, tear…) dùng `say_ipa`; chặng 7 câu `weak` dùng `say_ipa` có dạng yếu (/kən/, /tə/) để audio nói đúng kiểu nói liền; ngữ điệu dùng `say` có dấu ?.
- `say` (Đọc to) tối đa 1 câu/bài học vì máy local chưa có whisper.
- [x] Đọc code (định dạng, chấm, giao diện, script audio/seed) + mockup chặng 4–7
- [x] Viết `unit-4..7.json` (4 agent song song, mỗi agent 1 file), `check-pronunciation.mjs` xanh
  - Kết quả: mỗi chặng 7 bước (Ôn tập trống · 5 bài học 9–10 câu · Kiểm tra 10 câu); `check-pronunciation.mjs` → `8 units, 498 items, 0 problems`.
- [x] Soát IPA + nội dung từng chặng
  - Kết quả: đọc hết 4 file; sửa 3 câu chặng 5 và 1 câu chặng 6 trùng câu chặng 4; thống nhất increase (danh từ) = `/ˈɪnkriːs/` (Cambridge) ở chặng 4 và 6.
- [x] Sinh audio Kokoro, `check-pronunciation.mjs --audio` xanh
  - Kết quả: mp3 chặng 4–7 đã sinh trước khi tạm dừng (vào main ở commit `7a2264f`); `check-pronunciation.mjs --audio` → `8 units, 498 items, 0 problems`; 589 file, không file nào < 2 KB. Chặng 4–7 dùng 352 clip (170 từ phiên âm).
- [x] Nghe kiểm: faster-whisper small (model đã có ở `~/.cache/huggingface`) chép lại audio chặng 4 + câu chặng 5, 7
  - Kết quả: faster-whisper small (Docker, CPU) chép lại 285 clip khác nhau của chặng 4/5/7 (90/96/99): khớp hệt 144, chứa đủ từ mong đợi 166. Câu đủ ngữ cảnh khớp tốt (chặng 7: 67/99 hệt, lỗi còn lại chủ yếu là whisper thêm/đổi từ đệm hoặc đọc nhãn IPA không phải câu). Chỗ "lệch" chủ yếu do từ đơn cô lập bị whisper đoán theo ngữ pháp (read/red → "a red", close → "a close", increase/export đúng từ nhưng dính mạo từ) và cặp đồng âm chặng 5 chỉ nghe ra 1 chữ (see/sea → "safe", weak/week → "awake") — không thấy clip rỗng/hỏng. Nghi vấn còn lại, chấp nhận ở bản này: `house` (động từ) /haʊz/ nghe thành "How is it", `wound` /waʊnd/ trong câu nghe thành "won", `live` /lɪv/ nghe thành "Alive"; muốn chắc cần người nghe.
- [x] Seed local + test core/web phát âm
  - Kết quả: `seed-pronunciation.mjs` → `8 units · 60 steps · 498 items · 589 audio uploaded, 0 missing`; DB nội dung: chặng 4/5/6/7 = 7 bước, 60/59/60/60 câu. Test core phát âm 16/16 (mọi câu tự chấm đúng, gồm chặng 4–7), web `components/pronunciation` 5/5, API int 6/6; API trả `s4-2…s7-2` (thẻ + 10 câu), chặng 4–7 `available`, 7 bước.
  - Môi trường: API đọc bảng nội dung ở DB web (54421) nhưng seed ghi vào DB nội dung (54431), và DB web local thiếu 3 bảng `pronunciation_*` (lỗi có sẵn, API int 5/6 đỏ). Đã chạy migration `20261120110001` bằng psql vào DB web + chép dữ liệu từ DB nội dung (`pg_dump --data-only`); không sửa code.

## Kết quả
