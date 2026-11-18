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
- [x] Web: màn Kiểm tra đầu vào, Tổng quan, Lộ trình, Thống kê theo mockup, responsive 390/768/1440, sáng/tối; chữ trong i18n
  - Màn: `/ielts/onboarding/ready` (F1, khảo sát IELTS xong chuyển tới đây), `/ielts/diagnostic` + `/ielts/diagnostic/run` (F2, màn toàn màn hình, dùng lại `QuestionGroup`, `Narrator`, `TakeHeader` — chỉ import, không sửa), `/ielts/dashboard` (F8, 4 khối, máy tính 2 cột), `/ielts/plan` (F6 + khối F5), `/ielts/stats` (F10 + Mastery F7).
  - Code chung: `components/plan/` (khối Kế hoạch hôm nay, thẻ gợi ý, nút Cập nhật lộ trình), chữ ở `lib/i18n-s5/plan.ts` (VI + EN), token màu kỹ năng `skill-l/r/w/s` thêm vào `globals.css` theo design-system.
  - Tự quyết: Week 1 = tuần mở lộ trình lần đầu (trùng tuần xong khảo sát với người mới). Tuần tạo giữa tuần không sinh việc cho ngày đã qua (không bị "Làm bù" oan). Thẻ gợi ý Tiền IELTS ("Xây nền tảng") đứng trước "Tìm band khởi đầu"; "Hoàn thiện 4 kỹ năng" và "Bật nhắc học" ẩn tới S4/F9. Nút "Chỉ làm Viết & Nói" ẩn (F3 chưa có). "Dùng các cụm này", "Khởi động trước", mastery trong thẻ việc: chưa làm (cần S4).
  - Mỗi khối Tổng quan lỗi riêng → "Không tải được · Thử lại", khối khác vẫn hiện.
- [x] Ảnh chụp 3 cỡ × sáng/tối, so mockup; e2e S5
  - [e2e-s5.mjs](../apps/web/scripts/e2e-s5.mjs): F1 → Tổng quan (gợi ý, Để sau) → Lộ trình (chọn ngày, 4 tầng/mốc, Cập nhật lộ trình) → Thống kê (đổi khoảng) → Kiểm tra đầu vào (6 testlet → kết quả → cập nhật lộ trình); kiểm tra không cuộn ngang. Chạy 390/768/1440 × sáng/tối: 6 × 34 = 204 kiểm tra xanh.
  - 42 ảnh ở [sprint-5/design/screenshots](../docs/specs/sprint-5/design/screenshots/) (7 màn × 3 cỡ × 2 nền). Không có mockup S5 để so → so với spec + design-system.
  - Sửa sau khi xem ảnh: lưới Tổng quan/Thống kê ở 390px bị tràn ~500px (cột ngầm giãn theo chữ dài) → `grid-cols-1`; khối Giờ học rỗng → hiện "Chưa có bài trong khoảng này".
- [x] `npm test`, `tsc`, toàn bộ e2e xanh; tự review diff (sửa Critical/Important)
  - Merge main (6cb93fd). `npm test` 423 xanh (web 257, core 86, api 35, shared 45); `tsc` 4 workspace sạch; e2e-s2 57, e2e-s3 153, e2e-s5 34 xanh.
  - Review: 0 Critical, 2 Important đã sửa: link "Gần đây" ở Thống kê thiếu `test_ref` + `?attempt=` (404); thứ trong tuần viết cứng → i18n `weekday.*`. Sửa thêm: Kiểm tra đầu vào không chấm 1 testlet 2 lần khi bấm Tiếp sau lỗi tải. e2e-s3 kiểm tra nhớ ngôn ngữ chờ thay vì đọc 1 lần (lỗi chập chờn).
- [x] Cập nhật trạng thái S5 trong `docs/specs/index.md` và wip s5-docs-mockup
  - index: S5 code xong + test + review; wip mockup: bỏ qua.
- [x] Không deploy (release gộp ở việc release sau)

## Kết quả
S5 xong code + test + review. Làm tiếp F11 ở [road-candy](2026-11-15-road-candy.md).
