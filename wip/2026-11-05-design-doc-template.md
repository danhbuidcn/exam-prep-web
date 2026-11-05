# Mẫu thiết kế 8 mục (thử với F1 Từ vựng)

## Input

- Docs dài, nhiều chữ, thiếu luồng/màn hình/trạng thái/API. Bạn khó review.

## Plan

- [x] Viết mẫu 8 mục: mục tiêu · luồng (Mermaid) · màn hình · trạng thái · dữ liệu · API · trường hợp biên · xong khi. Kết quả: mẫu nằm trong F1.
- [x] Viết lại [F1-vocab-page.md](../docs/specs/sprint-3/F1-vocab-page.md) theo mẫu (bản cũ còn trong git). Kết quả: 2026-11-05.
- [x] Vòng 2 (2026-11-05): bỏ khung ký tự, rút gọn bảng tab, bỏ mục API (còn 7 mục), tạo [common-rules.md](../docs/specs/common-rules.md) (tốc độ, dùng lại code, i18n + code chỉ tiếng Anh, API do AI sinh).
- [x] Vòng 3 (2026-11-05): bạn chọn giữ mô tả gạch đầu dòng như cũ, chỉ vẽ lại luồng. F1 = bản cũ + sơ đồ Mermaid + link common-rules. Mẫu 7 mục bỏ.
- [ ] Bạn xem sơ đồ F1.
- [x] Sprint 3 F2–F8: thay khối "Luồng" bằng sơ đồ Mermaid, giữ nguyên mô tả (2026-11-05).
- [x] Sprint 1, 2, 4–8 (F-file + index): thay mọi khối "Luồng" bằng Mermaid, nhãn đặt trong dấu ngoặc kép (2026-11-05).
- [ ] Đề xuất thêm mẫu + giới hạn dòng vào CLAUDE.md (chờ duyệt).

- [x] Vòng 4 (2026-11-05): luồng tổng quá nhỏ → tách mỗi index thành nhiều sơ đồ nhỏ (≤ 8 nút, dọc), mọi `flowchart LR` đổi thành `TD`.

## Kết quả

- Mục API đã bỏ (AI sinh theo [common-rules.md](../docs/specs/common-rules.md)). Sơ đồ Mermaid chưa kiểm render.
