# F7 — Chính tả

Thuộc: [Sprint 3](index.md). Route: `/{program}/dictation`, `/<id>?mode=full|blanks`.

## Mục tiêu

- Nghe từng câu rồi gõ lại: chép cả câu hoặc điền từ khoá.

## Logic

- **Chép câu:** mỗi từ 1 ô, dấu câu hiện sẵn.
- **Điền từ:** câu hiện sẵn, chỉ trống 2–5 từ khoá.
- **Chấm:** so từng vị trí; không phân biệt hoa/thường; bỏ dấu câu; nhận biến thể (`10` = `ten`). Sửa rồi chấm lại được; điểm tính lần đầu.
- **Gợi ý:** hiện chữ đầu ô đang chọn; mỗi lần trừ 15% XP câu đó.
- XP câu = `round(10 × tỉ lệ từ đúng × max(0, 1 − 0,15 × số gợi ý))`.
- Không bấm giờ. Thoát giữa chừng → lưu câu đang làm.
- TOEIC (S7): Part 1–2 chép câu, Part 3–4 điền từ.

## Luồng

```mermaid
flowchart TD
  A(["Danh sách"]) --> B["Chọn bài + chế độ"] --> C["Nghe câu"] --> D["Gõ"]
  D --> E["Chấm · Enter"] --> F["Xem câu đúng + dịch"]
  E -.->|Sửa rồi chấm lại| D
  D -.->|Gợi ý · trừ 15% XP| D
  F --> G{"Còn câu?"}
  G -->|Còn| C
  G -->|Hết| H(["Tổng kết"])
  C -.->|Lỗi audio| R["Thử lại"]
```

## Mô tả

- **Danh sách:** lọc cấp A1 · A2 · B1 và chủ đề. Thẻ bài: tên, cấp, số câu, thời lượng, chế độ, "x/n câu", điểm lần trước, Bắt đầu / Tiếp tục. [phân trang chung](../sprint-2/design/components.md#phân-trang).
- **Màn làm:** "← Danh sách" · tên bài · "Câu n/N" · chọn chế độ. Trình phát: Phát/Dừng, nghe lại, tốc độ 0.5–1.5×.
- Ô đúng xanh, sai đỏ + đáp án dưới ô. "Đã điền x/y từ". Gợi ý: "còn ~85% XP".
- Phím: Space = ô sau · Alt+K = phát/dừng (Ctrl+Space hay bị bộ gõ tiếng Việt chiếm) · Enter = Chấm · Shift+Enter = nghe lại.
- **Tổng kết:** độ chính xác, số gợi ý, XP, từ sai + "Lưu từ sai vào Từ của tôi", "Làm lại", "Bài tiếp".
- Lỗi audio → "Không phát được âm thanh" + "Thử lại"; vẫn xem được câu.
