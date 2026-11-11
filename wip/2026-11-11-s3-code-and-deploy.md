# S3: code Từ vựng + Ngữ pháp + Chính tả, deploy PROD

Trạng thái: 🔄 đang làm (owner `ok` 2026-11-11) · Tạo: 2026-11-11 12:00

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
- [ ] 2. Nội dung từ: script Gemini sinh `meaning_vi` + `topic` → `a1-b1.vi.jsonl` (cache theo lô); xuất 100 từ mẫu cho owner duyệt
- [x] 3. `packages/core`: FSRS (`ts-fsrs`, hẹn tối đa 365 ngày, gợi ý → 1 ngày), hàng đợi phiên, chấm Gõ từ, chấm ngữ pháp (chuẩn hoá, lệch 1 ký tự), chấm chính tả + XP, Tìm lỗ hổng (80%), nhập CSV Anki/Quizlet (≤ 500 dòng) — test theo DoD
- [ ] 4. Nội dung viết tay: 22 chủ đề ngữ pháp A1–Nền tảng đủ bài + 1 bài mẫu mỗi tầng còn lại, collocations 12×20, phrasal 8×10, ý tưởng 2×8, chính tả 30 bài × 8 câu; kiểm tự động
- [ ] 5. Script nạp `import-vocab`, `gen-decks`, `import-grammar`, `import-dictation` (chạy 2 lần không trùng) → DB Nội dung local
- [ ] 6. API `/api/v1`: từ vựng (thư viện, bộ từ, lưu/sửa/xoá, nhập, phiên ôn), ngữ pháp (bài, luyện, lỗi sai, lỗ hổng), chính tả (danh sách, lưu lượt)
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
