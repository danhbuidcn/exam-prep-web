# Code đồng bộ: vòng mục tiêu hôm nay, thông báo, thống kê

Trạng thái: 🔄 owner ok (toàn quyền, 2026-11-23). Độc lập các plan khác về file.

## Input
Báo cáo [web vs mockup](../docs/reviews/2026-11-23-web-vs-mockup-gaps.md) (Major: vòng mục tiêu, trang Thông báo; Minor: thống kê). Mockup chuẩn: [s5-plan-stats.md](../docs/specs/design/screens/s5-plan-stats.md) (F8, F9, F10), engine `dailyGoalMet`.

## Context
- Mục tiêu hôm nay = phút/ngày ÷ 3 XP (tối thiểu 5); đạt khi xong ≥ 1 mục bất kỳ (decisions F11). Web có XP/chuỗi ở `packages/core/src/progress`, chưa có vòng ở thanh trên.
- Web chưa có route thông báo (`/ielts/dashboard/notifications`), chưa có chuông trong `components/shell`.
- Giá trị phút/ngày lấy từ `user_settings` (xem plan [account](2026-11-23-code-sync-account.md) cho phần lưu; ở đây chỉ đọc).

## Plan
- [ ] core: `dailyGoalXp(minutes)` + trạng thái đạt hôm nay (theo múi giờ người dùng như `streak.ts`) + test
- [ ] API + web: vòng mục tiêu trên thanh trên/Tổng quan, cập nhật sau khi xong mục
- [ ] Thông báo: bảng + API + màn danh sách theo ngày, chuông, trạng thái rỗng/lỗi/trình duyệt chặn (đúng mockup)
- [ ] Thống kê: đối chiếu từng khối với mockup (Tuần/Tháng/6 tháng, khối lỗi, chưa có bài), sửa chỗ lệch
- [ ] Chụp 390/1440 sáng so ảnh `s5-plan-stats-*`; `npm test`, `tsc`, `lint` xanh
