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

- **Danh sách:** lọc cấp A1 · A2 · B1 và chủ đề. Thẻ bài: tên, cấp, số câu, thời lượng, chế độ, "x/n câu", điểm lần trước, Bắt đầu / Tiếp tục. Hiện hết 30 bài, không phân trang.
- **Màn làm:** "← Danh sách" · tên bài · "Câu n/N" · chọn chế độ. Trình phát: Phát/Dừng, nghe lại, nút tự phát lại "🔁 Không ▾", nút tốc độ "1× ▾" (5 mức). Không có nút ⚙.
- **Tốc độ:** danh sách 5 mức 0.5 · 0.75 · 1 · 1.25 · 1.5×, mức đang chọn tô màu. Áp dụng cho mọi câu của bài đang làm; mở bài khác → về 1×. Chỉ giữ ở giao diện, không lưu DB.
- **Tự phát lại:** nút "🔁 Không ▾" hiện mức đang chọn (Không · 1 lần · 2 lần · 3 lần · Liên tục; mặc định Không). Bấm mở ô chọn chung như nút tốc độ (điện thoại: hộp thoại giữa màn); dưới danh sách là "Nghỉ giữa các lần" (0.5 · 1 · 2 · 3 giây; mặc định 0.5; mờ khi Tự phát lại = Không). Phát xong câu → tự phát lại theo cài đặt; gõ vào ô hoặc bấm Dừng → ngừng. Lưu ở trình duyệt, không lưu DB.
- Ô đúng xanh, sai đỏ + đáp án dưới ô. "Đã điền x/y từ". Nút "Gợi ý".
- Phím: Space = ô sau · Alt+K = phát/dừng (Ctrl+Space hay bị bộ gõ tiếng Việt chiếm) · Enter = Chấm · Ctrl (bấm rồi thả, không kèm phím khác) = nghe lại.
- **Tổng kết:** độ chính xác, số gợi ý, XP, từ sai + "Lưu từ sai vào Từ của tôi", "Làm lại", "Bài tiếp".
- Lỗi audio → "Không phát được âm thanh" + "Thử lại"; vẫn xem được câu (câu đó 0 XP).
- Audio: mỗi câu 1 file MP3 sinh bằng Kokoro (`scripts/gen-dictation-audio.sh`), lưu bucket `audio` của project Nội dung. Trình duyệt không nhận chữ của câu trước khi chấm (chỉ nhận độ dài ô); gợi ý do server đếm; câu đã xem ở lượt khác trong cùng ngày (UTC) không cộng XP. Lý do: [C1](../../../wip/2026-11-11-auto-c1-server-audio.md).
