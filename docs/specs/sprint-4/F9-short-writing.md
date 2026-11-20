# F9 — Viết ngắn (Viết câu, Viết đoạn)

Thuộc: [Sprint 4](index.md). Route: `/ielts/writing/short?mode=sentence|paragraph`. Mở từ Đường học ([F11](../sprint-5/F11-road.md#nội-dung-theo-tầng), việc `writing_sentence`, `writing_paragraph`). Mockup: [s4-write-speak.md#F9](../design/screens/s4-write-speak.md#f9--viết-ngắn-s4-short-writing-2026-11-20).

## Mục tiêu

- Tầng Nền tảng viết từ câu → đoạn trước khi viết đủ bài Task 1/2 (theo [nghiên cứu 0 → 7.0](../sprint-5/research/ielts-0-to-7-roadmaps.md)).
- AI nhận xét **từng câu**: lỗi ngữ pháp, câu tốt hơn, 1 dòng vì sao.

## Đề

| Chế độ | Chặng | Đề | Nộp được khi |
| --- | --- | --- | --- |
| `sentence` | 3–7 | Viết 3 câu dùng ngữ pháp của chặng về 1 chủ đề gần (vd: 3 câu quá khứ đơn về cuối tuần trước) | ≥ 3 câu, mỗi câu ≥ 5 từ |
| `paragraph` | 8–12 | 1 đoạn 80–120 từ: câu chủ đề, 2–3 ý hỗ trợ có ví dụ, câu kết, dùng ngữ pháp của chặng | ≥ 80 từ; > 120 từ báo "Hơi dài", vẫn nộp được |

- Đề sinh theo chủ đề ngữ pháp của chặng ([F11 Ngữ pháp Nền tảng](../sprint-5/F11-road.md#nội-dung-theo-tầng)) + chủ đề từ vựng của chặng.
- Danh sách yêu cầu bên đề: yêu cầu đếm được (số câu, số từ) tự ✓ khi gõ; yêu cầu còn lại ghi "AI kiểm tra".

## Màn

- Khung làm bài như [F2](F2-writing.md): đề bên trái, ô viết bên phải (< 768: đề trên, ô viết dưới). Không đồng hồ.
- Chân ô viết: "x từ · y/3 câu" (câu) hoặc "x / 80–120 từ" (đoạn), "Cần thêm …", tự lưu như F2.
- Nút "Nộp bài" tắt tới khi đủ điều kiện nộp.
- `from=road`: nút thoát "‹ Lộ trình" (F11 Quay về đường).

## Trạng thái

| Trạng thái | Hiển thị |
| --- | --- |
| Trống | đề + yêu cầu, ô viết trống, Nộp tắt |
| Đang gõ | đếm từ/câu, yêu cầu đếm được ✓ dần |
| Đang chấm | "AI đang chấm từng câu…" + khung tải + bài đã nộp |
| Kết quả | điểm /10 + 1 câu tóm tắt + chip (số câu/từ, số lỗi); đoạn: thẻ **Cấu trúc đoạn** (câu chủ đề, ý hỗ trợ, câu kết, ngữ pháp chặng: ✓/✗); **Nhận xét từng câu** |
| Hết lượt AI | "Hết lượt AI hôm nay"; bài đã lưu, chấm khi có lượt mới, nhận xét vào [Nhận xét](F8-feedback-list.md) + thông báo |
| Lỗi chấm | như [F3](F3-writing-result.md): "Chấm lại" |

- Nhận xét 1 câu: câu gốc, chỗ sai gạch (đỏ) + chữ sửa (xanh) ngay sau; "Câu tốt hơn" (chỉ khi có cách viết hay hơn); 1 dòng vì sao (tiếng Việt). Câu đúng: dấu ✓ + 1 dòng nhận xét.
- Điểm /10, không band (Nền tảng chưa chấm band).
- Cuối kết quả: dòng Đường học "Bước N · x/y mục" (F11) + "Về Lộ trình" · "Viết lại".

## Logic

- Nộp = xong mục trên đường (cả khi hết lượt AI).
- 1 lần chấm = 1 lượt AI (tối đa 3 lượt/ngày theo [F6](../sprint-5/F6-weekly-plan.md)).
- AI trả JSON: `{ score, summary, structure?[{ part, ok, note }], sentences[{ text, fixes[{ from, to }], better?, why }] }`; `fixes.from` phải có trong `text`, không có → bỏ fix đó.
- Lỗi lặp gom vào Nhật ký lỗi như [F8](F8-feedback-list.md).

## Không làm

- Đồng hồ, chấm band, bài mẫu, Viết lại từng câu kiểu [F6](F6-rewrite.md).
