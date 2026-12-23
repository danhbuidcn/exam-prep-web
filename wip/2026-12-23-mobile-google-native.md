# APK: đăng nhập Google bằng bảng chọn tài khoản của Android (giống Daynest)

## Input
Owner (2026-12-23): "Daynest làm như nào thì bạn cho đăng nhập google như vậy là được mà? Daynest có cần verify gì đâu? vẫn chọn gg account bình thường" → chọn "làm giống Daynest, bỏ xác minh". Đưa vào release v0.7.0.

## Context
- Mẫu: Daynest `~/Documents/Projects/laboratory/daynest/app/src/features/auth/authService.ts` — `@react-native-google-signin/google-signin`, `GoogleSignin.configure({ webClientId })`, `GoogleSignin.signIn()` → `idToken` → `supabase.auth.signInWithIdToken({ provider: 'google', token })`. Ghi chú khoá: `daynest/docs/specs/sprint-1/F4-signing-and-version.md:29` (SHA-1 phải đăng ký vào OAuth client Android, thiếu thì lỗi).
- Exam Prep APK là WebView (`apps/mobile`), phiên đăng nhập nằm trong cookie của web. Sau khi có `idToken` ở native, phải tạo phiên cho WebView: web cần 1 đường nhận `idToken` (POST, không đặt token trên URL/log), gọi `signInWithIdToken` phía server, đặt cookie, chuyển về `next`. Dev chọn cách cụ thể, ghi lý do.
- Bản mở Chrome vừa làm ([mobile-google-login](2026-12-23-mobile-google-login.md)) giữ làm đường dự phòng khi máy không có Google Play Services hoặc bảng chọn lỗi cấu hình.
- Web trên trình duyệt: giữ nguyên. Đăng nhập email: giữ nguyên.
- Package `com.danhbuidcn.examprep` (`apps/mobile/app.config.ts:14`). APK ký bằng `~/.android/debug.keystore` khi chưa có khoá thật (`apps/mobile/scripts/release.sh:39-41`) → SHA-1 lấy từ file này (`keytool -list -v`). Không tạo khoá mới, không xoá file này.
- OAuth client web hiện có: project number `897940022687` (tên file client_secret trong thư mục env owner). Android client tạo cùng project đó. Supabase › Auth › Google: thêm client ID Android vào danh sách "Authorized Client IDs" nếu cần (chỉ thêm).
- Google Cloud: Chrome profile "Văn Thượng" cách C (`AI_coordinator/playbook/tools.md`), chỉ khi Chrome đã đóng; Chrome đang mở → KHÔNG đóng hộ, dừng, ghi "cần owner đóng Chrome", báo PM. Không đổi/xoá client cũ, không in secret.
- Không deploy, không build APK release ở đây — release v0.7.0 làm.
- Cỡ: M.

Lịch: devops ∥ mobile-dev → tech-lead → qa

## Mục: Google Cloud
Vai: devops
- [x] Lấy SHA-1 của `~/.android/debug.keystore`; tạo OAuth client loại Android (package + SHA-1) trong project `897940022687`; ghi client ID (không phải secret) vào `### Kết quả`
- [x] Supabase PROD › Auth › Google: thêm client ID Android vào Authorized Client IDs nếu Google Sign-In yêu cầu (chỉ thêm); ghi trước/sau

### Kết quả
- SHA-1 `~/.android/debug.keystore` (alias `androiddebugkey`): `19:2E:7A:01:09:E5:95:2C:EC:92:37:F2:2F:08:42:1E:87:21:86:6F`.
- 2026-12-23: owner tự tạo OAuth client Android `exam-prep-android` (project `exam-prep-517413`, số `897940022687`, ID bắt đầu `897940022687-jsl2…`), package `com.danhbuidcn.examprep` + SHA-1 trên. Lý do làm tay: Chrome bản mới chặn điều khiển tự động trên thư mục profile mặc định ("DevTools remote debugging requires a non-default data directory") → cách C trong playbook không còn dùng được.
- Supabase: không cần thêm. `idToken` từ bảng chọn có audience = client web (`webClientId`), trùng client đang cấu hình ở Supabase › Google (giống Daynest). Client Android chỉ để Google nhận ra app (package + SHA-1), code không dùng ID của nó.
- Khoá ký APK đổi (khoá thật) → thêm SHA-1 mới vào client Android này.

## Mục: Làm
Vai: mobile-dev
- [x] APK: nút "Đăng nhập bằng Google" trong WebView → bảng chọn tài khoản Android (`@react-native-google-signin/google-signin`, `webClientId` = client web) → `idToken` → web tạo phiên → vào app; huỷ → ở lại màn đăng nhập; lỗi bảng chọn → dùng đường mở Chrome cũ
- [x] Web: đường nhận `idToken` bằng POST, `signInWithIdToken` server, đặt cookie, `next` an toàn; không ghi token ra log
- [x] Test đơn vị (mobile + web) + tsc + lint xanh; ghi quyết định vào `docs/decisions.md`; env mới (nếu có) thêm tên vào `.env.example`

### Kết quả
- App: `WebShell.tsx` — khi WebView định mở Supabase authorize Google: `GoogleSignin.configure({webClientId})` → `signIn()` → `idToken` → `injectJavaScript(nativeSignInScript(...))` (`navigation.ts`). Huỷ (`isCancelledResponse`) → `/login`. Lỗi bảng chọn / không có `idToken` / thiếu `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` → đường Chrome cũ (`signInWithChrome`, giữ nguyên). Khoá `signingIn` chặn bấm đôi.
- Web: `apps/web/src/app/auth/native-google/route.ts` — POST JSON `{idToken}`, bắt header `x-exam-app: 1`, `signInWithIdToken({provider:"google"})`, cookie đặt qua `userDb()`; không log, không để token trên URL. Trả 403/400/401/200.
- Quyết định tự chọn: dùng `fetch` + header tuỳ chỉnh (không dùng form POST) vì header ép trình duyệt gửi preflight CORS → trang khác không gọi được (không bị login CSRF); `next` do app giữ (đã lọc ở `googleAuthRequest`), phía trang chỉ dùng đường dẫn `/…`. Không thêm plugin Expo (Android không cần; iOS chưa làm). `npm i` thêm `@react-native-google-signin/google-signin ^17.0.0` → build APK phải prebuild lại.
- Env mới: `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` (thêm vào `apps/mobile/.env.example`). **Release v0.7.0 phải có biến này trong `apps/mobile/.env`** (client web project 897940022687) và client Android ở Google Cloud (mục Google Cloud đang chờ owner đóng Chrome), nếu không APK dùng đường Chrome.
- Test: mobile jest 27/27 (thêm 1 test `nativeSignInScript`), `tsc` sạch, `expo lint` 0 lỗi; web vitest route 4/4, `tsc` sạch, eslint sạch. Chạy thật script bằng node với `fetch` giả: gọi đúng `/auth/native-google` kèm header rồi `location.replace(next)`. Chưa chạy bảng chọn trên máy (cần client Android; việc của QA/owner).
- Supabase PROD "Authorized Client IDs"/bỏ kiểm nonce: chưa đụng (mục Google Cloud). Lưu ý: token native không có nonce nên cần Supabase Google không bắt nonce (mặc định `signInWithIdToken` không nonce vẫn chạy).
- Ghi `docs/decisions.md`. Kinh nghiệm: WebView nhận phiên từ native nhanh nhất bằng `fetch` same-origin có header riêng, không cần token trên URL.
- Đã dọn: không có tiến trình/tệp tạm.

## Mục: Duyệt kỹ thuật
Vai: tech-lead
Phụ thuộc: Làm, Google Cloud
- [x] Rà diff: token không lộ (URL/log/state), chỉ app gọi được đường nhận token theo đúng cách, web trên trình duyệt không đổi, Supabase/Google chỉ thêm
- [x] Ghi lỗi tìm được + đã sửa vào `### Kết quả`

### Kết quả
- Rà diff `d9c20509`: token chỉ nằm trong body POST và trong script inject vào WebView (JSON.stringify, không có trên URL, log, state). Route `native-google` không log; không có chỗ lưu token.
- Chỉ app gọi được: cần header `x-exam-app: 1`; header tuỳ chỉnh bắt trình duyệt gửi preflight, route không trả CORS nên trang khác bị chặn. Ghi chú: header này không phải bí mật, chặn đúng là nhờ CORS. Đủ cho login CSRF, vì kẻ tấn công chỉ đăng nhập được bằng token Google hợp lệ.
- Web trình duyệt: không đổi (chỉ thêm route mới; app mobile chỉ bắt URL authorize của Supabase). Supabase/Google: chưa đụng gì (mục Google Cloud còn chờ owner đóng Chrome).
- **Lỗi tìm được + đã sửa:** `googleAuthRequest` cho qua `next` kiểu `/\evil.com` (WebView đọc thành `//evil.com`, chuyển sang trang lạ sau đăng nhập). Sửa: loại `next` có dấu `\` (`navigation.ts`), thêm test; jest navigation 12/12, tsc sạch.
- Còn lại (không chặn): token native cần Supabase Google không bắt nonce; `webClientId` phải trùng client Google đã cấu hình trong Supabase; cần client Android + SHA-1 trước khi QA chạy bảng chọn thật.

## Mục: Kiểm thử
Vai: qa
Phụ thuộc: Duyệt kỹ thuật
- [x] Build APK debug (ký `~/.android/debug.keystore`), chạy máy ảo Android có Google Play nếu được: bảng chọn hiện, chọn → vào app; huỷ; email vẫn chạy; web trình duyệt vẫn đăng nhập Google
- [x] Ghi kết quả + ảnh vào `### Kết quả`; phần không kiểm được → ghi các bước owner thử trên điện thoại sau release

### Kết quả
**Chưa chạy bảng chọn thật trên máy ảo** (không có ảnh). Lý do: chạy thật cần 3 thứ chưa có: (1) client OAuth Android — mục Google Cloud còn chờ owner đóng Chrome; (2) `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` trong `apps/mobile/.env` (file chưa có); (3) web có route `/auth/native-google` đã deploy (chưa deploy, theo luật plan). Thiếu (1) thì Google trả lỗi cấu hình, app rơi về đường Chrome. Build APK + máy ảo (có sẵn `Pixel_5_API_35_Play`) chỉ để thấy lỗi đó, nên không chạy, đỡ tốn máy dùng chung.

| Kiểm | Kết quả | Bằng chứng |
| --- | --- | --- |
| Test mobile | ĐẠT | `npm test -w apps/mobile`: 5 suite, 28/28 |
| Kiểu (tsc) mobile | ĐẠT | `tsc --noEmit -p apps/mobile` thoát 0 |
| Route web `native-google` | ĐẠT | `vitest run src/app/auth`: 4/4 |
| Module Google gắn vào app Android | ĐẠT | `expo prebuild --platform android` xong; `react-native config` liệt kê `@react-native-google-signin/google-signin`. Đã xoá thư mục `android/` sinh ra |
| Huỷ → ở lại `/login`; lỗi bảng chọn → đường Chrome; `next` chứa `\` bị chặn | ĐẠT (mức test đơn vị) | `navigation.test.ts` 12/12 |
| Bảng chọn hiện, chọn → vào app | CHƯA KIỂM | cần client Android + `.env` |
| Email vẫn chạy; web trình duyệt Google vẫn chạy | CHƯA KIỂM trên máy | diff chỉ thêm route mới; web không đổi (tech-lead đã rà) |

Khách (customer-feedback): không có dòng khớp QA + exam-prep-web.

**Việc owner làm sau khi có client Android (trước/sau release v0.7.0):**
1. Đóng Chrome, chạy lại mục Google Cloud: tạo client Android (`com.danhbuidcn.examprep`, SHA-1 `19:2E:7A:01:09:E5:95:2C:EC:92:37:F2:2F:08:42:1E:87:21:86:6F`), thêm vào Supabase › Auth › Google › Authorized Client IDs.
2. Đặt `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` (client web, project 897940022687) trong `apps/mobile/.env`; build APK mới (có prebuild lại vì thêm module native); deploy web.
3. Cài APK trên điện thoại có Google Play: bấm "Đăng nhập bằng Google" → hiện bảng chọn tài khoản → chọn → vào app (mong đợi: không mở Chrome).
4. Bấm Huỷ trong bảng chọn → ở lại màn đăng nhập.
5. Đăng nhập email → vẫn vào được. Mở web trên Chrome máy tính → đăng nhập Google vẫn chạy.
6. Nếu bảng chọn báo lỗi mà app mở Chrome: SHA-1 hoặc package sai ở client Android.

Quyết định tự chọn: không build APK/máy ảo khi 3 điều kiện chưa có (kết quả chắc chắn là đường dự phòng, không chứng minh gì thêm). Kinh nghiệm: kiểm tra điều kiện chạy thật (client, env, deploy) trước khi dựng máy ảo.
Đã dọn: xoá `apps/mobile/android/`; không còn tiến trình nào.

### MR
Title: feat(mobile): sign in with Google through the Android account picker

#### Summary
- The APK now opens the Android account picker (`@react-native-google-signin/google-signin`) when the WebView starts Google sign-in, then sends the `idToken` to the new web route `POST /auth/native-google`, which creates the session cookie with `signInWithIdToken`.
- Cancel keeps the user on `/login`; picker errors or a missing `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` fall back to the existing Chrome flow.
- Rejects `next` paths containing a backslash (`/\evil.com`) after sign-in.

#### Impact
- New native dependency: the next APK needs `expo prebuild` again. New env `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` (name added to `apps/mobile/.env.example`).
- Web in the browser and email sign-in are unchanged (one new route only).
- Needs an Android OAuth client (package `com.danhbuidcn.examprep` + debug-keystore SHA-1) in Google Cloud; not created yet.

#### Note
- Tested: mobile jest 28/28, mobile `tsc` clean, web route vitest 4/4, `expo prebuild` links the Google module.
- Not tested on a device (no Android client, no `.env`, route not deployed). Owner steps are in the "Kiểm thử" section of the plan.

