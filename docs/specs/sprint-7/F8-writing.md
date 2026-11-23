# F8 — Viết TOEIC (Q1–8)

Thuộc: [Sprint 7](index.md). Route: `/toeic/writing`, `/toeic/writing/<promptSet>?type=q1_5|q6_7|q8`.

## Mục tiêu

- Luyện từng dạng câu Viết hoặc thi cả bài, AI chấm theo thang ETS.

## Logic

| Câu | Dạng | Thời gian | Thang | Yêu cầu |
| --- | --- | --- | --- | --- |
| Q1–5 | Viết câu theo tranh | 8 phút / 5 câu | 0–3 | 1 câu dùng đủ 2 từ bắt buộc; 1–40 từ |
| Q6–7 | Trả lời email | 10 phút / email | 0–4 | Làm đủ việc email yêu cầu |
| Q8 | Luận nêu ý kiến | 30 phút | 0–5 | ≥ 300 từ (khuyến nghị) |

- Không chấm khi: Q1–5 < 5 ký tự · Q6–7 < 30 từ · Q8 < 150 từ.
- Q8 150–299 từ → "Dưới 300 từ, điểm có thể thấp", vẫn nộp được.
- Q1–5 thiếu từ bắt buộc → "Câu chưa có từ 'X'", vẫn nộp được.
- 1 lần nộp (5 câu Q1–5, hoặc 1 email, hoặc 1 luận) = 1 job `toeic_grade_writing`. Thi cả bài = 1 job cho 8 câu.
- Server kẹp điểm trong thang. Tổng 0–200 chỉ khi đủ 8 câu ([scoring.md](../design/toeic-scoring.md)).
- Lưu trước, chấm sau. Hết lượt → "Bài đã lưu, sẽ được chấm khi có lượt (ngày mai)". 5 lần lỗi → "Chấm lỗi" + Chấm lại.
- Chấm xong → +50 XP (`toeic_writing`).

## Luồng

```mermaid
flowchart TD
  A(["Hub"]) --> B{"Chọn"} --> C["Viết"] --> D["Nộp"] --> E["AI chấm"] --> F["Kết quả"]
  B -.->|Luyện theo dạng câu / Thi cả bài| C
```

## Mô tả

- **Màn luyện:** thanh số câu; ảnh / email / đề; "Từ bắt buộc"; hướng dẫn EN + tóm tắt VI; ô viết có đếm từ (tắt gợi ý chính tả trình duyệt); đồng hồ gợi ý (hết giờ chỉ báo); Nộp bài; tab Mẹo · Cấu trúc · Câu mẫu; Báo lỗi nội dung; ← Đổi dạng bài.
- **Kết quả:** điểm từng câu; "Điểm tổng 0–200 chỉ tính khi làm đủ 8 câu"; +50 XP; thời gian; "Phân tích chi tiết (không cộng vào điểm tổng)": Ngữ pháp · Từ vựng · Mạch ý · Đáp ứng đề (/5); nhận xét; lỗi gạch chân (chạm → cách sửa + lý do); Phiên bản gợi ý; Làm lại; "Đánh giá có hữu ích không?".
