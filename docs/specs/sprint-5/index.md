# Sprint 5 — Đầu vào, Dashboard, Lộ trình, Thống kê

Thuộc: [Spec tổng](../index.md) · S5.

## Mục tiêu

- Có band khởi đầu: bài kiểm tra đầu vào Đọc + Nghe thích ứng (~10 phút) và bài Viết + Nói chấm AI.
- Mở web ra là biết hôm nay học gì: Dashboard đủ khối, **Kế hoạch hôm nay** luôn có việc, sắp sẵn theo `minutes_per_day` (mặc định 120 phút).
- Lộ trình tuần và 4 mốc trong 15 tháng, sinh bằng **luật** (không AI): tầng theo band dự đoán, mẫu tuần theo tầng, thay việc theo dạng đề yếu nhất, mốc lùi 4 tuần khi chưa đạt.
- Mastery theo dạng đề Viết/Nói, thông báo nhắc học (Notification API + service worker), trang Thống kê.

## Phạm vi

| Mã | Chức năng | Route |
| --- | --- | --- |
| F1 | Màn "Lộ trình đã sẵn sàng" nối sau khảo sát S1 | `/ielts/onboarding/ready` |
| F2 | Kiểm tra đầu vào Đọc + Nghe thích ứng | `/ielts/diagnostic`, `/ielts/diagnostic/run` |
| F3 | Kiểm tra đầu vào Viết + Nói | `/ielts/diagnostic/sw`, `/sw/run`, `/sw/result?id=` |
| F4 | Band dự đoán (logic dùng chung) | `lib/plan/band.ts` |
| F5 | Kế hoạch hôm nay | khối trên Dashboard + Lộ trình |
| F6 | Lộ trình tuần + mốc 15 tháng | `/ielts/plan` |
| F7 | Mastery (lộ trình thành thạo) | khối trên Dashboard |
| F8 | Dashboard đủ khối | `/ielts/dashboard` |
| F9 | Thông báo + nhắc học | chuông header, `/notifications` |
| F10 | Thống kê | `/ielts/stats` |

Logic thuần nằm ở `web/src/lib/plan/` (`band`, `tier`, `milestones`, `weekTemplate`, `generateWeek`, `pickContent`, `mastery`, `adaptive`) và `web/src/lib/progress/` (thống kê). Mỗi hàm có test.

## Luồng tổng

```text
Khảo sát S1 xong → /ielts/onboarding/ready (lộ trình sẵn sàng)
  ├─ "Tìm band khởi đầu" → /ielts/diagnostic → Đọc 3 testlet → Nghe 3 testlet → kết quả
  │     ├─ "Cập nhật lộ trình" → sinh lại tuần hiện tại → /ielts/plan
  │     └─ "Hoàn thiện 4 kỹ năng" → /ielts/diagnostic/sw → Viết Task 2 → Nói P1–3 → kết quả
  └─ "Bỏ qua, vào trang chủ" → band khởi đầu = current_band hoặc 3.0 → /ielts/dashboard
Hằng ngày: Dashboard → Kế hoạch hôm nay → "Bắt đầu" → làm bài → việc tự đánh dấu xong
Cuối mốc (CN tuần cuối): đề đủ 4 kỹ năng → đạt: sang mốc sau · chưa đạt: mốc +4 tuần
```

## F1 — Lộ trình đã sẵn sàng

- Hiện 1 lần ngay sau bước 10 của khảo sát ([S1 F7](../sprint-1/F7-onboarding-survey.md)); khảo sát không đổi. Sau đó `/onboarding` chuyển thẳng tới đây thay vì dashboard.
- Màn: tiêu đề "Lộ trình lên Band {target_overall} của {tên} đã sẵn sàng!".
  - **Hành trình:** đường cong từ "Hiện tại" (band khởi đầu) tới band mục tiêu ở ngày kết thúc (ngày thi, hoặc cuối tuần 65), có 4 chấm mốc. Nhãn khả thi góc phải. Dòng "Cần ~A–B giờ · có C giờ với X phút/ngày". Chú thích: "Đây là hành trình, không phải dự đoán. Band cập nhật theo bài được chấm."
  - **Các tuần của bạn:** lưới 8 thẻ tuần đầu + "+N tuần", mỗi thẻ "Tuần n" + tầng + kỹ năng trọng tâm. Mọi tuần đều mở. Dòng "Mỗi ngày: Ôn từ · Nói · …" theo tầng.
  - Nút "Tìm band khởi đầu (~10 phút)" → `/ielts/diagnostic`; link "Bỏ qua, vào trang chủ".
- Nhãn khả thi: tỉ lệ `giờ có / giờ cần tối thiểu` (công thức ở S1 F7 bước 9) ≥ 1 → "Khả thi"; 0.5–< 1 → "Tham vọng"; < 0.5 → "Rất tham vọng". Không có ngày thi → tính tới cuối tuần 65.
- Vào màn này → gọi `ensurePlan()` (F6) để tuần 1 có sẵn.

## F2 — Kiểm tra đầu vào Đọc + Nghe

**Màn giới thiệu `/ielts/diagnostic`:** 2 cột. Trái: "Tìm band khởi đầu · ~10 phút · tự đổi độ khó · cập nhật lộ trình ngay". Phải: hộp vàng "Làm một lần cho xong — tải lại trang là làm lại từ đầu". Nút: "Bắt đầu" · "Tự khai band" (→ `/settings` mục Mục tiêu) · "Chỉ làm Viết & Nói →" (`/ielts/diagnostic/sw`).

**Màn làm bài `/ielts/diagnostic/run`:**
- Header: "× Thoát" · "Đang xác định trình độ của bạn" · "{Kỹ năng} · Testlet n/3 · kỹ năng k/2" · tag kỹ năng.
- Đọc: trái bài đọc (cuộn), phải nhóm câu. Nghe: trái trình phát (play/pause, tua, nghe lại không giới hạn), phải câu hỏi. Thanh chia giữa kéo được. Dùng lại component câu hỏi của S2 (mọi dạng câu).
- Footer: "Testlet n · {Kỹ năng} · tự điều chỉnh theo trình độ" + "Tiếp →". "Tiếp" khoá tới khi trả lời ≥ 1 câu; câu bỏ trống = sai.
- Không đồng hồ, không hiện đúng/sai giữa chừng. Trạng thái chỉ giữ ở client; tải lại = làm lại. "Thoát" → về màn giới thiệu, không lưu.
- Thứ tự: Đọc 3 testlet → Nghe 3 testlet. 1 testlet = 1 `question_groups` (4–10 câu) cùng `test_sections` của nó.

**Thuật toán thích ứng** (`lib/plan/adaptive.ts`, không AI):

| Mức | `diag_level` | Band testlet = |
| --- | --- | --- |
| Dễ | `easy` | 2.5 + 2.0 × p |
| Vừa | `medium` | 4.0 + 2.0 × p |
| Khó | `hard` | 5.5 + 2.0 × p |

- `p` = tỉ lệ đúng của testlet (0–1). Testlet 1 mỗi kỹ năng ở mức **Vừa**.
- Mức kế tiếp: `p ≥ 0.7` → lên 1 mức; `p ≤ 0.4` → xuống 1 mức; còn lại giữ. Đã ở biên thì giữ.
- Chọn testlet: ngẫu nhiên trong kho cùng kỹ năng + mức, chưa dùng trong lượt này, ưu tiên chưa gặp ở lượt đầu vào trước.
- Band kỹ năng = trung bình band testlet 2 và 3, làm tròn 0.5 gần nhất. Band tổng = (R + L) / 2 làm tròn kiểu IELTS (.25 → .5, .75 → lên 1).
- Ví dụ: Đọc Vừa p=0.83 (5.7) → Khó p=0.5 (6.5) → Khó p=0.33 (6.2) → R = 6.5 (TB 6.33).

**Màn kết quả:** vòng tròn band tổng "Ước tính" + 2 thẻ Đọc, Nghe. Hộp: "Ước tính nhanh từ bài ngắn. Một đề thi thử được chấm luôn chính xác hơn." Thẻ "Hoàn thiện 4 kỹ năng — chấm Viết & Nói". Nút "Làm lại" · "Cập nhật lộ trình →" (gọi `regenerateCurrentWeek()` rồi tới `/ielts/plan`).

**Lưu:** khi ra kết quả, ghi 2 `attempts` (`mode = 'diagnostic'`, `skill` = reading/listening, `test_id` null, `band`) + `attempt_answers`. Không cộng XP, không ghi `error_log`.

**Lỗi / rỗng:** kho thiếu testlet ở 1 mức → lấy mức gần nhất có; kho rỗng cả kỹ năng → bỏ kỹ năng đó, kết quả chỉ hiện kỹ năng còn lại. Audio lỗi tải → nút "Thử lại", vẫn cho trả lời.

## F3 — Kiểm tra đầu vào Viết + Nói

- **Phụ thuộc S4** (`writing_submissions`, `speaking_submissions`, `grade_writing`, `grade_speaking`, ghi âm). S4 làm sau S5 → code F3 cuối cùng, sau khi S4 xong; trước đó nút "Chỉ làm Viết & Nói" và thẻ gợi ý ẩn.
- **Giới thiệu `/sw`:** "1. Viết — 1 bài Task 2 (không đồng hồ)" · "2. Nói — Part 1, 2, 3 (ghi âm, AI chấm)" · "Khoảng 20–25 phút · dùng 2 lượt AI". Nút "Bắt đầu".
- **Làm bài `/sw/run`:** thanh "× Thoát bài thi" · "Phần 1/2 · Viết" · "Nộp phần thi".
  - Viết: đề Task 2 trái; ô soạn phải, đếm "x / 250 từ", gợi ý "~40 phút: lập ý 5 · viết 30 · soát 5"; tự lưu nháp mỗi 10 giây; dưới 250 từ hiện "Dưới 250 từ sẽ bị giới hạn band". Dưới 50 từ → không cho nộp.
  - Nộp Viết → lưu `writing_submissions` (`origin = 'diagnostic'`) + tạo job `grade_writing` ngay (chấm trong lúc làm Nói).
  - Nói: Part 1 = 2 chủ đề × 1 câu (tự dừng sau 30 giây) · Part 2 = cue card, chuẩn bị 1:00, nói tối đa 2:00, ghi lại được · Part 3 = 1 câu (tự dừng sau 60 giây). Câu cuối xong → tự nộp → 1 job `grade_speaking` cho cả bài. Chặn im lặng / transcript < 5 từ theo [speech.md](../architecture/speech.md).
- **Kết quả `/sw/result?id=`:** 2 thẻ Viết, Nói: band, 4 tiêu chí, "Sửa trước tiên" (issue đầu tiên của tiêu chí thấp nhất), "N chỗ cần sửa" → link trang nhận xét S4. Job chưa xong → "Đang chấm…", hỏi lại mỗi 15 giây; hết lượt AI → "Bài sẽ được chấm vào ngày mai".
- Kết quả dùng làm band khởi đầu W, S (F4). Thoát giữa chừng: Viết đã nộp vẫn giữ.

## F4 — Band dự đoán

`predictBands(userId)` trả `{ r, l, w, s, overall, source }`. Mỗi kỹ năng lấy theo thứ tự đầu tiên có dữ liệu:

1. TB band của **5 bài chấm gần nhất** (không tính đầu vào), làm tròn 0.5. Bài chấm = `attempts` R/L trọn section hoặc Chế độ thi có `band`; bài Viết/Nói có `feedback` (`bands.overall`).
2. Band đầu vào gần nhất của kỹ năng (F2/F3).
3. `ielts_profiles.current_band` (theo kỹ năng nếu có, không thì band tổng).
4. 3.0.

- `overall` = TB 4 kỹ năng, làm tròn kiểu IELTS. `source` ghi nguồn từng kỹ năng; UI ghi "ước tính" khi có kỹ năng ở mức 2–4.
- **Tầng** (`tierOf(overall)`): Tiền IELTS < 3.5 · Nền tảng 3.5–4.0 · Định dạng 4.5–5.5 · Chính xác ≥ 6.0.

## F5 — Kế hoạch hôm nay

**Khối (dùng chung Dashboard + Lộ trình):**
- Đầu: "TUẦN n · KẾ HOẠCH HẰNG NGÀY" · "Kế hoạch hôm nay" · vòng "x/y xong" (y = việc bắt buộc) · chip "+N tuỳ chọn" (cuộn tới phần tuỳ chọn). Trên `/ielts/plan` thêm dòng "Trọng tâm {kỹ năng}".
- Việc chưa xong đầu tiên ở nhóm **"BẮT ĐẦU TỪ ĐÂY"**, nổi bật, nút "Bắt đầu →".
- Thẻ việc: icon kỹ năng (R/L/W/S/V/G), tên (bộ đề · kỹ năng · test/task), tag dạng đề, chip "≈Band x" (độ khó đề), số phút, dòng mastery "○○ Lần đầu trong 2 ở Band X" (việc W/S), "Dùng các cụm này:" 2–3 chip cụm từ (từ `collocations` cùng chủ đề/dạng), "Tiếp theo: {việc sau}".
- Việc khác: "Ôn từ vựng — N từ đến hạn" · "Tìm lỗ hổng ngữ pháp — 8–20 phút · một lần" (nút "Bắt đầu" / "Để sau": chuyển sang tuỳ chọn hôm nay, hiện lại sau 3 ngày; làm xong thì không hiện nữa) · "Nhật ký lỗi — ôn N câu sai" (khi có ≥ 5 lỗi chưa ôn trong 7 ngày).
- **"Khởi động trước"** (2–5 phút, đặt trước việc W/S): khi người học đã lưu ≥ 5 cụm từ cùng dạng đề với việc W/S hôm nay.
- **"Phần còn lại trong ngày (N)"** thu gọn được: việc tuỳ chọn mờ + việc "Làm bù" (xem dưới). Không tính vào x/y.
- Đã xong hết việc bắt buộc → vòng xanh "Xong kế hoạch hôm nay", gợi ý mở phần tuỳ chọn.

**Luật:**
- Ngân sách `B = minutes_per_day`. Lấy việc của ngày theo thứ tự ưu tiên (F6) tới khi tổng ≤ B; việc thừa → tuỳ chọn. B > tổng mẫu → thêm việc luyện kỹ năng trọng tâm (mỗi việc 20 phút) tới khi đủ B ± 10.
- **Luôn có việc:** không tìm được nội dung cho 1 việc → thay theo chuỗi: cùng kỹ năng dạng khác → Ôn từ / Học 10 từ mới → Chính tả 15 phút → Shadowing 15 phút. Seed S3 luôn có từ mới nên chuỗi không rỗng.
- **Hoàn thành tự động:** khi xong 1 hoạt động (nộp bài, xong phiên ôn từ…), code gọi `completePlanItems(userId, kind, ref)` → đánh dấu `done` việc khớp của hôm nay (khớp `ref` trước, rồi khớp `kind` + `skill`). Bấm thẻ không đổi trạng thái.
- **Bỏ lỡ:** việc bắt buộc chưa xong của các ngày trước trong tuần → hiện ở "Phần còn lại" hôm nay, tag "Làm bù", không phạt; hết tuần thì bỏ (`skipped`).
- **Chốt nội dung khi đến ngày:** ngày tương lai chỉ có loại việc + phút (`ref` null); lần mở đầu tiên của ngày gọi `pickContent()` điền `ref`.
- `paused_until ≥ hôm nay` → khối hiện "Đang tạm dừng tới {ngày}" + nút "Học lại" (xoá `paused_until`), không sinh việc, không nhắc.
- Mục tiêu ngày = xong mọi việc bắt buộc → ghi thông báo `daily_goal` (F9).

## F6 — Lộ trình tuần + mốc 15 tháng

**Màn `/ielts/plan`:**
1. Banner: "{N} tuần để đạt Band {target}" · "Mỗi tuần cân bằng lại theo kỹ năng yếu nhất" · "{band dự đoán} → {target}" · "Mốc m: Band {đích mốc} · Tuần w/{tổng}" + thanh %. Có ngày thi → "thi {ngày}".
2. "TUẦN NÀY · THEO TỪNG NGÀY": 7 ô T2–CN, chấm màu kỹ năng trọng tâm, hôm nay đậm, ngày nghỉ xám.
3. Thẻ ngày chọn: "{Thứ} · {ngày}" + trọng tâm + danh sách việc.
   - Hôm nay: khối F5.
   - Ngày tới: việc dự kiến + "Xem trước — bài cụ thể chốt khi đến ngày, theo kết quả mới nhất."
   - Ngày đã qua còn việc: "Đã bỏ lỡ N việc — làm bù bất kỳ lúc nào, không bị phạt." + danh sách (bấm làm được).
   - Chủ nhật: "Kiểm tra Chủ nhật — đo cả tuần bằng đề chưa làm".
4. "{N} tuần của bạn" (thu gọn): 4 tầng (đánh dấu "Bạn đang ở đây"), dòng mốc (4 mốc + ngày dự kiến, mốc đã kéo dài ghi "+4 tuần"), cảnh báo khả thi (F1), thẻ từng tuần (mở/thu): trọng tâm, "Tuần này: thành thạo {dạng} ở Band X · a/2", lịch hằng ngày, mẹo theo tầng, nút "Đến việc hôm nay". Tuần đã qua: % xong. Tuần sau: chỉ tầng + trọng tâm dự kiến.

**Mốc** (`lib/plan/milestones.ts`):

| Mốc | Đích (target 7.0) | Tuần mặc định |
| --- | --- | --- |
| 1 | 5.0 | 1–17 |
| 2 | 6.0 | 18–39 |
| 3 | 6.5 | 40–52 |
| 4 | 7.0 | 53–65 |

- Tuần 1 = tuần (T2–CN) chứa ngày xong khảo sát; lưu `profiles.plan_start_date` (thứ Hai).
- Có `exam_date` → tổng tuần = số tuần tới ngày thi (tối thiểu 4), chia 4 mốc theo tỉ lệ 4 : 5 : 3 : 3 (làm tròn, mỗi mốc ≥ 1 tuần). 2 Chủ nhật trước ngày thi = thi thử đủ 4 kỹ năng.
- `target_overall` ≠ 7.0 → mốc 4 = target; mốc 1–3 = min(mốc mặc định, target); mốc trùng đích thì gộp.
- **Kiểm tra mốc:** CN tuần cuối mốc = 1 đề đủ 4 kỹ năng ở Chế độ thi (S2 + S4, khoảng 3 lượt AI). Đạt = band tổng ≥ đích mốc → sang mốc sau, thông báo `milestone_passed`.
- **Chưa đạt** (hoặc không làm tới hết tuần đó) → mốc kéo dài 4 tuần, các mốc sau lùi 4 tuần (`profiles.milestone_ext[m] += 4`); 4 tuần đó trọng tâm = kỹ năng thấp nhất, đổi 3 việc thay vì 2 (xem dưới); kiểm tra lại ở CN tuần cuối mới. Từ lần kéo dài thứ 2 hiện gợi ý "Tăng phút/ngày, hạ mục tiêu hoặc dời ngày thi". Lùi quá `exam_date` → cảnh báo trên banner, không ép.

**Mẫu tuần theo tầng** (`weekTemplate(tier, module)`, phút cho B = 120; liệt kê theo thứ tự ưu tiên):

| Tầng | Hằng ngày (T2–T7) | T2 · T4 · T6 | T3 · T5 | T7 | CN |
| --- | --- | --- | --- | --- | --- |
| Tiền IELTS | Ôn từ 15 · 10 từ mới (NGSL 1–1000) 10 · Ngữ pháp A1–A2 25 · Shadowing VOA cơ bản 20 | Phát âm 1 âm 15 · Nghe drill dễ 20 · Chính tả 15 | Đọc drill dễ 25 · Chính tả 15 · Nói Part 1 (tự nghe lại) 10 | như T3 | Ôn tuần: Tìm lỗ hổng / Lỗi ngữ pháp 20 · 1 testlet Đọc + 1 Nghe dễ 30 |
| Nền tảng | Ôn từ 15 · 10 từ mới (NGSL) 10 · Ngữ pháp 20 · Nói Part 1 + AI 10 | Nghe 1 section 30 · Viết Task 2 + AI 35 | Đọc 1 passage 30 · Shadowing 20 · Chính tả 15 | như T3 | Kiểm tra tuần 60 |
| Định dạng | Ôn từ 15 · Nói Part 1–3 + AI 15 · Collocation 10 | Viết Task 2 + AI 40 · Nghe 1 section 30 · Nhật ký lỗi 10 | Đọc 1 passage 30 · Viết Task 1 + AI 30 · Ngữ pháp 20 | Đọc 30 · Nghe 30 · Shadowing 20 | Kiểm tra tuần 70 · Nhật ký lỗi 10 |
| Chính xác | Ôn từ 15 · Nói Part 1–3 + AI 20 | Viết Task 2 + AI 40 · Nghe 1 section 30 · Nâng cấp diễn đạt 15 | 2 passage Đọc tính giờ 40 · Viết Task 1 + AI 30 · Nhật ký lỗi / paraphrase 15 | Nghe 30 · Đọc 20 · Phát âm / Shadowing 20 · Nhật ký lỗi 15 | Kiểm tra tuần 70 |

- Ngày có cột riêng thì làm "Hằng ngày" + cột đó; CN chỉ làm Ôn từ + cột CN.
- **Kiểm tra tuần (CN):** tuần lẻ = nửa đề Đọc + Nghe (1 passage + 2 section); tuần chẵn = Viết (Task 1 + 2, 60 phút) + Nói Part 1–3, có tính giờ. Dùng đề chưa làm.
- Task 1: Academic = biểu đồ/sơ đồ; General = thư.
- Lượt AI mỗi ngày tối đa 3 (Viết + Nói + 1 dự phòng) — dưới hạn mức 8/người.
- **Ngày nghỉ** (`days_per_week` < 7): nghỉ lần lượt T7 → T5 → T3 → T6 (giữ CN). Ngày nghỉ không có việc, không nhắc.

**Thay việc theo điểm yếu** (`generateWeek()`, chạy thứ Hai hoặc khi bấm "Cập nhật lộ trình"):
1. **Kỹ năng trọng tâm tuần** = kỹ năng có `target_x − predicted_x` lớn nhất; hoà → kỹ năng có ít bài chấm nhất; hoà nữa → W, S, L, R.
2. **Đổi việc:** 2 việc (không phải "Hằng ngày") của kỹ năng có khoảng cách nhỏ nhất → việc của kỹ năng trọng tâm, cùng số phút. Tuần kéo dài mốc: 3 việc.
3. **Dạng đề trong việc R/L:** dạng câu có % đúng thấp nhất trong 30 ngày (≥ 5 câu, từ `attempt_answers` không tính đầu vào); chưa đủ dữ liệu → dạng có nhiều dòng `error_log` nhất; chưa có → xoay vòng dạng chưa luyện.
4. **Dạng đề trong việc W/S:** dạng đang học của Mastery (F7).
5. **Chọn bài** (`pickContent`): độ khó ≈ band dự đoán kỹ năng + 0.5; chưa làm trong 30 ngày; hết → bài làm lâu nhất.
- Đổi tầng (band dự đoán sang tầng khác) chỉ áp dụng từ tuần sau, trừ khi bấm "Cập nhật lộ trình".
- Lazy: mở Dashboard / Lộ trình gọi `ensurePlan()` → tạo `plans` + `plan_items` tuần hiện tại nếu chưa có. Không cron.

## F7 — Mastery

- Khối "Lộ trình thành thạo": "Mỗi lần một dạng đề, ở band ngay trên mức hiện tại. 2 bài chấm đạt band đó = thành thạo; mọi dạng thành thạo → lên 0.5 band, tới khi chạm mục tiêu."
- 3 nhóm, mỗi nhóm "Vòng n · Band A → B" + chip dạng (đang học: viền màu + "a/2"; đã xong: ✓; chưa tới: xám):

| Nhóm | Dạng (thứ tự học) |
| --- | --- |
| Viết Task 2 | Opinion · Discussion · Two-part question · Advantages/disadvantages · Problem–solution |
| Viết Task 1 (Academic) | Line · Bar · Pie · Table · Process · Map · Mixed |
| Viết Task 1 (General) | Formal · Semi-formal · Informal letter |
| Nói Part 2 | Person · Place · Object · Event · Activity |

- Ghi chú: "Nói Part 1 & 3 đi kèm mỗi bài, không có bậc thang." Link "Luyện dạng bất kỳ →" (`/ielts/mock-tests`).
- **Luật** (`lib/plan/mastery.ts`): band vòng đầu B = làm tròn xuống 0.5 của band dự đoán kỹ năng (W hoặc S) + 0.5. Bài chấm thuộc dạng T có `overall ≥ B` → `passes + 1`; `passes = 2` → thành thạo (`mastered_at`). Dạng đang học = dạng chưa thành thạo đầu tiên. Mọi dạng của nhóm thành thạo → vòng mới B + 0.5, đếm lại từ 0. B > `target_w` / `target_s` → nhóm hiện "Đã đạt mục tiêu".
- Rỗng: chưa có bài chấm → mọi chip 0/2, dạng đầu đang học.

## F8 — Dashboard `/ielts/dashboard`

Thứ tự khối (máy tính: 2 cột, khối 7–11 ở cột phải; dưới 1024px: 1 cột):

1. Chào "Chào {tên}" + ngày + "còn N ngày đến kỳ thi" (ẩn khi không có ngày thi).
2. 4 ô: XP · Cấp · Chuỗi ngày · Band dự đoán (nhãn "ước tính" nếu F4 dùng nguồn 2–4) · Band mục tiêu.
3. Thẻ gợi ý (1 thẻ, "Để sau" ẩn 7 ngày — `localStorage`): chưa làm đầu vào → "Tìm band khởi đầu (~10 phút)"; đã có R/L, chưa có W/S → "Hoàn thiện 4 kỹ năng"; trình duyệt chưa cho phép thông báo → "Bật nhắc học" (F9).
4. **"Xây nền tảng trước đã"** khi tầng = Tiền IELTS: 4 bước Ngữ pháp cơ bản → Từ vựng hằng ngày → Phát âm → Shadowing (link tới từng trang) + "Thử một phần của đề" (`/ielts/listening/{id}?parts=1&help=1`).
5. Kế hoạch hôm nay (F5).
6. "Tiếp tục phần đang dở": `attempts` mới nhất `status = in_progress` → nút "Tiếp tục". Rỗng: "Không có bài đang làm dở — bắt đầu một đề thi thử hoặc Chế độ thi." + "Bắt đầu →".
7. "Số bài đã làm: N" (bài chấm, không tính đầu vào) · "Còn tới mục tiêu: max(0, target − dự đoán) band".
8. **Tiến độ theo kỹ năng:** 4 sparkline R/L/W/S: tối đa 12 bài chấm gần nhất (mỗi chấm 1 bài), đường = TB 5 bài gần nhất, nét đứt = `target_x`, số bên phải = band dự đoán. Chưa có → "—". Link "Tất cả thống kê".
9. Mastery (F7).
10. Thẻ Ngữ pháp → `/ielts/grammar`.
11. **Bài thi gần đây:** 5 bài chấm mới nhất (tên, kỹ năng, band, ngày) + "Xem tất cả". Rỗng: "Chưa có bài thi nào — làm một đề thi thử để thấy band ở đây." + "Làm bài thi đầu tiên →".

- Không có: popup quảng cáo, mời bạn, chia sẻ, kể chuyện. Lỗi tải 1 khối → khối đó hiện "Không tải được · Thử lại", khối khác vẫn hiện.

## F9 — Thông báo + nhắc học

- **Chuông ở header** (thêm vào khung S1): số chưa đọc; popover 10 thông báo mới nhất (icon, tiêu đề, mô tả, thời gian tương đối, chấm = chưa đọc), "Đánh dấu đã đọc", "Xem tất cả".
- **`/notifications`:** 100 thông báo gần nhất, "N chưa đọc", "Đánh dấu tất cả đã đọc", link "Cấu hình nhắc" → `/settings`. Rỗng: "Chưa có thông báo".
- **Loại** (`notifications.kind`), mỗi loại tối đa 1 lần/ngày (kiểm tra trước khi ghi):

| `kind` | Khi | Nội dung |
| --- | --- | --- |
| `plan_reminder` | Tới `reminder_time`, kế hoạch hôm nay chưa xong | "Hôm nay còn N việc (~M phút)" |
| `streak_risk` | Từ 22:00, chuỗi ≥ 1, hôm nay chưa có hoạt động | "Còn X phút để giữ chuỗi N ngày" |
| `vocab_due` | Lần mở app đầu tiên trong ngày, có ≥ 1 từ đến hạn | "Có N từ đang chờ ôn" |
| `daily_goal` | Xong mọi việc bắt buộc | "Xong kế hoạch hôm nay!" |
| `milestone_passed` / `milestone_extended` | Sau kiểm tra mốc | Band đạt / mốc kéo dài 4 tuần |

- Giờ tính theo `user_settings.timezone`. `paused_until ≥ hôm nay` hoặc ngày nghỉ → không gửi `plan_reminder`, `streak_risk`.
- **Trình duyệt:** đăng ký service worker `/sw.js`. Bấm "Bật nhắc học" → `Notification.requestPermission()`; được phép và `profiles.browser_notify = true` → mỗi thông báo trên còn gọi `registration.showNotification(title, { body, data: { link } })`; bấm → mở / focus tab tới `link`.
- Không có máy chủ đẩy: tab app đang mở chạy kiểm tra mỗi 60 giây (`checkReminders()`) và khi mở app. Tab đóng → không nhắc (ghi rõ dưới công tắc trong Cài đặt).
- Cài đặt (mục Học tập & nhắc nhở) thêm công tắc "Thông báo trên trình duyệt" + trạng thái quyền (Đã cho phép / Bị chặn — hướng dẫn mở lại trong Chrome).

## F10 — Thống kê `/ielts/stats`

- Bộ lọc: Tuần · Tháng (mặc định) · 3 tháng · 6 tháng · Tất cả. 1 trang, các khối:
  1. **Hoạt động:** số ngày hoạt động trong khoảng (ngày có ≥ 1 `xp_events`), 7 chấm T2–CN tuần này, heatmap 12 tuần (mức 0 · 1–2 · 3–5 · ≥ 6 sự kiện/ngày).
  2. **Band hiện tại:** band dự đoán tổng + R/L/W/S, thanh tới mục tiêu.
  3. **Band theo thời gian:** biểu đồ đường 4 kỹ năng, mỗi điểm 1 bài chấm; nét đứt mục tiêu.
  4. **Độ chính xác theo dạng câu** (Đọc, Nghe): bảng dạng → số câu, % đúng, giây TB/câu (= thời gian bài / số câu); xếp % đúng tăng dần; dạng < 5 câu làm mờ.
  5. **Viết / Nói:** điểm TB 4 tiêu chí trong khoảng, số bài.
  6. **Giờ học / tuần so với kế hoạch:** cột = phút việc `done` / tuần, vạch = phút việc bắt buộc.
  7. **Từ vựng:** từ đã lưu · Retention (% lượt ôn không "Again") · đến hạn hôm nay · xu hướng Nhận diện / Vận dụng · phân bố CEFR · nguồn từ.
- Kết quả đầu vào **không** tính ở mọi khối. Khối rỗng: "Chưa có bài trong khoảng này". Không AI.

## Dữ liệu

Migration `web/supabase/migrations/<ts>_plan.sql`; RLS `user_id = auth.uid()`.

| Bảng / cột | Cột chính |
| --- | --- |
| `plans` | `user_id`, `week_index` (1…), `week_start date` (thứ Hai), `tier` (`pre \| foundation \| format \| precision`), `milestone` 1–4, `focus_skill` (`r\|l\|w\|s`), `is_extension bool`; unique (`user_id`, `week_start`) |
| `plan_items` | `plan_id`, `user_id`, `day date`, `kind` (`vocab_review · vocab_new · grammar · grammar_check · error_log · reading · listening · writing_t1 · writing_t2 · speaking · shadowing · pronunciation · dictation · rewrite · weekly_check · milestone_check · warmup`), `skill null`, `question_type null`, `ref_type null`, `ref_id uuid null`, `title`, `minutes`, `optional bool`, `makeup bool`, `position`, `status` (`pending · done · skipped`), `done_at null` |
| `mastery` | `user_id`, `group` (`wt2 · wt1 · sp2`), `task_type`, `band numeric(2,1)`, `passes` 0–2, `mastered_at null`; unique (`user_id`, `group`, `task_type`, `band`) |
| `profiles` (thêm) | `plan_start_date date null`, `milestone_ext int[] default '{0,0,0,0}'`, `browser_notify bool default true` |
| `question_groups` (thêm) | `diag_level text null` check `easy · medium · hard` (null = không thuộc kho đầu vào) |
| `writing_submissions`, `speaking_submissions` (S4, thêm) | `origin text default 'practice'` check `practice · exam · diagnostic · milestone · tool` |

- Dùng lại: `attempts` (`mode = 'diagnostic'`), `attempt_answers`, `error_log`, `feedback`, `srs_cards`, `review_logs`, `collocations`, `xp_events`, `streaks`, `notifications`.
- Seed: ≥ 2 testlet mỗi mức × kỹ năng (≥ 12 nhóm); 1 đề Task 2 + 1 bộ Nói đầu vào; mẹo theo tầng (4 × 3 câu).

## Không làm ở sprint này

- TOEIC: đầu vào, dashboard, lộ trình, thống kê (S7; `/toeic/*` vẫn "Sắp có"). "Nghỉ hôm nay" của TOEIC cũng ở S7.
- Bảng xếp hạng, mời bạn, chia sẻ kết quả, email, Google Calendar, máy chủ đẩy thông báo (push server).
- AI chọn việc hoặc giải thích "vì sao đổi trọng tâm": lộ trình chỉ dùng luật.
- Làm lại khảo sát S1, bước linh vật, bước thử lưu cụm từ.

## Bạn chuẩn bị

1. Chrome cho phép thông báo cho `localhost:3000`.
2. Seed S2 (đề R/L), S3 (từ vựng, ngữ pháp) đã nạp.

## Xong khi (DoD)

- [ ] `adaptive.test`: bắt đầu Vừa; p = 0.7 → lên, p = 0.4 → xuống, 0.5 → giữ; ở Khó p = 1 → giữ Khó; ví dụ Đọc ở F2 → R = 6.5; R 6.5 + L 5.0 → tổng 6.0 (5.75 → 6.0).
- [ ] `band.test`: không có dữ liệu → 3.0 mọi kỹ năng; chỉ có đầu vào R 5.0 → r = 5.0, `source` = đầu vào; 6 bài R (4,5,5,6,6,7) → TB 5 bài gần nhất; bài `diagnostic` không vào TB 5 bài.
- [ ] `tier.test`: 3.0 → Tiền IELTS, 3.5 → Nền tảng, 4.5 → Định dạng, 5.5 → Định dạng, 6.0 → Chính xác.
- [ ] `milestones.test`: không ngày thi → tuần cuối mốc 17/39/52/65; `milestone_ext = {4,0,0,0}` → 21/43/56/69; ngày thi sau 30 tuần → 4 mốc tỉ lệ 4:5:3:3, tổng 30; target 6.0 → mốc 5.0, 6.0 (gộp).
- [ ] `generateWeek.test`: mỗi tầng × 7 ngày, B = 120 → tổng bắt buộc T2–T7 đúng 96–120 phút, CN 60–120; B = 60 → bắt buộc ≤ 60, thừa sang tuỳ chọn; `days_per_week = 5` → T7, T5 trống; khoảng cách W lớn nhất → `focus_skill = 'w'` và đúng 2 việc đổi sang W (tuần kéo dài: 3); mọi ngày ≥ 1 việc kể cả khi kho đề rỗng.
- [ ] `pickContent.test`: dạng câu 40% đúng (10 câu) được chọn trước dạng 80%; dạng chỉ 3 câu bị bỏ qua; bài làm trong 30 ngày không bị chọn lại khi còn bài khác.
- [ ] `mastery.test`: W dự đoán 5.0 → vòng Band 5.5; 2 bài Opinion 5.5 → thành thạo, dạng đang học = Discussion; đủ 5 dạng → vòng 6.0; bài 5.0 không tính.
- [ ] `completePlanItems`: nộp bài khớp `ref` → `done`; việc hôm qua chưa xong hiện "Làm bù" hôm nay, không tính vào x/y; sang tuần mới → `skipped`.
- [ ] Bấm thử: xong khảo sát → màn "Lộ trình đã sẵn sàng" → làm đầu vào 6 testlet → kết quả → "Cập nhật lộ trình" → `/ielts/plan` thấy tầng mới; tải lại giữa bài → làm lại từ đầu.
- [ ] Bấm thử: Dashboard có đủ 11 khối (khối 4 chỉ khi Tiền IELTS); kế hoạch hôm nay có "BẮT ĐẦU TỪ ĐÂY"; làm xong 1 bài → vòng x/y tăng; xong hết → thông báo "Xong kế hoạch hôm nay!".
- [ ] Bấm thử: `/ielts/plan` chạm ngày tới / ngày đã qua / CN hiện đúng 3 trạng thái; tạm dừng 1 ngày → "Đang tạm dừng".
- [ ] Bấm thử: cho phép thông báo, đặt giờ nhắc = 1 phút sau → thông báo trình duyệt hiện, bấm mở đúng trang; chuông +1; không lặp trong ngày.
- [ ] Bấm thử: `/ielts/stats` đổi bộ lọc đổi số liệu; tài khoản mới hiện trạng thái rỗng, không lỗi; bài đầu vào không xuất hiện.
- [ ] (Sau S4) Đầu vào Viết + Nói: nộp Viết → job `grade_writing` tạo ngay; ghi âm im lặng bị chặn; kết quả có 2 thẻ band.
- [ ] Ảnh chụp mọi màn mới (máy tính / điện thoại, sáng / tối); `npm test` và `npm run build` xanh.
