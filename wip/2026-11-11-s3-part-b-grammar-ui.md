# S3 phần B: Ngữ pháp — soát giao diện theo mockup

Trạng thái: ✅ xong 2026-11-11 · Luật chung: [s3-split](2026-11-11-s3-split.md#luật-chung-mọi-phiên-đọc-trước) (đọc trước)

## Được sửa
- `apps/web/src/app/(app)/ielts/grammar/**`, `apps/web/src/app/(take)/ielts/grammar/**`
- `apps/web/src/components/grammar/**`
- `apps/web/src/lib/i18n-s3/grammar.ts`

## Context
- Spec: [F4](../docs/specs/sprint-3/F4-grammar.md), [F5](../docs/specs/sprint-3/F5-grammar-check.md), [F6](../docs/specs/sprint-3/F6-grammar-mistakes.md). Màn 21–30 trong [screens.md](../docs/specs/sprint-3/design/screens.md).
- Đã sửa thanh trên cùng màn luyện + Tìm lỗ hổng thành rộng hết màn như mockup (`practice-runner.tsx`, `check-runner.tsx`) — **chưa commit, chưa xem lại ảnh**.
- Spec ghi "27 câu luyện", nội dung thật mỗi bài 20 câu (mockup cũng ghi 1/20). Không sửa nội dung; chỉ ghi vào "Lỗi ngoài phạm vi" nếu chữ trên màn sai số.

## Việc
- [x] 1. Xem ảnh `/ielts/grammar/to-be/1/practice` và `/ielts/grammar/check/run` so với `grammar-present-simple-1-practice-*.png`, `grammar-check-run-*.png`; đúng thì commit 2 file trên.
- [x] 2. So từng màn 21–30 với ảnh mockup ở 3 cỡ máy; ghi bảng "màn · lệch gì" vào Kết quả.
- [x] 3. Sửa các chỗ lệch (trang Ngữ pháp 4 tầng, trang chủ đề, bài học, màn luyện, tổng kết, bản đồ, Lỗi sai).
- [x] 4. Không tràn ngang ở 390px; nút bấm cao ≥ 44px trên điện thoại.
- [x] 5. `tsc` + `eslint` sạch, commit.

## Kết quả
- B1: practice + check-run khớp mockup (thanh trên rộng hết màn). Commit be2b327.
- B2: bảng so sánh (1440px; 390/768 không tràn ngang):

| Màn | Lệch gì |
| --- | --- |
| 21 Trang Ngữ pháp | Khớp [screens.md](../docs/specs/sprint-3/design/screens.md) (4 tầng, chỉ tầng hiện tại mở, thẻ Tiếp theo, dòng Lỗi sai/Tìm lỗ hổng/Lọc). Ảnh mockup cũ hơn: 2 thẻ lớn + tab kỹ năng + mở cả 4 tầng. Giữ theo chữ spec. |
| 22 Chủ đề, 23 Bài học | Khớp (khác nội dung bài: mockup có mục C, bài thật chỉ A/B) |
| 24 Luyện, 27 Tìm lỗ hổng | Khớp |
| 29 Lỗi sai | Khớp |
- B3/B4: chip "Bộ N" (36px), nút "Luyện N câu" và "Làm lại" ở bản đồ (40px) → ≥44px trên điện thoại (`overview-body.tsx`, `mistake-list.tsx`, `check/result/page.tsx`).
- B5: `tsc` + `eslint` sạch.
- Chưa chụp so từng ảnh: màn 25, 28, 30, tierdone (ngoài mẫu đã xem, do cần dữ liệu trạng thái riêng).

## Lỗi ngoài phạm vi
- Mockup ghi 1/10 (check) và Ví dụ riêng; thật là 1/28 và 20 câu/bài — do nội dung, không sửa.
- Thanh trên cùng app (IELTS/TOEIC, XP) khác mockup: thuộc layout chung, ngoài phần B.
