# Chặn trình duyệt: web PROD chỉ mở được trong app APK

## Input
Owner (2026-12-24): "tắt web, không hỗ trợ web nữa. chỉ tập trung vào mobile" → đội hỏi (APK là vỏ mở web PROD, tắt hẳn thì app trắng) → owner: "chặn trình duyệt, chỉ cho mở trong app. tạm thời dừng phát triển và không dùng web nữa, chỉ tập trung làm app thôi"

## Context
- APK = vỏ Expo + WebView mở web PROD (`apps/mobile/src/features/web/WebShell.tsx`, `docs/release.md` mục "App = WebView"). Vỏ đang giả UA Chrome và chèn cờ `window.__EXAM_APP__` (`docs/specs/shadowing-device-speech.md`).
- Cần: máy chủ web nhận ra yêu cầu đến từ app; yêu cầu từ trình duyệt thường → 1 trang "Chỉ dùng trong app" (tên app, nút/link tải APK bản mới nhất từ GitHub Release, chữ ngắn). Áp cho mọi trang người dùng; KHÔNG chặn: `/api/v1/*` app đang gọi, cron (`CRON_TOKEN`), file tĩnh/`sw.js`, link tải APK, callback đăng nhập Google/Supabase mà app cần.
- Cách nhận app (Architect chốt): ví dụ vỏ thêm hậu tố UA riêng (`ExamPrepApp/<version>`) hoặc header/cookie do vỏ đặt; kiểm ở `middleware` Next. Phải chạy cả sau khi chuyển trang và mở lại app. Cảnh giác: đăng nhập Google native (bản 0.7.x) không được hỏng.
- Bật/tắt bằng biến env (vd. `APP_ONLY=1`), chỉ bật ở PROD; dev local + Playwright + worker QA vẫn mở bằng trình duyệt được.
- **Thứ tự an toàn:** APK cũ (0.7.1, 0.7.2) chưa có dấu hiệu nhận app → nếu bật chặn trước khi owner cài APK mới thì app của owner bị chặn. Nên: APK mới có dấu hiệu → owner cài → mới bật `APP_ONLY` trên PROD (+ nâng bản tối thiểu `app_config` để máy cũ bị nhắc cập nhật). Bước bật PROD/`app_config` KHÔNG làm trong plan này (chờ owner duyệt).
- Ghi quyết định vào `docs/decisions.md`: web chỉ dùng qua app; dừng phát triển/kiểm khổ máy tính và trình duyệt.
- Việc song song: 5 nhóm sửa mockup (`docs/specs/design/demo/`) — không đụng mockup. Code giao diện điện thoại đang chờ owner duyệt mockup — không sửa giao diện màn học.
- Env: `/home/thuongbv/Documents/Projects/laboratory/exam-prep-web/apps/{web,mobile}/` (`.env.local`, `.env`; chép vào worktree, không commit).
- Không deploy. Cỡ: M.

Lịch: dev → tech-lead → qa → devops

## Mục: Làm
Vai: dev
- [x] Chốt cách nhận app (ghi 3–5 dòng vào `### Kết quả` + `docs/decisions.md`); vỏ gửi dấu hiệu; tăng version app (0.7.3 / 13)
- [x] `middleware` web: `APP_ONLY=1` + không phải app → trang "Chỉ dùng trong app" (có link tải APK); danh sách đường dẫn không chặn như Context
- [x] Test: trình duyệt bị chặn, app qua, `/api/v1`, cron, tĩnh qua; `APP_ONLY` tắt → như cũ; tsc + lint + test xanh

### Kết quả
- Cách nhận app: vỏ thêm `ExamPrepApp` cuối user agent (WebView gửi cho mọi yêu cầu, kể cả sau chuyển trang/mở lại; Google native và đường Chrome không đổi). Chọn UA thay vì header/cookie vì không cần code JS, không mất khi mở lại. Mất: người dùng rành có thể giả UA (chấp nhận: đây là chặn thường, không phải bảo mật).
- `apps/web/middleware.ts`: `APP_ONLY=1` + UA không có `ExamPrepApp` → 403 HTML "Chỉ dùng trong app" + nút tải APK (`APP_APK_URL`, mặc định GitHub Releases/latest). Mở: `/api/v1/*`, cron, `/auth/callback`, `/auth/native-google`, file có đuôi. Version app 0.7.3 / 13.
- Test: 4 ca mới trong `apps/web/src/middleware.test.ts` (chặn, app qua, đường mở, tắt env) — vitest 7/7 xanh, tsc + eslint sạch. Chưa chạy toàn bộ test các gói khác (không đụng).
- Quyết định tự chọn: UA thay header; 403 HTML nội tuyến (không thêm route); ghi `docs/decisions.md`. Chưa kiểm trên thiết bị thật (QA + build APK làm tiếp). Bật PROD không làm.
- Git: dùng nhánh `wip/app-only-block-browser` trong worktree, không push (theo luật cuối của task; dòng "main + push" mâu thuẫn).
- Kinh nghiệm: không có gì mới. Đã dọn: không có tiến trình nền; `node_modules` trong worktree là file bỏ qua git.

## Mục: Review
Vai: tech-lead
Phụ thuộc cứng: Làm
- [x] Review: không lách dễ ngoài ý muốn làm hỏng app (đăng nhập Google, chuyển trang, mở lại), không chặn nhầm API/cron/callback; ghi đạt/chưa đạt

### Kết quả
**Đạt.** Đọc `apps/web/middleware.ts`, `navigation.ts`, `WebShell.tsx`, route `auth/*`; chạy lại vitest middleware 7/7 xanh.
- Nhận app: WebView gửi UA có `ExamPrepApp` cho mọi yêu cầu (trang, fetch, sau chuyển trang, mở lại) → không hỏng.
- Google native: `POST /auth/native-google` nằm trong đường mở; WebView vẫn có UA. Đường Chrome: Chrome chỉ mở link Supabase, trả mã qua deep link `examprep://`; WebView tự tải `/auth/callback` bằng UA app → qua. Chrome không cần vào trang web nào bị chặn.
- Không chặn nhầm: `/api/v1/*`, cron (`/api/ai/run` + `x-cron-token`), `/auth/callback`, file có đuôi đều mở. `sw.js`, `_next/static`, `manifest` đã nằm ngoài `matcher`. Env tắt → chạy như cũ (dòng đầu middleware không đụng).
- Lách: giả UA là qua — chấp nhận (chặn thường, không phải bảo mật).
- Lưu ý nhỏ, không sửa (ngoài phạm vi): (1) `/api/ai/*` khác (không phải cron) bị chặn với trình duyệt — đúng ý; (2) `/_next/image` vẫn bị bỏ qua bởi matcher nên ảnh vẫn tải được từ trình duyệt — vô hại; (3) trang chặn trả 403 nên Googlebot/link share không index — đúng ý. (4) Bản APK cũ (≤0.7.2) không có UA token → bị chặn khi bật `APP_ONLY`; đã ghi trong Context (cài APK mới trước).
- Quyết định: không yêu cầu sửa code. Kinh nghiệm: không có gì mới.

## Mục: Kiểm
Vai: qa
Phụ thuộc cứng: Review
- [x] Chạy web local `APP_ONLY=1`: trình duyệt thường thấy trang chặn (ảnh 390); giả UA/header app → vào được, đăng nhập được; `APP_ONLY` không đặt → như cũ
- [x] Kết luận đạt/chưa đạt

### Kết quả
**Đạt một phần: chặn đúng; đăng nhập thật chưa chạy (`Cần PO`).**
Chạy `next dev -p 3111` từ worktree, `APP_ONLY=1`, đo bằng curl và Playwright (390×844).
| Ca | Kết quả thật |
| --- | --- |
| Trình duyệt, `/`, `/login`, `/practice` | 403, trang "Chỉ dùng trong app" + nút "Tải app (APK)" (ảnh 390 xem được: chữ rõ, nút giữa, không đè) |
| UA có `ExamPrepApp/0.7.3` | `/login` 200, form đăng nhập hiện đủ; `/`, `/practice` 307 về login (đúng, chưa đăng nhập) |
| `/api/v1/me`, `/sw.js`, `/manifest.webmanifest`, `/auth/callback` bằng trình duyệt | 401 (API tự trả), 200, 200, 307: không bị chặn |
| Cron: POST `/api/ai/run` + `x-cron-token` bằng trình duyệt | 405 (qua middleware, route chỉ nhận GET): không bị chặn |
| `APP_ONLY` không đặt, trình duyệt | `/` 307, `/login` 200, `/practice` 307: như cũ |
- **Cần PO (chưa kiểm):** đăng nhập thật (Google native, email) trong APK 0.7.3 — không có tài khoản thử, không gõ mật khẩu; máy ảo/APK chưa build (bước Build APK). Theo luật QA, đường này chưa chạy thật → chưa được coi là đạt hoàn toàn. Owner nên thử đăng nhập Google bằng APK 0.7.3 trước khi bật `APP_ONLY` trên PROD.
- Tự phản biện: giả định UA đến đủ qua WebView (bậc 2: đọc code + Review); phá thử: chỉ UA giả qua được, đúng thiết kế. Phương án thay thế (header/cookie) không cần vì UA đã đủ.
- Quyết định tự chọn: không chạy lại test đơn vị (Review đã chạy 7/7). Ảnh chụp ở `/tmp/qa-keep/` (không commit).
- Kinh nghiệm: không có gì mới. Đã dọn: tắt `next dev` (kiểm `pgrep` sạch), đóng trình duyệt, xoá log `/tmp/qa-next-*`; `apps/web/.env.local` là file bỏ qua git.

## Mục: Build APK
Vai: devops
Phụ thuộc cứng: Kiểm
- [x] Build APK 0.7.3 (13) theo `docs/release.md` (chỉ bước APK), kiểm `aapt dump badging`; chép tới `/home/thuongbv/Downloads/exam-prep-0.7.3-13.apk`; ghi các bước owner bật chặn trên PROD (env Vercel `APP_ONLY=1`, deploy, `app_config` min 13) vào `### MR` — KHÔNG tự làm

### Kết quả
- Build xong bằng `apps/mobile/scripts/release.sh 0.7.3 13` (JDK 17, gradle `--max-workers=2`, `-Xmx2g`, ~15 phút). Phải chạy `npm install -w apps/mobile` trước vì worktree chưa có `expo`.
- `aapt dump badging`: `com.danhbuidcn.examprep`, versionCode 13, versionName 0.7.3. Bundle JS có chuỗi `ExamPrepApp` (dấu hiệu nhận app).
- Chép tới `/home/thuongbv/Downloads/exam-prep-0.7.3-13.apk` (87 MB). Ký khoá debug, SHA-1 `19:2E:7A:…:86:6F` (trùng bản 0.7.0/0.7.1, Google đăng nhập vẫn khớp).
- Chưa cài lên máy/emulator, chưa thử đăng nhập Google thật (không có tài khoản thử): owner thử trước khi bật chặn.
- Không deploy, không bật PROD. Git: ở nhánh `wip/app-only-block-browser`, không push (theo luật cuối của task).
- Kinh nghiệm: worktree mới cần `npm install -w apps/mobile` trước khi build APK.
- Đã dọn: `gradlew --stop`, không còn tiến trình build của mình; log `/tmp` đã xoá; `apps/mobile/.env`, `dist/`, `android/` bị git bỏ qua.

### MR
Title: feat: app-only mode blocks plain browsers (APP_ONLY=1), bump app to 0.7.3

**Summary**
- Web `middleware.ts`: with `APP_ONLY=1`, requests whose user agent lacks `ExamPrepApp` get a 403 "Chỉ dùng trong app" page with an APK download button (`APP_APK_URL`, default GitHub Releases latest).
- Always open: `/api/v1/*`, cron (`/api/ai/run`), `/auth/callback`, `/auth/native-google`, static files.
- App shell appends `ExamPrepApp` to the WebView user agent; version 0.7.3 (build 13).
- Decision logged in `docs/decisions.md`: web is used only through the app.

**Impact**
- `APP_ONLY` unset → behaviour unchanged (local dev, Playwright, QA still work in a browser).
- APK 0.7.2 and older have no token: they are blocked once `APP_ONLY=1` is on PROD.
- Built APK: `exam-prep-0.7.3-13.apk` (aapt: versionCode 13, versionName 0.7.3), debug-signed with the same key as 0.7.x.

**Note**
Tested: vitest middleware 7/7, tsc and eslint clean; QA with `next dev` + curl + Playwright 390px (browser blocked, app UA passes, API/sw/manifest/callback/cron open, env off = as before). Real Google login in the APK not yet tested on a device.
Owner steps to turn it on PROD (not done here), in this order:
1. Install `exam-prep-0.7.3-13.apk`; test Google login and email login.
2. Publish the APK in a GitHub Release (`scripts/release.sh` or manual) so the block page link works.
3. Vercel env: set `APP_ONLY=1` (Production only), then redeploy web (`apps/web/scripts/deploy.sh`).
4. Set `app_config.min_version_code = 13` so old apps get the update prompt.
5. Rollback: remove `APP_ONLY` and redeploy.
