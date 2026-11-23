# Code đồng bộ: vòng mục tiêu hôm nay, thông báo, thống kê

Trạng thái: 🔄 owner ok (toàn quyền, 2026-11-23). Độc lập các plan khác về file.

## Input
Báo cáo [web vs mockup](../docs/reviews/2026-11-23-web-vs-mockup-gaps.md) (Major: vòng mục tiêu, trang Thông báo; Minor: thống kê). Mockup chuẩn: [s5-plan-stats.md](../docs/specs/design/screens/s5-plan-stats.md) (F8, F9, F10), engine `dailyGoalMet`.

## Context
- Mục tiêu hôm nay = phút/ngày ÷ 3 XP (tối thiểu 5); đạt khi xong ≥ 1 mục bất kỳ (decisions F11). Web có XP/chuỗi ở `packages/core/src/progress`, chưa có vòng ở thanh trên.
- Web chưa có route thông báo (`/ielts/dashboard/notifications`), chưa có chuông trong `components/shell`.
- Giá trị phút/ngày lấy từ `user_settings` (xem plan [account](2026-11-23-code-sync-account.md) cho phần lưu; ở đây chỉ đọc).

## Plan
- [x] Bước 1: đọc code, chốt cách làm (dưới đây)
  - Phút/ngày nằm ở `ielts_profiles.minutes_per_day` (đọc qua `readProfile`), không phải `user_settings`.
  - Đạt hôm nay = `streaks.last_day` = hôm nay theo múi giờ người dùng (`award_xp` cập nhật chuỗi mỗi lần xong mục) hoặc XP hôm nay > 0.
  - Vòng: mockup chỉ có ở thanh trên < 1024 (`xpbar`: chuỗi · thanh XP/cấp · vòng); máy tính không có vòng, trạng thái ngày nằm ở thẻ Kế hoạch hôm nay ("Xong 1 mục bất kỳ là đạt hôm nay" / "Hôm nay đã đạt") và ô Chuỗi ngày. Dữ liệu đi cùng `GET /me/progress` (layout đã gọi), nên cập nhật cùng XP sau mỗi action có `revalidatePath`.
  - Thông báo: mockup mới (2026-11-23) bỏ chuông, đặt ở khối tài khoản (số đỏ trên avatar, mục "Thông báo" đầu menu tài khoản, popover 4 mục mới nhất + "Xem tất cả"; sheet "Thêm" có ô Thông báo). Bảng `notifications` đã có (huy hiệu ghi vào đó) → không cần migration. Danh sách = thông báo dựng từ dữ liệu hôm nay (mục còn lại, từ đến hạn, chuỗi) + bài vừa xong (`xp_events`) + bảng `notifications`; nhóm Hôm nay / Hôm qua / Trước đó.
  - Thống kê: web đã có 9 khối và 5 khoảng; lệch chính: "Giờ học / tuần" đọc bảng `plans` cũ (Đường học không ghi vào đó) → đổi thành "XP mỗi ngày/tuần/30 ngày" có vạch mục tiêu; Viết/Nói luôn rỗng; không có lỗi từng khối; dạng câu < 5 câu thiếu nhãn "ít dữ liệu".
- [x] core: `dailyGoalXp(minutes)` + trạng thái đạt hôm nay (theo múi giờ người dùng như `streak.ts`) + test
  - [daily-goal.ts](../packages/core/src/progress/daily-goal.ts): `dailyGoalXp`, `xpOnDay`, `dailyGoalOf`, `goalShare`; `getProgressSummary` trả thêm `goal { xpToday, goalXp, met }` (XP 50 giờ gần nhất lọc theo ngày địa phương). 12 test xanh, `tsc` core sạch.
- [x] API + web: vòng mục tiêu trên thanh trên/Tổng quan, cập nhật sau khi xong mục
  - `GET /me/progress` có thêm `goal`. [top-bar.tsx](../apps/web/src/components/shell/top-bar.tsx): thanh trên < 1024 (chuỗi · thanh cấp · vòng 40px, đầy + xanh khi đạt), gắn ở `(app)/layout.tsx`. Tổng quan: dòng "Xong 1 mục bất kỳ là đạt hôm nay" / "Hôm nay đã đạt · N ngày liên tiếp" trong thẻ Kế hoạch, ô Chuỗi ngày ghi "Hôm nay đã đạt". Chữ ở [i18n-s5/dashboard.ts](../apps/web/src/lib/i18n-s5/dashboard.ts). Layout đọc lại sau mỗi action có `revalidatePath` (vd. xong mục Đường học) nên vòng cập nhật cùng XP. 3 test `top-bar.test.tsx` xanh, `tsc` web sạch.
- [x] Thông báo: API (`GET /me/notifications`, `POST /me/notifications/read`) + màn danh sách theo ngày, mục Thông báo ở khối tài khoản (thay chuông, theo mockup mới), trạng thái rỗng/lỗi/trình duyệt chặn
  - Core [notifications.ts](../packages/core/src/progress/notifications.ts): `buildNotifications` (thuần, 5 test) + `readNotifications` (bước hiện tại của Đường học, từ đến hạn, chuỗi, 4 bài vừa xong từ `xp_events`, bảng `notifications`) + `markNotificationsRead`. Không cần migration.
  - Web: [notifications.tsx](../apps/web/src/components/shell/notifications.tsx) (đã đọc lưu trên máy cho nhắc hôm nay, như mockup; ghi chú lưu trên server đánh dấu qua API), số đỏ trên avatar + mục "Thông báo" đầu menu tài khoản → popover 4 mục + "Xem tất cả" (máy tính); < 1024: ô Thông báo trong sheet "Thêm" (có số) mở thẳng trang. Màn [notifications](../apps/web/src/app/(app)/ielts/dashboard/notifications/notifications-screen.tsx): chip chưa đọc, Đánh dấu tất cả, Cấu hình nhắc, thẻ Bật nhắc học (hộp thoại → quyền trình duyệt), ghi chú khi trình duyệt chặn, nhóm Hôm nay/Hôm qua/Trước đó, rỗng, lỗi. "‹ Thông báo" ở hàng phụ điện thoại.
  - Test: 7 test màn + 1 test khối tài khoản + route 401 + 1 test tích hợp API (cần DB). `tsc` web sạch.
- [x] Thống kê: đối chiếu từng khối với mockup (Tuần/Tháng/6 tháng, khối lỗi, chưa có bài), sửa chỗ lệch
  - Khớp sẵn: công tắc 5 khoảng, Hoạt động (số ngày, tuần, lịch 12 tuần), Band hiện tại, Từ vựng (giữ FSRS), Độ thành thạo F7, Bài gần đây, "Chưa có bài trong khoảng này".
  - Đã sửa: "Giờ học / tuần" (đọc bảng `plans` cũ, luôn rỗng với Đường học) → "XP mỗi ngày/tuần/30 ngày" ([xp-buckets.ts](../packages/core/src/plan/xp-buckets.ts): Tuần 7 ngày, Tháng 5 tuần, 3 tháng 13 tuần, 6 tháng/Tất cả 6/10 khoảng 30 ngày), vạch mục tiêu cam nét đứt = mục tiêu ngày × số ngày, cột tương lai xám, chỉ cột cuối ghi số. Viết/Nói đọc bảng `feedback` (số bài + band trung bình). Mỗi khối đọc riêng (`orNull`): khối lỗi hiện "Không tải được · Thử lại" ngay trong khối, khối khác vẫn hiện. Dạng câu < 5 câu ghi "ít dữ liệu". Biểu đồ band rộng cả hàng, câu rỗng theo mockup.
  - Test: 5 test `xp-buckets.test.ts`; test tích hợp `s5.int.test.ts` thêm `xp`, `ws`.
- [ ] Chụp 390/1440 sáng so ảnh `s5-plan-stats-*`; `npm test`, `tsc`, `lint` xanh
