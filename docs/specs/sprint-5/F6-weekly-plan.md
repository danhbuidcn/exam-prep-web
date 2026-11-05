# F6 — Lộ trình tuần + mốc 15 tháng

Thuộc: [Sprint 5](index.md). Route: `/ielts/plan`.

## Mục tiêu

- Lộ trình từng tuần tới band mục tiêu, tự đổi theo kỹ năng yếu. Chỉ dùng luật.

## Logic

### Mốc (`lib/plan/milestones.ts`)

| Mốc | Đích (mục tiêu 7.0) | Tuần |
| --- | --- | --- |
| 1 | 5.0 | 1–17 |
| 2 | 6.0 | 18–39 |
| 3 | 6.5 | 40–52 |
| 4 | 7.0 | 53–65 |

- Tuần 1 = tuần chứa ngày xong khảo sát (lưu `plan_start_date`, thứ Hai).
- Có ngày thi → tổng tuần = số tuần tới ngày thi (≥ 4), chia 4 : 5 : 3 : 3. 2 Chủ nhật trước ngày thi = thi thử đủ 4 kỹ năng.
- Mục tiêu khác 7.0 → mốc 4 = mục tiêu; mốc 1–3 không vượt mục tiêu; mốc trùng thì gộp.
- **Kiểm tra mốc:** CN tuần cuối mốc, 1 đề đủ 4 kỹ năng ở Chế độ thi. Band tổng ≥ đích → sang mốc sau.
- **Chưa đạt / không làm** → mốc +4 tuần, mốc sau lùi theo (`milestone_ext`). 4 tuần đó dồn vào kỹ năng thấp nhất (đổi 3 việc). Kéo dài lần 2 → gợi ý "Tăng phút/ngày, hạ mục tiêu hoặc dời ngày thi". Lùi quá ngày thi → cảnh báo, không ép.

### Mẫu tuần theo tầng (phút, B = 120, theo thứ tự ưu tiên)

| Tầng | Hằng ngày (T2–T7) | T2 · T4 · T6 | T3 · T5 | T7 | CN |
| --- | --- | --- | --- | --- | --- |
| Tiền IELTS | Ôn từ 15 · 10 từ mới 10 · Ngữ pháp A1–A2 25 · Shadowing 20 | Phát âm 15 · Nghe dễ 20 · Chính tả 15 | Đọc dễ 25 · Chính tả 15 · Nói P1 10 | như T3 | Lỗ hổng/Lỗi ngữ pháp 20 · 1 testlet Đọc + 1 Nghe 30 |
| Nền tảng | Ôn từ 15 · 10 từ mới 10 · Ngữ pháp 20 · Nói P1 + AI 10 | Nghe 1 section 30 · Viết Task 2 + AI 35 | Đọc 1 passage 30 · Shadowing 20 · Chính tả 15 | như T3 | Kiểm tra tuần 60 |
| Định dạng | Ôn từ 15 · Nói P1–3 + AI 15 · Collocation 10 | Viết Task 2 40 · Nghe 30 · Nhật ký lỗi 10 | Đọc 30 · Viết Task 1 30 · Ngữ pháp 20 | Đọc 30 · Nghe 30 · Shadowing 20 | Kiểm tra tuần 70 · Nhật ký lỗi 10 |
| Chính xác | Ôn từ 15 · Nói P1–3 + AI 20 | Viết Task 2 40 · Nghe 30 · Nâng cấp diễn đạt 15 | 2 passage tính giờ 40 · Viết Task 1 30 · Nhật ký lỗi 15 | Nghe 30 · Đọc 20 · Phát âm/Shadowing 20 · Nhật ký lỗi 15 | Kiểm tra tuần 70 |

- Mỗi ngày = cột "Hằng ngày" + cột của ngày đó. CN = Ôn từ + cột CN.
- **Kiểm tra tuần (CN):** tuần lẻ = 1 passage + 2 section; tuần chẵn = Viết Task 1 + 2 + Nói P1–3. Dùng đề chưa làm.
- Task 1: Academic = biểu đồ; General = thư.
- Tối đa 3 lượt AI / ngày.
- **Ngày nghỉ** (< 7 ngày/tuần): nghỉ lần lượt T7 → T5 → T3 → T6; giữ CN.

### Đổi việc theo điểm yếu (`generateWeek()`, thứ Hai hoặc khi bấm "Cập nhật lộ trình")

1. Kỹ năng trọng tâm = kỹ năng cách mục tiêu xa nhất; bằng nhau → ít bài chấm nhất → W, S, L, R.
2. Đổi 2 việc (ngoài "Hằng ngày") của kỹ năng gần mục tiêu nhất sang kỹ năng trọng tâm, cùng số phút. Tuần kéo dài mốc: 3 việc.
3. Dạng đề R/L: dạng % đúng thấp nhất trong 30 ngày (≥ 5 câu) → dạng nhiều lỗi nhất → dạng chưa luyện.
4. Dạng đề W/S: dạng đang học ở Mastery ([F7](F7-mastery.md)).
5. Chọn bài (`pickContent`): độ khó ≈ band dự đoán + 0.5; chưa làm trong 30 ngày; hết → bài làm lâu nhất.

- Đổi tầng chỉ áp dụng từ tuần sau, trừ khi bấm "Cập nhật lộ trình".
- Mở Dashboard / Lộ trình → `ensurePlan()` tạo tuần hiện tại nếu chưa có. Không chạy định kỳ.

## Luồng

```mermaid
flowchart TD
  A(["Thứ Hai / mở app"]) --> B["ensurePlan"] --> C["generateWeek"] --> D["Mỗi ngày"] --> E["Kế hoạch hôm nay · F5"]
  F(["CN cuối mốc"]) --> G["Đề 4 kỹ năng"] --> H{"Kết quả"}
  H -->|Đạt| I["Mốc sau"]
  H -->|Chưa đạt| J["+4 tuần"]
```

## Mô tả

1. **Banner:** "{N} tuần để đạt Band {mục tiêu}" · "{dự đoán} → {mục tiêu}" · "Mốc m: Band {đích} · Tuần w/{tổng}" + thanh %. Có ngày thi → "thi {ngày}".
2. **Tuần này:** 7 ô T2–CN, chấm màu kỹ năng, hôm nay đậm, ngày nghỉ xám.
3. **Ngày chọn:**
   - Hôm nay: khối [F5](F5-today-plan.md).
   - Ngày tới: "Xem trước — bài cụ thể chốt khi đến ngày, theo kết quả mới nhất."
   - Ngày đã qua còn việc: "Đã bỏ lỡ N việc — làm bù bất kỳ lúc nào, không bị phạt."
   - CN: "Kiểm tra Chủ nhật — đo cả tuần bằng đề chưa làm".
4. **{N} tuần của bạn** (thu gọn): 4 tầng ("Bạn đang ở đây"), 4 mốc + ngày (kéo dài ghi "+4 tuần"), cảnh báo khả thi, thẻ từng tuần.
