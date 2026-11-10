# F4 — Ngữ pháp

Thuộc: [Sprint 3](index.md). Route: `/{program}/grammar`, `/<topic>`, `/<topic>/<lesson>`, `/sets/<id>`.

## Mục tiêu

- Học ngữ pháp theo 4 tầng: đọc bài, luyện 27 câu, sửa câu sai.

## Logic

### 4 tầng (không khoá)

| Tầng | Band | Chủ đề |
| --- | --- | --- |
| A1–A2 | < 4.0 | 12: To be & There is/are · Present Simple · Present Continuous · Past Simple · Nouns & Plurals · Articles · Pronouns & Possessives · Can/Can't · Prepositions of Time & Place · Question Forms · Comparatives & Superlatives · Going to & Will |
| Nền tảng | 4.0–6.0 | 10: Present Tenses · Past Tenses · Present Perfect · Countable & Uncountable · Articles & Determiners · Adjectives & Adverbs · Subject–Verb Agreement · Passive Voice · Sentence Types & Punctuation · Verb Forms |
| Phát triển | 6.5–7 | 12: Future Tenses · Past Perfect · Modals: Ability · Modals: Obligation · Conditionals · Verb Patterns · Relative Clauses · Comparing & Contrasting · Prepositions · Complex Sentences · Academic Passive · Cohesion & Reference |
| Nâng cao | 7.5+ | 6: Conditionals Advanced · Nominalization · Reported Speech · Inversion & Fronting · Cleft & Emphatic · Hedging |

### Bài luyện

- 27 câu: 8 Nhận diện → 7 Điền từ → 6 Sửa lỗi → 6 Biến đổi câu. Bài A1–A2: 20 câu (5 mỗi dạng).

| Dạng | Đề | Trả lời |
| --- | --- | --- |
| Nhận diện | Chọn phương án đúng | A–D |
| Điền từ | Điền từ thiếu (gợi ý trong ngoặc) | Ô nhập |
| Sửa lỗi | Sửa câu, hoặc chọn "Câu đã đúng" | Ô nhập / nút |
| Biến đổi câu | Viết lại theo yêu cầu | Ô nhập |

### Chấm câu tự nhập

1. Chuẩn hoá: bỏ khoảng trắng thừa, hoa/thường, dấu câu cuối; ’ = '; "don't" = "do not".
2. Khớp 1 đáp án → đúng.
3. Sai đúng 1 từ, lệch ≤ 1 ký tự → "Ngữ pháp đã đúng, có 1 từ sai chính tả. Sửa rồi kiểm tra lại." (thử lại 1 lần, đúng vẫn +10 XP).
4. Không khớp + có AI → job `grammar_check` (chờ ≤ 10 giây); không lỗi → đúng. Không có AI → sai.

- Đúng → +10 XP, chỉ lần đầu đúng. Sai → vào Lỗi sai ([F6](F6-grammar-mistakes.md)).
- **Luyện tập tổng hợp:** mỗi bộ trộn 3–4 bài, 12 câu. Số bộ: A1–A2 4 · Nền tảng 7 · Phát triển 5 · Nâng cao 2. Mở khi xong hết bài nguồn.

## Luồng

```mermaid
flowchart TD
  A(["Trang Ngữ pháp"]) --> B["Chọn chủ đề"] --> C["Bài học"] --> D["Bắt đầu luyện"]
  D --> E{"Câu trả lời"}
  E -->|Đúng| F["+10 XP lần đầu"]
  E -->|Sai| G["Giải thích"] --> M["(Lỗi sai · F6)"]
  F --> H{"Hết câu?"}
  G --> H
  H -->|Chưa| D
  H -->|Rồi| I["Tổng kết"] --> J["Bài tiếp"]
```

## Mô tả

- **Trang Ngữ pháp** (tab "Ngữ pháp"; tab kia "Bài học" = S6 F5): "x/N bài đã xong" + **1 thẻ "Tiếp theo"**: chưa làm Tìm lỗ hổng ([F5](F5-grammar-check.md)) → thẻ này; đã làm → bài kế tiếp theo bản đồ lỗ hổng. Dưới đó: dòng nhỏ "Lỗi sai của tôi · N" (link [F6](F6-grammar-mistakes.md)) và nút lọc Writing Task 1 · Task 2 · Speaking (gấp sau nút "Lọc"). Rồi 4 tầng: **chỉ tầng hiện tại mở** (tầng của bài "Tiếp theo"), 3 tầng còn lại gấp thành 1 dòng "Nền tảng · 10 chủ đề · 3/10 ✓ ▾". Mỗi tầng mở ra: lưới thẻ chủ đề (tên EN + VI, band, số bài, tiến độ, "✓ Đã nắm") + Luyện tập tổng hợp. Tầng không khoá, bấm là mở.
- **Trang chủ đề:** danh sách bài; bài chưa có → mờ "Sắp có".
- **Trang bài học:**
  1. Tên EN/VI, "Trọng tâm: …".
  2. Công tắc giải thích **Tiếng Việt | English** (lưu theo người dùng).
  3. Các mục A/B/C: ví dụ IELTS, bảng cấu trúc, "Không nói:" ✗ → ✓, "Vì sao:", "Mẹo lấy band".
  4. 4 câu "Ví dụ band cao".
  5. "Luyện bài này · N câu" → Bắt đầu / "Tiếp tục · Câu n/N" / "Xem lại đáp án".
  6. **Viết câu của bạn** (AI): chấm lỗi, không XP.
- N = số câu của bài (27, bài A1–A2: 20).
- **Màn luyện:** ✕ (lưu tiến độ) · "n/N" · dạng · đề · ô trả lời · Kiểm tra (Enter). Đúng: "✓ Chính xác" + "+10 XP"; sai: "✕ Chưa đúng" + đáp án + giải thích.
- Tổng kết: "x/N đúng" + "Xem lại đáp án" + "Bài tiếp →".
