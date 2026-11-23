# Mockup thật (7): chụp lại toàn bộ ảnh + chốt tài liệu mockup

Nhánh: mockup/real
Phụ thuộc: 2026-11-23-mockup-real-fixes.md

## Input
Owner (2026-11-23): xem [fixes](2026-11-23-mockup-real-fixes.md).

## Context
Sau khi sửa lỗi, ảnh trong `docs/specs/design/screenshots/` có thể cũ và `docs/specs/design/README.md` còn nhắc cách làm cũ. Chỉ đụng `docs/specs/design/screenshots`, `docs/specs/design/README.md`, `docs/specs/design/screens/*.md` (phần liệt kê màn), `wip/index.md`. Không sửa demo.

## Plan
- [ ] `tools/mockup-shots.mjs` chụp lại mọi màn × 3 cỡ × sáng/tối vào `docs/specs/design/screenshots/` (tổng dung lượng ghi vào Kết quả; nếu > 150 MB chỉ giữ ảnh điện thoại + máy tính, bỏ tablet-tối, ghi lý do)
- [ ] `docs/specs/design/README.md`: viết lại ngắn, đúng thực tế (1 demo duy nhất, dữ liệu thật ở `data/`, `engine.js`, cách chạy `tools/build-demo-data.mjs`, `demo-flow-*`, `mockup-shots`), fact-only
- [ ] Mỗi `screens/<phân hệ>.md` có bảng route → mô tả 1 dòng, khớp `EP.screens` (script so khớp, in màn thiếu/thừa)
- [ ] `wip/index.md`: dòng "Mockup chạy như app thật" → "✅ xong, chờ owner xem" + số màn, số nhóm từ, số đề (lấy từ dữ liệu thật)
- [ ] Commit từng bước, chỉ tiêu đề
## Kết quả
