# Đồng bộ các màn làm bài theo mẫu màn Chính tả (mockup S4)

Trạng thái: ✅ mockup xong, chờ owner xem (owner `ok` 2026-11-11 15:45) · Tạo: 2026-11-11 15:40

## Plan

### Input
- Owner (2026-11-11): giao diện các màn làm bài chưa đồng bộ. Lấy màn Chính tả trong [demo S4](../docs/specs/sprint-4/design/demo/index.html) (`#/ielts/dictation/d1`) làm mẫu (owner đã sửa, xem [dictation-keys-hint](2026-11-11-dictation-keys-hint.md)), làm các màn khác tương tự.
- Ví dụ `#/ielts/writing/w1`: nút Thoát và 2 tab Task 1 / Task 2 cần thiết kế lại, có thể để chung hàng với Nộp bài.
- Ngôn ngữ VI → chữ giao diện hiện tiếng Việt (vd. "WRITING" → "Viết", "min 150 · 20m" → "≥ 150 từ · 20 phút").

### Output
- Mockup demo S4: mọi màn làm bài cùng 1 khung. Ảnh chụp 3 cỡ máy, sáng/tối.
- Spec + screens.md ghi khung chung. Code web làm sau, theo phần riêng (xem bước cuối).

### Context — khung chung (lấy từ màn Chính tả)
1. **Thanh trên, 1 hàng duy nhất:** `[‹ Danh sách | ✕ Thoát] [tên bài]` … `[⚙ popover cài đặt, chỉ khi có]` `[nút chọn phần/chế độ]` `[đồng hồ]` `[nút chính: Nộp bài / Hoàn thành]`. Không còn hàng tab thứ 2.
2. **Thanh chuyển câu** (hàng 2, chỉ màn có nhiều câu đi lại được): `Câu x/N  ‹ 1 2 … N ›`, câu hiện tại tô màu, câu đã làm có dấu.
3. **Nội dung:** thẻ giữa màn; nút hành động cuối thẻ, bên phải (`out` + `pri`).
4. **Phím tắt:** mỗi phím 1 dòng, `<kbd>` có khung (ẩn trên điện thoại).
5. **Cài đặt riêng của màn** (tốc độ, tự phát lại…) nằm trong popover ⚙. Không lặp nút giao diện chung (sáng/tối đã có ở Cài đặt app).
6. **Chữ:** VI → tiếng Việt. Giữ tiếng Anh: đề thi, câu hỏi, tên quen của IELTS (Task 1, Part 1), tên phương pháp (Impromptu, Shadowing) — theo [decisions.md](../docs/decisions.md) 2026-10-31.

| Màn (demo S4) | Hiện tại | Đổi thành |
| --- | --- | --- |
| Viết `#/ielts/writing/w1` | ✕ Thoát · "WRITING" · hàng 2 tab "Task 1 · min 150 · 20m" | 1 hàng: `✕ Thoát · Viết` … `[Task 1 · Task 2]` (nút chọn như Chép câu/Điền từ) `⏱ 58:12` `[Nộp bài]`. Tab hiện "Task 1", dòng phụ "≥ 150 từ · 20 phút" chuyển xuống đầu cột đề |
| Nói `#/ielts/speaking/s1` | "SPEAKING" + Part 1/2/3 viền đậm, "1 / 6 câu" lẻ ở cột phải | `✕ Thoát · Nói` … `[Part 1 · 2 · 3]` `[Hoàn thành]`; hàng 2 `Câu 1/6` (chỉ xem, không nhảy câu như thi thật) |
| Impromptu `#/ielts/impromptu/run` | "IMPROMPTU" · Lịch sử · nút trăng · ⚙ | `‹ Thoát · Impromptu` … `[⚙ popover]` `[Lịch sử]`; bỏ nút trăng |
| Ôn từ `#/ielts/vocab/review` | ✕ Thoát · "Kết hợp ▾" · x/N | Giữ; "x/N" chuyển sang hàng 2 dạng thanh tiến độ (không nhảy câu) |
| Luyện ngữ pháp `.../practice` | ✕ Thoát · tên bài · 1/20 | Giữ thanh trên; hàng 2 `Câu x/20 ‹ 1…20 ›` (nhảy về câu đã làm để xem lại) |
| Tìm lỗ hổng `#/ielts/grammar/check/run` | ✕ Thoát · dải 4 tầng | Giữ; dải tầng thành hàng 2 cùng kiểu thanh chuyển câu (chỉ xem) |
| Đọc / Nghe / Chế độ thi (S2) | ở demo S2, chưa có trong demo S4 | Hỏi owner (xem Cần bạn) |

### Plan
- [x] 1. Tách khung chung trong demo S4 (`js/s3.js` hàm `sentNav`, `setPop` → dùng chung cho `s4*.js`), CSS chung `.s2th`, `.s3snav`.
- [x] 2. Viết: 1 hàng thanh trên + chọn Task chung hàng Nộp bài; chữ VI (`js/s4*.js`).
- [x] 3. Nói: thanh trên + hàng `Câu x/N`; chữ VI.
- [x] 4. Impromptu: bỏ nút trăng, ⚙ thành popover; chữ VI.
- [x] 5. Ôn từ, Luyện ngữ pháp, Tìm lỗ hổng: thêm hàng 2 theo bảng.
- [x] 6. Soát chữ tiếng Anh còn sót ở mọi màn làm bài khi ngôn ngữ VI.
- [x] 7. Chụp ảnh 390/768/1440 sáng/tối vào `docs/specs/sprint-4/design/screenshots/`, sửa [screens.md](../docs/specs/sprint-4/design/screens.md) + ghi khung chung vào [design-system.md](../docs/specs/design-system.md).
- [ ] 8. Owner xem mockup → chia code web thành phần riêng theo màn (Chính tả, Ôn từ, Ngữ pháp, Đọc/Nghe) như [s3-split](2026-11-11-s3-split.md).

## Kết quả
- 2026-11-11 16:20 · Bước 1–5: demo S4 — thanh trên 1 hàng (`s2th s3th s4th`) cho Viết ([s4.js](../docs/specs/sprint-4/design/demo/js/s4.js)), Nói ([s4speak.js](../docs/specs/sprint-4/design/demo/js/s4speak.js)), Impromptu ([s4more.js](../docs/specs/sprint-4/design/demo/js/s4more.js)), Ôn từ + Luyện ngữ pháp ([s3.js](../docs/specs/sprint-4/design/demo/js/s3.js)); CSS cuối [s4.css](../docs/specs/sprint-4/design/demo/css/s4.css).
  - Viết: `[Task 1 · Task 2]` cùng hàng đồng hồ + Nộp bài; "Tối thiểu N từ · M phút" dưới tiêu đề đề.
  - Nói: `[Part 1 · 2 · 3]` + Hoàn thành; hàng 2 dãy số câu (chỉ xem). Part 2 (thẻ đề) không có hàng 2.
  - Impromptu: bỏ nút sáng/tối. ⚙ vẫn mở hộp Cài đặt có sẵn (nhiều mục), không đổi thành ô nổi.
  - Ôn từ: bỏ ⚙, chế độ thành ô chọn "Kết hợp ▾"; hàng 2 thanh tiến độ. Luyện ngữ pháp: hàng 2 `Câu x/20 ‹ 1…20 ›`, chỉ nhảy về câu đã làm. Tìm lỗ hổng: giữ (đã có dải tầng ở hàng 2).
- Bước 6: không còn nhãn tiếng Anh trên màn làm bài. Giữ: "Writing Task 1/2" (tiêu đề đề thi), Task/Part. Ngoài phạm vi còn: "SPEAKING · BAND" (kết quả Nói), tab "Writing & Speaking" (Nhận xét & lỗi).
- Bước 7: chụp lại 150 ảnh (25 màn Viết/Nói/Impromptu × 3 máy × sáng/tối), 0 lỗi trang. Ghi khung chung vào [design-system.md](../docs/specs/design-system.md) (dòng "Khung màn làm bài") + [screens.md](../docs/specs/sprint-4/design/screens.md) màn 12, 29, 55.
- Có từ trước, chưa sửa: màn Viết trên điện thoại, cột đề bị ép thấp (cuộn trong ô nhỏ) — bản cũ cũng vậy.
- Chưa làm: màn Đọc / Nghe / Chế độ thi (demo S2) — chờ owner trả lời. Chưa commit.
