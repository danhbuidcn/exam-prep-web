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

### Giải thích nghĩa (owner 2026-11-18: "giải thích nghĩa của từ, không chỉ 1 từ : nghĩa")

Rút từ nghiên cứu [vocab-reel](research/vocab-reel.md). Thêm vào mục từ:

| Trường | Nội dung |
| --- | --- |
| `core_idea_vi` | "Nhớ nhanh": 1 câu / 1 hình ảnh gói nghĩa cốt lõi (vd. `contaminate` = nhiễm bẩn thứ vốn sạch) |
| `scene_vi` | 1 câu mô tả "cảnh" gắn với từ (vd. `dump` = đổ thẳng một đống rác xuống sông); tuỳ chọn ảnh minh họa sau |
| `senses[].extends_from` | nghĩa mở rộng nối từ nghĩa cơ bản, theo khuôn "không chỉ… mà còn…" (vd. `waste` n "rác thải" → v "lãng phí") |
| `vs[]` | cặp tối thiểu với từ gần nghĩa: 2 câu chỉ đổi một từ + giải thích khác biệt (cũng là nguồn của `contrast` nhóm) |
| `core` (bool) | ★ từ cốt lõi cần cho nói/viết; `false` = chỉ cần nhận ra khi đọc |
| `takeaway_vi` | "Ghi nhớ" 1 dòng chốt, hiện nền vàng cuối thẻ |
| `parts[]` | Từ ghép bằng gốc: mỗi mảnh `{text, kind: root \| affix, meaning_vi}` (vd. suspend = `sus` affix "dưới" + `pend` root "treo"). Từ có `parts` được tô màu: gốc cam, tiền tố/hậu tố xanh dương |
| `why_vi` | "Vì sao ra nghĩa này": 1–2 câu đi từ nghĩa các mảnh tới nghĩa của từ (sus- "dưới" + pend "treo" → treo lơ lửng → tạm dừng). Hiện **trước** nghĩa EN/VI |
| `memo` (bool) | `true` khi nguồn gốc của 1 mảnh chỉ là mẹo nhớ, không chắc từ nguyên → thẻ ghi "Mẹo nhớ: … không chắc là từ nguyên" |

- Thẻ từ hiển thị theo thứ tự: tiêu đề (từ tô màu, loại từ, CEFR, ★ Cốt lõi hoặc "Nhận ra khi đọc", nghe UK/US + IPA) → **cấu tạo + vì sao** (chỉ từ có `parts`) → nghĩa EN + VI + mẫu câu → Nhớ nhanh + cảnh → ví dụ → mở rộng nghĩa → họ từ → collocation → so sánh `vs` → lỗi hay gặp → mẹo IELTS → Ghi nhớ.
- Quy ước màu: đỏ = từ khóa, xanh = ví dụ đúng, vàng = ghi nhớ, ✗ đỏ = sai.
- Cuối nhóm lặp lại câu hỏi mở đầu ("Từ nào dùng cho…?") thành 1 câu trắc nghiệm.

## Nhóm từ (`word_groups`, content DB)

- Cột: `slug`, `title_en`, `title_vi`, `cefr`, `topic`, `sort_order`, `word_ids[]` (6–8), `passage_en` (80–120 từ dùng hết từ trong nhóm), `passage_vi`, `contrast` (bảng phân biệt từ gần nghĩa trong nhóm, nếu có).
- Cách gom: cùng chủ đề IELTS + cụm nghĩa (vd. "Gây ô nhiễm": pollute, emit, contaminate, exhaust fumes, waste, dump) hoặc họ từ.
- Mỗi nhóm có `group_type` (nhóm gom theo một **logic chung** để dễ nhớ, không chỉ cùng chủ đề):
  | `group_type` | Gom theo | Ví dụ |
  | --- | --- | --- |
  | `topic` | chủ đề IELTS | Environment: pollute, emit, dump, waste |
  | `family` | họ từ (đổi dạng) | pollute → pollution → pollutant → polluter |
  | `root` | gốc / tiền tố / hậu tố | un-, dis-, re-; -tion, -ment; gốc `spect`, `dict` |
  | `collocation` | cụm hay đi cùng nhau | make a decision / take a risk / pay attention |
  | `synonym` | đồng nghĩa **có phân biệt** (bảng `contrast`) | contaminate vs pollute vs poison |
- Mỗi nhóm có `hook_vi`: câu hỏi mở đầu / lý do gom ("Vì sao 3 từ đều là 'làm bẩn' mà không thay nhau được?") và `link_vi`: 1 câu nói điều chung của nhóm (vd. "cả sáu từ cùng hình ảnh một vật treo lơ lửng").
- `contrast` (mọi kiểu nhóm đều có thể có): `{ title, rows: [{ word, note_vi, example_en }] }`. Với nhóm gốc từ không cần.
- **Sơ đồ nhóm** (hiện ở màn mở đầu phiên, mỗi kiểu một cách vẽ):
  | `group_type` | Sơ đồ |
  | --- | --- |
  | `root` | Gốc to + lưới từ tô màu gốc / tiền tố / hậu tố |
  | `topic` | Tên chủ đề ở giữa + 2–3 cụm nhỏ (vd. cái bị bỏ đi · việc người ta làm · hậu quả) |
  | `family` | Từ gốc + các nhánh, mỗi nhánh có đuôi (-ion, -ed, -ant, -er) và nghĩa đuôi |
  | `collocation` | Cột theo động từ (make · take · pay), mỗi cột các cụm |
  | `synonym` | Thang mức độ (chậm → nhanh/mạnh) xếp các từ |
- Nhóm `root` lớn hơn 8 từ chia thành nhiều nhóm (-pend-: nhóm 1 "treo" 6 từ, nhóm 2 "cân, trả" 8 từ) nhưng chung 1 gốc.

## Gốc từ (`word_roots`, content DB)

- Cột: `slug` (pend), `form` (-pend-), `alt_forms` (-pens-), `meaning_vi` (treo · cân · trả), `origin_note` (Latin *pendere*, *pensare*; ghi rõ phần chỉ là mẹo nhớ), `group_ids[]`, `affixes[]` (tiền tố/hậu tố xuất hiện trong gốc + nghĩa).
- Màn **tổng quan gốc**: gốc to ở giữa, chú giải màu, bảng mọi từ cùng gốc (2 cột; bấm từ → mục từ đầy đủ), các nhóm học của gốc kèm tiến độ, bảng tiền tố/hậu tố. Ghi chú: gốc đổi dạng (pend → pens trước -ion, -ive, -ate).
- Mẫu đầu tiên: -pend-/-pens- (14 từ, theo [ảnh của owner](research/root-pend-example.png)). Gốc khác (-spect-, -dict-) thêm sau.

- Thứ tự: A2 → B1 → B2 → C1; trong cùng cấp xen kẽ chủ đề.
- Đích lần 1: ~400 nhóm (~3.000 từ) A2–B2 chủ đề IELTS; C1 sau.

## Phiên học nhóm (`/ielts/vocab/group/[slug]`, màn làm bài)

0. **Mở đầu:** loại nhóm · cấp · số từ, tên nhóm, câu hỏi `hook_vi`, sơ đồ nhóm, `link_vi`, "+N từ · ~N phút".
1. **Đọc đoạn văn:** đoạn có từ của nhóm tô đậm; bấm từ → mục từ thu gọn. Nút nghe cả đoạn, xem bản dịch.
2. **Thẻ mục từ** (từng từ): phiên âm + nút nghe UK/US, loại từ, CEFR, nghĩa (EN + VI), mẫu câu, 2 ví dụ, collocation, họ từ, đồng/trái nghĩa, lỗi hay gặp. "Tiếp".
3. **Phân biệt** (nếu nhóm có `contrast`): bảng ngắn.
4. **Luyện** (mỗi từ ≥ 2 lần, trộn thứ tự):
   - Nối từ ↔ định nghĩa EN (cả nhóm 1 màn).
   - Điền từ vào câu ngữ cảnh (chọn từ trong nhóm).
   - Chọn collocation đúng.
   - Đổi dạng từ theo họ từ (pollute → pollution). Nhóm `root`: **đoán nghĩa từ cấu tạo** (dis- "chia ra" + pens "cân" → dispense = ?).
   - Nghe → gõ từ.
   - Cuối luyện: **câu hỏi đầu** (lặp lại `hook_vi` thành 1 câu trắc nghiệm).
5. **Dùng:** viết 1 câu với 2 từ bất kỳ của nhóm (AI chấm, như Đặt câu F3; không có AI → bỏ).
6. **Xong:** "+N từ vào ôn tập", XP như F3. Từ vào SRS (2 thẻ như F3).

## Ôn (F3) đổi

- Thẻ Nhận diện: hiện câu ví dụ có từ → chọn nghĩa đúng (định nghĩa EN + VI), không hiện từ trơ trọi.
- Thẻ Vận dụng: câu ngữ cảnh khuyết từ (cloze) → gõ hoặc chọn; gợi ý = định nghĩa EN.
- Sau mỗi câu: mục từ thu gọn (nghĩa, 1 ví dụ, collocation).
- Từ không có `entry` → giữ cách cũ.

## Trang Từ vựng

- Thư viện: bấm từ → mục từ đầy đủ. Tab mới "Nhóm từ": danh sách nhóm theo cấp, nhóm đã học ✓.
- Mockup ([s3-vocab.md](../design/screens/s3-vocab.md)) dùng 4 tab: **Nhóm từ** (mặc định) · **Ôn tập** · **Từ của tôi** · **Thư viện**. Tab Nhóm từ có lọc loại (Tất cả · Gốc từ · Chủ đề · Họ từ · Collocation · Đồng nghĩa), danh sách chia theo cấp (không có lọc cấp riêng), nhóm chưa có nội dung gom vào mục "Sắp có" thu gọn; lọc "Gốc từ" hiện thẻ gốc (gốc to, nghĩa, số từ, tiến độ) → màn tổng quan gốc. Khối Hôm nay = 2 việc theo thứ tự (Ôn N từ → Học nhóm mới), chỉ việc hiện tại có nút chính. Bộ từ / Collocations / Phrasal verbs / Ý tưởng của [F1](F1-vocab-page.md) chưa nằm trong 4 tab này: cần chốt chỗ đặt (owner).

## Sinh nội dung

- Script sinh theo lô (≤ 50 từ/lô) → `content/seed/vocab/entries/*.jsonl` + `groups/*.jsonl`; chạy song song nhiều lô; mỗi lô qua kiểm tra tự động (đủ trường, ví dụ chứa đúng từ, đoạn văn chứa hết từ nhóm, IPA đúng ký tự, không trùng) trước khi gộp; seed vào content DB.
- Lô thử đầu: 10 nhóm (5 A2, 5 B1) để owner xem chất lượng.
