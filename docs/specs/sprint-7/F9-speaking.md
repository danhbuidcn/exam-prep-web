# F9 — Nói TOEIC (Q1–11)

Thuộc: [Sprint 7](index.md). Route: `/toeic/speaking`, `/toeic/speaking/<promptSet>?type=q1_2|q3_4|q5_7|q8_10|q11`.

## Mục tiêu

- Luyện từng dạng câu Nói hoặc thi cả bài, đúng nhịp giờ thi thật.

## Logic

| Câu | Dạng | Chuẩn bị | Nói | Thang |
| --- | --- | --- | --- | --- |
| Q1–2 | Đọc to đoạn văn | 45 giây | 45 giây | 0–3 |
| Q3–4 | Mô tả tranh | 45 giây | 30 giây | 0–3 |
| Q5–7 | Trả lời câu hỏi | 3 giây | 15 · 15 · 30 giây | 0–3 |
| Q8–10 | Trả lời theo thông tin (lịch, thực đơn…) | đọc 45 giây, mỗi câu 3 giây | 15 · 15 · 30 giây | 0–3 |
| Q11 | Nêu ý kiến | 45 giây | 60 giây | 0–5 |

- Luồng giọng nói như [speech.md](../architecture/speech.md): im lặng / < 5 từ → không chấm ("Câu trả lời quá ngắn để chấm").
- Q1–2: tính tại máy % từ đọc khớp đoạn văn (như shadowing S6), gửi kèm AI.
- Không có micro → "Cần quyền micro để ghi âm" + hướng dẫn. Whisper không chạy → bài lưu "chờ nhận giọng".
- 1 lần nộp 1 nhóm (vd Q5–7) = 1 job `toeic_grade_speaking`. Thi cả bài = 1 job cho 11 câu.
- Tổng 0–200 khi đủ 11 câu. Chấm xong → +50 XP (`toeic_speaking`).
- **Thi cả bài Nói & Viết** (từ F6): Nói 11 câu tự chuyển → Viết 60 phút (Q1–5 8' → Q6 10' → Q7 10' → Q8 30', hết giờ tự sang). 2 job. Kết quả: Nói /200, Viết /200, tổng /400.

## Luồng

```mermaid
flowchart TD
  A(["Nhấn để bắt đầu"]) --> B["Đếm ngược chuẩn bị"] --> C["Tự ghi"] --> D{"Dừng"}
  D -->|Hết giờ tự dừng| E["Câu sau"]
  D -->|Dừng sớm| E
  E --> F{"Còn câu?"}
  F -->|Còn| B
  F -->|Hết| G["AI chấm"]
```

## Mô tả

- **Màn luyện:** thanh câu; tên dạng + "Chuẩn bị 45s · Nói 45s"; đoạn văn / ảnh / bảng; câu hỏi phát bằng audio (Q5–10); hướng dẫn EN + VI; micro "Nhấn để bắt đầu"; tab Mẹo · Phát âm khó (từ hay đọc sai + IPA).
- **Kết quả:** điểm từng câu; tổng 0–200 ("ước lượng"); tiêu chí Phát âm ("ước lượng từ transcript" khi không gửi audio) · Ngữ điệu & trôi chảy · Ngữ pháp · Từ vựng · Nội dung; lời nói tô từ độ tin thấp; câu trả lời gợi ý; nghe lại; Làm lại.
