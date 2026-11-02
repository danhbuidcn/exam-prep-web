# Sprint 2 — Đọc + Nghe + đề thi thử + chế độ thi + nhật ký lỗi + máy tính band

Thuộc: [Spec tổng](../index.md) · S2. Làm sau S3 (từ vựng, SRS đã có), trước S5.

## Mục tiêu

- Làm được đề IELTS Listening (40 câu, 4 Section) và Reading Academic / General (40 câu, 3 Passage): đề đầy đủ tính band, hoặc luyện từng phần.
- Chấm tự động, quy đổi band theo bảng chuẩn, xem lại từng câu có "Vì sao" và chỉ đúng chỗ đáp án trong bài.
- Chế độ thi: ghép các phần L → R → W → S như thi thật, không trợ giúp.
- Nhật ký lỗi gom câu sai, tự gán lý do, có bản đồ paraphrase (cặp diễn đạt lại) lưu được vào ôn từ vựng.
- Máy tính band (5 loại) là hàm dùng chung cho mọi sprint sau.

## Phạm vi

| Mã | Chức năng | Route |
| --- | --- | --- |
| F1 | Hub đề thi thử + lịch sử | `/ielts/mock-tests`, `?skill=`, `?view=history` |
| F2 | Màn làm bài Listening | `/ielts/listening/[id]` (`?parts=1,2&feedback=instant\|end`) |
| F3 | Màn làm bài Reading | `/ielts/reading/[id]` (cùng tham số) |
| F4 | Chấm + quy đổi band | `lib/scoring` (không có màn riêng) |
| F5 | Kết quả + xem lại | `/ielts/{listening\|reading}/[id]/result?attempt=` |
| F6 | Chế độ thi | `/ielts/exam`, `/ielts/exam/run/[id]`, `/ielts/exam/run/[id]/review` |
| F7 | Nhật ký lỗi + bản đồ paraphrase | `/ielts/error-log`, `?tab=map`, `?tab=ws` |
| F8 | Máy tính band | `/ielts/tools` (khối "Máy tính band") |

## Luồng tổng

```text
Đề thi thử → tab Listening/Reading → chọn đề → modal phạm vi
  ├─ Đề đầy đủ (tính band) → đếm ngược → Nộp → Kết quả (band + CEFR + XP) → Xem lại / Luyện lại phần yếu
  └─ Tick phần (bài luyện, không tính band) → chọn Kiểm tra khi làm / Làm hết rồi kiểm tra → đếm lên → Kết quả x/N
Thoát giữa chừng → "Đang làm dở" → Tiếp tục (giữ đáp án + thời gian còn lại) / Reset
Chế độ thi → chọn bộ đề + phần → L → R → (W → S từ S4) → Kết quả lượt thi → Xem lại
Câu sai → error_log (lý do tự gán) → Nhật ký lỗi → Đổi lý do / Lưu cặp paraphrase vào SRS
```

## F1 — Hub đề thi thử

**Màn `/ielts/mock-tests`** (trên → dưới):

- Tiêu đề "Đề thi thử" + 4 nút: **Chế độ thi →** · **Theo chủ đề** · **Theo dạng đề** · **Lịch sử**.
- Tab kỹ năng có đếm số đề: Reading · Listening · Writing · Speaking. Writing / Speaking: "Sắp có" tới S4.
- Thẻ **Đang làm dở** (đề mới nhất có `status = 'in_progress'`): tên đề, "đã làm x/40 câu", nút **Tiếp tục** / **Reset**. Không có → "Không có bài nào đang làm dở".
- Thẻ **Đề ngẫu nhiên** + **Bắt đầu**: chọn ngẫu nhiên trong đề chưa từng nộp; hết đề mới → đề nộp lâu nhất.
- Reading có công tắc **Academic / General** (mặc định theo `profiles` loại IELTS).
- Lọc nguồn: Tất cả + mỗi giá trị `tests.source` có đề (đếm số).
- Lưới thẻ đề: kỹ năng, tên bộ, Test N, "40 câu · 30 phút" (L) / "40 câu · 60 phút" (R), badge "Mới" (chưa làm) / "Đang làm dở" / "Đã luyện k/4 phần · còn Section 2, 3".

**Modal phạm vi** (bấm Bắt đầu):

- **Đề đầy đủ** (chọn sẵn): "40 câu · 30 phút · tính vào band".
- "Hoặc luyện theo phần": L Section 1–4 (Q1–10, 11–20, 21–30, 31–40); R Passage 1–3 (Q1–13, 14–26, 27–40; số câu lấy từ `test_sections.q_from/q_to`). Phần đã luyện có nhãn "✓ Đã luyện".
- Tick ≥ 1 phần → hiện khối **Phản hồi**: **Kiểm tra khi làm** (nút Kiểm tra ở từng câu) / **Làm hết rồi kiểm tra**. Ghi chú "Lưu là bài luyện, không tính band". Nút đổi chữ: "Bắt đầu đề đầy đủ" ↔ "Luyện k phần · N câu".

**Theo chủ đề:** 13 chip chủ đề (đếm số phần): Xã hội & Văn hoá · Kinh doanh & Công việc · Giáo dục · Nghệ thuật · Khoa học & Công nghệ · Môi trường · Sức khoẻ · Lịch sử · Du lịch & Giao thông · Động vật & Thiên nhiên · Thành phố & Kiến trúc · Tâm lý & Hành vi · Đời sống hằng ngày. Đơn vị luyện = 1 Section (~8 phút) hoặc 1 Passage (20 phút). Mỗi dòng: tên phần, "Bộ · Test · Section/Passage · phút", nút **Luyện** (mở drill phần đó, chế độ "Làm hết rồi kiểm tra"). 10 dòng, "Xem thêm".

**Theo dạng đề:** cột trái danh sách dạng (L 10, R 14) kèm số phần có dạng đó + **tỉ trọng** = trung bình (số câu dạng đó / số câu của phần) trên các phần có dạng đó, làm tròn %. Cột phải: các phần chứa dạng đã chọn, ô "x/10" (hoặc x/13, x/14) số câu thuộc dạng, chip "trọn phần" khi x = tổng, dòng "còn có: <dạng khác>", nút **Luyện**. Dạng chưa có phần nào → "Chưa có bài cho dạng này".

- Dạng Listening (10): Note/Form completion · Multiple choice (1 đáp án / chọn 2) · Matching features · Table completion · Sentence completion · Diagram/Map labelling · Flow-chart completion · Summary completion · Matching information · Short answer.
- Dạng Reading (14): Multiple choice · True/False/Not Given · Yes/No/Not Given · Summary completion · Note completion · Table completion · Sentence completion · Flow-chart completion · Diagram labelling · Short answer · Matching information · Matching features · Matching headings · Matching sentence endings.

**Reset:** modal "Làm lại đề này từ đầu? Bài làm dở sẽ bị xoá, không hoàn tác." → **Giữ bài làm** / **Xoá & làm lại** (xoá `attempts` dở + `attempt_answers`).

**Lịch sử `?view=history`:** lọc **Tất cả · Chế độ thi · Đề đầy đủ · Luyện phần · Đầu vào** (đếm). Thẻ: ngày, kỹ năng, chế độ, tên đề, điểm thô, band (đề đầy đủ) hoặc x/N (luyện phần, ghi "không tính band"), thời gian làm, **Xem lại →**. Rỗng: "Chưa có bài nào. Làm một đề để bắt đầu." Mục "Đầu vào" có dữ liệu từ S5.

## F2 — Làm bài Listening

**Bố cục:** header · cột trái (audio, lời thoại) | thanh kéo đổi độ rộng | cột phải (câu hỏi) · đáy là bảng số câu.

- **Header:** ← Thoát · LISTENING · tên đề · tab Part 1–4 (đề đầy đủ) · đồng hồ · Tô sáng · Ghi chú · "x/40" · **Nộp bài** (luyện phần: "Hoàn thành").
- **Đồng hồ:** đề đầy đủ đếm ngược **32:00** (30' nghe + 2' kiểm tra); luyện phần đếm lên. Về 0 → tự nộp (không hỏi). Đồng hồ chạy theo `deadline_at` lưu ở server, tải lại trang không mất giờ.
- **Audio:** tự phát Part đang mở; nút Phát/Dừng, thanh tiến trình, thời gian; không chỉnh tốc độ. Đổi Part (tab hoặc bấm số câu Part khác) → phát audio Part đó. Đề đầy đủ + luyện: nghe lại được. Không có `audio_path` (nội dung mẫu) → đọc transcript bằng `speechSynthesis` từng lượt lời, mỗi người nói 1 giọng; tiến trình = lượt lời hiện tại / tổng.
- **Lời thoại:** nút Hiện/Ẩn, transcript theo lượt người nói. Có ở luyện phần và đề đầy đủ thường; ẩn trong Chế độ thi.
- **Câu hỏi:** mỗi nhóm có hộp hướng dẫn: chip "Questions a–b", chip giới hạn từ (vd "NO MORE THAN TWO WORDS AND/OR A NUMBER"), câu lệnh. Cách nhập theo dạng:

| Dạng | Cách nhập |
| --- | --- |
| Note / form / table / sentence / summary / flow-chart completion | Ô chữ nằm trong dòng chữ hoặc ô bảng (bảng cuộn ngang) |
| Multiple choice 1 đáp án | Thẻ phương án A–C, chọn 1 |
| Multiple choice chọn 2 | 1 thẻ chung cho 2 câu (vd "19–20"), "Chọn 2 đáp án", tối đa 2 |
| Matching (features / information) | Kéo lựa chọn vào dòng, hoặc chạm lựa chọn rồi chạm ô; chip có ×; lựa chọn đã dùng bị mờ (dùng lại được nếu đề cho phép) |
| Diagram / map labelling | Ảnh + ô chữ (hoặc chữ cái) theo số câu |
| Short answer | Ô chữ dưới câu hỏi |

- **Kiểm tra khi làm** (chỉ luyện phần): nút **Kiểm tra** ở mỗi câu → ô sai gạch đỏ ✗, đáp án đúng xanh ✓, hộp **Vì sao** trích câu trong transcript. Câu đã kiểm tra bị khoá, ghi `checked_at`.
- **Bảng số câu ở đáy:** 1–40 (luyện: số câu của phần), Part đang mở tô nền, câu đang chọn viền đậm, đã trả lời tô đặc, câu gắn cờ chấm cam. Bấm số → nhảy tới câu (và đổi Part).
- **Tô sáng:** bật nút → kéo chọn chữ trong câu hỏi → nền `hl-yellow`; "Xoá tô sáng". Lưu trong `attempts.ui_state`, còn khi Tiếp tục.
- **Ghi chú:** panel phải, chữ thường có in đậm / danh sách; lưu vào `attempts.notes`, còn sau khi rời bài.
- **Tra từ** (khi tắt tô sáng): chọn 1 từ → popup: từ, IPA, nghĩa VI, định nghĩa EN, ví dụ (từ bảng `words` của S3) + nút **Lưu** (thêm `user_words` với câu ngữ cảnh + thẻ `srs_cards`; đã lưu → "Đã lưu"). Không có trong `words` → "Chưa có trong từ điển", vẫn Lưu được.
- **Nộp khi còn trống:** modal "Nộp bài khi còn N câu chưa trả lời? Câu trống tính sai, không sửa được sau khi nộp." → **Tiếp tục làm bài** / **Vẫn nộp bài**. Trả lời đủ → nộp luôn.
- **Thoát:** đề đầy đủ → modal "Rời khỏi bài thi này? Bài dở sẽ không được chấm, bạn có thể làm tiếp sau." → **Tiếp tục làm bài** / **Rời bài thi**. Luyện phần → thoát luôn, vẫn lưu dở.
- **Lưu tự động:** mỗi đáp án ghi `attempt_answers` (debounce 1 s); mất mạng → giữ trong bộ nhớ, báo "Chưa lưu được, đang thử lại".

## F3 — Làm bài Reading

Giống F2 ở: header, đồng hồ, tô sáng, ghi chú, tra từ, cờ, bảng số câu, nộp, thoát, lưu tự động. Khác:

- **Header:** nút Passage 1 · 2 · 3 + "Câu a–b". Đề đầy đủ đếm ngược **60:00**; luyện phần đếm lên, mục tiêu **20:00 / passage**.
- **2 cột:** trái là bài đọc (chip "READING PASSAGE N", tiêu đề, dẫn nhập, các đoạn có nhãn A, B, C… nếu đề có); phải là câu hỏi. Dưới 1024px: 2 tab **Bài đọc / Câu hỏi**.
- **Cách nhập thêm:**

| Dạng | Cách nhập |
| --- | --- |
| True/False/Not Given · Yes/No/Not Given | 3 nút |
| Matching information | Lưới: hàng = câu, cột = chữ cái đoạn A–H, ô tròn chọn 1 |
| Matching headings | Danh sách tiêu đề i–x ở cột phải; trên mỗi đoạn có ô "Thả tiêu đề vào đây"; kéo hoặc chạm-chạm |
| Matching features · Matching sentence endings | Danh sách lựa chọn A–… + mỗi câu một hàng nút chữ cái |
| Multiple choice | Thẻ phương án A–D |
| Completion / short answer / diagram | Như Listening; ô điền summary nằm trong đoạn tóm tắt |

- **Cờ:** icon cờ ở mỗi câu "Đánh dấu để xem lại"; chú thích đáy: ○ Đã trả lời · ▬ Tô sáng · ● Đã gắn cờ.
- **Tô sáng bài đọc:** cả bài đọc và câu hỏi. Bôi 1 câu trong bài → thanh nổi **Tô sáng** · **Giải thích**.
- **Giải thích câu** (AI): job `explain_why` (model `light`) với đầu vào `{ sentence, paragraph }` → `explanation` = câu viết lại bằng tiếng Anh đơn giản + bản dịch VI theo ngữ cảnh. Cache theo câu (dùng lại cho mọi lượt). Hết lượt AI / chưa có khoá → "Đang chờ AI, kết quả sẽ hiện ở đây" (job `pending`). Tắt trong Chế độ thi.
- **General Training:** 3 section; section 1–2 có thể gồm 2–3 văn bản ngắn, hiện nối tiếp trong cùng cột với tiêu đề con.

## F4 — Chấm và quy đổi band (`lib/scoring`)

**Chấm từng câu `checkAnswer(question, value)`:**

- Chuẩn hoá: cắt khoảng trắng đầu/cuối, gộp khoảng trắng, chữ thường, bỏ dấu câu ở hai đầu.
- Đúng nếu khớp 1 phần tử trong `questions.answers` (đáp án + biến thể, vd "3" / "three", "colour" / "color").
- Vượt `question_groups.word_limit` (đếm từ; số như "25" là 1 từ) → sai dù chứa đáp án.
- TFNG / YNNG, chữ cái, số La Mã: so khớp chính xác sau chuẩn hoá.
- Chọn 2 đáp án (vd Q19–20): mỗi chữ cái đúng trong tập đã chọn được 1 điểm, không xét thứ tự.
- Bỏ trống → sai, `value = null`.

**Điểm thô:** đếm câu đúng. Band chỉ tính cho **đề đầy đủ 40 câu** (mode `practice` hoặc `exam`). Luyện phần: chỉ x/N.

**Bảng quy đổi điểm thô → band.** Nguồn: bảng quy đổi công khai của IELTS (British Council / IDP công bố). Dòng thấp nhất là **sàn**: điểm rơi vào đó lưu band sàn, `band_is_floor = true`, hiển thị "≤ 3.5" (L) hoặc "≤ 3.0" (R).

| Listening (/40) | Band | Reading Academic (/40) | Band | Reading General (/40) | Band |
| --- | --- | --- | --- | --- | --- |
| 39–40 | 9.0 | 39–40 | 9.0 | 40 | 9.0 |
| 37–38 | 8.5 | 37–38 | 8.5 | 39 | 8.5 |
| 35–36 | 8.0 | 35–36 | 8.0 | 37–38 | 8.0 |
| 32–34 | 7.5 | 33–34 | 7.5 | 36 | 7.5 |
| 30–31 | 7.0 | 30–32 | 7.0 | 34–35 | 7.0 |
| 26–29 | 6.5 | 27–29 | 6.5 | 32–33 | 6.5 |
| 23–25 | 6.0 | 23–26 | 6.0 | 30–31 | 6.0 |
| 18–22 | 5.5 | 19–22 | 5.5 | 27–29 | 5.5 |
| 16–17 | 5.0 | 15–18 | 5.0 | 23–26 | 5.0 |
| 13–15 | 4.5 | 13–14 | 4.5 | 19–22 | 4.5 |
| 10–12 | 4.0 | 10–12 | 4.0 | 15–18 | 4.0 |
| 0–9 (sàn) | 3.5 | 8–9 | 3.5 | 12–14 | 3.5 |
| | | 0–7 (sàn) | 3.0 | 0–11 (sàn) | 3.0 |

- Bảng lưu dạng hằng số trong `lib/scoring/band-tables.ts` (mảng `[minRaw, band]` giảm dần). Điểm ngoài 0–40 → lỗi.

**Làm tròn band** `roundBand(x) = floor(x × 2 + 0.5) / 2` (về bước 0.5 gần nhất; .25 → lên .5, .75 → lên số nguyên, .125 → xuống, .375 → lên .5).

- **Tổng (Overall)** = `roundBand(trung bình L, R, W, S)`; chỉ tính khi đủ 4 kỹ năng. Vd 6.5, 6.5, 5.5, 6.5 → 6.25 → **6.5**; 6, 6, 6, 6.5 → 6.125 → **6.0**.
- **Writing** = `roundBand((T1 + 2 × T2) / 3)`. Vd T1 6, T2 7 → 6.67 → **6.5**.
- **Speaking** = `roundBand(trung bình 4 tiêu chí)`.

**CEFR + mô tả** (`cefrFromBand`): ≥ 8.5 C2 · 7.0–8.0 C1 · 5.5–6.5 B2 · 4.0–5.0 B1 · 3.0–3.5 A2 · < 3.0 A1. Mô tả theo band nguyên (làm tròn xuống): 9 Thành thạo · 8 Rất tốt · 7 Tốt · 6 Khá · 5 Trung bình · 4 Hạn chế · 3 Rất hạn chế · ≤ 2 Gián đoạn.

**Band chờ (chống xem trước đáp án):** khi nộp đề đầy đủ, nếu người học đã xem đáp án của chính đề đó trong 24 giờ trước lúc bắt đầu (`attempt_answers.checked_at` hoặc mở trang kết quả của một lượt luyện phần cùng `test_id`) → `band = null`, `band_pending = true`, không cộng XP; vẫn có điểm thô. Kết quả ghi "Bạn đã xem đáp án đề này trong 24 giờ qua — chỉ có điểm thô, không tính band, không cộng XP."

**XP** (gọi `awardXp` của S1, 1 lần / lượt): `listening_drill` 10 · `reading_drill` 15 · `listening_full` 40 · `reading_full` 55. Chế độ thi: cộng XP đề đầy đủ cho mỗi phần L/R đã nộp. Lượt đầy đủ đầu tiên → huy hiệu `first_test`.

## F5 — Kết quả + xem lại

**Màn `/ielts/{skill}/[id]/result?attempt=`** (trên → dưới):

- "← Về danh sách đề" · "KẾT QUẢ LISTENING/READING" · tên đề.
- **Thẻ điểm:** vòng band ("band ước tính") hoặc "—" + "band đang chờ" · x/40 · chip CEFR + mô tả (vd "A2 · Rất hạn chế") · chip "+40 XP" · ô điểm từng phần ("PART 1 · x/10", "PASSAGE 1 · x/13").
- Luyện phần: "x/N" + chip "Luyện phần · không tính band" + XP + "Hoàn thành trong m:ss". Reading luyện phần thêm "Thời gian của bạn m:ss · mục tiêu 20:00 × số passage" + chip "nhanh hơn / chậm hơn mm:ss".
- **Banner dạng yếu:** "Sai N/M câu <dạng sai nhiều nhất>" + nút **Hỏi Gia sư AI** (mở Gia sư AI với ngữ cảnh lượt này; trước S6 hiện "Sắp có").
- Nút **Làm lại** (lượt mới, cùng phạm vi).
- **Xem lại câu hỏi:** lọc **Tất cả N / Sai (N)**; tab từng Part/Passage (kèm điểm) + tab **Tất cả x/40**.
  - Ô điền: đáp án của bạn gạch đỏ (hoặc "—") cạnh đáp án đúng xanh; "+k" khi có k cách viết khác được chấp nhận (di chuột thấy danh sách).
  - Trắc nghiệm / TFNG: phương án bạn chọn viền đỏ, đúng viền xanh; thẻ câu sai nền đỏ nhạt.
  - Ghép nối: hàng chữ cái, ô bạn chọn đỏ, ô đúng xanh, dòng "✗ Bạn chọn: X · Đáp án: Y".
  - Mỗi câu: hộp **Vì sao** (`questions.explanation` + trích `evidence_span`) và nút **Chỉ chỗ đáp án** → mở bài đọc / transcript, cuộn tới và tô `hl-green` đoạn `evidence_span`.
  - Reading: accordion "Passage N — <tên>" mở lại bài đọc. Listening: cuối mỗi Part "Lời thoại — Hiện".
- **"Đang xem riêng Part N — Luyện lại Part N"** khi chọn tab 1 phần → mở drill phần đó.
- **Thẻ "Làm lại phần này ngay"** (chỉ đề đầy đủ): gợi ý phần có điểm thấp nhất (hoà → phần đứng sau), "~10 phút (L) / ~20 phút (R), không tính điểm". Nút **Làm ngay** hoặc **Để mai** (tạo `plan_items` cho ngày mai khi S5 có; trước S5 ẩn nút này).
- Lỗi tải (attempt không thuộc user / không có) → 404 "Không tìm thấy bài làm".

## F6 — Chế độ thi

**Màn chọn `/ielts/exam`:**

- Banner (nếu có lượt dở): "Tiếp tục bài thi đang làm dở — <tổ hợp> · Phần k/n" + **Tiếp tục**.
- **Chọn đề nào?** lọc nguồn + carousel **bộ đề** (`tests.series`), mỗi thẻ: tên bộ, số kỹ năng có đề, "Chưa làm / Đã làm k lần" (đếm riêng lượt Chế độ thi). Chọn bộ → lấy **Test có số nhỏ nhất chưa thi ở Chế độ thi**; đã thi hết → Test 1.
- **Làm phần nào?** 4 preset: **Đề đầy đủ** (L+R+W+S) · **Bài thi viết** (L+R+W) · **Speaking** (riêng) · **Nghe + Đọc** (L+R). Lưới 4 ô bật/tắt: Listening 30' · Reading 60' · Writing 60' · Speaking 14'. Thứ tự luôn L → R → W → S. Trước S4: ô W, S khoá "Có ở S4"; preset cần W/S cũng khoá.
- Thẻ tóm tắt: bộ · Academic/General · tổ hợp · số câu + tổng phút (L+R: 80 câu · ~90 phút) · **Bắt đầu thi**. Bộ thiếu đề cho phần đã chọn → nút mờ "Bộ này chưa có đề Reading".
- Ghi chú: "Chỉ có band tổng khi làm đủ 4 phần trong 1 lượt." · "Listening & Reading chấm ngay, không dùng lượt AI." · (từ S4) "Writing & Speaking dùng k lượt AI, còn m lượt hôm nay."

**Màn thi `/ielts/exam/run/[id]`:**

- Header tím đậm, **không sidebar**: × Thoát · kỹ năng · "Phần k/n · Listening" + chấm tiến độ · badge **CHẾ ĐỘ THI** · Tô sáng · đồng hồ đếm ngược (L **30:00**, R **60:00**) · **Nộp phần thi**.
- Listening: audio **phát 1 lần**, tự chạy Part 1 → 4 nối tiếp, không tua, chỉ Dừng/Phát; xem câu hỏi Part khác được nhưng không đổi audio. Không lời thoại, không ghi chú, không tra từ.
- Reading: như F3 nhưng không ghi chú, không tra từ, không Giải thích; có cờ, tô sáng.
- Nộp phần (còn trống → modal như F2) → **màn chờ giữa phần**: "Xong Listening. Tiếp: Reading · 60 phút" + **Bắt đầu phần tiếp**. Đồng hồ phần sau chỉ chạy khi bấm.
- Hết giờ → tự nộp phần đó → màn chờ.
- Thoát → về `/ielts/mock-tests` không hỏi; lượt giữ trạng thái, đồng hồ phần đang làm vẫn chạy theo `deadline_at`.

**Kết quả lượt thi** (cùng route, sau phần cuối):

- "<TỔ HỢP> · KẾT QUẢ" + chip "MỘT PHẦN" nếu thiếu kỹ năng · tên bộ · Test · Academic/General · ngày.
- Thẻ band tổng: số (đủ 4 phần) hoặc "—" + "Band tổng chỉ có khi làm đủ 4 phần trong 1 lượt."
- **Việc nên làm tiếp:** kỹ năng band thấp nhất, "thấp hơn mục tiêu <band mục tiêu kỹ năng> là X" (lấy từ `profiles`), nút **Luyện <kỹ năng>** · **Xem lại đáp án** · **Thi đề khác**.
- **Theo kỹ năng:** mỗi kỹ năng 1 thẻ: "Đúng x/40", band, mô tả, thanh 0–9; kỹ năng thấp nhất có chip **TẬP TRUNG**.
- **Xem lại** `/review`: mỗi phần 1 thẻ (band, "Đúng x/40") → trang kết quả của kỹ năng đó (F5).

## F7 — Nhật ký lỗi

**Ghi lỗi:** khi nộp lượt (đầy đủ, luyện phần, chế độ thi), mỗi câu sai hoặc trống tạo 1 dòng `error_log` (unique `attempt_id + question_id`). Câu đã bấm Kiểm tra (đã thấy đáp án) vẫn ghi.

**Tự gán lý do `autoReason(question, answer, knownLemmas)`** (luật, không AI), xét theo thứ tự:

1. Bỏ trống → **Hết giờ**.
2. Có từ trong `questions.keywords` không thuộc vốn từ đã thuộc (`srs_cards` trạng thái Review, hoặc CEFR ≤ cấp hiện tại của người học) → **Không biết từ**.
3. Dạng chọn (MCQ, TFNG/YNNG, matching) và phương án đã chọn có ≥ 1 từ nội dung trùng với `evidence_span` → **Dính bẫy**.
4. `questions.paraphrase_pairs` không rỗng → **Không nhận ra paraphrase**.
5. Còn lại → **Dính bẫy**.

**Màn `/ielts/error-log`** (trên → dưới):

- Mô tả "Mọi câu sai trong 30 ngày, kèm lý do. Sửa nguyên nhân, không chỉ sửa câu."
- Tab kỹ năng có đếm: Tất cả · Reading · Listening · Writing · Speaking (W/S có dữ liệu từ S4).
- **Điểm mất ở đâu · 30 ngày:** mỗi kỹ năng 1 thanh tỉ lệ nhiều màu theo lý do + chip đếm + câu nhận định ("9/10 câu do Hết giờ"). Banner lý do lớn nhất; nếu là Paraphrase → link "Mở bản đồ paraphrase".
- 3 tab con: **Câu sai N** · **Bản đồ paraphrase N** · **Viết & Nói N**.
- **Tab Câu sai:** lọc lý do (Mọi lý do · Paraphrase · Bẫy · Từ vựng · Thời gian), lọc đề, lọc nguồn (Đề đầy đủ / Luyện phần); 10 thẻ / trang "Đang hiện 1–10 / N".
  - Thẻ: chip dạng câu · "<bộ> · Test · Qn" · câu hỏi · "Tất cả lựa chọn (k)" · ô **Bạn trả lời** ("— Bỏ trống" hoặc đỏ) · ô **Đáp án** (xanh) · nhãn lý do + chữ "tự động" + nút **Đổi** (4 lý do kèm giải thích ngắn; đổi → `reason_source = 'user'`, mất chữ "tự động") · hộp Vì sao · **Chỉ chỗ đáp án** · **Xem bài làm** (F5, cuộn tới câu) · **Mở đề · Phần N** (drill phần đó).
- **Tab Bản đồ paraphrase `?tab=map`:** mọi cặp từ `paraphrase_pairs` của các câu sai 30 ngày, bỏ trùng: "cụm trong câu hỏi ↔ cụm trong bài" + nguồn câu. Nút **Lưu vào ôn từ vựng** mỗi cặp (tạo `user_words` loại cụm + `srs_cards` của S3; đã lưu → "Đã lưu").
- **Tab Viết & Nói `?tab=ws`:** đọc `ws_mistakes` (S4). Trước S4: "Sắp có — lỗi lặp trong bài Viết/Nói sẽ hiện ở đây."
- Rỗng: "Chưa có lỗi nào trong 30 ngày. Làm một đề để bắt đầu." + nút **Đề thi thử**.

## F8 — Máy tính band

**Màn `/ielts/tools`**, khối "Máy tính band" có 5 thẻ; các khối chấm / bài mẫu AI: "Sắp có" tới S6.

| Máy tính | Đầu vào | Kết quả |
| --- | --- | --- |
| Tổng | 4 ô chọn L / R / W / S (1.0–9.0, bước 0.5) | "Trung bình 6.25 → Band 6.5" + bảng quy tắc làm tròn |
| Listening | Số câu đúng 0–40 | "30/40 → Band 7.0" |
| Reading | Công tắc Academic / General + số câu 0–40 | 30/40: Academic 7.0 · General 6.0 |
| Writing | Band Task 1, Band Task 2 (×2) | `roundBand((T1 + 2·T2)/3)` |
| Speaking | 4 tiêu chí: Trôi chảy & mạch lạc · Từ vựng · Ngữ pháp · Phát âm | Trung bình 4, làm tròn |

- Kết quả hiện ngay khi đủ ô (không có nút Tính); thiếu ô → "Band sẽ hiện ở đây (k/4 đã nhập)". Nút **↻ Đặt lại**. Nhập ngoài 0–40 → "Nhập số từ 0 đến 40".
- Mỗi máy tính có đoạn "Cách tính" (bảng F4) và 3 câu hỏi thường gặp (mở/đóng).
- Dùng đúng hàm của F4, không lưu DB, không dùng AI.

## Dữ liệu

Bảng mới (đúng danh sách ở [database.md](../architecture/database.md)). Nội dung đề dùng chung IELTS/TOEIC qua `program`; RLS theo quy tắc chung.

| Bảng | Cột chính |
| --- | --- |
| `tests` | `program`, `skill` (`listening`/`reading`), `module` (`academic`/`general`/null), `series` (bộ đề), `test_no`, `title`, `source`, `license` |
| `test_sections` | `test_id`, `part_no`, `title`, `topic`, `q_from`, `q_to`, `paragraphs jsonb [{label, text}]`, `audio_path`, `transcript jsonb [{speaker, text, start, end}]`, `images[]` |
| `question_groups` | `section_id`, `order`, `type` (mã dạng ở F1; dạng trùng tên giữa L và R dùng chung mã), `instructions`, `word_limit int null`, `options jsonb` (lựa chọn / tiêu đề), `layout jsonb` (khuôn ghi chú/bảng/sơ đồ có chỗ trống `{n}`) |
| `questions` | `group_id`, `number` (1–40), `prompt`, `choices jsonb`, `answers text[]`, `select_count` (1 hoặc 2), `explanation`, `evidence_span jsonb {section_id, start, end, text}`, `paraphrase_pairs jsonb [{question, passage}]`, `keywords text[]`, `difficulty` |
| `attempts` | `user_id`, `program`, `test_id`, `parent_id` (lượt Chế độ thi chứa các phần), `mode` (`practice`/`drill`/`exam`/`diagnostic`), `parts int[]`, `feedback_mode` (`instant`/`end`), `status` (`in_progress`/`submitted`), `started_at`, `deadline_at`, `elapsed_sec`, `submitted_at`, `raw_score`, `max_score`, `band`, `band_is_floor`, `band_pending`, `notes`, `ui_state jsonb` (tô sáng, cờ, Part đang mở); lượt cha Chế độ thi: `sections text[]`, `current_section`, `overall_band` |
| `attempt_answers` | `attempt_id`, `question_id`, `value jsonb`, `is_correct`, `flagged`, `checked_at` · unique (`attempt_id`, `question_id`) |
| `error_log` | `user_id`, `attempt_id`, `question_id`, `skill`, `qtype`, `user_answer`, `reason` (`paraphrase`/`trap`/`vocab`/`time`), `reason_source` (`auto`/`user`) · unique (`attempt_id`, `question_id`) |

- Mỗi `test_id` có tối đa 1 lượt `in_progress` mỗi user và mỗi chế độ (partial unique index).
- Seed mẫu (Claude viết, `source = 'original'`): Listening **2 đề** (80 câu), Reading Academic **2 đề**, Reading General **1 đề**; gộp lại có đủ 10 dạng L và 14 dạng R; mỗi câu có `answers`, `explanation`, `evidence_span`, `keywords`; ≥ 50% câu có `paraphrase_pairs`. 2 bộ đề (series) để thử Chế độ thi L+R.

## Không làm ở S2

- Writing, Speaking (đề, chấm, phần W/S trong Chế độ thi) → S4. Lỗi W/S (`ws_mistakes`) → S4.
- Kiểm tra đầu vào (mode `diagnostic`), band dự đoán trên Dashboard, đưa "Để mai" vào Kế hoạch hôm nay → S5.
- Gia sư AI (panel chat), nhận xét AI tổng kết lượt thi, bài học dạng chat, công cụ chấm / sinh bài mẫu → S6.
- Đề TOEIC → S7. Audio Kokoro và đề thật số lượng lớn → S8.
- Chia sẻ kết quả ra ngoài, tải ảnh thẻ kết quả, bảng xếp hạng, thanh toán.
- Tra từ đa ngôn ngữ ngoài VI/EN.

## Xong khi (DoD)

- [ ] `band-tables.test`: L 9→3.5 (sàn, `isFloor`), 10→4.0, 17→5.0, 18→5.5, 30→7.0, 40→9.0; R Academic 7→3.0 (sàn), 15→5.0, 30→7.0, 33→7.5; R General 11→3.0 (sàn), 30→6.0, 37→8.0, 39→8.5, 40→9.0; -1 và 41 → lỗi.
- [ ] `round-band.test`: 6.25→6.5, 6.75→7.0, 6.125→6.0, 6.375→6.5, 6.625→6.5, 6.875→7.0; Writing (6, 7) → 6.5; Overall (6.5, 6.5, 5.5, 6.5) → 6.5; thiếu 1 kỹ năng → `null`.
- [ ] `check-answer.test`: " Three " khớp biến thể "three"; vượt giới hạn 2 từ → sai; "not given" khớp "NOT GIVEN"; chọn 2 {B, D} với đáp án {D, B} → 2 điểm, {B, C} → 1 điểm; trống → sai.
- [ ] `cefr.test`: 7.0 → C1 "Tốt"; 4.5 → B1 "Hạn chế"; 3.0 → A2.
- [ ] `auto-reason.test`: trống → `time`; từ khoá chưa thuộc → `vocab`; MCQ chọn phương án trùng từ evidence → `trap`; có cặp paraphrase → `paraphrase`.
- [ ] `band-pending.int.test`: luyện Section 1 có bấm Kiểm tra, rồi nộp đề đầy đủ cùng đề trong 24 giờ → `band_pending = true`, `band = null`, không có `xp_events`; sau 24 giờ → có band.
- [ ] Schema: RLS user A không đọc `attempts` / `error_log` của B; user thường không ghi được `tests`; 2 lượt `in_progress` cùng đề cùng chế độ → lỗi.
- [ ] Bấm thử Listening đầy đủ: đồng hồ 32:00 đếm ngược; đổi Part phát audio Part đó; Thoát → "Đang làm dở" → Tiếp tục giữ đáp án và giờ còn lại; Reset xoá được; nộp → band + CEFR + "+40 XP" + 4 ô Part.
- [ ] Bấm thử Listening luyện Section 2 "Kiểm tra khi làm": Kiểm tra 1 câu hiện ✗/✓ + Vì sao; Hoàn thành → x/10, "+10 XP", không band.
- [ ] Bấm thử Reading đầy đủ trên ≥ 1024px: 2 cột, matching headings kéo và chạm-chạm đều được, lưới matching information, cờ hiện chấm cam ở bảng câu; hết giờ (đặt `deadline_at` sát) → tự nộp. Dưới 1024px: 2 tab.
- [ ] Tra từ → Lưu → từ xuất hiện trong Từ của tôi (S3). Giải thích câu tạo job `explain_why`; không có khoá AI → hiện "Đang chờ AI".
- [ ] Kết quả: lọc Sai, tab Part, "Chỉ chỗ đáp án" cuộn và tô đúng đoạn; "Luyện lại Part N" mở drill.
- [ ] Chế độ thi L+R: header tím, không sidebar, audio không tua, không lời thoại/ghi chú/tra từ; màn chờ giữa phần; kết quả có chip "MỘT PHẦN", band L và R, band tổng "—", Việc nên làm tiếp chỉ kỹ năng thấp hơn; lịch sử lọc "Chế độ thi" thấy lượt này.
- [ ] Nhật ký lỗi: sau 1 đề đầy đủ có thẻ lỗi đúng số câu sai; đổi lý do lưu được, mất chữ "tự động"; bản đồ paraphrase có cặp, "Lưu vào ôn từ vựng" tạo thẻ SRS; tab Viết & Nói hiện "Sắp có".
- [ ] Máy tính band: 30/40 Reading Academic → 7.0, đổi sang General → 6.0 ngay; Tổng 6.5/6.5/5.5/6.5 → 6.5; nhập 41 → báo lỗi.
- [ ] Hub: lọc chủ đề, lọc dạng (tỉ trọng đúng công thức), Đề ngẫu nhiên ưu tiên đề chưa làm; tab Writing/Speaking hiện "Sắp có".
- [ ] `npm test` và `npm run build` xanh.
