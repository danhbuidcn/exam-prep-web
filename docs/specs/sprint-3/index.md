# Sprint 3 — Từ vựng, Ngữ pháp, Chính tả

Thuộc: [Spec tổng](../index.md) · S3.

## Mục tiêu

- Học và ôn từ vựng hằng ngày bằng SRS (ôn ngắt quãng) FSRS, 2 hướng: **Nhận diện** (thấy từ → nhớ nghĩa) và **Vận dụng** (thấy nghĩa → viết ra từ).
- Ngữ pháp 4 tầng (thêm tầng **A1–A2** trước Nền tảng): bài học, 27 câu luyện 4 dạng, Tìm lỗ hổng, Lỗi sai.
- Chính tả cho IELTS (và khung dùng chung cho TOEIC): nghe từng câu, chép cả câu hoặc điền từ khoá, chấm từng từ.
- Nạp **nội dung thật A1–B1**: 5.021 từ, bài ngữ pháp A1–A2 + Nền tảng, bài chính tả A1–B1. Học được ngay sau sprint.
- Không giới hạn lượt theo ngày, trừ trần AI chung ([ai.md](../architecture/ai.md)).

## Phạm vi

| Mã | Chức năng | Route |
| --- | --- | --- |
| F1 | Trang Từ vựng: 6 tab (Thư viện · Bộ từ · Collocations · Phrasal verbs · Từ của tôi · Ý tưởng) | `/{program}/vocab?tab=…` |
| F2 | Từ của tôi: lưu từ, thêm 1 từ, thêm danh sách, nhập CSV/TXT | `/{program}/vocab?tab=mine` |
| F3 | Phiên học / ôn FSRS 2 hướng | `/{program}/vocab/review` |
| F4 | Ngữ pháp: trang tầng/chủ đề, bài học, luyện 4 dạng, xem lại, luyện tổng hợp | `/{program}/grammar/…` |
| F5 | Tìm lỗ hổng ngữ pháp + bản đồ | `/{program}/grammar/check[/run\|/result]` |
| F6 | Lỗi sai ngữ pháp | `/{program}/grammar/mistakes` |
| F7 | Chính tả: danh sách, màn chép câu / điền từ | `/{program}/dictation[/<id>]` |
| F8 | Nội dung thật A1–B1 + script nạp | `content/` |

- `{program}` = `ielts` | `toeic`. S3 làm màn dùng chung; nội dung TOEIC (bộ từ TOEIC, 15 chủ đề ngữ pháp TOEIC, chính tả theo Part) nạp ở S7. Trang TOEIC chưa có dữ liệu → trạng thái rỗng "Nội dung TOEIC sẽ có ở bản sau".
- Logic thuần ở `lib/srs` (FSRS, xếp hàng phiên), `lib/grammar` (chấm câu), `lib/scoring/dictation.ts` (so từng từ). Có test.

## Luồng tổng

```text
Từ vựng: Thư viện / Bộ từ / Collocations / Phrasal / đọc-nghe (S2) ──lưu──▶ Từ của tôi
         Từ của tôi ──"Học từ mới (N)"──▶ phiên: thẻ giới thiệu → trắc nghiệm → gõ từ ──▶ srs_cards (2 hướng)
         srs_cards đến hạn ──"Bắt đầu ôn (N)"──▶ phiên ôn ──▶ FSRS tính hạn mới ──▶ +25 XP
Ngữ pháp: Tìm lỗ hổng (1 câu/bài) → bản đồ → "Bắt đầu tại đây" → bài học → 27 câu → sai vào Lỗi sai → luyện lại
Chính tả: chọn bài → nghe câu (0.5–1.5×) → gõ → Chấm → so từng từ → câu sau → tổng kết
```

## F1 — Trang Từ vựng

Đầu trang (mọi tab): tiêu đề "Từ vựng", khối **Ôn tập ngắt quãng** (F3): nút "Học từ mới (N)" và "Bắt đầu ôn (N)" + 3 cài đặt phiên. Nút (?) giải thích Học từ mới / Bắt đầu ôn / 3 chế độ.

**Thẻ từ** (dùng chung): từ, CEFR, loại từ, IPA, nút nghe UK / US (`speechSynthesis` `en-GB` / `en-US` tới khi có audio thật), định nghĩa EN, ví dụ (từ tô màu), nghĩa VI, chip chủ đề, nút lưu (bookmark) → thêm/bỏ khỏi Từ của tôi.

| Tab | Thành phần | Hành vi |
| --- | --- | --- |
| Thư viện | Ô tìm; lọc cấp (Tất cả · A1 · A2 · B1 · B2 · C1 · C2, kèm số từ); lọc 12 chủ đề; "Học 10 từ đang lọc" · "Ngẫu nhiên 10"; lưới thẻ 3 cột | Xếp ABC; tải thêm 30 thẻ/lần. Tìm theo `lemma` + `variants`, không phân biệt hoa/thường. Cấp có 0 từ (B2–C2 ở S3) hiện mờ "Sắp có". "Học 10" lưu 10 từ chưa lưu đầu tiên của bộ lọc (nguồn `library`) rồi mở F3 chỉ với 10 từ đó |
| Bộ từ | Chip lọc cấp; thẻ bộ: tên, số từ, thanh tiến độ, chip "x thuộc · x đang học · x mới", "Xem từ", "Học 10"; thanh gợi ý "Bắt đầu với <bộ đầu tiên chưa xong> — 10 từ mới" | Bộ sinh tự động: theo cấp × chủ đề, mỗi bộ ≤ 50 từ, xếp theo `ngsl_rank` (null xếp cuối). "Học 10" = 10 từ chưa lưu tiếp theo trong bộ (nguồn `deck`) |
| Collocations | Thẻ chủ đề: tên, 3 từ khoá, số cụm, tiến độ, "Xem cụm", "Học 10" | Thẻ cụm: cụm, nghĩa VI, ví dụ, chủ đề, lưu |
| Phrasal verbs | Phần giới thiệu 3 loại (Tách được · Không tách được · Không tân ngữ); "Xem theo: Tiểu từ / Chủ đề"; thẻ nhóm (tiểu từ, ý nghĩa cốt lõi, số cụm, tiến độ, "Xem", "Học N") | Trong nhóm: lọc **Dùng trong** (Tất cả · An toàn khi viết · Chỉ khi nói). Thẻ: cụm (tiểu từ tô màu), mẫu "verb sth out (to sb)", chip loại + band, định nghĩa, nghĩa VI, ví dụ, "+n nghĩa nữa", nhãn xanh "Dùng được trong Task 2" hoặc vàng "Chỉ dùng khi nói — khi viết dùng <từ trang trọng>". Xếp theo tần suất |
| Từ của tôi | Xem F2 | |
| Ý tưởng | Thẻ chủ đề (số ý); trong chủ đề: lọc **Dùng cho** (Tất cả · Writing Task 2 · Speaking Part 3), 2 nhóm **Ủng hộ** / **Phản đối** | Thẻ ý: luận điểm, chip band, "Vì sao:", ví dụ cụ thể, "Xem giải thích" (VI), "Viết lại theo ý tôi". Dưới: "Diễn đạt bằng" = chip collocation của chủ đề. **Kho ý của tôi**: ô 600 ký tự (điền sẵn luận điểm khi bấm "Viết lại theo ý tôi") + "Lưu"; rỗng → "Chưa có ý nào" |

- "Thuộc" (mastered) = mọi thẻ của mục có `state = review` và `scheduled_days ≥ 21`. "Đang học" = có thẻ, chưa thuộc. "Mới" = chưa có thẻ.
- Lỗi tải → khung báo lỗi + "Thử lại". Từ thiếu cả `definition_en` và `meaning_vi` không hiện và không vào phiên (`words.is_ready = false`).

## F2 — Từ của tôi

**Màn tab:** dòng "Từ của tôi · N" + "+ Thêm từ"; chip nguồn (Tất cả · Thư viện · Bộ từ · Đọc · Nghe · Viết · Nói · Chính tả · Tự thêm, kèm số); chip loại (Mọi loại · Từ · Collocation · Phrasal verb). Thẻ nhóm theo nguồn + tham chiếu (vd "Đọc · Test 1", "Không có chủ đề"): "N từ đã lưu", 3 chip **x đến hạn · x mới · x tổng**, "Xem từ", "Học N" (đổi thành "✓ Đã xong" khi hết từ mới). "Xem từ" → danh sách thẻ từ của nhóm + "← Tất cả nguồn" + "Học nhóm này (N)".

**API dùng chung** `saveWord({ text, kind, ref_id?, source, source_ref?, context? })`: S2/S4/S6 gọi khi người học lưu từ trong bài. Trùng (`user_id` + `kind` + `ref_id`/`text` chuẩn hoá) → không tạo mới, chỉ thêm `context`.

**Modal Thêm từ:**

| Tab | Thành phần | Hành vi |
| --- | --- | --- |
| Một từ | Ô "Từ hoặc cụm từ" + "Tra"; ô "Bạn gặp nó ở đâu" (không bắt buộc, lưu làm ví dụ riêng); mẹo "nên lưu cả collocation" | Tra trong `words` (lemma, variants), `collocations`, `phrasal_verbs`. Thấy → thẻ kết quả + ô "Lưu cả từ đơn" + danh sách "Lưu kèm collocation" (tick). Không thấy → ô nhập nghĩa VI tay + nút "Tra bằng AI". "Tìm thêm bằng AI" gợi ý thêm collocation. Nút "Lưu N từ" |
| Một danh sách | Ô nhiều dòng, mỗi dòng `từ` hoặc `từ - nghĩa`; hoặc "Tải file" (.txt, .csv) | "Kiểm tra N từ" → bảng xem trước: Có trong thư viện · Không có (giữ nghĩa người nhập) · Đã lưu (bỏ qua). "Lưu" → nguồn `import` |

- CSV/TXT: nhận xuất từ Anki/Quizlet. Tách cột bằng tab, `,` hoặc `;` (đoán theo dòng đầu); cột 1 = từ, cột 2 = nghĩa; bỏ dòng trống, dòng bắt đầu `#`, bỏ thẻ HTML. Tối đa 500 dòng/lần, file ≤ 1 MB; quá → báo "Tối đa 500 từ mỗi lần".
- AI "Tra bằng AI" / "Tìm thêm bằng AI": job `vocab_lookup` (model `light`, chạy ngay, chờ tối đa 10 giây) → `{ pos, ipa, cefr_guess, definition_en, meaning_vi, example, collocations[] { phrase, meaning_vi } }`. Có cache. AI chưa cấu hình hoặc hết lượt → ẩn nút, hiện "AI chưa sẵn sàng — nhập nghĩa tay".
- Từ tự thêm không có trong `words` → lưu ở `user_words` (`custom_*`), vẫn vào SRS.

## F3 — Phiên học / ôn FSRS

**Cài đặt** (lưu ở `profiles`, đổi được giữa phiên qua nút ⚙):

| Cài đặt | Giá trị | Mặc định |
| --- | --- | --- |
| Chế độ | Nhận diện · Vận dụng · Kết hợp | Kết hợp |
| Số mục mỗi lượt | 20 · 40 · 50 · Tất cả (N) | 40 |
| Bài tập | Thẻ lật (tự chấm) · Trắc nghiệm · Điền & gõ từ · Đặt câu (AI) | 3 cái đầu bật |

- Chế độ Nhận diện chỉ dùng Thẻ lật + Trắc nghiệm. Tắt hết loại hợp lệ → báo "Bật ít nhất 1 loại bài tập".

**Thẻ SRS:** mỗi mục đã học có 2 thẻ (`direction = recognition | production`). Dùng `ts-fsrs`: `request_retention 0.9`, `maximum_interval 365`, `enable_short_term false`, `enable_fuzz true`.

**Hàng đợi:**
- "Học từ mới (N)": N = mục trong Từ của tôi chưa có thẻ. Lấy theo thời điểm lưu (cũ trước), tối đa "Số mục mỗi lượt".
- "Bắt đầu ôn (N)": N = thẻ có `due ≤ now`, lọc theo chế độ. Xếp `due` tăng dần.
- "Học N" ở thẻ nhóm/bộ: chỉ lấy mục của nhóm/bộ đó.
- Từ mới: (1) thẻ giới thiệu (từ, nghe, IPA, loại, CEFR, nghĩa EN + VI, ví dụ; "Đã hiểu →") → (2) Nhận diện · Trắc nghiệm → (3) Vận dụng · Gõ từ (nếu chế độ cho phép). Xong bước cuối → tạo 2 thẻ, chấm lần đầu theo kết quả bước tương ứng.
- Trả lời sai trong phiên → mục quay lại cuối hàng đợi 1 lần.

**Bài tập:**

| Loại | Hướng | Màn | Đánh giá FSRS |
| --- | --- | --- | --- |
| Thẻ lật | 2 hướng | Mặt trước (từ hoặc nghĩa) → "Lật" → 4 nút Quên · Khó · Nhớ · Dễ | Again · Hard · Good · Easy |
| Trắc nghiệm | Nhận diện: "Chọn nghĩa đúng" (4 nghĩa VI). Vận dụng: "Chọn từ hợp chỗ trống" (câu ví dụ bỏ từ) | A–D, phím 1–4 | Đúng → Good · Sai → Again |
| Gõ từ | Vận dụng | Định nghĩa + nghĩa VI + "noun · 8 chữ cái"; "Xem gợi ý" hiện chữ đầu + gạch cho chữ còn lại, bấm thêm "Hiện thêm chữ cái"; "Kiểm tra"; "Mình không biết" | Đúng → Good · Đúng có gợi ý → xem dưới · Sai / Không biết → Again |
| Đặt câu | Vận dụng, chỉ thẻ đã ở `review` | "Viết 1 câu dùng <từ>" → job `grammar_check` có `target` | Đúng ngữ pháp + dùng đúng từ → Good · có lỗi → Hard · không dùng từ → Again |

- Phương án nhiễu trắc nghiệm: 3 mục cùng loại từ, CEFR gần nhất, nghĩa VI khác nhau. Thiếu → lấy mục bất kỳ.
- So khớp gõ từ: bỏ khoảng trắng đầu/cuối, không phân biệt hoa/thường, chấp nhận `variants`.
- **Dùng gợi ý:** không gọi FSRS; ghi `review_logs` (`rating = hard`, `used_hint = true`); `due = now + 1 ngày`; giữ nguyên `stability`. Hiện "Chính xác — có dùng gợi ý · lần này không tăng bậc".
- Đặt câu: AI chưa cấu hình / hết lượt → loại này tự bỏ qua trong phiên. Chờ AI quá 10 giây → câu lưu lại, thẻ không đổi, hiện "Sẽ chấm sau".
- Sau mỗi câu: panel xanh "Chính xác" / đỏ "Chưa đúng" + đáp án, nghĩa VI, ví dụ, "Lần ôn tới: ngày mai / sau N ngày" (từ `due`), "Tiếp tục →" (Enter).
- Header phiên: ✕ (thoát, lưu phần đã làm), chip chế độ, thanh tiến độ "x/N", ⚙.

**Màn hoàn thành:** "Bạn đã ôn N mục và học N mục mới", **+25 XP** (`vocab_session`, chỉ khi trả lời ≥ 1 câu), 3 ô: Mục mới · Đã ôn · Độ chính xác (% câu đúng ở lần trả lời đầu), nút "Về trang từ vựng" / "Ôn lại".

- Huy hiệu `cards_100/500/1000` (S1): đếm mục có thẻ đã ôn ≥ 1 lần.
- Rỗng: không có từ mới và không đến hạn → "Hôm nay đã xong. Lưu thêm từ ở Thư viện hoặc Bộ từ." + link.

## F4 — Ngữ pháp

**4 tầng** (mọi tầng mở, không khoá):

| Tầng | Band | Chủ đề |
| --- | --- | --- |
| A1–A2 (mới) | < 4.0 | 12: To be & There is/are · Present Simple · Present Continuous · Past Simple · Nouns & Plurals · Articles a/an/the · Pronouns & Possessives · Can/Can't · Prepositions of Time & Place · Question Forms · Comparatives & Superlatives · Going to & Will |
| Nền tảng | 5–6 | 10: Present Tenses · Past Tenses · Present Perfect · Countable & Uncountable Nouns · Articles & Determiners · Adjectives & Adverbs · Subject–Verb Agreement · Passive Voice · Sentence Types & Punctuation · Verb Forms (base/to/-ing) |
| Phát triển | 6.5–7 | 12: Future Tenses · Past Perfect · Modals: Ability & Possibility · Modals: Obligation & Advice · Conditionals · Verb Patterns · Relative Clauses · Comparing & Contrasting · Prepositions · Complex Sentences · Academic Passive · Cohesion & Reference |
| Nâng cao | 7.5+ | 6: Conditionals Advanced · Noun Phrase & Nominalization · Reported Speech & Discourse Markers · Inversion & Fronting · Cleft & Emphatic · Hedging & Academic Stance |

**Trang Ngữ pháp** `/{program}/grammar`: tiêu đề, ô "x/N bài đã xong"; thẻ Tìm lỗ hổng (trước khi làm: "Bắt đầu kiểm tra →" + "Hoặc bắt đầu từ đầu"; sau khi làm: ngày, cấp, số lỗ hổng, số chủ đề đã nắm, "Xem bản đồ", "↻ Làm lại", thẻ "Tiếp theo: <bài lỗ hổng>"); thẻ "Lỗi sai của tôi · N" (khi N > 0); chip lọc Tất cả · Writing Task 1 · Writing Task 2 · Speaking (theo `grammar_topics.skills`); 4 tầng, mỗi tầng lưới 2 cột thẻ chủ đề (tên EN + VI, chip band, mô tả, số bài, thanh tiến độ, "✓ Đã nắm") + khối **Luyện tập tổng hợp**.

**Trang chủ đề** `/{program}/grammar/<topic>`: "← Ngữ pháp", tầng + band, tên, mô tả, "x/n bài đã hoàn thành", danh sách bài đánh số. Bài chưa có nội dung → mờ, "Sắp có".

**Trang bài học** `/{program}/grammar/<topic>/<lesson>`:
1. Tên bài EN/VI, "Trọng tâm: …".
2. Công tắc **Giải thích: Tiếng Việt | English** (lưu theo người dùng, giữ cả ở màn luyện).
3. Các mục A/B/C, mỗi mục có thể có: ngữ cảnh IELTS (tình huống + câu mẫu), bảng cấu trúc, bảng so sánh 2 cột, "Không nói:" (✗ sai → ✓ đúng), "Vì sao:" (đối chiếu tiếng Việt), "Mẹo lấy band", "Xem thêm:" (link bài khác).
4. "Ví dụ band cao": 4 câu.
5. Thẻ "Luyện bài này · 27 câu · nhận diện → tự viết" + "Bắt đầu →"; đang dở → "Tiếp tục · Câu n/27" + "↻ Học lại từ đầu"; đã làm → "Xem lại đáp án".
6. **Viết câu của bạn** (AI): ô 1 câu dùng cấu trúc của bài → job `grammar_check` → lỗi (trích, quy tắc, sửa) + điểm. Không XP.

**Màn luyện** (thay nội dung trang): ✕ (thoát không hỏi, lưu tiến độ), thanh "n/27", nhãn dạng, đề, vùng trả lời, "Kiểm tra" (mờ khi chưa trả lời; Enter). Thứ tự: 8 Nhận diện → 7 Điền từ → 6 Sửa lỗi → 6 Biến đổi câu (bài A1–A2: 20 câu, 5 mỗi dạng).

| Dạng | Đề | Trả lời |
| --- | --- | --- |
| Nhận diện | Chọn phương án đúng hoàn thành câu | A–D |
| Điền từ | Điền từ còn thiếu (gợi ý trong ngoặc) | Ô nhập |
| Sửa lỗi | Câu này đúng chưa? Sửa lại hoặc chọn "Câu đã đúng" | Ô nhập câu đã sửa / nút "✓ Câu đã đúng" |
| Biến đổi câu | Viết lại theo yêu cầu | Ô nhập câu |

**Chấm câu tự nhập** (`lib/grammar/check.ts`):
1. Chuẩn hoá: cắt khoảng trắng, gộp khoảng trắng, không phân biệt hoa/thường, bỏ dấu câu cuối, đổi ’ → ', bỏ dạng rút gọn (don't = do not).
2. Khớp 1 trong `answers[]` → đúng.
3. Khác đúng 1 từ, từ đó cách đáp án ≤ 1 ký tự (Levenshtein) → hộp vàng "Ngữ pháp đã đúng, có 1 từ sai chính tả. Sửa rồi kiểm tra lại." + "Thử lại" (1 lần; sửa đúng vẫn +10 XP).
4. Không khớp + AI sẵn sàng + dạng tự nhập → job `grammar_check` (model `light`, gửi đề + đáp án mẫu + câu người học; chờ ≤ 10 giây). `score ≥ 1` và `errors` rỗng → đúng. Không có AI → sai.

- Phản hồi: đúng → viền xanh "✓ Chính xác", "+10 XP" (`grammar_correct`), giải thích 1–3 câu; sai → viền đỏ "✕ Chưa đúng", "Đáp án: …", giải thích. Mỗi hộp có công tắc VI/EN. Nút "Tiếp →".
- Câu sai → `grammar_mistakes` (F6). XP chỉ cộng lần đầu đúng của mỗi câu.
- Xong 27/27 → `completed_at`; màn tổng kết "x/27 đúng" + "Xem lại đáp án" + "Bài tiếp →".
- **Xem lại đáp án:** "x/n câu đúng", công tắc VI/EN, thẻ từng câu (✓/✕, dạng, đề, "Bạn trả lời", "Đáp án đúng", giải thích), "↻ Làm lại bài".

**Luyện tập tổng hợp** `/{program}/grammar/sets/<id>`: mỗi bộ trộn 3–4 bài, 12 câu, cùng màn luyện. Số bộ: A1–A2 4 · Nền tảng 7 · Phát triển 5 · Nâng cao 2. Mở khi xong mọi bài nguồn; chưa mở → "Hoàn thành thêm n bài để mở" + link "Tiếp theo: <bài>". Thẻ bộ: "Xong x/y".

## F5 — Tìm lỗ hổng ngữ pháp

- **Giới thiệu** `/check`: "Mỗi bài học 1 câu hỏi. Không hiện đáp án, chỉ có bản đồ ở cuối." 4 cấp, số câu = số bài của tầng, ~0,3 phút/câu. Tầng sau chỉ mở khi đạt ≥ 80% tầng trước. Không tính XP, không đổi tiến độ bài. Nút "Bắt đầu với <tầng>".
- Tầng bắt đầu: `ielts_profiles.current_band` null hoặc < 4.0 → A1–A2; còn lại → Nền tảng.
- **Làm bài** `/check/run`: ✕, "n/N", dải 4 cấp (cấp đang làm tô màu), câu trắc nghiệm A–D (câu `grammar_exercises.use_in_check = true` của mỗi bài), "Tôi không biết", "Tiếp →". Không hiện đúng/sai. Mỗi câu lưu ngay (thoát giữa chừng vẫn tiếp được).
- Hết tầng: "Xong cấp <tầng> · x/N"; ≥ 80% → "Tiếp tục với <tầng sau>" + "Dừng và xem bản đồ"; < 80% → chỉ "Xem bản đồ".
- **Bản đồ** `/check/result?id=`: 4 ô (Cấp độ = tầng cao nhất đạt ≥ 80%, hoặc tầng bắt đầu · Đúng x/N · Bài cần sửa · Chủ đề đã nắm); "🎯 Bắt đầu tại đây" = bài lỗ hổng đầu tiên theo thứ tự tầng → chủ đề → bài (không có → "Không còn lỗ hổng. Thử Luyện tập tổng hợp →"); "Theo chủ đề": mỗi tầng một khối, mỗi chủ đề một dòng + dãy chấm (xanh = đúng, cam = sai/không biết, xám = chưa kiểm tra); "Xem câu trả lời · N" (thu gọn; câu, lựa chọn, đáp án, giải thích VI/EN).
- Chủ đề **Đã nắm** = mọi bài của chủ đề đúng ở lần kiểm tra gần nhất. Câu sai ở đây **không** vào Lỗi sai.

## F6 — Lỗi sai ngữ pháp

- `/{program}/grammar/mistakes`: "N câu vẫn còn sai", "Luyện các câu này (N)"; nhóm chủ đề › bài, mỗi nhóm có "Luyện n câu"; thẻ: dạng, đề, "Bạn trả lời", "Đáp án đúng", giải thích.
- Nguồn: câu sai trong bài học và Luyện tập tổng hợp.
- Luyện lại: cùng màn luyện. Đúng → `resolved_at = now`, không hiện lại. Kết thúc: "Bạn sửa đúng x/y câu — câu sửa đúng sẽ không xuất hiện lại" + "Về danh sách lỗi sai".
- Sai lại câu đã sửa ở bài học → `resolved_at = null`, `wrong_count + 1`.
- Rỗng → "Chưa có lỗi sai nào".

## F7 — Chính tả

**Danh sách** `/{program}/dictation`: lọc cấp (A1 · A2 · B1) và chủ đề; thẻ bài: tên, cấp, số câu, thời lượng, chế độ có (Chép câu / Điền từ), tiến độ "x/n câu", điểm lần gần nhất, "Bắt đầu" / "Tiếp tục". TOEIC (S7): nhóm theo đề, Part 1–2 = Chép câu, Part 3–4 = Điền từ.

**Màn làm** `/{program}/dictation/<id>?mode=full|blanks`:
- Header: "← Danh sách", tên bài, "Câu n/N", chọn chế độ.
- Trình phát: Phát/Tạm dừng, nghe lại câu, tốc độ 0.5 · 0.75 · 1 · 1.25 · 1.5×.
- **Chép câu:** 1 ô cho mỗi từ (độ rộng theo độ dài từ), dấu câu hiện sẵn; "Đã điền x/y từ".
- **Điền từ:** câu hiện sẵn, chỉ ô trống ở từ khoá (`blanks`, 2–5 từ/câu).
- "Gợi ý" hiện chữ cái đầu của ô đang chọn; mỗi lần trừ 15% XP câu đó ("còn ~85% XP").
- Phím: Space = sang ô sau · Ctrl/⌘+Space = phát/tạm dừng · Enter = Chấm · Shift+Enter = nghe lại.
- **Chấm** (`lib/scoring/dictation.ts`): so từng vị trí; không phân biệt hoa/thường; bỏ dấu câu; ’ = '; chấp nhận `variants` (vd `10` = `ten`). Ô đúng xanh, sai đỏ + đáp án dưới ô. Sau chấm hiện cả câu + dịch VI (nếu có), "Câu tiếp →". Được sửa và chấm lại; điểm tính ở lần chấm đầu.
- XP câu = `round(10 × tỉ lệ từ đúng × max(0, 1 − 0,15 × số gợi ý))` (`dictation_sentence`).
- Không bấm giờ. Thoát giữa chừng lưu câu đang làm.
- **Tổng kết:** độ chính xác %, số gợi ý, XP, danh sách từ sai + "Lưu từ sai vào Từ của tôi" (nguồn `dictation`), "Làm lại", "Bài tiếp".
- Lỗi audio không tải được → "Không phát được âm thanh" + "Thử lại"; vẫn cho xem câu.

## F8 — Nội dung thật A1–B1

| Nội dung | Số lượng S3 | Nguồn | Ghi chú |
| --- | --- | --- | --- |
| `words` | 5.021 dòng A1–B1 | `content/vocab/a1-b1.jsonl` (CEFR-J, NGSL, Wiktionary, Tatoeba, CMUdict) | Thêm `meaning_vi` + `topic` (12 chủ đề) bằng AI theo lô ~50 từ, ghi ra file riêng, không đè file gốc; `sources` thêm `ai-generated`. Kiểm ngẫu nhiên 100 từ trước khi nạp |
| `decks` | Tự sinh từ `words` | Script | Cấp × chủ đề, ≤ 50 từ/bộ |
| `collocations` | 12 chủ đề × 20 cụm (A2–B1) | Claude viết | |
| `phrasal_verbs` | 8 tiểu từ core × 10 cụm | Claude viết | Có loại, register, từ trang trọng thay thế |
| `ideas` | 2 chủ đề (Environment, Education) × 8 ý | Claude viết | |
| Ngữ pháp A1–A2 + Nền tảng | 22 chủ đề, mọi bài đủ câu | Claude viết (Markdown + JSON) | Mỗi bài có 1 câu `use_in_check` |
| Ngữ pháp Phát triển + Nâng cao | 18 chủ đề có tên + mô tả; 1 bài mẫu mỗi tầng | Claude viết | Bài còn lại "Sắp có" → S8 |
| `dictation_items` | 30 bài (A1 10 · A2 10 · B1 10) × 8 câu | Câu Tatoeba (CC BY, giữ `tatoeba_id`) hoặc Claude viết | Audio Kokoro sinh trước; chưa có → `speechSynthesis` |

- Script ở `content/scripts/` (`import-vocab`, `gen-decks`, `import-grammar`, `import-dictation`): upsert theo khoá tự nhiên, chạy lại không trùng.
- Mọi dòng nội dung có `source` + `license`; trang Cài đặt → Giới thiệu liệt kê ghi nguồn (CEFR-J, NGSL, Wiktionary, Tatoeba, CMUdict).

## Dữ liệu (bảng mới S3)

Mọi bảng theo quy ước [database.md](../architecture/database.md). Bảng nội dung: đọc cho `authenticated`, ghi bằng service key.

| Bảng | Cột chính |
| --- | --- |
| `words` | `lemma`, `pos`, `cefr`, `variants text[]`, `ngsl_rank`, `ipa_us`, `ipa_uk null`, `definition_en`, `example_en`, `meaning_vi`, `topic`, `audio_uk/us null`, `is_ready`, `source`, `license`, `tatoeba_id`; unique (`lemma`, `pos`) |
| `decks` | `program`, `slug`, `title`, `cefr`, `topic`, `order` |
| `deck_words` | `deck_id`, `word_id`, `order` |
| `collocations` | `phrase`, `topic`, `meaning_vi`, `example`, `cefr`, `word_ids uuid[]` |
| `phrasal_verbs` | `phrase`, `verb`, `particle`, `topic`, `pattern`, `type` (`separable\|inseparable\|intransitive`), `register` (`writing_ok\|speaking_only`), `formal_alt`, `band`, `senses jsonb` [{definition_en, meaning_vi, example}], `freq_rank` |
| `ideas` | `topic`, `side` (`for\|against`), `claim`, `reason`, `example`, `explanation_vi`, `band`, `use_for text[]` (`w2\|s3`), `collocation_ids uuid[]` |
| `user_ideas` | `user_id`, `idea_id null`, `topic`, `text` (≤ 600) — kho ý của tôi (bảng thêm so với danh sách chốt) |
| `user_words` | `user_id`, `kind` (`word\|collocation\|phrasal`), `ref_id null`, `custom_text null`, `custom_meaning_vi null`, `source` (`library\|deck\|reading\|listening\|writing\|speaking\|shadowing\|dictation\|manual\|import\|feedback\|misses`), `source_ref null`, `source_title null`, `contexts text[]` |
| `srs_cards` | `user_id`, `user_word_id`, `direction` (`recognition\|production`), `state`, `due`, `stability`, `difficulty`, `elapsed_days`, `scheduled_days`, `reps`, `lapses`, `last_review`; unique (`user_word_id`, `direction`) |
| `review_logs` | `user_id`, `card_id`, `rating` (`again\|hard\|good\|easy`), `exercise`, `used_hint`, `correct`, `reviewed_at`, `session_id` |
| `grammar_tiers` | `program`, `code` (`a1a2\|foundation\|developing\|advanced`), `name_vi/en`, `band_label`, `order` |
| `grammar_topics` | `tier_id`, `slug`, `name_en/vi`, `description`, `band_chip`, `skills text[]` (`w1\|w2\|speaking`), `order` |
| `grammar_lessons` | `topic_id null`, `slug`, `kind` (`lesson\|set`), `name_en/vi`, `focus`, `content_vi`, `content_en` (Markdown có cấu trúc), `high_band_examples text[]`, `set_lesson_ids uuid[]`, `status` (`ready\|coming_soon`), `order` |
| `grammar_exercises` | `lesson_id`, `order`, `type` (`recognition\|fill\|correct\|transform`), `prompt`, `sentence`, `options jsonb null`, `answers text[]`, `already_correct bool`, `explanation_vi/en`, `use_in_check bool` |
| `grammar_progress` | `user_id`, `lesson_id`, `current_index`, `answers jsonb`, `correct_count`, `completed_at null`; unique (`user_id`, `lesson_id`) |
| `grammar_mistakes` | `user_id`, `exercise_id`, `lesson_id`, `user_answer`, `wrong_count`, `resolved_at null`; unique (`user_id`, `exercise_id`) |
| `grammar_checks` | `user_id`, `start_tier`, `reached_tier`, `answers jsonb` [{exercise_id, lesson_id, choice null, correct}], `finished_at null` |
| `dictation_items` | `program`, `title`, `cefr`, `topic`, `audio_url null`, `sentences jsonb` [{text, start_ms, end_ms, blanks int[], variants, vi}], `toeic_test null`, `toeic_part null`, `source`, `license` |
| `dictation_attempts` | `user_id`, `item_id`, `mode` (`full\|blanks`), `current_index`, `results jsonb` [{answers, correct, total, hints, xp}], `accuracy`, `finished_at null` |
| `profiles` (thêm cột) | `vocab_mode` (`recognition\|production\|mixed`, `mixed`), `vocab_batch` (`40`; 0 = tất cả), `vocab_exercises text[]`, `grammar_explain_lang` (`vi\|en`, `vi`) |

- AI kind mới: `vocab_lookup` (F2); `grammar_check` nhận thêm `target` và trả thêm `uses_target: boolean` (F3). Cần thêm vào bảng kind ở [ai.md](../architecture/ai.md).

## Không làm ở sprint này

- Từ B2–C2, NAWL, audio thật UK/US (S8). Bộ từ, ngữ pháp, chính tả TOEIC (S7). Bài ngữ pháp Phát triển/Nâng cao đầy đủ (S8).
- Lưu từ từ màn Đọc/Nghe/Viết/Nói/Shadowing: S3 chỉ làm `saveWord`; nút lưu thêm ở sprint của màn đó.
- Chính tả từ bài VOA dài (S8). Gợi ý chính tả từ kết quả thi (S5 lộ trình).
- Ghép thẻ có đồng hồ, ôn ý tưởng bằng SRS.
- Giới hạn từ mới/lượt ôn theo ngày; mọi thứ thuộc "Không làm" ở [Spec tổng](../index.md).

## Bạn chuẩn bị

1. `GEMINI_API_KEY` (để sinh `meaning_vi`/`topic` và dùng Đặt câu, Tra bằng AI). Không có → các nút AI ẩn, phần còn lại vẫn chạy.
2. Duyệt mẫu 100 nghĩa VI ngẫu nhiên trước khi nạp.
3. (Tuỳ chọn) Kokoro TTS để sinh audio chính tả.

## Xong khi (DoD)

- [ ] `npm test` xanh cho `lib/srs`: thẻ mới + Good → `due ≥ now + 1 ngày`; Again → `lapses + 1`; dùng gợi ý → `stability` không đổi, `due = now + 1 ngày`; hàng đợi "Bắt đầu ôn" chỉ lấy `due ≤ now`, đúng hướng theo chế độ; Nhận diện không sinh bài Gõ từ/Đặt câu; sai trong phiên → mục quay lại đúng 1 lần.
- [ ] `lib/grammar/check`: "Do not" khớp "don't"; dấu chấm cuối và hoa/thường bị bỏ qua; "becuase" (1 ký tự) → trạng thái `spelling`; câu khác hẳn không có AI → sai; có `FakeProvider` trả `errors: []` → đúng.
- [ ] `lib/scoring/dictation`: "Ten" khớp "10" khi có variant; dấu câu bỏ qua; 1 gợi ý + 100% đúng → 9 XP (round 8,5); 7 gợi ý → 0 XP.
- [ ] Bản đồ lỗ hổng: 23/28 (82%) → mở tầng sau; 22/28 (79%) → không; "Tôi không biết" tính là lỗ hổng; chủ đề đủ bài đúng → "Đã nắm"; câu sai ở kiểm tra không vào `grammar_mistakes`.
- [ ] Nhập CSV: file Anki (tab) và Quizlet (dấu phẩy) đều ra đúng từ + nghĩa; 501 dòng → báo lỗi; từ đã lưu → "Đã lưu".
- [ ] RLS: user A không đọc `user_words`, `srs_cards`, `grammar_progress`, `dictation_attempts` của user B; user thường không ghi được `words`.
- [ ] Seed: `words` = 5.021 dòng, ≥ 95% có `meaning_vi`; script nạp chạy 2 lần không tạo trùng; 22 chủ đề A1–A2 + Nền tảng có bài `ready`; 30 bài chính tả.
- [ ] Bấm thử: Thư viện lọc B1 + 1 chủ đề → "Học 10" → phiên 10 từ (thẻ giới thiệu → trắc nghiệm → gõ) → màn hoàn thành +25 XP, header XP tăng; quay lại thấy "Bắt đầu ôn (0)" và hôm sau (đổi giờ test) thấy đến hạn.
- [ ] Bấm thử: Thêm 1 từ không có trong thư viện, nhập nghĩa tay → có ở Từ của tôi nhóm "Tự thêm" → học được.
- [ ] Bấm thử: Tìm lỗ hổng A1–A2 → bản đồ → "Bắt đầu tại đây" → bài học → đổi VI/EN → làm 5 câu → ✕ → "Tiếp tục · Câu 6/20" → làm sai 1 câu → có ở Lỗi sai → luyện đúng → biến mất.
- [ ] Bấm thử: Chính tả A1 bài 1, tốc độ 0.75×, Space/Ctrl+Space/Enter hoạt động, gợi ý giảm XP, tổng kết đúng %; chế độ Điền từ chỉ có ô ở từ khoá.
- [ ] `/toeic/vocab`, `/toeic/grammar`, `/toeic/dictation` mở được, hiện trạng thái rỗng TOEIC; ảnh chụp sáng/tối, máy tính/điện thoại mỗi màn mới.
- [ ] `npm run build` thành công.
