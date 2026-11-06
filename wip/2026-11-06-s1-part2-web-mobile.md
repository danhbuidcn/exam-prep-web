# S1 phần 2: màn hình còn thiếu cho web + mobile

Trạng thái: ⏸ web xong, mobile tạm dừng (xong bước 1–15) · Tạo: 2026-11-06 · Sau [phần 1](2026-11-06-s1-monorepo-api.md)

## Handoff (2026-11-06)
- Bạn quyết: **làm xong web của tất cả sprint trước, rồi mới làm app mobile.** Mobile tạm dừng, không thử giả lập, không build APK nữa.
- Mobile đã có tới bước 14 (commit `3b82c34`). Khi quay lại: tạo `apps/mobile/.env`, cho phép HTTP cho bản thử (Android chặn HTTP trong bản release), build APK, thử trên AVD `Pixel_5_API_34`.
- Bước 16 (release S1): bạn quyết bỏ qua tới khi có app. Ghi vào [decisions.md](../docs/decisions.md).

## Plan

### Input
- Bạn: mỗi sprint làm cả web và app. Làm theo đề xuất: gộp khảo sát + Cài đặt + phần còn thiếu của S1 vào một plan, web trước, mobile sau.
- Spec: [F2 Cài đặt](../docs/specs/sprint-1/F2-settings.md), [F6 Đăng nhập](../docs/specs/sprint-1/F6-auth.md), [F7 Khảo sát](../docs/specs/sprint-1/F7-onboarding-survey.md), [màn hình](../docs/specs/sprint-1/design/screens.md), [mockup](../docs/specs/sprint-1/design/demo/index.html).
- Mobile theo công nghệ Daynest: Expo, React Native, TanStack Query, i18next, Jest. Mobile chỉ gọi `/api/v1`.

### Output
- Web: đăng ký có 2 ô tick, `/terms`, `/privacy`, `/onboarding` 10 bước, `/settings` 6 thẻ, `/account` (email, đổi mật khẩu, Quyền của bạn, xoá tài khoản), menu ảnh đại diện.
- API: thêm endpoint cho đồng ý (consents), xoá tài khoản, lượt AI hôm nay.
- Mobile (`apps/mobile`): đăng nhập / đăng ký / quên mật khẩu, khảo sát, khung có thanh tab, Cài đặt, Tài khoản. Bản APK build được.
- Quy tắc kiểm form (phút 15–240, band bước 0.5, ngày thi, giờ nhắc 08:00–22:00) nằm một chỗ ở `packages/shared`, web và mobile dùng chung.

### Context
- Đã có: API `/me`, `/me/onboarding`, `/me/progress`; web có đăng nhập, khung, đổi mật khẩu; bảng `profiles`, `user_settings`, `ielts_profiles`, `toeic_profiles`. Dashboard S1 chỉ là "Sắp có", đã có.
- Chưa có: bảng `consents`, endpoint xoá tài khoản, `/account`, `/terms`, `/privacy`, `/onboarding`, `apps/mobile`.
- Văn bản Điều khoản / Chính sách (14 và 13 mục): lấy nội dung từ mockup demo.
- Xong mỗi bước: chạy test, commit 1 dòng, tick và ghi kết quả ở đây.
- Cuối sprint theo [release.md](../docs/release.md): `scripts/release.sh <version> <versionCode>` (cần bạn đồng ý trước khi deploy).
- Chưa làm: kiểm tra đầu vào (S5), khảo sát TOEIC (S7), Google OAuth, thanh toán.

### Plan
**A. Nền (DB, shared, API)**
- [x] 1. Migration `consents` (chỉ thêm dòng, RLS: user chỉ đọc/ghi dòng mình) + sinh lại `db-types.ts`. Test RLS: A không thấy dòng của B
  - Kết quả (2026-11-06 14:01): [migration](../supabase/migrations/20261106000002_consents.sql), thêm `consents` (id int, kind terms|voice, granted, policy_version; chỉ select + insert). Test RLS trong `rls.int.test.ts`: 8/8 xanh. Chỉ-thêm: sửa/xoá bị chặn.
- [x] 2. `packages/shared`: schema khảo sát 10 bước + luật Cài đặt (thêm `HH:MM` 08:00–22:00, ngày/tuần 3–7, band kỹ năng ±0.5) + thông báo lỗi tiếng Việt/Anh. Test từng luật trong F2/F7
  - Kết quả (2026-11-06 14:05): [survey.ts](../packages/shared/src/survey.ts), [messages.ts](../packages/shared/src/messages.ts), `profile.ts` mở rộng (giờ nhắc, ngày/tuần, band 4.0–9.0, current_band 1.0–9.0). 37 test xanh. Thêm migration [survey_columns](../supabase/migrations/20261106000003_survey_columns.sql) (purpose, exam_experience, difficulties; chưa có trong DB, cần cho bước 6).
- [x] 3. `packages/shared`: hàm bước 9 (giờ/tuần, giờ cần, cảnh báo "Rất tham vọng"). Test các ca: chưa có band hiện tại, đủ giờ, thiếu giờ
  - Kết quả: [study-plan.ts](../packages/shared/src/study-plan.ts), cảnh báo khi giờ tới ngày thi < giờ tối thiểu. Test trong `survey.test.ts`.
- [x] 4. `apps/api`: `POST/GET /me/consents` (terms, voice; ghi dòng mới), `DELETE /me` (xoá `auth.users`, kéo theo bảng và file giọng nói), `GET /me/ai-usage`. Test từng endpoint + user A/B + lỗi 401/400
  - Kết quả: `GET/POST /me/consents` (bản mới nhất mỗi loại, voice ghi cả `send_audio_to_ai`), `GET /me/ai-usage`, `DELETE /me` (xoá file giọng nói nếu có, rồi `auth.users`). [core](../packages/core/src/account/repo.ts), [app.ts](../apps/api/src/app.ts). Toàn bộ test: api 20, core 32, web 48, shared 37 xanh; tsc sạch.

**B. Web**
- [x] 5. Đăng ký: 2 ô tick (bắt buộc / giọng nói), ghi consents sau khi tạo tài khoản; `/terms`, `/privacy` công khai. Test lỗi "Bạn cần đồng ý để tạo tài khoản"
  - Kết quả (2026-11-06 15:10): 2 ô tick ở [auth-form](../apps/web/src/app/(auth)/auth-form.tsx); [signUp](../apps/web/src/app/(auth)/actions.ts) chặn khi chưa tick và gửi lựa chọn qua user metadata; trigger [signup_consents](../supabase/migrations/20261106000004_signup_consents.sql) ghi consents (chạy cả khi cần xác nhận email). Văn bản ở [legal.ts](../apps/web/src/lib/legal.ts), trang `/terms`, `/privacy` công khai. Test RLS cho trigger trong `rls.int.test.ts`. Toàn bộ test xanh (api 20, web 41, core 50, shared 37); tsc sạch.
- [x] 6. `/onboarding` 10 bước, lưu một lần ở bước cuối qua `/me/onboarding`; chưa khảo sát → `/onboarding`, đã khảo sát vào `/onboarding` → dashboard. Test luồng + lỗi giờ nhắc khoá "Hoàn tất"
  - Kết quả (2026-11-06 15:20): [wizard](../apps/web/src/app/onboarding/wizard.tsx) 10 bước, logic ở [steps.ts](../apps/web/src/app/onboarding/steps.ts) (6 test: bước hợp lệ, giờ nhắc khoá "Hoàn tất", "Chưa chắc" = Academic, cảnh báo bước 9); [action](../apps/web/src/app/onboarding/actions.ts) kiểm lại bằng `makeSurveySchema` rồi lưu một lần. Layout `(app)` chuyển chưa khảo sát về `/onboarding`; đã khảo sát vào `/onboarding` → dashboard. Kiểm cả luồng thật ở bước 9.
- [x] 7. `/settings` 6 thẻ (Mục tiêu IELTS, TOEIC, Học tập & nhắc nhở, Giao diện, AI, Làm lại kiểm tra), lỗi dưới ô, toast "Đã lưu", tạm dừng 1/7/30 ngày, công tắc giọng nói ghi consents
  - Kết quả (2026-11-06 15:45): [settings-form](../apps/web/src/app/(app)/settings/settings-form.tsx) 6 thẻ, lỗi dưới ô, toast "Đã lưu"; luật kiểm ở [settings.ts](../apps/web/src/lib/settings.ts) dùng chung client + server ([action](../apps/web/src/app/(app)/settings/actions.ts)). Tạm dừng 1/7/30 ngày, công tắc giọng nói ghi consents. Thêm luật ngày thi TOEIC không ở quá khứ ở `packages/shared`. Test: web 46, shared 38 xanh. Phần đổi mật khẩu đã bỏ khỏi `/settings`, chuyển sang `/account` ở bước 8.
- [x] 8. `/account` (email, đổi mật khẩu, Quyền của bạn, xoá tài khoản có hộp thoại xác nhận) + menu ảnh đại diện (Tài khoản · Cài đặt · Đăng xuất); bỏ phần đổi mật khẩu khỏi `/settings`
  - Kết quả (2026-11-06 16:05): [account](../apps/web/src/app/(app)/account/page.tsx) (email, đổi mật khẩu, Quyền của bạn, hộp thoại "Xoá vĩnh viễn"/"Huỷ"); menu ảnh đại diện trong [header](../apps/web/src/components/shell/header.tsx). Link đặt lại mật khẩu giờ về `/account`. Web 52 test xanh, tsc sạch.
- [x] 9. Kiểm web bằng Docker: đăng ký → Mailpit → khảo sát → dashboard → Cài đặt lưu 90 phút → tải lại vẫn 90; xoá tài khoản thử
  - Kết quả (2026-11-06 16:30): chạy trình duyệt thật (Playwright, script ở `/tmp/e2e/run.js`, không đưa vào repo) trên bản Docker `127.0.0.1:3002`: đăng ký chặn khi chưa tick → tick → `/onboarding` → 10 bước (giờ 07:00 khoá "Hoàn tất") → dashboard; vào lại `/onboarding` → dashboard; Cài đặt: 10 phút báo lỗi dưới ô, 90 phút lưu và còn sau khi tải lại; tạm dừng 7 ngày; menu ảnh đại diện → `/account`; "Huỷ" giữ tài khoản, "Xoá vĩnh viễn" → `/login`, đăng nhập lại báo sai. Không dùng Mailpit vì máy local tắt xác nhận email. Đã xoá 2 user test dư.

**C. Mobile**
- [x] 10. Dựng `apps/mobile`: Expo + TypeScript, TanStack Query, i18next (vi/en), Jest; client `/api/v1` gắn Bearer token; đăng nhập Supabase Auth; lưu phiên an toàn. Test client + đăng nhập
  - Kết quả (2026-11-06 17:10): [apps/mobile](../apps/mobile): Expo SDK 57 + expo-router, TanStack Query, i18next (vi/en), Jest. [apiClient](../apps/mobile/src/lib/apiClient.ts) gắn Bearer, chỉ gọi `/api/v1`, 401 → đăng xuất; [authActions](../apps/mobile/src/features/auth/authActions.ts) (đăng nhập, đăng ký gửi consents qua metadata, quên mật khẩu); phiên lưu bằng expo-secure-store. 15 test mobile xanh, `tsc` sạch, `expo-doctor` 21/21, `expo export --platform android` ra bundle (Metro đọc được `@exam-prep/shared`). Đổi: web React 19.1.0 → 19.2.3 (một bản React cho cả hai app), thêm `.npmrc` gốc `legacy-peer-deps=true` (npm không giải được peer của Expo). Test web 52, api 20, core 50, shared 38 vẫn xanh.
- [x] 11. Màn Đăng nhập / Đăng ký (2 ô tick) / Quên mật khẩu; điều hướng theo trạng thái (chưa đăng nhập, chưa khảo sát, đã khảo sát)
  - Kết quả (2026-11-06 17:40): 3 màn ở `apps/mobile/src/app/(auth)`; `onboarding.tsx` (chỗ trống cho bước 12) và `(app)/index.tsx`. Điều hướng bằng `Stack.Protected` ở [_layout](../apps/mobile/src/app/_layout.tsx), trạng thái tính ở [gate.ts](../apps/mobile/src/features/auth/gate.ts) (5 test) từ phiên + `GET /me` (`onboarded_at`). Lỗi tải hồ sơ → nút Thử lại. 20 test mobile xanh, `tsc` sạch, expo-doctor 21/21, `expo export` ra bundle. Chưa chạy trên máy/giả lập.
- [x] 12. Khảo sát 10 bước (dùng schema ở `packages/shared`)
  - Kết quả (2026-11-06 18:00): chuyển logic bước từ web sang [onboarding-steps.ts](../packages/shared/src/onboarding-steps.ts) (+6 test chuyển theo) để web và mobile dùng chung; [Wizard.tsx](../apps/mobile/src/features/onboarding/Wizard.tsx) 10 bước, [submit.ts](../apps/mobile/src/features/onboarding/submit.ts) kiểm lại bằng `makeSurveySchema` rồi `POST /me/onboarding` (3 test). Chuỗi dịch vi/en lấy từ từ điển web (mục `survey`). Lưu xong làm mới `/me` nên cổng tự mở app. Ngày thi nhập dạng YYYY-MM-DD (chưa có bộ chọn ngày). Test: mobile 23, web 46, api 20, core 50, shared 44; tsc sạch, expo-doctor 21/21, export ra bundle. Chưa chạy trên máy/giả lập.
- [x] 13. Khung: thanh tab dưới + "Thêm", header XP / chuỗi / cấp, trang "Sắp có"; Cài đặt dạng danh sách nhóm (bấm một dòng → hộp thoại, lưu ngay); Tài khoản + xoá tài khoản
  - Kết quả (2026-11-06 18:40): khung ở `apps/mobile/src/app/(app)`: 5 tab (Tổng quan · Lộ trình · Đề thi thử · Thống kê · Thêm), "Thêm" mở hộp thoại đủ mục theo [moreItems.ts](../apps/mobile/src/features/shell/moreItems.ts), trang "Sắp có"; [AppHeader](../apps/mobile/src/features/shell/AppHeader.tsx): nút IELTS/TOEIC (hoặc ‹), tên màn, menu ảnh đại diện (Tài khoản · Cài đặt · Đăng xuất), dòng chuỗi / XP / cấp. [Cài đặt](../apps/mobile/src/features/settings/SettingsScreen.tsx) dạng danh sách nhóm, bấm dòng → hộp thoại, lưu ngay, lỗi dưới ô theo luật `packages/shared`; [Tài khoản](../apps/mobile/src/features/settings/AccountScreen.tsx) (đổi mật khẩu, Điều khoản, Chính sách, xoá tài khoản). Chuyển dùng chung: menu → `packages/shared/src/nav.ts`, văn bản pháp lý → `legal.ts`, `addDays`. Test: mobile 37, web 45, api 20, core 50, shared 45 xanh; tsc sạch, lint 0 lỗi, expo-doctor 21/21, export ra bundle. Chưa chạy trên máy/giả lập. **Chưa làm:** Giao diện sáng/tối trên mobile (chỉ có VI/EN; app chưa có màu tối); ô ngày nhập tay YYYY-MM-DD; xoá tài khoản chưa thử với server thật.
- [x] 14. Màn Phiên bản + kiểm `/api/v1/app-version` (làm tiếp [việc 2 release](2026-11-06-release-process.md)); build APK thử
  - Kết quả (2026-11-06 16:00): [check.ts](../apps/mobile/src/features/version/check.ts) (build nhỏ hơn `minVersionCode` → màn chặn "Cần cập nhật" có nút tải; lỗi mạng → cho vào), thẻ "Phiên bản" + nút "Kiểm tra cập nhật" trong Cài đặt. Test mobile 41 xanh, tsc sạch, lint 0 lỗi. `curl /api/v1/app-version` (Docker local) trả `{"latestVersion":"0.0.0","minVersionCode":0,"updateUrl":null}`. [apps/mobile/scripts/release.sh](../apps/mobile/scripts/release.sh) build thật: `exam-prep-0.1.0-1.apk` (87 MB, `apps/mobile/dist/`, không commit), `apksigner verify` đạt, package `com.danhbuidcn.examprep`, ký khoá debug. Chưa cài lên máy/giả lập. Chưa thử màn chặn với server thật (cần đặt `min_version_code` > 1).

**D. Kết thúc**
- [x] 15. DoD S1 ([index](../docs/specs/sprint-1/index.md)) tick hết; `npm test` ở gốc, `npm run build` xanh; cập nhật docs / README / `wip/index.md`
  - Kết quả (2026-11-06 16:20): `npm test` ở gốc xanh: api 20, web 45, core 50, shared 45, mobile 41. `npm run build` xanh. DoD S1: tick 8/10 mục. **Chưa tick 2 mục chưa kiểm:** (a) đăng ký → mail ở Mailpit (máy local tắt xác nhận email); (b) đổi TOEIC → `/toeic/dashboard` và menu thành sheet dưới 1024px. README không cần đổi.
- [ ] 16. ⏸ (hoãn tới khi có app) Release cuối sprint (`scripts/release.sh`): deploy web + APK + GitHub Release. **Cần bạn đồng ý trước**

## Kết quả
Phần A + B (bước 1–9) xong, mobile xong bước 14. Còn lại: 16 (release), kết thúc (15–16).
