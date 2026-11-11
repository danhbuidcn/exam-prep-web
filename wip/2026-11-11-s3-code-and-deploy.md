# S3: code Từ vựng + Ngữ pháp + Chính tả, deploy PROD

Trạng thái: 🔄 đang làm (owner `ok` 2026-11-11) · Tạo: 2026-11-11 12:00

## Handoff
Đang ở bước 7–10 (giao diện web): 3 agent viết UI Từ vựng / Ngữ pháp / Chính tả, mỗi agent chỉ sửa `apps/web/src/app/(app|take)/ielts/<vocab|grammar|dictation>/**`, `components/<area>/`, `lib/i18n-s3/<area>.ts`. Dev server: `cd apps/web && npx next dev -p 3099`; chụp ảnh: `node apps/web/scripts/s3-shot.mjs <dir> <urls>`. Backend + nội dung đã commit (`b3feb14`, `09c94da`). Bước tiếp: review UI, e2e `e2e-s3.mjs`, review agent khác, release (đẩy 2 migration cloud → `seed-s3.mjs --cloud` → deploy).

## Plan

### Input
- Owner (2026-11-11): chọn "Code S3" làm việc tiếp theo; README đổi phạm vi thành **chỉ IELTS** là ý owner.
- Docs + mockup S3 đã chốt: [sprint-3](../docs/specs/sprint-3/index.md) F1–F8, [mockup](../docs/specs/sprint-3/design/demo/index.html).

### Output
- Web chạy thật trên PROD: `/ielts/vocab` (3 tab, Từ của tôi, phiên ôn FSRS), `/ielts/grammar` (bài học, luyện, Tìm lỗ hổng, Lỗi sai), `/ielts/dictation`.
- DoD của [S3](../docs/specs/sprint-3/index.md#xong-khi-dod) tick hết; `npm test` + `npm run build` xanh.

### Context
- Chưa có code S3. Kho từ [a1-b1.jsonl](../content/vocab/a1-b1.jsonl): 5.021 từ, **0 từ có nghĩa VI và chủ đề** ([TODO-vi.md](../content/vocab/TODO-vi.md)).
- Có `GEMINI_API_KEY` trong `apps/web/.env.local` → sinh nghĩa VI bằng Gemini theo lô 50 từ, có cache, chạy được nhiều ngày nếu hết hạn mức free.
- Bảng: Cá nhân `user_words`, `srs_cards`, `review_logs`, `grammar_progress`, `grammar_mistakes`, `grammar_checks`, `dictation_attempts`, `user_ideas` ([db-personal](../docs/specs/architecture/db-personal.md)); Nội dung `words`, `decks`, `deck_words`, `collocations`, `phrasal_verbs`, `ideas`, `grammar_*`, `dictation_items` ([db-content](../docs/specs/architecture/db-content.md)).
- Làm giống S2: [2026-11-10-s2-code-and-deploy.md](2026-11-10-s2-code-and-deploy.md) (core → API `/api/v1` → web, e2e bấm thử, deploy).
- Phạm vi chỉ IELTS → bỏ màn rỗng TOEIC khỏi DoD (ghi lại trong docs).

### Plan (mỗi nhóm xong: test + commit; tick ngay)
- [x] 0. Ghi quyết định "chỉ IELTS" vào [decisions.md](../docs/decisions.md), commit cùng README
- [x] 1. Migration Nội dung (`words`, `decks`, `deck_words`, `collocations`, `phrasal_verbs`, `ideas`, `grammar_*`, `dictation_items`) + Cá nhân (8 bảng trên + `user_settings` cột SRS, `grammar_explain_lang`) + RLS; test RLS (A không đọc của B, user không ghi `words`)
- [x] 2. Nội dung từ: script Gemini sinh `meaning_vi` + `topic` → `a1-b1.vi.jsonl` (cache theo lô); xuất 100 từ mẫu cho owner duyệt
- [x] 3. `packages/core`: FSRS (`ts-fsrs`, hẹn tối đa 365 ngày, gợi ý → 1 ngày), hàng đợi phiên, chấm Gõ từ, chấm ngữ pháp (chuẩn hoá, lệch 1 ký tự), chấm chính tả + XP, Tìm lỗ hổng (80%), nhập CSV Anki/Quizlet (≤ 500 dòng) — test theo DoD
- [x] 4. Nội dung viết tay: 22 chủ đề ngữ pháp A1–Nền tảng đủ bài + 1 bài mẫu mỗi tầng còn lại, collocations 12×20, phrasal 8×10, ý tưởng 2×8, chính tả 30 bài × 8 câu; kiểm tự động
- [x] 5. Script nạp `import-vocab`, `gen-decks`, `import-grammar`, `import-dictation` (chạy 2 lần không trùng) → DB Nội dung local
- [x] 6. API `/api/v1`: từ vựng (thư viện, bộ từ, lưu/sửa/xoá, nhập, phiên ôn), ngữ pháp (bài, luyện, lỗi sai, lỗ hổng), chính tả (danh sách, lưu lượt)
- [ ] 7. Web F1 + F2: trang Từ vựng 3 tab, Từ của tôi, hộp Thêm từ
- [ ] 8. Web F3: phiên học / ôn (Thẻ lật, Trắc nghiệm, Gõ từ, Đặt câu AI)
- [ ] 9. Web F4–F6: Ngữ pháp, bài học, màn luyện, Tìm lỗ hổng, Lỗi sai
- [ ] 10. Web F7: Chính tả (giọng trình duyệt đọc câu, tốc độ, tự phát lại, phím tắt)
- [ ] 11. i18n, responsive 3 máy, e2e bấm thử `e2e-s3.mjs`, ảnh chụp
- [ ] 12. Review (agent khác) → sửa lỗi Critical/Important
- [ ] 13. Release cuối sprint theo [release.md](../docs/release.md): nạp nội dung cloud, `supabase db push --linked` (bảng mới → đẩy trước), `apps/web/scripts/deploy.sh`, kiểm `/api/v1/health`; APK để sau (mobile tạm dừng)

## Kết quả
- 2026-11-11 12:10 · Bước 0 xong: ghi quyết định vào decisions.md, commit `954930a` cùng README.
- 2026-11-11 12:35 · Bước 1 xong: migration [Nội dung](../supabase-content/supabase/migrations/20261111000001_vocab_grammar_dictation.sql) 11 bảng + [Cá nhân](../supabase/migrations/20261111000002_vocab_grammar_dictation.sql) 8 bảng + 4 cột `user_settings`; đã chạy ở local. Test RLS [s3-tables.int.test.ts](../packages/core/src/db/s3-tables.int.test.ts) 6/6. Thêm `grammar_lessons.tier_id` (bộ tổng hợp thuộc tầng) vào db-content.md.
- 2026-11-11 13:05 · Bước 3 xong: [packages/core/src/study/](../packages/core/src/study/) — `srs.ts` (ts-fsrs 6, không bước học trong ngày, tối đa 365 ngày, gợi ý → đúng 1 ngày), `answers.ts` (chấm ngữ pháp + lệch 1 ký tự, gõ từ, chính tả "10"="ten", XP), `word-list.ts` (Anki tab, Quizlet phẩy có ngoặc kép, ≤ 500 dòng), `session.ts` (quay lại cuối hàng 1 lần, đáp án nhiễu, 80% mở tầng). 19 test theo DoD.
- 2026-11-11 13:05 · Bước 2 đang chạy: [gen-vocab-vi.mjs](../content/scripts/gen-vocab-vi.mjs) — lần 1 Gemini báo 503 (quá tải) ở lô 9; đã thêm tự thử lại + bỏ qua lô lỗi, chạy lại. Chủ đề: chỉ ~10% từ có chủ đề (từ chung để trống), đúng ý.
- 2026-11-11 13:30 · Bước 4 đang chạy: định dạng [s3-format.md](../content/seed/s3-format.md), danh mục [tiers.json](../content/seed/grammar/tiers.json) (55 bài sẵn sàng), kiểm tự động [seed-s3.test.ts](../packages/core/src/content/seed-s3.test.ts); 7 agent viết song song (ngữ pháp 5 nhóm, chính tả, collocations + phrasal).
- 2026-11-11 14:40 · Bước 2 xong: 101/101 lô, 5.013/5.021 từ có nghĩa VI (99,8%), ~10% có chủ đề → 58 bộ từ. Mẫu duyệt: [vi-sample.md](../content/vocab/vi-sample.md).
- 2026-11-11 14:40 · Bước 5 xong: [seed-s3.mjs](../content/scripts/seed-s3.mjs) (id cố định từ tên → chạy 2 lần không trùng; đã thử). Local: 5.021 từ, 58 bộ, 30 bài chính tả, 240 collocations, 80 phrasal. Thêm cột `dictation_items.title_vi`.
- 2026-11-11 14:40 · Bước 6 xong: service core `study/{vocab,srs,grammar,dictation}-service.ts`, `askNow` (gọi AI ngay, chờ ≤ 10 giây, dùng cache + hạn mức) + 4 bộ xử lý AI; route [s3-routes.ts](../apps/api/src/s3-routes.ts). Test: tích hợp 6/6 (lưu từ, phiên ôn + 25 XP 1 lần, nhập danh sách, ngữ pháp +10 XP lần đầu + Lỗi sai, Tìm lỗ hổng < 80% dừng, chính tả "ten"="10" → 9 XP), core 212, API 26.
- Bước 4: xong chính tả 30, collocations 240, phrasal 80, ý tưởng 16, ngữ pháp A1–A2 (12 chủ đề) + sentence-types, verb-forms, conditionals, nominalization. Còn 8 chủ đề Nền tảng (2 agent đang viết).
- 2026-11-11 15:10 · Bước 4 xong: 55 bài ngữ pháp (22 chủ đề A1–Nền tảng + 2 bài mẫu) + 11 bộ tổng hợp = 1.476 câu; chính tả 30 × 8; collocations 240; phrasal 80; ý tưởng 16. Kiểm tự động 84/84. Commit `09c94da`.
- 2026-11-11 15:10 · Nền giao diện: bản dịch S3 tách 3 file [i18n-s3/](../apps/web/src/lib/i18n-s3/) (mỗi agent 1 file), server action chung [s3-actions.ts](../apps/web/src/app/(app)/ielts/s3-actions.ts) chỉ cho đường dẫn `/ielts/vocab|grammar|dictation`.
