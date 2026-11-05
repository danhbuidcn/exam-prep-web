# F1 — Thư viện Shadowing

Thuộc: [Sprint 6](index.md). Route: `/ielts/shadowing?kind=&level=&short=1&sort=`.

## Mục tiêu

- Tìm bài nghe vừa trình độ để nói theo; thêm bài của mình.

## Logic

| Loại | Nhãn | Nguồn |
| --- | --- | --- |
| `news` | Tin tức | VOA |
| `conversation` | Trò chuyện | VOA (Let's Learn English…) |
| `story` | Truyện | VOA (American Stories) |
| `lesson` | Bài giảng | VOA (Everyday Grammar…) |
| `pronunciation` | Phát âm | VOA |
| `speaking_mock` | Speaking mẫu | Bài mẫu Nói ([F7](F7-samples.md)) đọc bằng Kokoro |
| `user` | Bài của bạn | Người dùng tải lên |

- Tìm theo tên, không phân biệt hoa/thường, bỏ dấu.
- Bộ lọc giữ trên URL; quay lại từ trình phát vẫn đúng bộ lọc. Trình độ nhớ trên máy.
- **Thêm bài của bạn:** file mp3/m4a/webm/wav, ≤ 10 phút, ≤ 20 MB; tiêu đề; CEFR, transcript (không bắt buộc).
  - Lưu file → whisper lấy thời điểm từng từ → tách câu theo dấu câu (câu > 25 từ tách tiếp ở dấu phẩy).
  - Có transcript → dùng chữ của transcript, whisper chỉ để căn giờ.
  - Whisper không chạy → "Chưa xử lý được — kiểm tra whisper" + Thử lại.

## Luồng

```mermaid
flowchart TD
  A(["Lọc"]) --> B["Chọn bài"] --> P["Trình phát · F2"]
  C(["Bài của bạn"]) --> D["+ Thêm bài"] --> E["Tải file"] --> F["Đang xử lý · 1–2 phút"] --> P
```

## Mô tả

- "Shadowing": nghe từng câu, đọc theo, ghi âm chấm để nhận +10 XP mỗi câu.
- Ô tìm "Tìm bài theo tên…".
- Tab loại (có đếm): Tất cả · Tin tức · Trò chuyện · Truyện · Bài giảng · Phát âm · Speaking mẫu │ ♡ Đã lưu · Bài của bạn.
- Trình độ: Mọi trình độ · A1 … C2.
- Tab Tất cả: mỗi loại 1 hàng ngang (≤ 10 thẻ, "Xem tất cả ›"). Tab 1 loại: "≤ 5 phút", sắp xếp Mới nhất / Ngắn nhất / Trình độ; Speaking mẫu lọc thêm Part.
- Thẻ bài: ảnh, ♡, CEFR, `m:ss`, tiêu đề, "N câu · <chuyên mục>".
- Rỗng:
  - Đã lưu: "Chưa lưu bài nào — bấm tim ở góc một bài để luyện sau."
  - Lọc: "Chưa có bài khớp bộ lọc" + Bỏ lọc.
  - Bài của bạn: "Bạn chưa thêm bài nào. Tải tệp âm thanh tiếng Anh ≤ 10 phút để luyện."
