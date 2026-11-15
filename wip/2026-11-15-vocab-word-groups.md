# Từ vựng: mục từ kiểu từ điển + học theo nhóm (S3 F9)

## Input
Owner 2026-11-15: "học từ vựng phải giải thích rõ ràng như oxford dictionary, và học theo nhóm, đừng chỉ cho tôi học từ : nghĩa, như thế sẽ nhanh quên". Spec: [F9-word-groups.md](../docs/specs/sprint-3/F9-word-groups.md).

## Context
- Hiện có 5.021 từ A1–B1; IPA UK 0, ví dụ Tatoeba chất lượng thấp, `meaning_vi` ngắn, không B2–C1.
- Nhánh `worker/ep-auto-vocab-groups`; song song với F11 (miichi) và S4 (personal); không sửa file của 2 nhánh đó.

## Plan
- [x] Worker: migration content DB (`words.entry`, `word_groups`), định dạng + script sinh theo lô + kiểm tra tự động → [format](../content/seed/vocab/word-groups-format.md), `content/scripts/word-groups/`
- [ ] Worker: lô thử 10 nhóm (5 A2, 5 B1), seed local
- [ ] Leader xem chất lượng lô thử
- [ ] Worker: màn Phiên học nhóm, thẻ mục từ, ôn bằng ngữ cảnh, tab Nhóm từ (e2e + ảnh)
- [ ] Sinh đủ ~400 nhóm A2–B2 (chạy nhiều lô song song)
- [ ] Merge, nối `vocab_new` trên Đường học → nhóm tiếp theo, deploy + seed content cloud

## Chi tiết bước 1–2 (worker)

### Output
- Migration `supabase-content/supabase/migrations/20261115200001_word_groups.sql`: `words.entry jsonb`, bảng `word_groups` (RLS chỉ đọc như bảng nội dung khác).
- Định dạng: `content/seed/vocab/word-groups-format.md`; dữ liệu `content/seed/vocab/entries/*.jsonl`, `groups/*.jsonl`.
- Script `content/scripts/word-groups/`: `plan-batch.mjs` (chọn từ ứng viên + IPA UK Wiktionary → brief cho người viết), `validate.mjs` (+ test `node --test`), `seed.mjs`, `print-group.mjs`.
- Lô thử `pilot` 10 nhóm + `docs/specs/sprint-3/design/word-groups-pilot.md`.

### Context
- Không có cache kaikki trong repo → `plan-batch` tải IPA UK từng từ từ kaikki.org (cache `content/vocab/raw/kaikki-ipa-uk.jsonl`, không commit); thiếu → Claude viết.
- IPA giữ trong `entry` (UI đọc 1 chỗ) và chép `ipa_uk` vào cột; seed không ghi đè `definition_en`/`meaning_vi` cũ (seed-s3 chạy lại vẫn đúng).
- Đoạn văn đánh dấu từ nhóm bằng `[[dạng|lemma]]` để UI tô đậm và mở mục từ đúng.

### Plan chi tiết
- [x] 1a. Migration + cập nhật `db-content.md`, áp vào content DB local → `20261115200001_word_groups.sql` đã áp (psql, ghi vào schema_migrations)
- [x] 1b. Format doc + lib + validator + test → 13/13 test `node --test content/scripts/word-groups/*.test.mjs`; thêm quy ước IPA thống nhất (UK RP, US có ː) do Wiktionary lẫn kiểu
- [x] 1c. plan-batch + seed + print-group; commit bước 1 → plan-batch tải IPA UK 74/78 từ trong ~4 giây
- [ ] 2a. Viết lô thử 10 nhóm (5 A2, 5 B1) + mục từ; validator sạch
- [ ] 2b. Seed local, in `word-groups-pilot.md`; commit bước 2

## Kết quả
