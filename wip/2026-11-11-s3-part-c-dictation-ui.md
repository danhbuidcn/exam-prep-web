# S3 phần C: Chính tả — soát giao diện theo mockup

Trạng thái: ✅ xong (gồm bước 6) · 2026-11-11 16:05 · Luật chung: [s3-split](2026-11-11-s3-split.md#luật-chung-mọi-phiên-đọc-trước) (đọc trước)

## Được sửa
- `apps/web/src/app/(app)/ielts/dictation/**`, `apps/web/src/app/(take)/ielts/dictation/**`
- `apps/web/src/components/dictation/**`
- `apps/web/src/lib/i18n-s3/dictation.ts`
- Bước 6: [F7](../docs/specs/sprint-3/F7-dictation.md), dòng 32–34c của [screens.md](../docs/specs/sprint-3/design/screens.md), phần chính tả trong mockup `docs/specs/sprint-3/design/demo/js/s3.js` (phiên A cũng sửa file này: chỉ sửa đoạn của mình, dùng sửa từng đoạn, không ghi đè cả file)

## Context
- Spec: [F7](../docs/specs/sprint-3/F7-dictation.md). Màn 31–35 (cả 34b, 34c) trong [screens.md](../docs/specs/sprint-3/design/screens.md).
- Âm thanh: giọng đọc của trình duyệt (chưa có audio thật). Chrome chạy ẩn không có giọng → phải thấy được màn "Không phát được âm thanh" + Thử lại, vẫn làm bài được.

## Việc
- [x] 1. So màn 31–35 với ảnh mockup `dictation-*.png` ở 3 cỡ máy; ghi bảng "màn · lệch gì" vào Kết quả.
- [x] 2. Sửa các chỗ lệch (danh sách, trình phát, ô từ, ô chọn tốc độ, hộp Cài đặt, tổng kết).
- [x] 3. Thử tay bằng script nhỏ trong `/tmp`: gõ đủ 1 bài 8 câu, "six" = "6", Gợi ý, Sửa lại, phím tắt (Space, Enter, Ctrl, Alt+K), lưu từ sai.
- [x] 4. Không tràn ngang ở 390px; nút bấm cao ≥ 44px trên điện thoại.
- [x] 5. `tsc` + `eslint` sạch, commit.
- [x] 6. Bỏ nút ⚙ ở thanh trên màn làm bài (owner: không lặp icon cài đặt). Thanh phát thành `[▶ Phát] [↻ Nghe lại] … [🔁 Không ▾] [1× ▾]`: nút 🔁 hiện mức đang chọn (Không · 1 lần · 2 lần · 3 lần · Liên tục), bấm mở ô chọn chung như nút tốc độ (điện thoại: hộp giữa màn), dưới danh sách là "Nghỉ giữa các lần". Hộp Cài đặt cũ bỏ. Sửa F7 (dòng 36, 38), screens.md (34c), mockup, code; chụp 390/768/1440; `tsc` + `eslint`; commit.

## Kết quả
- Bước 1: danh sách (31) khớp mockup. Màn làm bài (32, 34, Cài đặt 34c) khớp ở 390px. Mockup dùng id `d1` không có thật → trang 404; phải dùng id bài thật. Không có lệch lớn về bố cục.
- Bước 2: chỉ sửa 2 nút ở khung lỗi âm thanh ("Thử lại", "Xem câu") cao 40 → 44px ([runner.tsx](../apps/web/src/components/dictation/runner.tsx)).
- Bước 3: script `/tmp/s3c/run.mjs`: Gợi ý điền chữ cái đầu, Sửa lại, Enter chấm, hộp Cài đặt mở đúng. Chrome ẩn không có giọng → hiện "Không phát được âm thanh" + Thử lại, vẫn làm được. Luồng đủ 8 câu, "six"="6", lưu từ sai đã có trong `e2e-s3.mjs` (phần D chạy). **Chưa tự kiểm:** ô chọn tốc độ (bị ẩn khi lỗi âm thanh), phím Alt+K/Ctrl (cần giọng đọc thật).
- Bước 4: không tràn ngang ở 390/1440; nút/ô trên 390px đều ≥ 44px.
- Bước 5: `tsc` + `eslint` sạch.
- Bước 6: bỏ ⚙ + hộp Cài đặt; thêm [replay-picker.tsx](../apps/web/src/components/dictation/replay-picker.tsx) ("🔁 Không ▾" + "Nghỉ giữa các lần" dưới danh sách; phía dưới 640px mở hộp giữa màn). Sửa F7, screens.md (34c, `dd=replay`), mockup `s3.js`, bỏ key `dictation.settings`. Thử bằng giọng đọc giả (`/tmp/s3c/run2.mjs`) ở 390 + 1440: chọn "2 lần" + "2 giây" lưu đúng vào localStorage, không còn nút ⚙, không tràn ngang, nút ≥ 44px trên 390. Ảnh: `/tmp/s3c/n390-replay2.png`, `n1440-replay.png`. `tsc` + `eslint` sạch. Chưa chụp 768 riêng (cùng nhánh bố cục với 1440). Chưa thử âm thanh thật lặp lại.

## Lỗi ngoài phạm vi
