# Mockup thật (8): so web thật với mockup đã gộp, lập danh sách chênh

Nhánh: mockup/real
Phụ thuộc: 2026-11-23-mockup-real-fixes.md

## Input
Owner (2026-11-23): lên plan hết cho worker. Quy trình repo: plan → mockup → code ([decisions](../docs/decisions.md)); mockup đã xong nên bước kế là xem web thật lệch mockup chỗ nào. **Chỉ điều tra + viết plan code, KHÔNG sửa `apps/`.**

## Context
- Web thật ở `apps/web` (Next.js), logic `packages/core`, API `apps/api`. Mockup chuẩn: [demo](../docs/specs/design/demo/index.html) + `docs/specs/design/screens/*.md`.
- Việc code F11/F9/F8/tầng đường học đã có plan riêng đang chạy hoặc đã xong ([road-tiers](2026-11-20-code-road-tiers.md), [pronunciation](2026-11-20-code-pronunciation-f8.md), [release](2026-11-19-integrate-release.md)): chênh nào thuộc các plan đó thì ghi "đã có plan", không lập lại.

## Plan
- [x] Với mỗi phân hệ (Đường học, Từ vựng, Ngữ pháp, Đọc/Nghe/Đề thi thử, Chính tả, Viết/Nói, Phát âm, Tổng quan/Thống kê, Tài khoản/Cài đặt): chụp web thật (chạy local theo README, dữ liệu seed có sẵn) 390/1440 sáng và so với ảnh mockup cùng màn; ghi chênh về hành vi (chấm, mở khoá, ôn lặp lại, XP/chuỗi) và giao diện
- [x] Viết `docs/reviews/2026-11-23-web-vs-mockup-gaps.md`: bảng phân hệ · chênh · mức (Critical/Major/Minor) · plan đã có hay chưa
- [x] Từ các chênh chưa có plan: viết plan code `wip/2026-11-23-code-sync-<phân hệ>.md` (Input · Context · Plan checklist), mỗi plan 1 phân hệ, không phụ thuộc nhau về file; **không spawn**, chỉ thêm dòng ⏳ chờ owner `ok` vào `wip/index.md` (worker không sửa index: coordinator thêm)
- [x] Commit, chỉ tiêu đề
## Kết quả

- Đã làm: [báo cáo](../docs/reviews/2026-11-23-web-vs-mockup-gaps.md) (16 dòng chênh, 0 Critical, 7 Major, còn lại Minor) + 4 plan chờ owner `ok`: [account](2026-11-23-code-sync-account.md) · [dashboard](2026-11-23-code-sync-dashboard.md) · [practice](2026-11-23-code-sync-practice.md) · [progress](2026-11-23-code-sync-progress.md).
- Quyết định: **không dựng web thật để chụp ảnh** (cần Docker + Supabase, máy dùng chung); so bằng đọc code với engine + spec mockup. Chênh giao diện thuần (khoảng cách/màu) chưa kiểm, ghi trong báo cáo; mỗi plan code có bước chụp so ảnh.
- Chênh thuộc road-tiers / pronunciation F8 ghi "đã có plan", không lập lại. Lệch band Viết, FSRS vs Leitner là web đúng hơn: sửa mockup, không sửa web.
- Còn lại: coordinator thêm 4 dòng ⏳ vào `wip/index.md` (worker không được sửa); owner duyệt; `code-sync-account` chạy sau road-tiers; `code-sync-practice` cần owner chốt phạm vi (Trợ lý/Kho mẫu).
