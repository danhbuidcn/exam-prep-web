# Mockup thật (6): sửa lỗi Critical/Major từ review chéo

Nhánh: mockup/real
Phụ thuộc: 2026-11-23-mockup-real-verify.md

## Input
Owner (2026-11-23): lên plan hết cho worker, trạng thái chờ trên panel :4401. Quyết định cũ: lỗi Critical/Important sửa trước khi làm tiếp ([decisions](../docs/decisions.md)).

## Context
Đầu vào: [docs/reviews/2026-11-23-mockup-real-review.md](../docs/reviews/2026-11-23-mockup-real-review.md) do plan verify viết. Verify đã tự sửa vài lỗi Critical/Major; phần còn lại làm ở đây. Không có file review hoặc không còn lỗi → ghi "không có gì để sửa" vào Kết quả và tick hết.

## Plan
- [ ] Đọc review, lập danh sách Critical/Major còn mở (bỏ cái verify đã sửa); ghi vào Kết quả
- [ ] Sửa từng lỗi, mỗi lỗi 1 commit; lỗi thuộc dữ liệu thì sửa script sinh trong `tools/build-demo-data.mjs`, không sửa tay `data/*.js`
- [ ] Chạy lại `tools/mockup-shots.mjs` (0 tràn ngang, 0 lỗi console), các `tools/demo-flow-*.mjs`, `tools/check-doc-links.mjs`, `tools/check-tokens.sh`: tất cả xanh
- [ ] Cập nhật review: mỗi lỗi ghi "đã sửa" + commit; Minor để lại
## Kết quả
