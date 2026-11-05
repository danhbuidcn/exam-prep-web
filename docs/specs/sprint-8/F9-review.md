# F9 — Kiểm tra và duyệt

Thuộc: [Sprint 8](index.md).

## Mục tiêu

- Không nạp nội dung sai, sai format hay có bản quyền.

## Logic

**`check-seed`** (chạy trong CI và trước `load-seed`; lỗi → dừng, in file + dòng):

- Đúng schema (zod dùng chung với app).
- Reading: 3 bài, 2.150–2.750 từ, 40 câu. Listening: 4 × 10 câu. TOEIC: đúng số câu từng Part.
- Đoạn chứa đáp án có thật trong bài.
- Đáp án nằm trong lựa chọn; câu điền không quá giới hạn từ.
- Khoá không trùng; mọi bản ghi có `source` + `license`.
- Từ vựng: cấp CEFR hợp lệ, nghĩa VI không rỗng.

**Duyệt tay** (mỗi lô đọc 10%, tối thiểu 3 mục):

- [ ] Đúng format IELTS / TOEIC.
- [ ] Đáp án đúng, duy nhất; chỉ đúng chỗ trong bài.
- [ ] Độ dài, cấp CEFR đúng.
- [ ] Nghĩa VI đúng loại từ, đúng ngữ cảnh.
- [ ] Không chép từ sách / đề có bản quyền.
- [ ] Audio rõ, đúng người nói.

**Báo lỗi nội dung:** người học bấm "Báo lỗi" → `content_reports`. Cài đặt → Quản trị: danh sách (nội dung, lý do, ngày, mở / đã sửa). Sửa seed → nạp lại → đánh dấu đã sửa.

## Luồng

```mermaid
flowchart TD
  A(["Viết seed"]) --> B["check-seed"] --> C["Duyệt 10%"] --> D["load-seed"] --> E["Người học báo lỗi"] --> F["Sửa"] --> D
```
