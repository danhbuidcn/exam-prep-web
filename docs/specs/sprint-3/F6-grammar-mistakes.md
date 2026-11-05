# F6 — Lỗi sai ngữ pháp

Thuộc: [Sprint 3](index.md). Route: `/{program}/grammar/mistakes`.

## Mục tiêu

- Luyện lại câu đã làm sai tới khi đúng.

## Logic

- Nguồn: câu sai ở bài học và Luyện tập tổng hợp.
- Luyện lại đúng → đánh dấu đã sửa, không hiện lại.
- Sai lại câu đã sửa ở bài học → hiện lại, tăng số lần sai.

## Luồng

```text
Lỗi sai → Luyện các câu này → màn luyện (F4) → "Bạn sửa đúng x/y câu — câu sửa đúng sẽ không xuất hiện lại"
```

## Mô tả

- "N câu vẫn còn sai" + "Luyện các câu này (N)".
- Nhóm theo chủ đề › bài, mỗi nhóm "Luyện n câu".
- Thẻ: dạng, đề, "Bạn trả lời", "Đáp án đúng", giải thích.
- Rỗng: "Chưa có lỗi sai nào".
