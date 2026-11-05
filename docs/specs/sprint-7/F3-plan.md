# F3 — Lộ trình tuần + kế hoạch hôm nay

Thuộc: [Sprint 7](index.md). Route: `/toeic/plan`. Dùng chung `lib/plan/` (S5), `program = 'toeic'`; chỉ đổi chặng và mẫu tuần.

## Mục tiêu

- Mỗi tuần dồn vào Part yếu nhất; mỗi ngày vừa đủ phút. Chỉ dùng luật.

## Logic

### Chặng

| Chặng | Điểm | Mức câu |
| --- | --- | --- |
| Nền tảng | < 450 | A2 |
| Vững | 450–649 | B1 |
| Nâng cao | 650–799 | B2 |
| Đỉnh | ≥ 800 | B2 |

- Chưa có điểm → theo trình độ khảo sát: < 400 / Không chắc → Nền tảng · 400–700 → Vững · > 700 → Nâng cao.

### Số tuần, khả thi

- Số tuần = tuần lịch (T2–CN) từ tuần này tới tuần thi, tính cả 2 đầu. Vd hôm nay 2026-10-31: thi 2026-11-30 → 6 tuần; thi 2027-01-29 → 14 tuần. Không có ngày thi → khối 8 tuần, hết thì sinh khối mới.
- Giờ cần = (mục tiêu − điểm hiện tại) × 1,0 … 1,5. Giờ có = ngày học còn lại × phút/ngày ÷ 60.
- Có < cận dưới → "Cần khoảng A–B giờ, bạn có khoảng C giờ. Nên lùi ngày thi hoặc tăng thời gian học."
- Điểm hiện tại = dự đoán; chưa có → 250 / 550 / 750 theo trình độ.

### % đúng theo Part

- 14 ngày gần nhất, bỏ lượt ôn lại.
- Nhãn: < 45% "≈ Nền tảng" · 45–64% "≈ Vững" · 65–79% "≈ Nâng cao" · ≥ 80% "≈ Đỉnh".

### Mẫu tuần (Nghe & Đọc)

- **Part trọng tâm** = Part % đúng thấp nhất ("Phần xa mục tiêu nhất — tuần này tập trung vào đây"). Part chưa đủ 5 câu được chọn trước (theo thứ tự 1 → 7).
- **Part giữ nhịp** = thấp thứ 2 ("Giữ nhịp — không tăng độ khó").
- **1 thi thử / tuần** vào ngày học cuối: ≥ 120 phút/ngày → đề full (200 câu, 120 phút); < 120 → chỉ Nghe (45') tuần này, chỉ Đọc (75') tuần sau.
- Ngày khác luân phiên "Nghe dẫn" / "Đọc dẫn". Bắt đầu từ T2. Chọn lại trọng tâm mỗi T2.
- **Nói & Viết:** luân phiên Nói / Viết, dạng câu điểm thấp nhất làm trọng tâm, 1 bài thi cả bài / tuần. **Cả hai:** 2 ngày Nghe & Đọc : 1 ngày Nói & Viết.

### Kế hoạch hôm nay (tổng ≤ phút/ngày; vượt → bỏ BỔ TRỢ từ cuối)

| Khối | Việc | Khi |
| --- | --- | --- |
| BẮT ĐẦU TỪ ĐÂY | Part trọng tâm (≈ ½ thời gian) · Part giữ nhịp · hoặc thi thử | Luôn có |
| ÔN LẠI | "Làm lại Phần X — không tính điểm mới" | Hôm qua có câu sai |
| BỔ TRỢ | "Chép chính tả · Part N" | Lượt gần nhất sai ở Part 1–4 |
| BỔ TRỢ | "Ôn từ vựng SRS — từ câu bạn sai" | Có thẻ từ câu sai đến hạn |
| BỔ TRỢ | "Ôn N từ" | Có thẻ đến hạn |

- Lượt ôn lại: không XP, không tính vào % đúng và điểm dự đoán.
- **Nghỉ hôm nay:** tối đa 1 ngày / tuần, giữ chuỗi, việc dồn sang ngày học sau. Lần 2 → mờ, "Đã nghỉ 1 ngày tuần này".

## Luồng

```mermaid
flowchart TD
  A(["Thứ Hai"]) --> B["Chọn Part trọng tâm + giữ nhịp"]
  B --> C["Mỗi ngày"] --> D["BẮT ĐẦU TỪ ĐÂY"] --> E["ÔN LẠI"] --> F["BỔ TRỢ"]
  F --> G["Cuối tuần · thi thử"]
```

## Mô tả

- Thẻ đầu: "KẾ HOẠCH CỦA <TÊN> — N tuần tới 750+", "còn N ngày đến kỳ thi", "Trọng tâm: Nghe", phạm vi + đổi, Nghe x/495, Đọc x/495, "Tuần n / N" + thanh %.
- "TUẦN NÀY · TỪNG NGÀY": 7 ô; chạm 1 ngày → trọng tâm, % xong, việc + Bắt đầu, Nghỉ hôm nay.
- Phải: "KỲ THI TOEIC — N ngày · <ngày>"; cảnh báo khả thi.
- "Lộ trình N tuần": 4 chặng, "BẠN Ở ĐÂY"; tuần này: Part trọng tâm + 1 mẹo, Part giữ nhịp, thi thử.
