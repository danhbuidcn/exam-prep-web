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
- Env: thư mục chính `/home/thuongbv/Documents/Projects/laboratory/exam-prep-web/apps/{web,mobile}/.env` (không commit). JDK 21 `~/.local/opt/jdk-21.0.11+10`, Android SDK `~/Android/Sdk`, máy ảo `Pixel_5_API_35_Play`. Tài khoản thử email PROD: `QA_TEST_*` trong `/home/thuongbv/Downloads/env-20261223T040813Z-1-001/env/Exam Prep Web/prod-secrets.txt` (không in).
- Cần Google Cloud (thêm SHA-1 mới) → không tự đăng nhập Google Cloud bằng trình duyệt (Chrome chặn tự động); ghi `Cần PO:` SHA-1 cần thêm, PM báo owner.
- Cỡ: M.

Lịch: mobile-dev → dev → tech-lead → qa

Release v0.7.1 + kiểm PROD: file riêng [release-v0.7.1](2026-12-23-release-v0.7.1.md), chạy khi owner đồng ý deploy.

## Mục: Điều tra + sửa Google
Vai: mobile-dev
Model: opus — lỗi đã lọt qua 1 lượt sonnet, cần tìm gốc bằng bằng chứng
- [ ] Lấy bằng chứng (SHA-1 APK v0.7.0, log Auth Supabase, log Vercel); ghi gốc lỗi + bằng chứng vào `### Kết quả` trước khi sửa
- [ ] Sửa gốc: ký APK đúng khoá đã đăng ký (sửa `scripts/release.sh`/build để luôn dùng 1 khoá, tìm được JDK) và/hoặc sửa phía Supabase/web; SHA-1 phải thêm ở Google Cloud → `Cần PO:`
- [ ] Đăng nhập Google (APK + web) không bao giờ dẫn sang màn đăng ký; người dùng mới tạo tự động; test đơn vị cho nhánh "người dùng Google lần đầu"; tsc + lint + test xanh

## Mục: Cài đặt hiện phiên bản
Vai: dev
- [ ] Cài đặt hiện `Phiên bản <version> (<versionCode>)`: APK lấy số của bản đang cài, trình duyệt lấy số bản web; test + tsc + lint xanh; ảnh 390 + 1440

## Mục: Duyệt kỹ thuật
Vai: tech-lead
Phụ thuộc cứng: Điều tra + sửa Google, Cài đặt hiện phiên bản
- [ ] Rà diff phần đăng nhập: token không lộ, tạo người dùng mới không mở lỗ hổng (chỉ Google đã xác minh email), web trình duyệt không vỡ; ghi lỗi + đã sửa vào `### Kết quả`

## Mục: Kiểm thử trên máy ảo
Vai: qa
Phụ thuộc cứng: Duyệt kỹ thuật
- [ ] Build APK đúng khoá, chạy `Pixel_5_API_35_Play`: bấm "Đăng nhập bằng Google" → bảng chọn → vào thẳng app (không màn đăng ký). Máy ảo không có tài khoản Google để dùng → để ô `- [ ]`, ghi `Cần PO:` các bước owner thử trên điện thoại sau release (không tick)
- [ ] Cài đặt hiện đúng phiên bản (APK + web); email vẫn đăng nhập được; ảnh vào `docs/specs/design/screenshots/google-login-fix/`

## Kết quả` trước khi sửa
- [ ] Sửa gốc: ký APK đúng khoá đã đăng ký (sửa `scripts/release.sh`/build để luôn dùng 1 khoá, tìm được JDK) và/hoặc sửa phía Supabase/web; SHA-1 phải thêm ở Google Cloud → `Cần PO:`
- [ ] Đăng nhập Google (APK + web) không bao giờ dẫn sang màn đăng ký; người dùng mới tạo tự động; test đơn vị cho nhánh "người dùng Google lần đầu"; tsc + lint + test xanh

## Mục: Cài đặt hiện phiên bản
Vai: dev
- [ ] Cài đặt hiện `Phiên bản <version> (<versionCode>)`: APK lấy số của bản đang cài, trình duyệt lấy số bản web; test + tsc + lint xanh; ảnh 390 + 1440

## Mục: Duyệt kỹ thuật
Vai: tech-lead
Phụ thuộc cứng: Điều tra + sửa Google, Cài đặt hiện phiên bản
- [ ] Rà diff phần đăng nhập: token không lộ, tạo người dùng mới không mở lỗ hổng (chỉ Google đã xác minh email), web trình duyệt không vỡ; ghi lỗi + đã sửa vào `### Kết quả`

## Mục: Kiểm thử trên máy ảo
Vai: qa
Phụ thuộc cứng: Duyệt kỹ thuật
- [ ] Build APK đúng khoá, chạy `Pixel_5_API_35_Play`: bấm "Đăng nhập bằng Google" → bảng chọn → vào thẳng app (không màn đăng ký). Máy ảo không có tài khoản Google để dùng → để ô `- [ ]`, ghi `Cần PO:` các bước owner thử trên điện thoại sau release (không tick)
- [ ] Cài đặt hiện đúng phiên bản (APK + web); email vẫn đăng nhập được; ảnh vào `docs/specs/design/screenshots/google-login-fix/`

## Mục: Release v0.7.1
Vai: release-manager
Phụ thuộc: Kiểm thử trên máy ảo
Deploy: có
- [ ] Gộp vào `main`, test xanh; `scripts/release.sh 0.7.1 11` (deploy web, APK ký đúng khoá đã đăng ký SHA-1, tag `v0.7.1`, GitHub Release kèm APK, ghi `app_config`); `apksigner` in SHA-1 APK = SHA-1 đã đăng ký
- [ ] Ghi link Release, APK, SHA-1, ghi chú bản (tiếng Việt, ngắn) vào `### Kết quả`

## Mục: Kiểm PROD
Vai: qa
Phụ thuộc cứng: Release v0.7.1
- [ ] PROD web: Cài đặt hiện `0.7.1`; đăng nhập Google trên trình duyệt không qua màn đăng ký (nếu có cách tự động hợp lệ; không thì `Cần PO:`); `/api/v1/app-version` = 0.7.1 / 11; ghi kết quả + ảnh

## Kết quả
