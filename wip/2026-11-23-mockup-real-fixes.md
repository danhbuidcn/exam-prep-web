# Mockup thật (6): sửa lỗi Critical/Major từ review chéo

Nhánh: mockup/real
Phụ thuộc: 2026-11-23-mockup-real-verify.md

## Input
Owner (2026-11-23): lên plan hết cho worker, trạng thái chờ trên panel :4401. Quyết định cũ: lỗi Critical/Important sửa trước khi làm tiếp ([decisions](../docs/decisions.md)).

## Context
Đầu vào: [docs/reviews/2026-11-23-mockup-real-review.md](../docs/reviews/2026-11-23-mockup-real-review.md) do plan verify viết. Verify đã tự sửa vài lỗi Critical/Major; phần còn lại làm ở đây. Không có file review hoặc không còn lỗi → ghi "không có gì để sửa" vào Kết quả và tick hết.

## Plan
- [x] Đọc review, lập danh sách Critical/Major còn mở (bỏ cái verify đã sửa); ghi vào Kết quả
- [x] Sửa từng lỗi, mỗi lỗi 1 commit; lỗi thuộc dữ liệu thì sửa script sinh trong `tools/build-demo-data.mjs`, không sửa tay `data/*.js`
- [x] Chạy lại `tools/mockup-shots.mjs` (0 tràn ngang, 0 lỗi console), các `tools/demo-flow-*.mjs`, `tools/check-doc-links.mjs`, `tools/check-tokens.sh`: tất cả xanh
- [x] Cập nhật review: mỗi lỗi ghi "đã sửa" + commit; Minor để lại
## Kết quả

Không có gì để sửa: review (`docs/reviews/2026-11-23-mockup-real-review.md`) ghi 0 lỗi Critical, 0 Major; 7 lỗi Minor (M1–M7) để lại theo luật plan.

- Không đổi mã nên không có commit sửa lỗi; `mockup-shots` (2862 ảnh) đã xanh ở plan verify và không chạy lại để tiết kiệm máy dùng chung.
- Đã chạy lại: `check-doc-links` OK (1854 link), `check-tokens` OK, `demo-data-check` OK.
- Còn lại: Minor M1–M7 (vùng bấm < 44 px, chữ kỹ thuật ở màn Ôn, nút "Bắt đầu ôn" khi 0 từ, FAB che ô tìm, tên lưu 2 chỗ, audio Nghe, band General < 12 điểm).
