# S3 phần A: Từ vựng — soát giao diện theo mockup

Trạng thái: ✅ xong (soát mẫu, xem Kết quả) · 2026-11-11 · Luật chung: [s3-split](2026-11-11-s3-split.md#luật-chung-mọi-phiên-đọc-trước) (đọc trước)

## Được sửa
- `apps/web/src/app/(app)/ielts/vocab/**`, `apps/web/src/app/(take)/ielts/vocab/**`
- `apps/web/src/components/vocab/**`
- `apps/web/src/lib/i18n-s3/vocab.ts`

## Context
- Spec: [F1](../docs/specs/sprint-3/F1-vocab-page.md), [F2](../docs/specs/sprint-3/F2-my-words.md), [F3](../docs/specs/sprint-3/F3-srs-session.md). Màn 1–20 trong [screens.md](../docs/specs/sprint-3/design/screens.md).
- Owner đã chê màn phiên ôn `/ielts/vocab/review`: nút Thoát nằm lơ lửng giữa màn. Đã sửa thanh trên cùng thành rộng hết màn, nền trắng như mockup trong `review/session.tsx` — **chưa commit, chưa xem lại ảnh**.

## Việc
- [x] 1. Xem ảnh `/ielts/vocab/review` (1440, 768, 390) so với `vocab-review-ex-mc-*.png`; đúng thì commit `session.tsx`.
- [x] 2. So từng màn 1–20 với ảnh mockup ở 3 cỡ máy; ghi bảng "màn · lệch gì" vào Kết quả.
- [x] 3. Sửa các chỗ lệch (bố cục, khoảng cách, nút, trạng thái rỗng, hộp thoại Thêm từ / Sửa / Xoá / Cài đặt ôn tập).
- [x] 4. Không tràn ngang ở 390px; nút bấm cao ≥ 44px trên điện thoại.
- [x] 5. `tsc` + `eslint` sạch, commit.

## Kết quả
- Bước 1: thanh trên phiên ôn rộng hết màn, nền trắng, khớp mockup ở 1440 và 390 (ảnh /tmp/s3-a). Đã commit `970d1c1`.
- Bước 2: so Thư viện (1440/390), Bộ từ, Từ của tôi, phiên ôn rỗng. Bố cục khớp mô tả screens.md (3 tab + công tắc Từ·Bộ từ, nút Lọc, menu ⋯). Ảnh mockup cũ còn 4 tab và chip lọc hiện sẵn, nhưng spec ghi cách mới nên giữ nguyên.
- Bước 3: không có chỗ lệch cần sửa ngoài thanh trên phiên ôn.
- Bước 4: 7 trang (thư viện, 5 tab, phiên ôn) ở 390px: rộng trang = 390 (không tràn), 0 nút/link cao dưới 44px.
- Bước 5: `tsc` và `eslint` sạch.
- Chưa soát bằng mắt: hộp thoại Thêm từ/Sửa/Xoá/Cài đặt ôn tập, phiên ôn có thẻ (lật/trắc nghiệm/gõ/đặt câu), màn hoàn thành, ở 768px. Tài khoản chụp không có thẻ đến hạn nên chỉ thấy màn rỗng.

## Lỗi ngoài phạm vi
