# F9 — Nhóm từ + mục từ kiểu từ điển

Thuộc: [Sprint 3](index.md). Owner 2026-11-15: giải thích rõ như từ điển Oxford; học theo nhóm, không chỉ "từ : nghĩa".

## Mục tiêu

- Mỗi từ có mục từ đầy đủ như từ điển cho người học (learner's dictionary).
- Học mới theo **nhóm 6–8 từ** cùng chủ đề/nghĩa, gặp từ trong ngữ cảnh trước, luyện nhiều kiểu, rồi mới vào SRS.
- Đường học ([F11](../sprint-5/F11-road.md)): việc `vocab_new` = 1 nhóm tiếp theo.

## Bản quyền

- Không chép Oxford/Cambridge/Longman. Định nghĩa, ví dụ, ghi chú do Claude tự viết theo văn phong learner's dictionary (từ vựng định nghĩa đơn giản, ≤ 20 từ).
- IPA US: dữ liệu mở đang có (Wiktionary, CMUdict); IPA UK: Wiktionary (CC BY-SA), thiếu → Claude viết. Audio: Kokoro TTS sinh trước (như audio nghe).
- Danh sách từ B2–C1 thêm: CEFR-J B2 + NAWL (CC BY-SA), ghi `source`, `license`.

## Mục từ (`words.entry jsonb`, content DB)

| Trường | Ví dụ (`pollute`, verb, B1) |
| --- | --- |
| `ipa_uk`, `ipa_us`, audio | /pəˈluːt/ |
| `senses[]` | mỗi nghĩa: `definition_en` · `meaning_vi` · `pattern` ("pollute sth (with sth)") · `examples[]` 2 câu EN + VI · `register` (trang trọng/thân mật/học thuật) |
| `collocations[]` | heavily polluted · pollute the air/rivers · polluted water |
| `family[]` | pollution (n) · polluted (adj) · polluter (n) · pollutant (n) |
| `synonyms[]` | contaminate — dùng cho chất độc/vi khuẩn, hẹp hơn |
| `antonyms[]` | purify |
| `mistakes_vi` | ✗ "pollute environment" → ✓ "pollute the environment" |
| `ielts_tip` | dùng trong Writing Task 2 chủ đề môi trường |

- 1 mục từ = 1 (lemma, pos). Thứ tự nghĩa: hay dùng nhất trước; tối đa 3 nghĩa.

## Nhóm từ (`word_groups`, content DB)

- Cột: `slug`, `title_en`, `title_vi`, `cefr`, `topic`, `sort_order`, `word_ids[]` (6–8), `passage_en` (80–120 từ dùng hết từ trong nhóm), `passage_vi`, `contrast` (bảng phân biệt từ gần nghĩa trong nhóm, nếu có).
- Cách gom: cùng chủ đề IELTS + cụm nghĩa (vd. "Gây ô nhiễm": pollute, emit, contaminate, exhaust fumes, waste, dump) hoặc họ từ.
- Thứ tự: A2 → B1 → B2 → C1; trong cùng cấp xen kẽ chủ đề.
- Đích lần 1: ~400 nhóm (~3.000 từ) A2–B2 chủ đề IELTS; C1 sau.

## Phiên học nhóm (`/ielts/vocab/group/[slug]`, màn làm bài)

1. **Đọc đoạn văn:** đoạn có từ của nhóm tô đậm; bấm từ → mục từ thu gọn. Nút nghe cả đoạn.
2. **Thẻ mục từ** (từng từ): phiên âm + nút nghe UK/US, loại từ, CEFR, nghĩa (EN + VI), mẫu câu, 2 ví dụ, collocation, họ từ, đồng/trái nghĩa, lỗi hay gặp. "Tiếp".
3. **Phân biệt** (nếu nhóm có `contrast`): bảng ngắn.
4. **Luyện** (mỗi từ ≥ 2 lần, trộn thứ tự):
   - Nối từ ↔ định nghĩa EN (cả nhóm 1 màn).
   - Điền từ vào câu ngữ cảnh (chọn từ trong nhóm).
   - Chọn collocation đúng.
   - Đổi dạng từ theo họ từ (pollute → pollution).
   - Nghe → gõ từ.
5. **Dùng:** viết 1 câu với 2 từ bất kỳ của nhóm (AI chấm, như Đặt câu F3; không có AI → bỏ).
6. **Xong:** "+N từ vào ôn tập", XP như F3. Từ vào SRS (2 thẻ như F3).

## Ôn (F3) đổi

- Thẻ Nhận diện: hiện câu ví dụ có từ → chọn nghĩa đúng (định nghĩa EN + VI), không hiện từ trơ trọi.
- Thẻ Vận dụng: câu ngữ cảnh khuyết từ (cloze) → gõ hoặc chọn; gợi ý = định nghĩa EN.
- Sau mỗi câu: mục từ thu gọn (nghĩa, 1 ví dụ, collocation).
- Từ không có `entry` → giữ cách cũ.

## Trang Từ vựng

- Thư viện: bấm từ → mục từ đầy đủ. Tab mới "Nhóm từ": danh sách nhóm theo cấp, nhóm đã học ✓.

## Sinh nội dung

- Script sinh theo lô (≤ 50 từ/lô) → `content/seed/vocab/entries/*.jsonl` + `groups/*.jsonl`; chạy song song nhiều lô; mỗi lô qua kiểm tra tự động (đủ trường, ví dụ chứa đúng từ, đoạn văn chứa hết từ nhóm, IPA đúng ký tự, không trùng) trước khi gộp; seed vào content DB.
- Lô thử đầu: 10 nhóm (5 A2, 5 B1) để owner xem chất lượng.
