# Code Từ vựng F9 (học theo nhóm) theo mockup đã chốt

Phụ thuộc: 2026-11-19-vocab-format-v2.md

## Input
Owner (2026-11-19): mockup ok; "muốn sớm có sản phẩm nhất". Owner muốn học từ có giải thích như Oxford, theo nhóm, không phải "từ : nghĩa".

## Context
- Spec: [F9](../docs/specs/sprint-3/F9-word-groups.md), [F1](../docs/specs/sprint-3/F1-vocab-page.md) (phần còn hiệu lực). Mockup: [demo chung](../docs/specs/design/demo/index.html) màn S3 Từ vựng (26 màn, danh sách ở [s3-vocab.md](../docs/specs/design/screens/s3-vocab.md)), code mẫu `docs/specs/design/demo/js/screens/s3-vocab.js` + `css/s3-vocab.css`.
- Trang chủ Từ vựng vừa chốt 2026-11-19: 2 cột như Lộ trình, khối Hôm nay (Ôn N từ → Học nhóm mới), lọc loại dạng viên, Sắp có thu gọn, cột phải Lịch ôn · Tiến độ · Từ của tôi ([wip](2026-11-19-vocab-home-focus.md)).
- Dữ liệu: định dạng v2 + migration + seed từ việc phụ thuộc; 10 nhóm lô thử v2 để test. Nội dung đầy đủ do 4 worker khác viết song song — giao diện đọc từ DB, không nhúng dữ liệu.
- Code hiện có: `apps/web/src/app/(app)/ielts/vocab/page.tsx`, `apps/web/src/lib/i18n-s3/vocab.ts`, `apps/web/src/app/(app)/ielts/s3-actions.ts`, ôn SRS cũ (S3).
- Từ Đường học: `/ielts/vocab/review?kind=new|review&from=road&node=…` (kind=new = phiên học nhóm tiếp theo); xong → nút "Về Lộ trình". Worker F11 chạy song song, chỉ dựa vào link này.

## Plan
- [ ] Đọc spec, mockup, code S3 hiện có; ghi chỗ cần chốt (tự chốt theo mockup, ghi ngắn ở đây)
- [ ] core + API `/api/v1`: danh sách nhóm (lọc loại, chia cấp, Sắp có), nhóm tiếp theo, phiên học nhóm (các bước hook → … → done), ghi kết quả + đưa từ vào ôn (thẻ Nhận diện + Vận dụng), ôn bằng câu ngữ cảnh, tổng quan gốc, mục từ đầy đủ (có test)
- [ ] Web: trang Từ vựng 4 tab, tổng quan gốc, phiên học nhóm (sơ đồ 5 loại, đọc đoạn văn, thẻ từ, phân biệt, 5 bài luyện, viết câu, xong nhóm), ôn ngữ cảnh, mục từ, Từ của tôi, Thư viện; trạng thái tải/lỗi/rỗng; 390/768/1440 × sáng/tối giống mockup
- [ ] `from=road`: xong phiên → quay về đường
- [ ] e2e + ảnh chụp; `npm test`, `tsc`, e2e xanh; tự review, sửa Critical/Important

## Kết quả
