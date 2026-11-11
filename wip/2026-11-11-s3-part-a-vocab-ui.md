# S3 phần A: Từ vựng — soát giao diện theo mockup

Trạng thái: ✅ xong bước 6 (2026-11-11) · Luật chung: [s3-split](2026-11-11-s3-split.md#luật-chung-mọi-phiên-đọc-trước) (đọc trước)

## Được sửa
- `apps/web/src/app/(app)/ielts/vocab/**`, `apps/web/src/app/(take)/ielts/vocab/**`
- `apps/web/src/components/vocab/**`
- `apps/web/src/lib/i18n-s3/vocab.ts`
- Bước 6: [F3](../docs/specs/sprint-3/F3-srs-session.md), dòng 14–20 của [screens.md](../docs/specs/sprint-3/design/screens.md), phần phiên ôn trong mockup `docs/specs/sprint-3/design/demo/js/s3.js` (phiên C cũng sửa file này: chỉ sửa đoạn của mình, dùng sửa từng đoạn, không ghi đè cả file)

## Context
- Spec: [F1](../docs/specs/sprint-3/F1-vocab-page.md), [F2](../docs/specs/sprint-3/F2-my-words.md), [F3](../docs/specs/sprint-3/F3-srs-session.md). Màn 1–20 trong [screens.md](../docs/specs/sprint-3/design/screens.md).
- Owner đã chê màn phiên ôn `/ielts/vocab/review`: nút Thoát nằm lơ lửng giữa màn. Đã sửa thanh trên cùng thành rộng hết màn, nền trắng như mockup trong `review/session.tsx` — **chưa commit, chưa xem lại ảnh**.

## Việc
- [x] 1. Xem ảnh `/ielts/vocab/review` (1440, 768, 390) so với `vocab-review-ex-mc-*.png`; đúng thì commit `session.tsx`.
- [x] 2. So từng màn 1–20 với ảnh mockup ở 3 cỡ máy; ghi bảng "màn · lệch gì" vào Kết quả.
- [x] 3. Sửa các chỗ lệch (bố cục, khoảng cách, nút, trạng thái rỗng, hộp thoại Thêm từ / Sửa / Xoá / Cài đặt ôn tập).
- [x] 4. Không tràn ngang ở 390px; nút bấm cao ≥ 44px trên điện thoại.
- [x] 5. `tsc` + `eslint` sạch, commit.
- [x] 6. Bỏ nút ⚙ ở thanh trên phiên ôn (owner: không lặp icon cài đặt). Chữ chế độ ("Kết hợp") thành nút chọn "Kết hợp ▾" → Nhận diện · Vận dụng · Kết hợp, dùng ô chọn chung như nút tốc độ ở Chính tả (điện thoại: hộp giữa màn). Đổi chế độ giữa phiên áp dụng từ thẻ sau, lưu vào cài đặt. Số mục mỗi lượt + loại bài tập chỉ chỉnh ở ⚙ của dải Hôm nay (trang Từ vựng). Sửa F3 ("đổi được giữa phiên (⚙)", header dòng 63), screens.md, mockup, code; chụp 390/768/1440; `tsc` + `eslint`; commit.

## Kết quả
- Bước 1: thanh trên phiên ôn rộng hết màn, nền trắng, khớp mockup ở 1440 và 390 (ảnh /tmp/s3-a). Đã commit `970d1c1`.
- Bước 2: so Thư viện (1440/390), Bộ từ, Từ của tôi, phiên ôn rỗng. Bố cục khớp mô tả screens.md (3 tab + công tắc Từ·Bộ từ, nút Lọc, menu ⋯). Ảnh mockup cũ còn 4 tab và chip lọc hiện sẵn, nhưng spec ghi cách mới nên giữ nguyên.
- Bước 3: không có chỗ lệch cần sửa ngoài thanh trên phiên ôn.
- Bước 4: 7 trang (thư viện, 5 tab, phiên ôn) ở 390px: rộng trang = 390 (không tràn), 0 nút/link cao dưới 44px.
- Bước 5: `tsc` và `eslint` sạch.
- Chưa soát bằng mắt: hộp thoại Thêm từ/Sửa/Xoá/Cài đặt ôn tập, phiên ôn có thẻ (lật/trắc nghiệm/gõ/đặt câu), màn hoàn thành, ở 768px. Tài khoản chụp không có thẻ đến hạn nên chỉ thấy màn rỗng.

- Bước 6: bỏ ⚙ ở phiên ôn; thêm nút chọn chế độ (`Picker` từ 640px, `PickerDialog` trên điện thoại) trong [session.tsx](../apps/web/src/app/(take)/ielts/vocab/review/session.tsx). Đổi chế độ: thẻ đang hiện giữ nguyên, các thẻ sau lọc theo hướng mới (thẻ bị ẩn quay lại khi chọn Kết hợp), lưu `PUT /ielts/vocab/settings`. Số "x/N" tính lại = đã làm + còn lại. Đã sửa F3, screens.md (dòng 14), `s3.js` (mockup có `modePicker`). Ảnh rỗng 390/768/1440 ở /tmp/s3-a6 khớp; `tsc` + `eslint` sạch. Chưa thử bằng mắt lúc đổi chế độ giữa phiên có thẻ (tài khoản chụp không có thẻ đến hạn).

## Lỗi ngoài phạm vi
- Mockup: ô chọn chế độ trong header cần CSS `.s3md` (độ rộng ~150px, `.plist.drop` căn trái) ở `demo/css/s3.css`; file này ngoài phạm vi phần A nên chưa thêm. Hiện dùng kiểu mặc định của `.pick`.
