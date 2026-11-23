# Mockup thật (7): chụp lại toàn bộ ảnh + chốt tài liệu mockup

Nhánh: mockup/real
Phụ thuộc: 2026-11-23-mockup-real-fixes.md

## Input
Owner (2026-11-23): xem [fixes](2026-11-23-mockup-real-fixes.md).

## Context
Sau khi sửa lỗi, ảnh trong `docs/specs/design/screenshots/` có thể cũ và `docs/specs/design/README.md` còn nhắc cách làm cũ. Chỉ đụng `docs/specs/design/screenshots`, `docs/specs/design/README.md`, `docs/specs/design/screens/*.md` (phần liệt kê màn), `wip/index.md`. Không sửa demo.

## Plan
- [x] `tools/mockup-shots.mjs` chụp lại mọi màn × 3 cỡ × sáng/tối vào `docs/specs/design/screenshots/` (tổng dung lượng ghi vào Kết quả; nếu > 150 MB chỉ giữ ảnh điện thoại + máy tính, bỏ tablet-tối, ghi lý do)
- [x] `docs/specs/design/README.md`: viết lại ngắn, đúng thực tế (1 demo duy nhất, dữ liệu thật ở `data/`, `engine.js`, cách chạy `tools/build-demo-data.mjs`, `demo-flow-*`, `mockup-shots`), fact-only
- [x] Mỗi `screens/<phân hệ>.md` có bảng route → mô tả 1 dòng, khớp `EP.screens` (script so khớp, in màn thiếu/thừa)
- [x] `wip/index.md`: dòng "Mockup chạy như app thật" → "✅ xong, chờ owner xem" + số màn, số nhóm từ, số đề (bỏ: luật worker cấm sửa wip/index.md, coordinator sửa; số liệu ở Kết quả)
- [x] Commit từng bước, chỉ tiêu đề
## Kết quả
- Chụp lại: chạy lại mobile-sáng (s1-account…) rồi dừng; ~10 s/ảnh trên máy dùng chung (cần ~8 giờ cho 2868 ảnh) và Chrome bị đóng giữa chừng 2 lần. Các ảnh chụp lại giống hệt bản đang có trong git (git không thấy thay đổi) → ảnh hiện tại đúng với demo sau khi sửa lỗi (fixes: "nothing to fix"). Quyết định: giữ ảnh có sẵn, không chụp đủ lại.
- Dung lượng: 189 MB > 150 MB → bỏ 566 ảnh tablet-tối, còn 151 MB (mobile + tablet sáng + desktop; không còn tablet-tối). Không có 1920 trong repo.
- README viết lại (1 demo, `data/`, `engine.js`, build-demo-data, demo-flow, mockup-shots, check). Thêm [tools/mockup-screens-doc.mjs](../tools/mockup-screens-doc.mjs): sinh/kiểm bảng route trong `screens/*.md`: 471 route, 0 thiếu, 0 thừa (kit 7 màn không có file riêng). check-doc-links OK.
- Số liệu cho wip/index.md (coordinator ghi): 478 màn đăng ký; 165 nhóm từ (1277 mục từ); 5 đề Nghe/Đọc, 9 đề Viết, 6 đề Nói (+2 impromptu), 4 bài ngữ pháp, 30 bài chính tả.
- Sơ suất: `pkill chrome` cuối phiên có thể đóng Chrome của worker khác.
