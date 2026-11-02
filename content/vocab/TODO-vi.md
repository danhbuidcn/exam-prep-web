# TODO: nghĩa tiếng Việt (`meaning_vi`) và chủ đề (`topic`)

Trong [a1-b1.jsonl](a1-b1.jsonl), hai trường `meaning_vi` và `topic` đang là `null` ở mọi dòng.

Sẽ làm ở bước sau, bằng AI (Gemini, xem `docs/specs/architecture/content.md`), không dịch tay:

1. Đọc `a1-b1.jsonl`, gửi theo lô (khoảng 50 từ/lô) gồm `word`, `pos`, `definition_en`, `example_en`.
2. Yêu cầu model trả JSON: `meaning_vi` (nghĩa ngắn, đúng từ loại, đúng nghĩa của câu ví dụ) và `topic`.
3. Lưu kết quả ra file mới (ví dụ `a1-b1.vi.jsonl`), không ghi đè dữ liệu gốc. Cache theo lô để chạy lại không tốn request.
4. Kiểm tra mẫu ngẫu nhiên khoảng 100 từ trước khi nhập vào DB.

Lưu ý:
- Free tier giới hạn request/ngày, nên chia lô và cho phép chạy nhiều ngày.
- Bản dịch do AI sinh ra có thể sai; đánh dấu nguồn `ai-generated` trong `sources`.
- Trường `topic` có thể lấy gợi ý từ cột chủ đề của CEFR-J (đang chưa đưa vào file này).
