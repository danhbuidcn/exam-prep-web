# Đồng bộ nút thoát "‹ Danh sách" + đổi icon cài đặt riêng của màn

Trạng thái: ✅ xong, chưa commit/deploy · Tạo: 2026-11-11 17:00

## Input
- Owner (2026-11-11): nút "✕ Thoát" (màn Viết) đổi giống "‹ Danh sách" (màn Chính tả). Đồng bộ mọi màn làm bài.
- Owner chọn: chữ "Danh sách" ở mọi màn, kể cả màn không quay về danh sách (Impromptu → Dashboard, Ôn từ → trang Từ vựng).
- Icon ⚙ cài đặt riêng của màn (Chính tả, Impromptu, ôn tập Từ vựng) đổi sang icon khác, khỏi trùng ⚙ Cài đặt tài khoản.

## Plan
- [x] 1. Mockup demo S4: mọi nút thoát màn làm bài → icon `chevl` + "Danh sách" (`s3.js` Ôn từ, Luyện ngữ pháp, Tìm lỗ hổng; `s4.js` Viết; `s4speak.js` Nói ×2; `s4more.js` Impromptu ×2).
- [x] 2. Mockup: thêm icon `sliders` (thanh trượt chỉnh) vào `icons.js`, thay `gear` ở Chính tả, Impromptu, ôn tập Từ vựng. Giữ ⚙ ở Cài đặt tài khoản.
- [x] 3. Code web: `ChevronLeft` + "Danh sách" ở taker Đọc/Nghe/thi thử, Ôn từ, Luyện ngữ pháp, Tìm lỗ hổng (sửa chữ trong i18n). `today-strip.tsx` ⚙ → `SlidersHorizontal`.
- [x] 4. Sửa [design-system.md](../docs/specs/design-system.md) dòng "Khung màn làm bài" + [screens.md](../docs/specs/sprint-4/design/screens.md) nếu nhắc "Thoát"/⚙.
- [x] 5. Kiểm tra: typecheck + test web; chụp lại ảnh các màn Viết/Nói/Impromptu bị đổi.

## Kết quả
- 2026-11-11 17:15 · Bước 1: demo S4 — 8 nút thoát thành `‹ Danh sách` ([s3.js](../docs/specs/sprint-4/design/demo/js/s3.js) ×3, [s4.js](../docs/specs/sprint-4/design/demo/js/s4.js), [s4speak.js](../docs/specs/sprint-4/design/demo/js/s4speak.js) ×2, [s4more.js](../docs/specs/sprint-4/design/demo/js/s4more.js) ×2). Hộp xác nhận "Lưu nháp và thoát?" giữ chữ "Thoát".
- Bước 2: thêm icon `sliders` vào [icons.js](../docs/specs/sprint-4/design/demo/js/icons.js); thay ⚙ ở Chính tả, Impromptu, ôn tập Từ vựng. ⚙ còn ở menu Cài đặt app. Nút Lọc Thư viện từ trước gọi `sliders` nhưng thiếu icon → giờ hiện đúng.
- Bước 3: code web — 5 màn (Đọc/Nghe/thi thử, Ôn từ, Luyện ngữ pháp, Tìm lỗ hổng, Chính tả) cùng `ChevronLeft` + "Danh sách"/"List", cùng cỡ chữ `font-medium`, `gap-1`. [today-strip.tsx](../apps/web/src/components/vocab/today-strip.tsx) ⚙ → `SlidersHorizontal`.
- Bước 4: sửa [design-system.md](../docs/specs/design-system.md) dòng "Khung màn làm bài", [screens.md](../docs/specs/sprint-4/design/screens.md) màn 12, 29, 55.
- 2026-11-11 17:30 · Bước 5: `tsc --noEmit` 0 lỗi, `vitest run` 59/59 qua. Chụp lại 168 ảnh (28 màn Viết/Nói/Impromptu × 3 máy × sáng/tối) vào [screenshots/](../docs/specs/sprint-4/design/screenshots/), 0 lỗi trang. Xem tay thanh trên Viết, Chính tả, Impromptu: đúng `‹ Danh sách` + icon thanh trượt.
