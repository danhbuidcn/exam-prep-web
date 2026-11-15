# S5: kiểm tra đầu vào, Tổng quan, Lộ trình, Thống kê (docs + code)

## Input
Owner (2026-11-11): chạy tự động, dùng hết token 2 account để làm xong app. Toàn quyền theo `docs/decisions.md`; docs/mockup S5 coi như được duyệt, Claude tự chốt theo phương án đề xuất.
Liên quan: [s5-docs-mockup](2026-11-10-s5-docs-mockup.md), `docs/specs/sprint-5/`. Phạm vi chỉ IELTS (decisions 2026-11-11). Việc chạy song song: cache/nút (apps/web màn làm bài), C1 audio (phát âm S3) — tránh sửa file của 2 việc đó.

## Plan
- [x] Đọc spec S5, wip s5-docs-mockup, code khung app; chốt phần docs/mockup còn treo (ghi ngắn vào file này)
  - Mockup S5 chưa có (wip s5-docs-mockup chưa làm) → dựng màn theo spec F1–F10 + [design-system](../docs/specs/design-system.md) + kiểu các màn S2/S3 đang có.
  - Làm: F1 Lộ trình sẵn sàng, F2 đầu vào Đọc + Nghe, F4 band dự đoán + tầng, F5 Kế hoạch hôm nay, F6 Lộ trình tuần + mốc (kéo dài +4 tuần), F7 Mastery (logic + khối ở Thống kê), F8 Tổng quan, F10 Thống kê.
  - Chưa làm: F3 đầu vào Viết + Nói (cần S4, ẩn nút); F9 thông báo + nhắc học (không nằm trong tên việc này) → thẻ gợi ý "Bật nhắc học" ẩn.
  - Kho đề không có độ khó → mức testlet lấy theo phần: Đọc passage 1 = Dễ, 2 = Vừa, 3 = Khó; Nghe section 1 = Dễ, 2–3 = Vừa, 4 = Khó. Testlet Đọc = 1 nhóm câu; testlet Nghe = 1 section (audio theo section).
  - Việc chưa có màn (Viết, Nói, Shadowing, Phát âm, Nhật ký lỗi, Collocation, Nâng cấp diễn đạt) → thay ngay khi sinh tuần theo luật "luôn có việc" (F5): Học 10 từ mới → Chính tả → Ngữ pháp → Ôn từ, giữ số phút. Kỹ năng trọng tâm chọn trong R/L tới khi có S4.
  - Việc tự xong: đọc từ dữ liệu hoạt động trong ngày (xp_events, user_words, grammar_checks, attempts) khi mở kế hoạch, không sửa service S2/S3 (tránh đụng 2 việc chạy song song).
  - Mastery suy ra từ bài đã chấm (chưa có bài W/S → mọi dạng 0/2), không tạo bảng `mastery`. "Để sau" của thẻ gợi ý lưu ở trình duyệt (localStorage).
  - Kiểm tra mốc dùng band tổng của Chế độ thi (L + R) trong tuần cuối mốc.
- [x] DB: migration riêng cho S5 (tên file timestamp mới), RLS: `plans`, `plan_items`, `ielts_profiles.plan_start_date` + `milestone_ext`; sửa tay `db-types.ts`
  - Đã có ở 62d0976: `supabase/migrations/20261111500001_s5_plans.sql`, đã áp vào DB local (bảng `plans` có). `db-types.ts` đã sửa tay.
  - `migration up` báo lỗi vì DB chung có bản 20261115000001 của việc khác → không chạy lại, không cần.
- [x] core + API `/api/v1`: kiểm tra đầu vào, lộ trình 15 tháng sinh bằng luật, kế hoạch hôm nay, thống kê (có test)
  - Logic + service đã có từ 62d0976/3d90986; thêm `plan/dashboard-service.ts` (khối Chào + thẻ "Tiếp tục"), export ở `core/index.ts` (`masteryOf` của S5 đổi tên `planMasteryOf` vì trùng tên SRS).
  - Sửa: lịch nhiệt Thống kê bị 0 ở khoảng "Tuần"/"Tháng" (chỉ đọc hoạt động từ đầu khoảng) → đọc từ ngày sớm hơn giữa đầu khoảng và đầu 12 tuần.
  - API [s5-routes.ts](../apps/api/src/s5-routes.ts): `POST /ielts/diagnostic/next|finish`, `GET /ielts/bands`, `GET /ielts/plan/today`, `GET /ielts/plan?day=`, `POST /ielts/plan/regenerate`, `GET /ielts/dashboard`, `GET /ielts/resume`, `GET /ielts/stats?range=`.
  - Test: `plan/services.test.ts` (9 test mới, core plan 34 xanh); `apps/api/src/s5.int.test.ts` 9/9 xanh trên DB local. `tsc` core + api sạch.
- [ ] Web: màn Kiểm tra đầu vào, Tổng quan, Lộ trình, Thống kê theo mockup, responsive 390/768/1440, sáng/tối; chữ trong i18n
- [ ] Ảnh chụp 3 cỡ × sáng/tối, so mockup; e2e S5
- [ ] `npm test`, `tsc`, toàn bộ e2e xanh; tự review diff (sửa Critical/Important)
- [ ] Cập nhật trạng thái S5 trong `docs/specs/index.md` và wip s5-docs-mockup
- [ ] Không deploy (release gộp ở việc release sau)

## Kết quả
