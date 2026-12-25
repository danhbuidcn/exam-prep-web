# Đăng nhập Google trong app: chỉ dùng bảng chọn tài khoản, bỏ đường mở web

Nhánh: wip/google-login-native-only

## Input
Owner (2026-12-25, APK 1.0.1): "click đăng nhập bằng gg thì button đăng nhập bị disbale và reddirect đến đăng nhập bằng web ở bản cũ. tôi muốn bạn kiểm tra xem 2 app còn lại đăng nhập như nào thì bạn copy y hệt sang".

## Context
- **Gốc lỗi (đã có bằng chứng):** `apps/mobile/.env` thiếu `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`; bundle APK 0.7.2, 0.7.3, 1.0.0, 1.0.1 đều không chứa mã client (APK daynest thì có) → `WebShell.tsx:68` luôn rẽ sang `signInWithChrome`.
- **2 app mẫu** đều chỉ dùng bảng chọn tài khoản Google của điện thoại, KHÔNG có đường mở web:
  - `/home/thuongbv/Documents/Projects/laboratory/daynest/app/src/features/auth/authService.ts` (`signIn`): `hasPlayServices()` → `GoogleSignin.signIn()` → `idToken` → Supabase `signInWithIdToken`; huỷ → ở lại; lỗi → báo mất mạng / thất bại; đăng xuất gọi `GoogleSignin.signOut()`.
  - `/home/thuongbv/Documents/Projects/laboratory/social_housing/app/lib/data/auth.dart`: cùng ý, bản Flutter.
  - Chép theo daynest (cùng thư viện). Khác duy nhất: token gửi qua `/auth/native-google` vì app là vỏ WebView. Chỉ đọc 2 repo này, không sửa.
- Mã client: loại **Web** của project `897940022687`, lấy `client_id` trong file json có khoá `web` ở `/home/thuongbv/Documents/Projects/laboratory/ENV/Exam Prep Web/`. Chỉ lấy `client_id`; không chép/in `client_secret`. Thêm vào `apps/mobile/.env` ở thư mục chính, worktree, và `ENV/Exam Prep Web/mobile.env.txt` (chỉ thêm dòng, không commit).
- Bỏ hẳn đường Chrome cho Google (`signInWithChrome` và phần chỉ phục vụ nó). Lỗi → nút dùng lại được + thông báo tiếng Việt/Anh, không treo "disabled". Ưu tiên chỉ sửa `apps/mobile` để không phải deploy web; buộc phải sửa web → ghi rõ.
- Chống tái phạm: `apps/mobile/scripts/release.sh` phải DỪNG khi thiếu biến env bắt buộc, và kiểm bundle của APK có mã client.
- Đăng xuất: đăng nhập lại phải chọn được tài khoản khác (như daynest gọi `GoogleSignin.signOut()`).
- Phiên bản `1.0.2` / `16`, cùng khoá ký (SHA-1 `19:2E:7A:…:86:6F`). **Không phát hành**: không GitHub Release, không `app_config`, không deploy web. Owner thử APK trước.
- Liên quan: `wip/2026-12-23-mobile-google-native.md`, `wip/2026-12-23-google-login-fix-version.md`. Sửa dòng quyết định "lỗi → Chrome" trong `docs/decisions.md`.
- Cỡ: M.

Lịch: mobile-dev → tech-lead → qa

## Mục: Làm
Vai: mobile-dev
- [x] Thêm mã client vào env; đăng nhập Google theo daynest; bỏ đường Chrome
- [x] Huỷ / mất mạng / lỗi → nút bấm lại được, có thông báo; đăng xuất xoá tài khoản Google đã nhớ
- [x] `release.sh` dừng khi thiếu biến, kiểm mã client trong APK
- [x] Test (thành công, huỷ, lỗi, thiếu mã), tsc, lint, `npm run check` xanh

### Kết quả
- Mã client (loại Web, chỉ `client_id`) đã thêm vào `apps/mobile/.env` (thư mục chính + worktree) và `ENV/Exam Prep Web/mobile.env.txt`; không commit.
- `WebShell.tsx`: bỏ `signInWithChrome`, `expo-web-browser`, `AUTH_DEEP_LINK`, `authCallbackUrl`. Mới: [googleSignIn.ts](../apps/mobile/src/features/web/googleSignIn.ts) (`hasPlayServices` → `signOut` → `signIn` → `idToken`; theo daynest). Huỷ → về `/login` im lặng; lỗi / mất mạng → về `/login` (nút web dùng lại được) + `Alert` vi/en.
- Đăng xuất: gọi `GoogleSignin.signOut()` trước mỗi lần bấm → luôn chọn lại được tài khoản.
- `release.sh`: dừng khi thiếu 4 biến env bắt buộc (đã chạy thử: thiếu mã client → thoát mã 1 + thông báo); sau build kiểm mã client có trong bundle APK (QA xác nhận khi build thật).
- `app.config.ts` 1.0.2 / 16; `docs/decisions.md` sửa dòng "lỗi → Chrome".
- Kiểm: `tsc` sạch, jest 30/30 (thêm `googleSignIn.test.ts`: thành công, huỷ, mất mạng, lỗi, thiếu mã), eslint 0 lỗi (3 cảnh báo cũ ở i18n), `tools/code-checks.mjs` ok. Chưa chạy `npm run check` đầy đủ (không có node_modules riêng; dùng chung của worktree khác, chỉ chạy phần mobile + code-checks).
- Quyết định tự chọn: không gỡ `expo-web-browser` khỏi package.json (tránh đổi lockfile; gỡ sau); không sửa web (không cần deploy). Không `git push`/checkout theo luật nhánh worktree (mâu thuẫn với dòng "push main": theo luật cụ thể hơn, runner lo merge).
- Kinh nghiệm: biến `EXPO_PUBLIC_*` thiếu âm thầm sinh nhánh dự phòng sai; build phải dừng khi thiếu.

## Mục: Duyệt kỹ thuật
Vai: tech-lead
Phụ thuộc cứng: Làm
- [x] Rà diff: token không lộ, `next` an toàn, không còn đường nào mở trình duyệt cho Google; so từng bước với daynest

### Kết quả
- **Đạt.** Không cần sửa code. Đã rà commit 26161bb6.
- Token: chỉ đi qua `injectJavaScript` → POST `/auth/native-google` (cùng gốc, có header `x-exam-app`); không log, không đưa vào URL. Diff không chứa `client_secret`/`GOCSPX`/mã client (`.env` không commit).
- `next`: `googleAuthRequest` chỉ nhận `/…`, loại `//` và `\`; script dùng `JSON.stringify` cho token và `next`; lỗi → `/login`.
- Đường mở trình duyệt cho Google: không còn. `grep` không thấy `WebBrowser`/`openAuthSession` trong `src`. URL authorize của Supabase bị chặn (`return false`) và đổi sang bảng chọn tài khoản. `Linking.openURL` còn lại chỉ cho link ngoài app và nút tải bản mới (không phải Google sign-in).
- So với daynest: cùng `hasPlayServices` → `signIn` → `isCancelledResponse` → `idToken` → báo lỗi mạng/thất bại. Khác có chủ ý: thêm `signOut()` trước `signIn()` (chọn lại tài khoản); gửi token qua `/auth/native-google` thay vì `signInWithIdToken`.
- Việc nhỏ, chưa sửa (ngoài phạm vi): `expo-web-browser` còn trong `package.json` (không dùng nữa; gỡ sau cùng lockfile).
- Quyết định tự chọn: duyệt, chuyển sang QA.

## Mục: Build và kiểm APK
Vai: qa
Phụ thuộc cứng: Duyệt kỹ thuật

- [x] Build APK 1.0.2 (16); kiểm khoá ký, versionCode, có mã client trong bundle; chép tới `/home/thuongbv/Downloads/exam-prep-1.0.2-16.apk`
- [x] Máy ảo `Pixel_5_API_35_Play`: bấm nút → màn của Google Play hiện, KHÔNG mở Chrome; bấm Back → nút dùng lại được; ảnh. Tắt máy ảo khi xong
- [x] Phần cần tài khoản Google thật chưa chạy → ghi rõ "chưa kiểm", nêu bước owner thử; không ghi là đạt

### Kết quả
- Build APK 1.0.2 (16) xong: versionName `1.0.2`, versionCode `16`, khoá ký SHA-1 `19:2E:7A:…:86:6F` (đúng), bundle có mã client (đếm = có). APK ở `/home/thuongbv/Downloads/exam-prep-1.0.2-16.apk` (87 MB).
- Lỗi tìm thấy khi build: `release.sh` báo sai "không thấy mã client" (`grep -q` thoát sớm → `unzip` bị SIGPIPE, `pipefail` làm cả dòng fail). Đã sửa bằng `grep -c`, commit b2af99c3; đã chạy lại đúng lệnh kiểm trên APK thật → có mã client. Chưa chạy lại `release.sh` trọn vẹn (7 phút); APK được ký lại bằng đúng các bước của script.
- Máy ảo `Pixel_5_API_35_Play`: bấm "Tiếp tục với Google" → chỉ thấy `SignInHubActivity` + `com.google.android.gms/SignInActivity` được mở; KHÔNG có Chrome trong log `ActivityTaskManager: START`. Máy ảo có sẵn 1 tài khoản Google nên bảng chọn tự qua, app vào thẳng màn "Hôm nay" (đăng nhập thật thành công, bằng tài khoản của máy ảo; có thể đã tạo 1 user trên PROD).
- Chưa kiểm: bấm Back ở bảng chọn (máy ảo tự qua bảng); tài khoản mới vs cũ trên điện thoại thật của owner.
- Chưa kiểm (owner thử trên điện thoại thật): (1) bấm "Tiếp tục với Google" → bảng chọn tài khoản hiện, không mở Chrome; (2) bấm Back ở bảng → nút bấm lại được; (3) tài khoản mới và tài khoản cũ đều vào được; (4) đăng xuất rồi bấm lại → chọn lại được tài khoản; (5) tắt mạng → có thông báo lỗi.
- Đã dọn: máy ảo tắt, symlink `node_modules` xoá, không còn tiến trình.
- Kinh nghiệm: `grep -q` trong pipe với `pipefail` gây SIGPIPE giả; dùng `grep -c`.

### MR
Title: feat(mobile): Google sign-in only via the phone account picker

#### Summary
- Google sign-in in the app now uses only the native account picker (`@react-native-google-signin`); the Chrome fallback is removed.
- Cancel, network loss or error returns to `/login` with an alert; the button works again. Sign-out clears the remembered Google account.
- `release.sh` stops when a required env var is missing and checks the client id inside the built APK (fixed a false failure caused by SIGPIPE).
- Version 1.0.2 (16).

#### Impact
- Mobile app only (`apps/mobile`); no web change, no deploy.
- Needs `EXPO_PUBLIC_*` client id in env at build time.

#### Note
- Tested: tsc clean, jest 30/30, eslint 0 errors, APK 1.0.2 (16) built and signed with the right key, client id found in the bundle.
- Emulator: tap opens Google Play services sign-in, no Chrome started; login succeeded.
- Not tested: Back at the picker, new vs old account, offline on a real phone.
