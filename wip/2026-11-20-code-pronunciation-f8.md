# Code Lộ trình phát âm F8 + nội dung 8 chặng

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
- [ ] Định dạng nội dung: `content/pronunciation/units/<chặng>.json` (chặng, bước, thẻ luật, câu theo 13 dạng), script kiểm tra (IPA hợp lệ, đáp án nằm trong lựa chọn, mỗi bước 8–10 câu) + spec định dạng ngắn trong `docs/specs/architecture/content.md`
- [ ] DB: migration Nội dung (`pronunciation_units`, `pronunciation_steps`, `pronunciation_items`) + Cá nhân (`pronunciation_progress`, `pronunciation_mistakes`, RLS), db-types, seed
- [ ] core + API: lộ trình, mở bước (≥ 80%), chấm 13 dạng ở server, sổ lỗi, Ôn tập đầu chặng, bước tiếp theo (có test)
- [ ] Web: lộ trình, bài (thẻ luật → bài tập → kết quả), Bảng 44 âm (F3 chuyển route), giống mockup 390/768/1440 × sáng/tối
- [ ] Nội dung + audio chặng 0 đủ bước (mẫu cho 2 mục nội dung sau)
- [ ] e2e + ảnh `docs/reviews/2026-11-20-pronunciation-f8/`; `npm test`, `tsc`, `lint` xanh; tự review, sửa Critical/Important

## Mục: Nội dung chặng 1–3
Phụ thuộc: Code F8
- [ ] Viết nội dung + audio chặng 1 (Đọc IPA, 44 âm dễ → khó với người Việt), 2 (cặp âm dễ nhầm, âm cuối, cụm phụ âm), 3 (đuôi -s/-es, -ed) theo định dạng của chặng 0; script kiểm tra xanh; seed local chạy được

## Mục: Nội dung chặng 4–7
Phụ thuộc: Code F8
- [ ] Viết nội dung + audio chặng 4 (1 chữ nhiều cách đọc: thì, từ loại, nghĩa), 5 (đồng âm khác chữ), 6 (trọng âm), 7 (âm trong câu); audio chặng 4 sinh từ phiên âm và nghe kiểm; script kiểm tra xanh; seed local chạy được

## Kết quả
