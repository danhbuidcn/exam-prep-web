# F6 — Nâng cấp cách diễn đạt

Thuộc: [Sprint 4](index.md). Khối cuối trang kết quả F3, F5.

## Mục tiêu

- Người học tự sửa câu sai, AI kiểm tra đã sửa đúng chưa.

## Logic

- Mỗi câu có lỗi = 1 thẻ. Mặc định hiện 3 thẻ, "Hiện hết". Thẻ có nhiều lỗi nhất: "Bắt đầu từ đây".
- **Kiểm tra câu của tôi** (Ctrl+Enter) → job `rewrite_check` → mỗi lỗi "✓ Đã sửa" / "Chưa sửa".
- **Xem đáp án** → hiện câu mẫu + cách sửa; không gọi AI, không XP.
- Hết lượt AI → khoá Kiểm tra ("Hết lượt AI hôm nay"); Xem đáp án vẫn dùng được.
- Thẻ chưa sửa xong → hiện lại ở bài chấm sau cùng kỹ năng (tối đa 3 thẻ cũ).

| XP | Khi |
| --- | --- |
| +20 `writing_submit` / `speaking_submit` | Mỗi lần nộp bài; tính chuỗi ngày |
| +10 `rewrite_fixed` | Thẻ sửa hết lỗi bằng gõ, lần đầu |
| +20 `rewrite_spoken` | Thẻ sửa hết lỗi bằng nói, lần đầu |

## Luồng

```mermaid
flowchart TD
  A(["Thẻ lỗi"]) --> B{"Cách sửa"}
  B -->|Viết lại| C["Kiểm tra"]
  B -->|Nói lại cả câu| C
  C --> D["Đã sửa x/y"] --> E{"Đúng hết?"}
  E -->|Chưa| F["Thử lại / xem câu mẫu"] -.-> B
```

## Mô tả

- **Thẻ lỗi câu:** "Bạn đã viết/nói" + tiêu chí; câu gốc; "N lỗi trong câu này"; ô viết lại; Nói có thêm "Nói lại cả câu" (≤ 45 giây → whisper → điền vào ô).
- Kết quả: "Đã sửa x/y"; nhãn Đã sửa / Một phần / Chưa sửa; 1 câu nhận xét; "Bản nâng cấp mẫu" + "Cụm nên giữ" (lưu được); Thử lại.
- **Thẻ từ vựng:** cụm yếu → bản nâng cấp + lưu; "Biến nó thành của bạn — viết 1 câu dùng <cụm>"; Kiểm tra / Bỏ qua.
