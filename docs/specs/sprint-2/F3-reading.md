# F3 — Làm bài Reading

Thuộc: [Sprint 2](index.md). Route: `/ielts/reading/[id]` (tham số như F2).

## Mục tiêu

- Làm bài đọc giống thi thật. Giống [F2](F2-listening.md) ở đồng hồ, tô sáng, ghi chú, tra từ, cờ, thanh số câu theo phần, nộp, thoát, lưu tự động.

## Logic

- Đồng hồ: cả đề đếm ngược 60:00; luyện phần đếm lên, mục tiêu 20:00 / passage.
- **Giải thích câu (AI):** bôi 1 câu trong bài → **Giải thích** → job `explain_why` → câu viết lại dễ hơn + dịch VI. Cache theo câu. Trước S6: nút mờ, ghi "Sắp có". Tắt trong Chế độ thi.
- General Training: 3 phần; phần 1–2 có thể gồm 2–3 bài ngắn nối tiếp.

| Dạng câu | Cách nhập |
| --- | --- |
| True/False/Not Given · Yes/No/Not Given | 3 nút |
| Matching information | Lưới: hàng = câu, cột = đoạn A–H |
| Matching headings | Kéo tiêu đề i–x vào ô trên mỗi đoạn |
| Matching features · sentence endings | Mỗi câu 1 hàng nút chữ cái |
| Multiple choice | Chọn 1 trong A–D |
| Completion · short answer · diagram | Như Listening |

## Luồng

```mermaid
flowchart TD
  A(["Vào bài"]) --> B["Đọc trái · trả lời phải"] --> C["Gắn cờ câu cần xem lại"] --> D["Nộp"] --> E["Kết quả · F5"]
```

## Mô tả

- Header: Passage 1 · 2 · 3 + "Câu a–b".
- ≥ 1024px: 2 cột (bài đọc | câu hỏi). Dưới 1024px: 2 tab **Bài đọc / Câu hỏi**.
- Bài đọc: "READING PASSAGE N", tiêu đề, các đoạn có nhãn A, B, C…
- Bôi chữ trong bài → thanh nổi **Tô sáng** · **Giải thích**.
- Chú thích đáy: ○ Đã trả lời · ▬ Tô sáng · ● Đã gắn cờ.
