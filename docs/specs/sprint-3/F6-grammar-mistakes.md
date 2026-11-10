# F6 — Lỗi sai ngữ pháp

Thuộc: [Sprint 3](index.md). Route: `/{program}/grammar/mistakes`.

## Mục tiêu

- Luyện lại câu đã làm sai tới khi đúng.

## Logic

- Nguồn: câu sai ở bài học và Luyện tập tổng hợp.
- Luyện lại đúng → đánh dấu đã sửa, không hiện lại.
- Sai lại câu đã sửa ở bài học → hiện lại, tăng số lần sai.

## Luồng

```mermaid
flowchart TD
  A(["Lỗi sai"]) --> B["Luyện các câu này"] --> C["Màn luyện · F4"]
  C --> D{"Kết quả"}
  D -->|Đúng| E["Đánh dấu đã sửa, không hiện lại"]
  D -->|Sai| F["Giữ lại"]
  E --> G["Tổng kết x/y"]
  F --> G
  A -.->|Không có lỗi| R["Chưa có lỗi sai nào"]
```

## Mô tả

- "N câu vẫn còn sai" + "Luyện các câu này (N)".
- Nhóm theo chủ đề › bài, mỗi nhóm "Luyện n câu".
- Thẻ: dạng, đề, "Bạn trả lời", "Đáp án đúng", giải thích.
- Danh sách: hiện 30 câu, nút "Xem thêm 30" cuối danh sách ([Xem thêm](../sprint-2/design/components.md#xem-thêm)).
- Rỗng: "Chưa có lỗi sai nào".
