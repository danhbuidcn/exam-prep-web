# Từ vựng: mục từ kiểu từ điển + học theo nhóm (S3 F9)

## Input
Owner 2026-11-15: "học từ vựng phải giải thích rõ ràng như oxford dictionary, và học theo nhóm, đừng chỉ cho tôi học từ : nghĩa, như thế sẽ nhanh quên". Spec: [F9-word-groups.md](../docs/specs/sprint-3/F9-word-groups.md).

## Context
- Hiện có 5.021 từ A1–B1; IPA UK 0, ví dụ Tatoeba chất lượng thấp, `meaning_vi` ngắn, không B2–C1.
- Nhánh `worker/ep-auto-vocab-groups`; song song với F11 (miichi) và S4 (personal); không sửa file của 2 nhánh đó.

## Plan
- [x] Worker: migration content DB (`words.entry`, `word_groups`), định dạng + script sinh theo lô + kiểm tra tự động → [format](../content/seed/vocab/word-groups-format.md), `content/scripts/word-groups/`
- [x] Worker: lô thử 10 nhóm (5 A2, 5 B1), seed local → [word-groups-pilot.md](../docs/specs/sprint-3/design/word-groups-pilot.md)
- [x] Leader xem chất lượng lô thử → đạt (IPA, định nghĩa, ví dụ VN, phân biệt, lỗi hay gặp); giữ định dạng
- [ ] Mockup F9 thêm vào `sprint-3/design/demo` + `screens.md` + ảnh (dữ liệu lô thử)
- [ ] Worker: màn Phiên học nhóm, thẻ mục từ, ôn bằng ngữ cảnh, tab Nhóm từ (e2e + ảnh)
- [ ] Sinh đủ ~400 nhóm A2–B2 (chạy nhiều lô song song)
- [ ] Merge, nối `vocab_new` trên Đường học → nhóm tiếp theo, deploy + seed content cloud

## Chi tiết bước 1–2 (worker)

### Output
- Migration `supabase-content/supabase/migrations/20261115200001_word_groups.sql`: `words.entry jsonb`, bảng `word_groups` (RLS chỉ đọc như bảng nội dung khác).
- Định dạng: `content/seed/vocab/word-groups-format.md`; dữ liệu `content/seed/vocab/entries/*.jsonl`, `groups/*.jsonl`.
- Script `content/scripts/word-groups/`: `plan-batch.mjs` (chọn từ ứng viên + IPA UK Wiktionary → brief cho người viết), `validate.mjs` (+ test `node --test`), `seed.mjs`, `print-group.mjs`.
- Lô thử `pilot-a2` + `pilot-b1` (10 nhóm) + `docs/specs/sprint-3/design/word-groups-pilot.md`.

### Context
- Không có cache kaikki trong repo → `plan-batch` tải IPA UK từng từ từ kaikki.org (cache `content/vocab/raw/kaikki-ipa-uk.jsonl`, không commit); thiếu → Claude viết.
- IPA giữ trong `entry` (UI đọc 1 chỗ) và chép `ipa_uk` vào cột; seed không ghi đè `definition_en`/`meaning_vi` cũ (seed-s3 chạy lại vẫn đúng).
- Đoạn văn đánh dấu từ nhóm bằng `[[dạng|lemma]]` để UI tô đậm và mở mục từ đúng.

### Plan chi tiết
- [x] 1a. Migration + cập nhật `db-content.md`, áp vào content DB local → `20261115200001_word_groups.sql` đã áp (psql, ghi vào schema_migrations)
- [x] 1b. Format doc + lib + validator + test → 13/13 test `node --test content/scripts/word-groups/*.test.mjs`; thêm quy ước IPA thống nhất (UK RP, US có ː) do Wiktionary lẫn kiểu
- [x] 1c. plan-batch + seed + print-group; commit bước 1 → plan-batch tải IPA UK 74/78 từ trong ~4 giây
- [x] 2a. Viết lô thử 10 nhóm (5 A2, 5 B1) + mục từ; validator sạch → 2 lô `pilot-a2`, `pilot-b1` (78 từ > 50/lô), `validate.mjs`: 78 entries, 10 groups, 0 lỗi, 0 cảnh báo
- [x] 2b. Seed local, in `word-groups-pilot.md`; commit bước 2 → local: 78 `words.entry`, 10 `word_groups`, 0 id treo; `anon` chỉ đọc

## Kết quả
- Bước 1–2 xong (worker 2026-11-15). Leader xem chất lượng ở [word-groups-pilot.md](../docs/specs/sprint-3/design/word-groups-pilot.md).
- Ước lượng 1 lô 50 từ (~6–7 nhóm): ~68k ký tự ≈ 25–30k token đầu ra + ~40k token đầu vào (brief, format, sửa lỗi); ~10–15 phút/worker. ~400 nhóm ≈ 60 lô ≈ 1,6–1,8M token đầu ra.
- Seed local cần khoá service: stack content không in khoá trong `supabase status`; ký JWT bằng khoá `oct` trong `PGRST_JWT_SECRET` (`docker inspect supabase_rest_exam-prep-content`), truyền qua `CONTENT_SUPABASE_SERVICE_ROLE_KEY`.
