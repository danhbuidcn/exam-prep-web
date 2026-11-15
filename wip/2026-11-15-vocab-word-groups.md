# Từ vựng: mục từ kiểu từ điển + học theo nhóm (S3 F9)

## Input
Owner 2026-11-15: "học từ vựng phải giải thích rõ ràng như oxford dictionary, và học theo nhóm, đừng chỉ cho tôi học từ : nghĩa, như thế sẽ nhanh quên". Spec: [F9-word-groups.md](../docs/specs/sprint-3/F9-word-groups.md).

## Context
- Hiện có 5.021 từ A1–B1; IPA UK 0, ví dụ Tatoeba chất lượng thấp, `meaning_vi` ngắn, không B2–C1.
- Nhánh `worker/ep-auto-vocab-groups`; song song với F11 (miichi) và S4 (personal); không sửa file của 2 nhánh đó.

## Plan
- [ ] Worker: migration content DB (`words.entry`, `word_groups`), định dạng + script sinh theo lô + kiểm tra tự động
- [ ] Worker: lô thử 10 nhóm (5 A2, 5 B1), seed local
- [ ] Leader xem chất lượng lô thử
- [ ] Worker: màn Phiên học nhóm, thẻ mục từ, ôn bằng ngữ cảnh, tab Nhóm từ (e2e + ảnh)
- [ ] Sinh đủ ~400 nhóm A2–B2 (chạy nhiều lô song song)
- [ ] Merge, nối `vocab_new` trên Đường học → nhóm tiếp theo, deploy + seed content cloud

## Kết quả
