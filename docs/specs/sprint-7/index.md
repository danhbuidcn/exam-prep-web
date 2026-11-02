# Sprint 7 — TOEIC

Thuộc: [Spec tổng](../index.md) · S7.

## Mục tiêu

- Có đủ khu TOEIC: khảo sát + bài đánh giá đầu vào, dashboard, lộ trình tuần, thống kê.
- Luyện Nghe & Đọc theo Part 1–7, làm **Đề thi thử TOEIC** ở 2 chế độ (Thi thật / Luyện tập), xem kết quả /990 (quy đổi tuyến tính, luôn ghi "ước lượng").
- Luyện và thi Nói & Viết (19 câu), AI chấm theo thang công khai của ETS, quy đổi 0–200 "ước lượng".
- Khoá học TOEIC; ngữ pháp, từ vựng, chính tả, shadowing, phát âm, Gia sư AI dùng lại engine (phần lõi xử lý) S2–S6, chỉ thêm bộ dữ liệu và chỗ khác IELTS.
- Nội dung tự viết (Claude viết seed, audio Kokoro / giọng trình duyệt). Không dùng đề của ETS.

## Phạm vi

| Mã | Chức năng | Route chính |
| --- | --- | --- |
| F1 | Khảo sát TOEIC + bài đánh giá đầu vào (~25 câu) | `/toeic/onboarding`, `/toeic/placement` |
| F2 | Dashboard + Thống kê TOEIC | `/toeic/dashboard`, `/toeic/progress` |
| F3 | Lộ trình tuần + kế hoạch hôm nay | `/toeic/plan` |
| F4 | Danh sách Đề thi thử TOEIC + lịch sử | `/toeic/mock-tests`, `/toeic/mock-tests/history` |
| F5 | Luyện Part 1–7 (không bấm giờ) | `/toeic/parts`, `/toeic/parts/<testId>/<part>` |
| F6 | Chế độ thi + phòng thi Nghe & Đọc | `/toeic/mock-tests/exam`, `/toeic/exam/<attemptId>` |
| F7 | Kết quả /990 + xem lại từng câu | `/toeic/exam/<attemptId>/result` |
| F8 | Viết TOEIC (Q1–8) | `/toeic/writing`, `/toeic/writing/<promptSet>` |
| F9 | Nói TOEIC (Q1–11) | `/toeic/speaking`, `/toeic/speaking/<promptSet>` |
| F10 | Khoá học | `/toeic/courses`, `/toeic/courses/<slug>` |
| F11 | Ngữ pháp, từ vựng, chính tả, shadowing, phát âm, Gia sư AI bản TOEIC | `/toeic/grammar`, `/toeic/vocab`, `/toeic/dictation`, `/toeic/shadowing`, `/toeic/pronunciation`, `/toeic/tutor` |

Route khớp 14 mục sidebar TOEIC trong `web/src/lib/nav.ts`.

## Luồng tổng

```text
Header: IELTS ⇄ TOEIC
  ├─ chưa có toeic_profiles → /toeic/onboarding (8 bước) → bài đánh giá 25 câu (bỏ qua được) → /toeic/dashboard
  └─ đã có → /toeic/dashboard
Dashboard → Kế hoạch hôm nay → luyện Part / thi thử / chính tả / SRS
Đề thi thử → Chế độ thi (Thi thật | Luyện tập) → phòng thi → Kết quả /990 → xem lại · chính tả Part sai · thẻ SRS từ câu sai
Viết / Nói → chọn dạng câu hoặc thi cả bài → nộp → ai_jobs → điểm từng câu + 0–200
```

## Quy đổi điểm (`web/src/lib/scoring/toeic.ts`)

Luôn hiện chữ "ước lượng" cạnh mọi điểm quy đổi.

| Hàm | Công thức |
| --- | --- |
| `toeicSectionScore(correct, total)` | `5 + round(correct / total × 490 / 5) × 5`, kẹp 5–495, bước 5. Dùng cho Nghe (100 câu) và Đọc (100 câu) |
| `toeicTotal(l, r)` | `l + r` (10–990). Chỉ có khi lượt làm có đủ cả 2 phần |
| `toeicSwScore(raw, rawMax)` | `round(raw / rawMax × 200 / 10) × 10`, 0–200. Chỉ có khi đủ mọi câu của kỹ năng |

- Điểm thô Viết: Q1–5 mỗi câu 0–3, Q6–7 mỗi câu 0–4, Q8 0–5 → tối đa 28.
- Điểm thô Nói: Q1–10 mỗi câu 0–3, Q11 0–5 → tối đa 35.
- Ví dụ: 0/100 → 5 · 3/100 → 20 · 50/100 → 250 · 100/100 → 495. Viết 14/28 → 100.
- **Điểm dự đoán** (dashboard, lộ trình): Nghe = trung bình điểm phần Nghe của 3 lượt thi gần nhất có phần Nghe (chế độ `exam`, kể cả thi lẻ); Đọc tương tự; tổng = Nghe + Đọc. Chưa có lượt thi → dùng điểm bài đánh giá đầu vào; chưa có cả hai → "Chưa đo".

## F1 — Khảo sát TOEIC + bài đánh giá đầu vào

**Khi nào:** người dùng chuyển sang TOEIC lần đầu (chưa có dòng `toeic_profiles`). Khảo sát IELTS ở S1 không đổi.

**Wizard `/toeic/onboarding`** — thanh tiến độ trên cùng, nút "Tiếp tục" ở đáy (mờ khi chưa chọn), nút ← quay lại. Chọn xong không tự sang bước.

| Bước | Nội dung | Mặc định |
| --- | --- | --- |
| 1 | Mục đích (5): Xin việc · Chuẩn đầu ra tốt nghiệp · Thăng chức, tăng lương · Du học, học bổng · Tự nâng trình | — |
| 2 | Phạm vi: Nghe & Đọc (10–990) · Nói & Viết · Cả hai | Nghe & Đọc |
| 3 | Trình độ: Mới bắt đầu (<400) · Cơ bản–Trung bình (400–700) · Khá–Giỏi (>700) · Không chắc + ô "Điểm TOEIC gần đây" (tuỳ chọn, 10–990) | — |
| 4 | Mục tiêu: 450+ · 600+ · 750+ · 900+ hoặc nhập số 450–990 | 600+ |
| 5 | Ngày thi: "Đã có ngày thi" + ô ngày (hiện "Còn N ngày") · "Chưa đăng ký thi" (lộ trình khối 8 tuần) | Đã có, hôm nay + 30 ngày |
| 6 | Phút/ngày: 10 · 15 · 20 · 30 · 45 · 60; ngày/tuần 3–7. Dòng "Trả lời N câu là đạt mục tiêu ngày", N = phút/ngày | 30 phút, 5 ngày |
| 7 | Tóm tắt: số tuần, chặng hiện tại, cảnh báo khả thi (F3) | — |
| 8 | Bài đánh giá: "Làm bài 15 phút" · "Làm đề full (chế độ thi)" · "Bỏ qua, vào trang chủ" | — |

- Lưu: `profiles.toeic_target`, `profiles.toeic_exam_date` (đã có từ S1) + `toeic_profiles` (phần còn lại), đặt `toeic_profiles.onboarded_at`.
- Ngày thi quá khứ → lỗi "Ngày thi phải ở tương lai". Mục tiêu ngoài 450–990 → lỗi "Điểm mục tiêu từ 450 đến 990".
- Cài đặt → Mục tiêu (khi chương trình là TOEIC): sửa cùng các trường + nút "Làm lại bài đánh giá". Lưu → lộ trình tính lại ngay.

**Bài đánh giá `/toeic/placement`** — 25 câu, gợi ý 15 phút, đồng hồ đếm lên, không hiện đúng/sai giữa chừng, audio nghe lại tuỳ ý.

| Phần | Câu |
| --- | --- |
| Nghe 12 | P1 2 · P2 4 · P3 3 (1 nhóm) · P4 3 (1 nhóm) |
| Đọc 13 | P5 6 · P6 4 (1 nhóm) · P7 3 (1 nhóm) |

- Kết quả: Nghe = `toeicSectionScore(đúng, 12)`, Đọc = `toeicSectionScore(đúng, 13)`, tổng; nhãn "ước lượng"; % đúng theo Part; nút "Cập nhật lộ trình".
- Lưu `attempts` chế độ `diagnostic`; `toeic_profiles.placement_attempt_id`.
- Bỏ giữa chừng → không lưu điểm; lần sau làm lại từ đầu.

## F2 — Dashboard + Thống kê TOEIC

**Dashboard `/toeic/dashboard`** (trên → dưới):

1. Thẻ "Làm bài đánh giá Nghe & Đọc để cá nhân hoá lộ trình" (chỉ khi chưa có điểm dự đoán) + "Làm bài đánh giá" / "Hoặc làm đề full" / "Ẩn".
2. Lời chào + ngày + "còn N ngày đến kỳ thi".
3. Hàng chỉ số: chuỗi · cấp + XP · điểm dự đoán /990 ("ước lượng"; "Chưa đo") · "→ Mục tiêu 750+".
4. Kế hoạch hôm nay (F3): "TUẦN n · KẾ HOẠCH HẰNG NGÀY", x/y xong, dòng trọng tâm ("Hôm nay: Nghe dẫn"), 3 khối BẮT ĐẦU TỪ ĐÂY / ÔN LẠI / BỔ TRỢ, nút "Nghỉ hôm nay".
5. "Phút học hôm nay x/30 phút" + phút theo 6 kỹ năng: Nghe · Đọc · Ngữ pháp · Từ vựng · Nói · Viết.
6. "Tiếp tục bài đang làm" (lượt luyện Part / thi chưa nộp).
7. "Tổng quan tiến độ": biểu đồ đường độ chính xác theo kỹ năng 7 ngày, vạch "Mục tiêu 80%".
8. "Tuần này": điểm danh T2–CN (đã học / nghỉ / bỏ lỡ).
9. "Điểm kỹ năng": tổng x/990; Nghe x/495, Đọc x/495; Nói & Viết x/400 (Nói /200 + Viết /200).
10. "Bài thi gần đây" (3 dòng) + "Xem tất cả ›" → lịch sử (F4).

- Rỗng: chưa thi → "Chưa có bài thi — Làm bài thi đầu tiên →"; biểu đồ → "Luyện tập tuần này để xem xu hướng độ chính xác."
- Phút học tính từ thời gian các lượt làm bài, phiên SRS, chính tả… trong ngày (theo múi giờ hồ sơ), dùng chung hàm của S5.

**Thống kê `/toeic/progress`** — dùng engine thống kê S5, khác:

- 4 ô: Điểm dự đoán · Độ chính xác trung bình · Số câu đã luyện · Tổng thời gian.
- "Dự đoán điểm TOEIC": hiện tại, mục tiêu, Nghe/Đọc, câu "Còn N điểm nữa để đạt mục tiêu — <Nghe|Đọc> là điểm nghẽn lớn nhất." (phần có điểm thấp hơn).
- "Độ chính xác 7 ngày" và "Thời gian học 7 ngày" theo Nghe / Ngữ pháp / Đọc / Từ vựng.
- "Điểm thi thử gần đây": biểu đồ, vạch mục tiêu. "Độ đều đặn": heatmap 8 tuần ("x/56 ngày có luyện"). Độ chính xác theo Part 1–7.

## F3 — Lộ trình tuần + kế hoạch hôm nay

Sinh bằng **luật**, không dùng AI. Dùng chung `web/src/lib/plan/` (S5), bảng `plans`, `plan_items` với `program = 'toeic'`; chỉ thay bảng chặng và mẫu tuần.

**Chặng** (theo điểm dự đoán; chưa có → theo trình độ khảo sát: <400 và "Không chắc" → Nền tảng, 400–700 → Vững, >700 → Nâng cao):

| Chặng | Điểm | Mức câu ưu tiên |
| --- | --- | --- |
| Nền tảng | < 450 | A2 |
| Vững | 450–649 | B1 |
| Nâng cao | 650–799 | B2 |
| Đỉnh | ≥ 800 | B2 |

**Số tuần:** đếm tuần lịch (T2–CN) từ tuần hiện tại tới tuần có ngày thi, tính cả hai đầu. Ví dụ hôm nay 2026-10-31: thi 2026-11-30 → 6 tuần; thi 2027-01-29 → 14 tuần. Không có ngày thi → khối 8 tuần, hết khối sinh khối mới.

**Cảnh báo khả thi:** cần = (mục tiêu − điểm hiện tại) × 1,0 … 1,5 giờ; có = số ngày học còn lại × phút/ngày ÷ 60. Có < cận dưới → "Cần khoảng A–B giờ, bạn có khoảng C giờ. Nên lùi ngày thi hoặc tăng thời gian học." Điểm hiện tại = điểm dự đoán; chưa có → 250 / 550 / 750 theo trình độ (<400 hoặc Không chắc / 400–700 / >700). Ví dụ: mục tiêu 750, hiện tại 10 → cần 740–1110 giờ.

**Độ chính xác Part:** % đúng của Part trong 14 ngày gần nhất (chế độ practice + exam, bỏ lượt ôn lại). Nhãn mức trên thẻ việc: < 45% "≈ Nền tảng" · 45–64% "≈ Vững" · 65–79% "≈ Nâng cao" · ≥ 80% "≈ Đỉnh".

**Mẫu tuần (phạm vi Nghe & Đọc):**

- **Part trọng tâm** = Part 1–7 có độ chính xác thấp nhất ("Phần xa mục tiêu nhất — tuần này tập trung vào đây"). Part chưa đủ 5 câu dữ liệu được chọn trước, theo thứ tự 1 → 7.
- **Part giữ nhịp** = Part thấp thứ 2 ("Giữ nhịp — không tăng độ khó").
- **1 thi thử/tuần** vào ngày học cuối tuần: phút/ngày ≥ 120 → đề full Nghe + Đọc (200 câu, 120 phút); < 120 → chỉ Nghe (45 phút), tuần sau chỉ Đọc (75 phút), luân phiên.
- Ngày học khác luân phiên "Nghe dẫn" / "Đọc dẫn". Số ngày học theo `days_per_week`, bắt đầu từ T2.
- Chọn lại Part trọng tâm mỗi T2; tuần sau chỉ hiện tiêu đề dự kiến.

**Phạm vi khác:** Nói & Viết → ngày học luân phiên Nói / Viết, dạng câu có điểm thấp nhất làm trọng tâm, 1 bài thi cả bài Nói + Viết/tuần. Cả hai → tỉ lệ 2 ngày Nghe & Đọc : 1 ngày Nói & Viết.

**Kế hoạch hôm nay** (tổng phút ≤ phút/ngày; vượt → bỏ việc BỔ TRỢ từ cuối):

| Khối | Việc | Điều kiện |
| --- | --- | --- |
| BẮT ĐẦU TỪ ĐÂY | Part trọng tâm (1–2 nhóm câu, ≈ ½ thời gian) · Part giữ nhịp · hoặc thi thử ở ngày "Thi thử dẫn" | luôn có |
| ÔN LẠI | "Làm lại Phần X — không tính điểm mới" | lượt luyện hôm qua có câu sai |
| BỔ TRỢ | "Chép chính tả · Part N" (F11) | lượt gần nhất sai ở Part 1–4 |
| BỔ TRỢ | "Ôn từ vựng SRS — từ câu bạn sai" | có thẻ nguồn `misses` đến hạn |
| BỔ TRỢ | "Ôn N từ" | có thẻ SRS đến hạn |

- Bấm việc → mở đúng màn (vd `/toeic/parts/<testId>/3`). Xong việc → tick, cộng phút.
- Lượt ôn lại: không cộng XP, không tính vào độ chính xác Part và điểm dự đoán.
- "Nghỉ hôm nay": tối đa 1 ngày/tuần, giữ chuỗi, việc dồn sang ngày học kế tiếp (không phạt). Dùng lần 2 trong tuần → nút mờ, ghi "Đã nghỉ 1 ngày tuần này".

**Màn `/toeic/plan`:**

- Thẻ đầu: "KẾ HOẠCH CỦA <TÊN> — N tuần tới 750+", "còn N ngày đến kỳ thi", "Trọng tâm: Nghe", phạm vi + "đổi" (→ Cài đặt), Nghe x/495, Đọc x/495, "Tuần n / N" + thanh % chặng đường.
- "TUẦN NÀY · TỪNG NGÀY": 7 ô T2–CN, chấm màu trạng thái, chạm 1 ngày → khối ngày: trọng tâm, % xong, danh sách việc + "Bắt đầu", "Nghỉ hôm nay".
- Cột phải: "KỲ THI TOEIC — N ngày · <thứ, ngày>"; cảnh báo khả thi nếu có.
- "Lộ trình N tuần" (mở rộng): 4 chặng, nhãn "BẠN Ở ĐÂY"; tuần này có tên chủ đề (= Part trọng tâm + 1 mẹo của Part), "TUẦN NÀY GỒM": Part trọng tâm, Part giữ nhịp, thi thử. Mọi tuần đều mở xem được.

## F4 — Danh sách Đề thi thử TOEIC + lịch sử

**`/toeic/mock-tests?skill=listening|reading|writing|speaking`**

- Tiêu đề "Đề thi thử TOEIC"; nút "Chế độ thi →" (F6), "Lịch sử".
- 4 tab kỹ năng kèm số đề. "Tiếp tục bài đang làm" hoặc "Chưa có bài đang làm dở".
- Thẻ "Đề ngẫu nhiên — Ưu tiên đề chưa làm, rồi đến đề làm lâu nhất" + "Bắt đầu".
- Lưới thẻ đề: tên ("Đề 01"), kỹ năng, số câu, thời gian (Nghe 100 câu · 45 phút; Đọc 100 câu · 75 phút; Viết 8 câu · 60 phút; Nói 11 câu · 20 phút), trạng thái ("Chưa làm" / điểm lần gần nhất), "Bắt đầu".
- Bộ lọc Viết/Nói: Tất cả · Đã làm · Chưa làm.
- "Bắt đầu" thẻ Nghe/Đọc → F6 với đề đó chọn sẵn. Thẻ Viết/Nói → hộp chọn "Thi cả bài" / "Luyện theo dạng câu".
- Rỗng (chưa seed): "Chưa có đề. Chạy seed nội dung TOEIC."

**Lịch sử `/toeic/mock-tests/history`:** mọi lượt đã nộp; 8 bộ lọc: Tất cả · Nghe & Đọc · Nói & Viết · Nghe · Đọc · Nói · Viết · Luyện tập. Mỗi dòng: loại, ngày, điểm thành phần ("Nghe 250 · Đọc 300"), tổng /990 hoặc số đúng (x/30), thời gian làm. Bấm → F7.

## F5 — Luyện Part 1–7

**Hub `/toeic/parts`:** "Luyện theo Part — không bấm giờ, có giải thích sau mỗi câu". Chọn đề; lọc trình độ Tất cả / A2 / B1 / B2. Mỗi Part 1 thẻ: tên, mức (P1–P2 A2 · P3, P5, P6 B1 · P4, P7 B2), số câu, trạng thái ("Chưa bắt đầu" / "Đang làm · 8%" / "Xong · x/y"), "Luyện tập ›" / "Tiếp tục ›". Tab "Luyện nhiều Part": tích nhiều Part → "Bắt đầu luyện tập · N phần · M câu" (1 lượt làm).

| Part | Tên | Câu/đề | Trình bày |
| --- | --- | --- | --- |
| 1 | Photographs (Mô tả tranh) | 6 | Ảnh bên trái; 4 lựa chọn A–D chỉ nghe, không in chữ trước khi kiểm tra |
| 2 | Question–Response (Hỏi–đáp) | 25 | Chỉ audio; 3 lựa chọn A–C, không in chữ trước khi kiểm tra |
| 3 | Conversations (Hội thoại) | 39 = 13 nhóm × 3 | Cả nhóm 3 câu cùng lúc, 1 nút kiểm tra cho cả nhóm |
| 4 | Short Talks (Bài nói ngắn) | 30 = 10 nhóm × 3 | Như Part 3 |
| 5 | Incomplete Sentences (Điền câu) | 30 | 1 câu, 4 lựa chọn |
| 6 | Text Completion (Điền đoạn văn) | 16 = 4 nhóm × 4 | Đoạn văn trái, câu hỏi phải |
| 7 | Reading Comprehension (Đọc hiểu) | 54 | Theo nhóm ("QUESTIONS 147–148 (NOTICE)"), văn bản trái, câu hỏi phải |

**Màn luyện `/toeic/parts/<testId>/<part>`:**

- Header: "← Luyện theo Part" · "Đề 01 Part 3: Hội thoại" · "x/39 · y đúng" · đồng hồ đếm lên · "Ghi chú" · "Danh sách" · "Mẹo làm bài" · "Kết thúc luyện tập".
- Nghe (P1–4): "Nghe bao nhiêu lần cũng được"; trình phát có tua, tốc độ 0.5× · 0.75× · 1× · 1.25× · 1.5×; khối Transcript khoá "Hiện sau khi kiểm tra" (P1–2: từng câu; P3–4: cả nhóm). Sau kiểm tra: tab English / Tiếng Việt, mỗi lượt lời có nhãn giọng (W-Am, M-Cn, W-Br, M-Au = nữ/nam, Mỹ/Canada/Anh/Úc).
- Đọc (P5–7): "Cứ thong thả — đọc, trả lời và kiểm tra từng câu"; nút "Song ngữ" hiện bản dịch tiếng Việt của câu/đoạn.
- Bố cục chia đôi, kéo được thanh giữa. "Câu trước" / "x / N" / "Câu sau".
- Chọn đáp án + "Kiểm tra đáp án" → tô Đúng/Sai; "Chính xác! +10 XP" (`awardXp('toeic_correct')`, chỉ lần kiểm tra đầu của câu trong lượt, không cộng ở lượt ôn lại) hoặc "Chưa đúng."; "Đáp án đúng là (X)" + giải thích tiếng Việt (seed).
- "Từ vựng của câu": 3–8 từ khoá + nghĩa, nút "+ SRS" (thêm vào `user_words`).
- "Hỏi AI phân tích sâu hơn" → job `toeic_explain` (model `light`, cache theo câu + đáp án chọn): Tại sao đáp án đúng · Tại sao đáp án bạn chọn sai · Mẹo nhớ · Từ vựng/ngữ pháp liên quan (từ + nghĩa). Dòng "Còn N lượt AI hôm nay" (hạn mức mỗi người S1). Hết lượt → "Hết lượt AI hôm nay, thử lại ngày mai"; giải thích seed vẫn hiện. Nút "Hỏi Gia sư AI thêm về câu này" → `/toeic/tutor` kèm ngữ cảnh câu.
- "Mẹo làm bài": modal 5 mẹo của Part + "Đã hiểu, làm bài thôi" (mở tự động lần đầu vào Part, có ô "Không hiện lại").
- "Ghi chú": bảng nổi (đậm, nghiêng, gạch chân, danh sách, tô sáng); lưu theo lượt làm (`attempts.notes`), mở lại vẫn còn.
- "Danh sách": lưới số câu theo Part, chú thích Đã trả lời / Chưa trả lời / Đang làm.
- "Kết thúc luyện tập" → "Bạn đã trả lời 6/30 câu. 24 câu bỏ trống sẽ bị tính sai." — "Quay lại" / "Kết thúc" → F7 (chỉ số đúng, không quy đổi /990).
- Mỗi lựa chọn lưu ngay (`attempt_answers`); tải lại trang vẫn giữ. Câu sai → `error_log` (S2) với `program = 'toeic'`.
- Lỗi audio không tải → "Không tải được audio" + "Thử lại"; vẫn cho trả lời.

## F6 — Chế độ thi + phòng thi Nghe & Đọc

**Cấu hình `/toeic/mock-tests/exam`:**

1. Chọn đề (lưới Đề 01…, trạng thái "Chưa làm" / điểm gần nhất).
2. Phạm vi: **Nghe & Đọc** (Nghe → Đọc · 200 câu · 120 phút) · **Nói & Viết** (Nói → Viết · 19 câu · 80 phút) · hoặc lẻ Nghe / Đọc / Nói / Viết. Chỉ chọn nhiều kỹ năng trong cùng nhóm (L&R hoặc S&W).
3. Chế độ: **Thi thật** — "Bấm giờ nghiêm ngặt, không xem đáp án giữa chừng, tự nộp khi hết giờ." · **Luyện tập** — "Vẫn theo thứ tự đề nhưng được tạm dừng và xem giải thích ngay."
4. Thẻ tóm tắt "Đề 01 · Nghe & Đọc · Thi thật — 200 câu · 120 phút" + "Vào phòng thi".
5. "Hoặc duyệt theo đề": mỗi đề có "Luyện Part" (→ F5) và "Thi full".

Nói & Viết đi sang F8/F9 (thi cả bài). Phần dưới cho Nghe & Đọc.

**Màn giới thiệu:** Phần 1 Nghe 100 câu · 45 phút (5–495) · Phần 2 Đọc 100 câu · 75 phút (5–495). "Làm xong Nghe (45 phút) sẽ chuyển thẳng sang Đọc (75 phút). Tổng 120 phút — điểm 10–990 (ước lượng)." Nút "Bắt đầu bài thi" / "Về Chế độ thi".

**Phòng thi `/toeic/exam/<attemptId>` — Thi thật:**

- Thanh trên: "Phần 1/2 · Nghe" · "Thi thật" · "x/200 đã trả lời" · đồng hồ đếm ngược · tab Part · "Danh sách" · "Nộp bài" · "Thoát".
- Nghe: "Bạn sẽ không thể tạm dừng hay tua lại." Audio phát liên tục Part 1 → 4, kể cả hướng dẫn mỗi Part; thanh audio chỉ hiện tiến độ. Chỉ phần hướng dẫn có nút "Bỏ qua phần này". Được chọn/sửa đáp án mọi câu Nghe đến khi hết phần.
- Không có Song ngữ, Ghi chú, Kiểm tra đáp án, giải thích.
- Đồng hồ tính từ `started_at` ở server: tải lại / thoát rồi vào lại vẫn chạy tiếp; quá giờ khi mở lại → tự nộp phần đó.
- Hết 45:00 hoặc "Nộp bài" (xác nhận "Nộp phần Nghe? Bạn đã trả lời 10/100 câu. 90 câu bỏ trống sẽ bị tính sai.") → sang "Phần 2/2 · Đọc", đồng hồ 1:15:00. Hết giờ hoặc nộp → F7.
- "Thoát": xác nhận "Đồng hồ vẫn chạy khi bạn rời đi."

**Luyện tập:** đồng hồ đếm lên, có "Tạm dừng"; audio tua được; mỗi câu có "Kiểm tra đáp án" + giải thích, Song ngữ, Ghi chú như F5; Nghe xong bấm "Sang phần Đọc".

- Đáp án lưu mỗi lần chọn. `attempts`: `mode = 'exam'` (thi thật) hoặc `'practice'`, `sections` đã chọn, `started_at`, `section_deadlines`, `submitted_at`.
- XP khi nộp: thi thật `listening_full` / `reading_full` (S1) theo phần đã làm; luyện tập +10/câu đúng như F5.

## F7 — Kết quả /990 + xem lại

**`/toeic/exam/<attemptId>/result`:**

- Thẻ đầu: "KẾT QUẢ BÀI THI — Nghe & Đọc — Đề 01 · <ngày>".
- "TỔNG ĐIỂM x /990 (ước lượng)"; thẻ Nghe x/495, Đọc x/495. Chỉ làm 1 phần → "Điểm 10–990 chỉ hiện khi làm đủ cả hai phần.", thẻ còn lại "Chưa tính điểm". Luyện Part → chỉ "x/y câu đúng".
- "Part mất điểm nhiều nhất": "Part N — a/b câu sai" + liệt kê kiểu bẫy hay gặp của Part (seed) + nút "AI phân tích các câu sai" (mỗi câu sai 1 job `toeic_explain`, tối đa 5 câu/lần).
- "Chẩn đoán từ bài này" (luật):
  - Part 1–4 sai nhiều nhất → "Chép chính tả · Part N — sai k câu — nghe lại từng chữ" → mục chính tả của đoạn đó (F11).
  - Part 5–6 → chủ đề ngữ pháp sai nhiều nhất (theo `questions.topic`) → "Luyện nhanh Part 5 & 6" của chủ đề đó.
  - Part 7 → "Ôn từ vựng từ câu sai".
  - Dòng "Lộ trình của bạn cũng đọc những lỗi này."
- "Câu sai cần ôn": danh sách (Part + câu đề rút gọn).
- "Phân tích theo Part": P1–P7, đúng/tổng + % + thanh.
- "Ôn tập từ vựng": "Từ vựng Nghe", "Từ vựng Đọc" → bộ thẻ của đề (F11).
- "Tổng quan đáp án": lọc "Chỉ câu sai" / "Tất cả"; chú thích Đúng / Sai / Bỏ trống (n); lưới ô số câu tô màu.
- Nút "Xem lại bài làm" / "Về Chế độ thi".

**Xem lại:** bấm ô số câu → bảng "Câu x / 200": Đúng/Sai, đáp án bạn chọn + đáp án đúng, audio có tốc độ (Nghe), "Giải thích", "Hỏi AI phân tích sâu hơn", "Transcript — Hiện", "Câu trước / Câu tiếp".

**Sau khi nộp:** câu sai → `error_log`; từ khoá của câu sai → `user_words` nguồn `misses` + thẻ SRS; cập nhật điểm dự đoán; kế hoạch hôm nay đánh dấu việc thi thử xong ("Đã hoàn thành 520/990"), thêm việc BỔ TRỢ.

## F8 — Viết TOEIC (Q1–8)

**Hub `/toeic/writing`:** chọn đề; "Luyện theo dạng câu" (AI chấm sau mỗi lần nộp) hoặc "Thi cả bài" (8 câu · 60 phút).

| Câu | Dạng | Thời gian | Thang | Yêu cầu |
| --- | --- | --- | --- | --- |
| Q1–5 | Viết câu theo tranh | 8 phút cho 5 câu | 0–3/câu | 1 câu dùng đủ 2 từ bắt buộc; 1–40 từ, tối thiểu 5 ký tự |
| Q6–7 | Trả lời email | 10 phút/email | 0–4/câu | Làm đủ các việc email yêu cầu |
| Q8 | Luận nêu ý kiến | 30 phút | 0–5 | ≥ 300 từ (khuyến nghị) |

**Màn luyện `/toeic/writing/<promptSet>?type=q1_5|q6_7|q8`:** thanh số câu, ảnh / email / đề, "Từ bắt buộc" (Q1–5), hướng dẫn EN + tóm tắt VI, ô viết có đếm từ (không bật gợi ý chính tả trình duyệt), đồng hồ đếm ngược gợi ý (hết giờ chỉ báo, không khoá ở chế độ luyện), "Nộp bài"; tab Mẹo làm bài / Cấu trúc / Câu mẫu; "Báo lỗi nội dung"; "← Đổi dạng bài".

- Chặn trước khi tạo job: Q1–5 < 5 ký tự; Q6–7 < 30 từ; Q8 < 150 từ. Q8 150–299 từ → cảnh báo "Dưới 300 từ, điểm có thể thấp", vẫn cho nộp.
- Q1–5 thiếu từ bắt buộc → cảnh báo trước khi nộp ("Câu chưa có từ 'X'"), vẫn cho nộp.
- Luyện theo dạng: 1 lần nộp (5 câu Q1–5, hoặc 1 email, hoặc 1 luận) = 1 job `toeic_grade_writing`. Thi cả bài: 1 job cho cả 8 câu.

**Kết quả:** điểm từng câu theo thang trên; "Điểm tổng 0–200 chỉ tính khi làm đủ 8 câu" (`toeicSwScore`, "ước lượng"); +50 XP (`toeic_writing`) mỗi lần chấm xong; thời gian làm; "Phân tích chi tiết (không cộng vào điểm tổng)": Ngữ pháp · Từ vựng · Mạch ý · Đáp ứng đề (mỗi mục /5); nhận xét tổng; bài viết có gạch chân lỗi (chạm → cách sửa + lý do); "Phiên bản gợi ý"; "Làm lại bài này"; "Đánh giá có hữu ích không? Hữu ích / Không".

- Lưu trước, chấm sau: bài vào `writing_submissions` (khoá `toeic_sw_prompt_id`), job `pending`. Hết lượt AI → "Bài đã lưu, sẽ được chấm khi có lượt (ngày mai)".
- Lỗi chấm sau 5 lần → "Chấm lỗi" + "Chấm lại" (S1).

## F9 — Nói TOEIC (Q1–11)

**Hub `/toeic/speaking`:** như F8: "Luyện theo dạng câu" hoặc "Thi cả bài" (11 câu · ~20 phút).

| Câu | Dạng | Chuẩn bị | Nói | Thang |
| --- | --- | --- | --- | --- |
| Q1–2 | Đọc to đoạn văn | 45 giây | 45 giây | 0–3 |
| Q3–4 | Mô tả tranh | 45 giây | 30 giây | 0–3 |
| Q5–7 | Trả lời câu hỏi | 3 giây | 15 · 15 · 30 giây | 0–3 |
| Q8–10 | Trả lời theo thông tin (lịch, thực đơn, tờ rơi) | đọc 45 giây, mỗi câu 3 giây | 15 · 15 · 30 giây | 0–3 |
| Q11 | Nêu ý kiến | 45 giây | 60 giây | 0–5 |

**Màn luyện `/toeic/speaking/<promptSet>?type=q1_2|q3_4|q5_7|q8_10|q11`:** thanh câu, tên dạng + "Chuẩn bị 45s · Nói 45s", nội dung (đoạn văn / ảnh / bảng thông tin), câu hỏi phát bằng audio (Q5–10), hướng dẫn EN + VI, nút micro "Nhấn để bắt đầu" → đếm ngược chuẩn bị → tự ghi âm → tự dừng khi hết giờ (bấm dừng sớm được); tab Mẹo làm bài / Phát âm khó (từ hay đọc sai trong đề + IPA từ `words`).

- Dùng luồng [speech.md](../architecture/speech.md): lưu file + `speaking_submissions` → kiểm tra im lặng → whisper.cpp → transcript < 5 từ thì không chấm ("Câu trả lời quá ngắn để chấm") → job `toeic_grade_speaking`.
- Q1–2: tính tại máy % từ đọc khớp đoạn văn (so từng từ như shadowing S6), gửi kèm cho AI.
- Không có micro / từ chối quyền → "Cần quyền micro để ghi âm" + hướng dẫn bật. Whisper không chạy → bài lưu "chờ nhận giọng".
- Luyện theo dạng: 1 lần nộp 1 nhóm (vd Q5–7) = 1 job. Thi cả bài: 1 job cho 11 câu.

**Kết quả:** điểm từng câu; tổng 0–200 khi đủ 11 câu ("ước lượng"); tiêu chí: Phát âm (ghi "ước lượng từ transcript" khi không gửi audio) · Ngữ điệu & trôi chảy · Ngữ pháp · Từ vựng · Nội dung; transcript tô từ có độ tin thấp; câu trả lời gợi ý; nghe lại bản ghi; "Làm lại". +50 XP (`toeic_speaking`) mỗi lần chấm xong.

**Thi cả bài Nói & Viết (từ F6):** Nói 11 câu theo đúng nhịp bảng trên, tự chuyển câu; xong sang Viết 60 phút (Q1–5 8 phút → Q6 10 → Q7 10 → Q8 30, hết giờ tự sang câu sau). Tổng 2 job AI. Kết quả: Nói /200, Viết /200, tổng /400 (ước lượng).

## F10 — Khoá học

Gộp vào module Bài học S6 (`lessons`, `lesson_progress`, `program = 'toeic'`).

**`/toeic/courses`:** tab Nghe · Đọc · Viết · Nói (kèm số bài); tab con:

- **Chiến lược:** 1 bài tổng quan ("Cách phần X được chấm") + 1 bài/Part hoặc dạng câu — Nghe 5 (tổng quan, Part 1–4) · Đọc 4 (tổng quan, Part 5–7) · Viết 4 (tổng quan, Q1–5, Q6–7, Q8) · Nói 6 (tổng quan, Q1–2, Q3–4, Q5–7, Q8–10, Q11).
- **Luyện tập:** 3 tầng Sơ cấp / Trung cấp / Nâng cao (Viết, Nói ghi mốc 100+ / 140+ / 170+); mỗi bài có mã (L-B1, R-B1, W-B1, S-B1…) và tên chủ điểm.

**Bài `/toeic/courses/<slug>`:** các bước có thanh tiến độ:

| Kỹ năng | Bước |
| --- | --- |
| Nghe | Nghe (audio + transcript sau) → Bài tập trắc nghiệm → AI phân tích câu sai |
| Đọc | Chiến lược → Đọc & trả lời → AI phân tích câu sai |
| Viết | Bài giảng (chữ + link video ngoài nếu có) → Bài tập → Viết → AI chấm (`toeic_grade_writing`) |
| Nói | Bài giảng → Bài tập → Ghi âm → AI chấm (`toeic_grade_speaking`) |

- AI phân tích Nghe/Đọc = `toeic_explain` cho từng câu sai (bấm mới gọi). Mọi bài mở, không giới hạn số bài/ngày; chỉ giới hạn lượt AI chung.
- Rỗng: "Chưa có bài cho kỹ năng này."

## F11 — Phần dùng chung engine S2–S6 (chỉ ghi chỗ khác IELTS)

| Module | Engine | Khác ở TOEIC |
| --- | --- | --- |
| Ngữ pháp `/toeic/grammar` | S3 | Tiêu đề "Vững ngữ pháp, vượt Part 5 và Part 6". 15 chủ đề xếp theo số câu Part 5–6 trong ngân hàng đề gắn chủ đề đó (đếm từ `questions.topic`, không gõ cứng): Word forms · Conjunctions · Adjectives/Adverbs · Prepositions · Pronouns · Tenses · Passive · Gerund/Infinitive · Relative clauses · Comparisons · Subject–verb agreement · Conditionals · Participles · Determiners/Quantifiers · Modals. Câu dẫn "x% câu Part 5 & 6 rơi vào 6 chủ đề này". Mục tiêu tuần 10 bài; "Tổng lộ trình x/y bài". Tab "Luyện nhanh Part 5 & 6": 10 câu ngẫu nhiên P5/P6, ưu tiên chủ đề sai nhiều nhất |
| Từ vựng `/toeic/vocab` | S3 (FSRS) | Nguồn bộ thẻ: Từ vựng công sở theo chủ đề (12 chủ đề: Office, Personnel, Finance, Travel, Marketing, Purchasing…) · Collocations công sở · Phrasal verbs · Từ của từng đề (Nghe / Đọc) · Của tôi. Lọc CEFR A1–C2. Trong bộ: "Học thông minh" (ôn thẻ đến hạn trước, rồi từ mới), tab Xem từ / Luyện tập (Ghép thẻ, Trắc nghiệm). `/toeic/vocab/review?source=misses` = ôn thẻ từ câu sai. Giới hạn từ mới/ngày theo cài đặt S3 |
| Chính tả `/toeic/dictation` | S3 | Danh sách theo đề: "Chép chính tả (Part 1–2)" và "Điền từ (Part 3–4)", lấy audio + transcript của `test_sections` TOEIC. Màn `/toeic/dictation/<id>`: "Câu 1/6", tốc độ 0.5–1.5×, ô gõ theo từng từ ("Đã điền 0/27 từ"), gợi ý chữ cái đầu (mỗi lần −15% XP câu đó, "còn ~85% XP"), "Chấm"; phím Space = sang từ sau, Ctrl+Space = phát/tạm dừng. Mở được từ chẩn đoán F7 tới đúng đoạn |
| Shadowing `/toeic/shadowing` | S6 | Thêm nguồn: đoạn Part 3/4 của đề (dài 30–40 giây) cạnh VOA; lọc "Đoạn đề TOEIC" / "VOA" |
| Phát âm `/toeic/pronunciation` | S6 | Giống hệt 42 âm IELTS (cùng dữ liệu `sounds`), chỉ đổi đường dẫn |
| Gia sư AI `/toeic/tutor` | S6 | System prompt theo TOEIC + ngữ cảnh: điểm dự đoán, độ chính xác Part 1–7, Part trọng tâm. Gợi ý sẵn: "Phần nào mình yếu nhất?", "Giải thích bẫy Part 3", "Cách viết email Q6–7". Nhận câu hỏi chuyển từ F5/F7 kèm câu đề |

## Dữ liệu

**Bảng mới** (migration `<ts>_toeic.sql`; RLS `user_id = auth.uid()`; bảng nội dung: select cho `authenticated`, ghi bằng service key):

| Bảng | Cột chính |
| --- | --- |
| `toeic_profiles` | `user_id` (unique), `purpose` check (`job \| graduation \| promotion \| study_abroad \| self`), `scope` check (`lr \| sw \| both`), `level` check (`beginner \| intermediate \| advanced \| unsure`), `recent_score int null` (10–990), `minutes_per_day int` (check 10–240, mặc định 30), `days_per_week int` (3–7, mặc định 5), `placement_attempt_id null`, `skip_day_used_on date null`, `onboarded_at` |
| `toeic_sw_prompts` | `test_id null`, `skill` (`writing \| speaking`), `q_no` (1–11), `type` (`q1_5 \| q6_7 \| q8 \| q1_2 \| q3_4 \| q5_7 \| q8_10 \| q11`), `body` (đoạn văn / email / câu hỏi), `image_path null`, `required_words text[]`, `info_table jsonb null` (Q8–10), `prep_sec`, `response_sec`, `max_score`, `tips_md`, `sample_answer`, `source`, `license` |

Mục tiêu điểm và ngày thi TOEIC giữ ở `profiles.toeic_target`, `profiles.toeic_exam_date` (S1), không lặp ở `toeic_profiles`.

**Dùng chung, thêm cột / giá trị** (tên cột cuối cùng do builder chốt trong migration, ghi lại vào [database.md](../architecture/database.md)):

- `tests` (`program = 'toeic'`, `skill`, `kind` `full \| placement`), `test_sections` (`part_no` 1–7, audio, ảnh, transcript có nhãn giọng), `question_groups`, `questions` (`choices` 3 hoặc 4, `answers`, `explanation` tiếng Việt, thêm `translation_vi`, `cefr` A2/B1/B2, `topic`; `keywords text[]` như S2).
- `attempts`: `program`, `notes text`, `section_deadlines jsonb`, `scaled_score jsonb` (`{ l, r, total, estimated: true }` hoặc `{ s, w }`), cờ `is_review boolean` (lượt ôn lại).
- `writing_submissions`, `speaking_submissions`: thêm `toeic_sw_prompt_id null`; check đúng 1 trong 2 khoá đề (IELTS / TOEIC) có giá trị.
- `plans`, `plan_items`, `lessons`, `decks`, `dictation_items`, `media`, `chat_threads`: thêm/ dùng cột `program`.

**Loại job AI mới** (thêm vào [ai.md](../architecture/ai.md) khi code):

| `kind` | Model | Kết quả chính |
| --- | --- | --- |
| `toeic_explain` | `light` | `why_correct` · `why_wrong` · `memory_tip` · `related[] { term, meaning_vi }` |
| `toeic_grade_writing` | `grade` | `items[] { q_no, score, max, criteria { grammar, vocabulary, coherence, task } (0–5), issues[] { quote, fix, why }, improved_version }` · `summary` |
| `toeic_grade_speaking` | `grade` | `items[] { q_no, score, max, criteria { pronunciation, delivery, grammar, vocabulary, content }, better_answer }` · `pronunciation_basis` · `summary` |

- Server kẹp `score` trong 0–`max` và tự tính 0–200 (không tin số tổng của model). Prompt chứa mô tả mức điểm công khai của ETS cho từng dạng câu.

**Seed mẫu S7** (Claude viết, không chép đề có bản quyền; nội dung thật nạp ở S8):

- 1 đề Nghe & Đọc đủ 200 câu (Đề 01), audio bằng giọng trình duyệt; 6 ảnh Part 1.
- 1 bộ đánh giá đầu vào 25 câu.
- 1 đề Nói & Viết đủ 19 câu (5 ảnh Q1–5 Viết, 2 ảnh Q3–4 Nói).
- Ảnh: VOA Learning English (công cộng, bỏ ảnh AP/Reuters/AFP) hoặc Wikimedia Commons CC0/CC BY (ghi nguồn trong `attribution`).
- Khoá học: 1 bài Chiến lược + 1 bài Luyện tập mỗi kỹ năng. Ngữ pháp: 15 chủ đề, 3 chủ đề có bài. Từ vựng: 2 bộ chủ đề × 20 từ. 5 mẹo cho mỗi Part 1–7.

## Không làm ở sprint này

- Thanh toán, bảng xếp hạng, mời bạn, cộng đồng, blog, chia sẻ kết quả ra ngoài.
- Google Calendar; trò chuyện giọng nói thời gian thực với Gia sư AI.
- Đề của ETS hoặc bất kỳ đề có bản quyền; ghi năm/nguồn ETS lên đề.
- Bảng quy đổi điểm chính thức (chỉ quy đổi tuyến tính "ước lượng").
- JLPT, HSK. Nạp đủ ngân hàng đề TOEIC thật (S8).

## Xong khi (DoD)

- [ ] `toeic.test`: `toeicSectionScore(0,100)=5`, `(3,100)=20`, `(50,100)=250`, `(100,100)=495`; `toeicTotal(250,300)=550`; `toeicSwScore(14,28)=100`, `(28,28)=200`, `(35,35)=200`, `(0,35)=0`.
- [ ] `plan/toeic.test`: số tuần từ 2026-10-31 → 2026-11-30 = 6, → 2027-01-29 = 14, không ngày thi = 8; chặng: 449 → Nền tảng, 450 → Vững, 650 → Nâng cao, 800 → Đỉnh; cảnh báo: mục tiêu 750, hiện tại 10 → 740–1110 giờ; Part chưa đủ 5 câu được chọn trước; Part thấp nhất làm trọng tâm, thấp thứ 2 giữ nhịp; tổng phút việc ≤ phút/ngày; phút/ngày < 120 → thi thử chỉ 1 phần, luân phiên Nghe/Đọc.
- [ ] Điểm dự đoán = trung bình 3 lượt thi gần nhất; lượt `is_review` không tính; chưa có gì → "Chưa đo".
- [ ] Schema: RLS `toeic_profiles` user A không đọc được của user B; `minutes_per_day = 5` bị từ chối; submission có cả 2 khoá đề → lỗi.
- [ ] Chuyển sang TOEIC lần đầu → `/toeic/onboarding`; xong 8 bước → có `toeic_profiles`; ngày thi quá khứ bị chặn; lần sau vào thẳng dashboard.
- [ ] Bài đánh giá 25 câu: nộp → hiện Nghe/Đọc/tổng có chữ "ước lượng"; dashboard hết "Chưa đo"; lộ trình đổi chặng.
- [ ] Luyện Part 3: nhóm 3 câu, transcript khoá tới khi kiểm tra, tốc độ 0.5–1.5× chạy; câu đúng +10 XP một lần; tải lại trang giữ đáp án; ghi chú còn sau khi mở lại.
- [ ] "Hỏi AI phân tích sâu hơn" (FakeProvider) trả đủ 4 mục; không có khoá AI → "Chưa cấu hình AI", giải thích seed vẫn hiện.
- [ ] Thi thật Nghe & Đọc: không tua/tạm dừng được; đặt hạn phần Nghe còn 5 giây → tự sang Đọc 1:15:00; tải lại trang đồng hồ không reset; nộp → kết quả /990, phân tích theo Part, lưới đáp án, chẩn đoán dẫn tới đúng mục chính tả.
- [ ] Thi chỉ phần Nghe → "Chưa tính điểm" cho Đọc, không có tổng /990.
- [ ] Câu sai sau thi → có trong `error_log` và thẻ SRS nguồn `misses`; kế hoạch hôm nay có việc BỔ TRỢ.
- [ ] Viết Q1–5: thiếu từ bắt buộc → cảnh báo; nộp → `writing_submissions` + 1 job; FakeProvider trả điểm 4 → server kẹp về 3; đủ 8 câu → hiện 0–200.
- [ ] Nói Q1–2: ghi âm im lặng → "Không nghe thấy giọng", không tạo job; transcript 3 từ → "quá ngắn"; ghi bình thường → job `toeic_grade_speaking`.
- [ ] Khoá học: mở 1 bài mỗi kỹ năng, đi hết các bước, `lesson_progress` ghi xong.
- [ ] Ngữ pháp TOEIC xếp chủ đề theo số câu đếm từ DB; từ vựng, chính tả, shadowing, phát âm, Gia sư AI mở được dưới `/toeic/…` với dữ liệu TOEIC.
- [ ] `npm test` và `npm run build` xanh.
