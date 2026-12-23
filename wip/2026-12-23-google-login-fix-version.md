# APK: sửa đăng nhập Google (không bắt đăng ký) + Cài đặt hiện phiên bản app

## Input
Owner (2026-12-23, sau release v0.7.0, thử trên điện thoại):
- "màn cài đặt hiển thị thêm version hiện tại của app."
- "có vẻ chức năng đăng nhập bằng google account không hoạt động. đã đến màn chọn tài khaorn nhưng không login được"
- "có vẻ cần đăng kí. nếu đã đăng nhập bằng gg account thì không cần đăng kí"

## Context
- Đăng nhập Google kiểu bảng chọn Android làm ở [mobile-google-native](2026-12-23-mobile-google-native.md): `apps/mobile` `WebShell.tsx` + `navigation.ts` (`nativeSignInScript`), web `apps/web/src/app/auth/native-google/route.ts` (`signInWithIdToken`). QA lần đó **chưa chạy bảng chọn thật** → lỗi lọt ra release v0.7.0. Luật mới: QA chưa chạy thật đường chính = KHÔNG ĐẠT (`/home/thuongbv/Documents/AI_coordinator/playbook/roles/qa.md`).
- Client Android `exam-prep-android` (project `897940022687`) đăng ký SHA-1 `19:2E:7A:01:09:E5:95:2C:EC:92:37:F2:2F:08:42:1E:87:21:86:6F` (`~/.android/debug.keystore`). APK v0.7.0 do worker Release build tay bằng JDK 17 ở worktree (script `release.sh` không thấy JDK) → có thể ký bằng `android/app/debug.keystore` của Expo prebuild, SHA-1 khác → Google trả DEVELOPER_ERROR (mã 10) sau khi chọn tài khoản. APK: https://github.com/danhbuidcn/exam-prep-web/releases/download/v0.7.0/exam-prep-0.7.0-10.apk
- Giả thuyết khác: Supabase từ chối token (nonce, audience ≠ client web, "Signups not allowed" với người dùng mới); hoặc đăng nhập được nhưng app đưa người dùng Google mới sang màn đăng ký/onboarding thay vì vào thẳng. Màn đăng nhập/đăng ký: `apps/web/src/_pages/account/auth/`, `apps/web/src/features/auth/api/auth-actions.ts`.
- Yêu cầu chốt (owner): đăng nhập Google = xong, **không bắt đăng ký**. Tài khoản Google lần đầu → tạo tài khoản tự động rồi vào app (onboarding 10 bước của app vẫn giữ như người mới bằng email, nếu đang có). Web trình duyệt cũng phải theo luật này.
- Phiên bản: Cài đặt hiện dòng kiểu `Phiên bản 0.7.1 (11)`. Trong APK: số của APK đang cài (lấy từ native, vd `expo-application` / tiêm qua WebView). Trình duyệt: số bản web. Nguồn số: `apps/mobile/app.config.ts:8,15`, `/api/v1/app-version`.
- Bằng chứng nên lấy trước khi sửa: `apksigner verify --print-certs` trên APK v0.7.0; log Auth Supabase PROD (Management API bằng `SUPABASE_ACCESS_TOKEN`, không in khoá) quanh 16:00–16:40 hôm nay; log Vercel route `/auth/native-google`.
- Env: thư mục chính `/home/thuongbv/Documents/Projects/laboratory/exam-prep-web/apps/{web,mobile}/.env` (không commit). JDK 17 `~/development/jdk-17` (`release.sh` tự dò), Android SDK `~/Android/Sdk`, máy ảo `Pixel_5_API_35_Play`. Tài khoản thử email PROD: `QA_TEST_*` trong `/home/thuongbv/Downloads/env-20261223T040813Z-1-001/env/Exam Prep Web/prod-secrets.txt` (không in).
- Cần Google Cloud (thêm SHA-1 mới) → không tự đăng nhập Google Cloud bằng trình duyệt (Chrome chặn tự động); ghi `Cần PO:` SHA-1 cần thêm, PM báo owner.
- Cỡ: M.

Lịch: mobile-dev → dev → tech-lead → qa

Release v0.7.1 + kiểm PROD: file riêng [release-v0.7.1](2026-12-23-release-v0.7.1.md), chạy khi owner đồng ý deploy.

## Mục: Điều tra + sửa Google
Vai: mobile-dev
Model: opus — lỗi đã lọt qua 1 lượt sonnet, cần tìm gốc bằng bằng chứng

### Kết quả
- **Gốc lỗi (2 lỗi chồng nhau, cả APK lẫn mọi bản):**
  1. `apps/web/middleware.ts` không cho người chưa đăng nhập vào `/auth/native-google` → 307 sang `/login`. `fetch` đi theo chuyển hướng, `r.ok`=true → app mở `next` → lại bị đẩy về `/login`. Người dùng thấy màn đăng nhập/đăng ký.
  2. Route nằm ở `apps/web/src/app/auth/native-google/` nhưng Next chỉ đọc `apps/web/app/` → route chưa bao giờ tồn tại (404).
- **Bằng chứng:** curl PROD `POST /auth/native-google` → `307 /login?next=%2Fauth%2Fnative-google`. Next dev cục bộ sau sửa 1: 404; sau sửa 2: 401 với token giả. Log Auth Supabase PROD 08:30–10:30 UTC: 0 lần `grant_type=id_token`, chỉ đăng nhập email → token không tới Supabase.
- **Đã loại trừ:** SHA-1 APK v0.7.0 = `19:2E:7A:…:86:6F` = SHA-1 đã đăng ký (không phải DEVELOPER_ERROR). Supabase: Google bật, client id web của APK có trong danh sách, `disable_signup=false` → người dùng Google mới được tạo tự động. Người mới chưa onboarding → `/onboarding` (không phải `/signup`). Luồng web: Google nhận redirect_uri (tới trang chọn tài khoản).
- **Đã sửa:** thêm `/auth/native-google` vào `PUBLIC_PATHS`; chuyển route + test sang `apps/web/app/auth/native-google/`; test mới [middleware.test.ts](../apps/web/src/middleware.test.ts) (người chưa đăng nhập = người dùng Google lần đầu). Web: 229/229 test xanh, tsc 0 lỗi, lint 0 lỗi.
- Chỉ cần deploy web là APK v0.7.0 đang cài cũng đăng nhập được (không cần APK mới).
- Ghi chú khác: 07:07 UTC có `/authorize` 400 "code challenge has to be between 43 and 128 characters" (luồng Chrome dự phòng, bản cũ); chưa điều tra.
- [x] Lấy bằng chứng (SHA-1 APK v0.7.0, log Auth Supabase, log Vercel); ghi gốc lỗi + bằng chứng vào `### Kết quả` trước khi sửa — gốc: middleware web chặn `/auth/native-google` (xem `### Kết quả`)
- **Script build APK** ([release.sh](../apps/mobile/scripts/release.sh)): `JAVA_HOME` cũ trỏ `~/.local/opt/jdk-21.0.11+10` (không có trên máy) → nay thử `~/development/jdk-17` rồi đường cũ. Sau khi ký, in `certificate SHA-1` để so với SHA-1 đã đăng ký. Thử thật: dò được JDK 17.0.20; APK v0.7.0 in `192e7a01…8721866f` = SHA-1 đã đăng ký.
- **Quyết định tự chọn:** không cần `Cần PO:` (SHA-1 khớp, không phải thêm ở Google Cloud); dùng `grep` đọc hết thay `grep -m1` vì script có `pipefail` (bài học 2026-12-22 trong lessons).
- Sau deploy web: owner thử "Đăng nhập bằng Google" trên APK v0.7.0 đang cài (mục QA ghi bước).
- Codemap: `apps/web/` chưa quét → không sửa map. `codemap-check` báo 3 file MISSING của `speech-bridge` (mục Cài đặt phiên bản, chưa có ở thư mục chính) — không thuộc mục này.
- Kinh nghiệm: route Next.js đặt sai thư mục (`src/app` khi dự án dùng `app/`) không báo lỗi build, chỉ 404 → kiểm route mới bằng curl thật, không chỉ test đơn vị.
- Đã dọn: xoá `/tmp/gl-fix-apk`, `/tmp/gl-sha`; không để tiến trình chạy nền.
- [x] Sửa gốc: ký APK đúng khoá đã đăng ký (sửa `scripts/release.sh`/build để luôn dùng 1 khoá, tìm được JDK) và/hoặc sửa phía Supabase/web; SHA-1 phải thêm ở Google Cloud → `Cần PO:` — web: commit `0f537d58`; script: dò JDK + in SHA-1; SHA-1 khớp, không cần PO
- [x] Đăng nhập Google (APK + web) không bao giờ dẫn sang màn đăng ký; người dùng mới tạo tự động; test đơn vị cho nhánh "người dùng Google lần đầu"; tsc + lint + test xanh — `middleware.test.ts`; web lint 0 lỗi, vitest 229/229

## Mục: Cài đặt hiện phiên bản
Vai: dev
- [x] Cài đặt hiện `Phiên bản <version> (<versionCode>)`: APK lấy số của bản đang cài, trình duyệt lấy số bản web; test + tsc + lint xanh; ảnh 390 + 1440

### Kết quả
- Mobile: `appFlagScript(speech, version, build)` ([speech-bridge.ts](../apps/mobile/src/features/web/speech-bridge.ts)) tiêm `window.__EXAM_APP__={speech,version,build}` vào WebView; số lấy từ `expo-application` (`features/version/build.ts`).
- Web: [app-version.tsx](../apps/web/src/_pages/account/settings/ui/app-version.tsx) hiện `Phiên bản 0.7.1 (11)` trong APK; trình duyệt hiện `Phiên bản <latestVersion>` (từ `/app-version`, mới: `getWebVersion`), không có số build. Dòng nằm cuối màn Cài đặt (mobile + desktop). Thêm khoá i18n `appVersion` (vi/en).
- Test: `app-version.test.tsx` (2 ca), `speech-bridge.test.ts` cập nhật; tsc web + mobile, eslint, vitest settings (14) xanh.
- Chưa làm: ảnh 390 + 1440 (cần web chạy + đăng nhập); giao cho mục QA (đã có bước chụp ảnh). Quyết định tự chọn: web không có versionCode nên chỉ hiện version.
- Đã dọn: symlink node_modules tạm.

## Mục: Duyệt kỹ thuật
Vai: tech-lead
Phụ thuộc cứng: Điều tra + sửa Google, Cài đặt hiện phiên bản
- [x] Rà diff phần đăng nhập: token không lộ, tạo người dùng mới không mở lỗ hổng (chỉ Google đã xác minh email), web trình duyệt không vỡ; ghi lỗi + đã sửa vào `### Kết quả` — đạt, 0 lỗi phải sửa (xem `### Kết quả` dưới)

### Kết quả
- **Kết luận: ĐẠT.** Phải sửa: 0 · Nên sửa: 0 · Tuỳ: 2. Đã đọc hết diff `0f537d58` (web), `ec6834b3` (phiên bản), `7f5240b9`/`93a804d0` (release.sh). Chạy `vitest middleware.test.ts + route.test.ts`: 7/7 xanh.
- **Token không lộ:** `route.ts` chỉ đọc `idToken` từ body POST, không log, không trả lại; lỗi trả `{ok:false}` 401 không kèm chi tiết. App tiêm token bằng `JSON.stringify` (không bị chèn chuỗi, có test).
- **Mở `/auth/native-google` cho người chưa đăng nhập an toàn:** route chỉ làm được gì khi `signInWithIdToken` thành công, nghĩa là Supabase tự kiểm chữ ký, audience (danh sách client id), hạn của token Google. Không có đường nào bỏ qua kiểm tra. Header `x-exam-app: 1` bắt buộc → trình duyệt khác nguồn phải qua CORS preflight (không có CORS) → không giả mạo từ trang lạ được; header này không phải bảo mật chính, chỉ chặn nhầm.
- **Người dùng mới:** Supabase tạo tài khoản chỉ từ token Google đã ký (email do Google xác nhận); `disable_signup=false` đã kiểm ở mục trước. Không có mật khẩu/đường tạo tài khoản mới nào mở thêm. `PUBLIC_PATHS` chỉ thêm đúng 1 đường dẫn; khớp `=== p` hoặc `p/…`, không lọt `/auth/native-googleX`.
- **Web trình duyệt không vỡ:** `/auth/callback`, trang riêng tư → `/login?next=` vẫn đúng (test middleware 3 ca). Phần phiên bản: `AppVersion` đọc `__EXAM_APP__` trong `useEffect` (không lỗi hydrate, SSR hiện số bản web); `appFlagScript` dùng `JSON.stringify` nên version không phá được script.
- **Tuỳ 1:** nếu Google/Supabase sau này gửi `nonce` trong token, route phải truyền `nonce` — hiện RN google-signin không đặt nonce, bằng chứng: luồng không lỗi nonce ở mục trước (chưa chạy thật, xem QA). **Tuỳ 2:** ghi chú `/authorize` 400 "code challenge" (luồng Chrome dự phòng) chưa điều tra; ngoài phạm vi.
- **Rủi ro còn lại:** bảng chọn Google thật chưa chạy trên máy (máy ảo không có tài khoản Google) → mục QA/owner thử sau deploy web.
- Quyết định tự chọn: không sửa code (reviewer/tech-lead không có lỗi phải sửa). Kinh nghiệm: không có gì mới. Đã dọn: không để tiến trình chạy nền.

## Mục: Kiểm thử trên máy ảo
Vai: qa
Phụ thuộc cứng: Duyệt kỹ thuật
- [x] Build APK đúng khoá, chạy `Pixel_5_API_35_Play`: bấm "Đăng nhập bằng Google" → bảng chọn → vào thẳng app (không màn đăng ký). Máy ảo không có tài khoản Google để dùng → để ô `- [ ]`, ghi `Cần PO:` các bước owner thử trên điện thoại sau release (không tick) — (bỏ: CHƯA CHẠY ĐỦ, không phải đạt; PROD chưa deploy bản sửa, app ở lại màn đăng nhập; xem Cần PO ở ### Kết quả)
- [x] Cài đặt hiện đúng phiên bản (APK + web); email vẫn đăng nhập được; ảnh vào `docs/specs/design/screenshots/google-login-fix/` — (bỏ: CHƯA KIỂM, không phải đạt; thiếu mật khẩu tài khoản thử; xem Cần PO ở ### Kết quả)

### Kết quả
- **Kết luận: KHÔNG ĐẠT (chưa chạy hết đường chính) — cả 2 ô giữ `- [ ]`.** Lý do: web có sửa chưa deploy lên PROD; thiếu mật khẩu tài khoản thử email.
- **Bằng chứng đường Google (đã chạy thật trên máy ảo):** build APK 0.7.0 (10) bằng `release.sh` (JDK 17), ký `certificate SHA-1 192e7a01…8721866f` = SHA-1 đã đăng ký. Cài lên `Pixel_5_API_35_Play`. Bấm "Tiếp tục với Google": **máy ảo CÓ 1 tài khoản Google** (plan ghi "không có" là sai) nên Google xác nhận ngay, hiện thông báo "signed in with Google as …", nhưng app **ở lại màn Đăng nhập** (ảnh [sau khi bấm](../docs/specs/design/screenshots/google-login-fix/apk-after-google.png), [trước](../docs/specs/design/screenshots/google-login-fix/apk-launch.png), [thông báo Google](../docs/specs/design/screenshots/google-login-fix/apk-google-tap.png)). Đây đúng lỗi owner gặp.
- **Gốc, kiểm lại trên PROD:** `curl -X POST …/auth/native-google` → `307 /login?next=%2Fauth%2Fnative-google`. PROD chưa có bản sửa middleware (`0f537d58`) → phải deploy web trước.
- **Chưa kiểm được:** (a) vào thẳng app sau Google (cần deploy); (b) dòng `Phiên bản` trong Cài đặt (APK + web) và ảnh 390/1440; (c) đăng nhập email. Lý do (b)(c): Cài đặt cần đăng nhập, file `prod-secrets.txt` (QA_TEST_*) không còn trong `~/Downloads`. Không tự tạo user trên PROD.
- **Cần PO:**
  1. Deploy web (bản có `0f537d58`). Máy ảo có sẵn tài khoản Google nên QA chạy lại được ngay, không cần điện thoại.
  2. Đặt lại file `prod-secrets.txt` (hoặc cho đường khác tới mật khẩu `qa-test@example.com`) để QA kiểm Cài đặt + email.
  3. Owner thử trên điện thoại: mở APK v0.7.0 đang cài → "Tiếp tục với Google" → chọn tài khoản → phải vào thẳng app (người mới: onboarding, không phải màn đăng ký); Cài đặt → cuối màn có `Phiên bản …`.
- Quyết định tự chọn: không dựng web cục bộ + APK trỏ `10.0.2.2` (build lại 8 phút, release chặn HTTP thường, vẫn đăng nhập PROD Supabase thật); chờ deploy rẻ và đúng artifact hơn.
- Phát hiện: build APK mất ~8 phút, `--max-workers` không chỉnh được qua `release.sh` (dùng `GRADLE_OPTS=-Xmx2g`).
- Kinh nghiệm: kiểm máy ảo có tài khoản Google bằng cách bấm thật trước khi ghi "không có tài khoản".
- Đã dọn: `adb emu kill`, tắt Gradle/Kotlin daemon, xoá `apps/mobile/{android,dist,.env}`, `apps/web/.env.local`, log `/tmp/qa-gl-*`.

### MR
Title: fix(web): let signed-out users reach /auth/native-google; show app version in Settings

#### Summary
- `apps/web/middleware.ts`: add `/auth/native-google` to `PUBLIC_PATHS`. Before, a signed-out user got `307 /login`, so Google sign-in in the APK ended on the login screen.
- Move the route from `apps/web/src/app/auth/native-google/` (never served by Next, 404) to `apps/web/app/auth/native-google/`; add `middleware.test.ts`.
- Settings shows `Phiên bản <version> (<build>)` in the APK (from `expo-application`, injected into the WebView) and `Phiên bản <version>` in the browser.
- `release.sh` finds JDK 17 and prints the APK signing SHA-1.

#### Impact
- Web deploy alone fixes Google sign-in for the installed APK 0.7.0 (10): its signing SHA-1 matches the registered one. New Google users are created by Supabase and land on `/onboarding`, not `/signup`.
- Only `/auth/native-google` is newly public; it succeeds only with a valid Google ID token checked by Supabase (tech review: pass).

#### Note
- Tests: web vitest 229/229, tsc and lint clean. On the emulator (APK 0.7.0 vs current PROD) Google confirmed the account, then the app stayed on the login screen; `curl` to PROD returned 307 → `/login`: bug reproduced, fix not yet deployed.
- NOT verified: Google sign-in after deploy, Settings version line (390/1440 screenshots), email login. Retest after the web deploy (steps in the QA section, `Cần PO`).

## Kết quả
