# APK: đăng nhập Google chọn được tài khoản có sẵn trên điện thoại

## Input
Owner (2026-12-23), ảnh màn "Đăng nhập bằng Google" trong APK: "khi đăng nhập bằng gg thì bắt nhập tài khoản gg thay vì chọn tài khoản có sẵn ở máy mobile". Chọn **A**: đưa vào release v0.7.0.

## Context
- Nguyên nhân: APK là WebView; `apps/mobile/src/features/web/navigation.ts:1-9` giữ `accounts.google.com` + `*.supabase.co` trong WebView (giả UA Chrome) → WebView không thấy tài khoản Google của máy.
- Hướng PM/đội chọn: bấm Google trong APK → mở trang đăng nhập Google bằng Chrome của máy (Custom Tab, `expo-web-browser` `openAuthSessionAsync`) → Chrome hiện tài khoản có sẵn → quay về app bằng deep link (scheme `examprep`, `apps/mobile/app.config.ts:7`) → WebView mở `/auth/callback?code=…` để đổi code lấy phiên (mã PKCE nằm trong cookie của WebView, nên bước đổi code phải chạy trong WebView). Mobile-dev được đổi chi tiết nếu có cách gọn hơn, ghi lý do.
- KHÔNG dùng Google Sign-In native (cần SHA-1 của khoá ký thật, owner chưa có khoá).
- Web trên trình duyệt: hành vi giữ nguyên. Đăng nhập email/mật khẩu trong APK: giữ nguyên.
- Supabase PROD: nếu cần thêm URL chuyển hướng (vd `examprep://auth/callback`) vào Auth › Redirect URLs → làm qua Management API bằng `SUPABASE_ACCESS_TOKEN` trong `apps/web/.env.local`, chỉ THÊM, không xoá/sửa URL cũ; ghi URL đã thêm vào `### Kết quả`. Không in token.
- Không deploy, không build APK ở đây — release v0.7.0 làm ([release-v0.7.0](2026-12-23-release-v0.7.0.md)).
- Cỡ: M.

Lịch: mobile-dev → tech-lead → qa

## Mục: Làm
Vai: mobile-dev
- [x] APK: nút Google mở Chrome Custom Tab, quay lại app bằng deep link, WebView hoàn tất đăng nhập; huỷ giữa chừng → về màn đăng nhập, không treo
- [x] Thêm redirect URL trên Supabase PROD nếu cần (chỉ thêm) + `supabase/config.toml` cho local
- [x] Test đơn vị (chặn URL Google, xử lý deep link, huỷ) + tsc + lint xanh; ghi quyết định vào `docs/decisions.md`

### Kết quả
- Luồng: WebView chặn URL `…supabase.co/auth/v1/authorize?provider=google` (`googleAuthRequest`), đổi `redirect_to` thành `examprep://auth/callback`, mở bằng `WebBrowser.openAuthSessionAsync` (Chrome Custom Tab, hiện tài khoản có sẵn). Về app: `authCallbackUrl` dựng `/auth/callback?code=…&next=…` và WebView nạp lại (PKCE verifier nằm trong cookie WebView nên đổi code phải ở WebView). Huỷ/lỗi/không có code → WebView về `/login`. Khoá `signingIn` chặn mở 2 lần.
- Không đổi code web. Code: `apps/mobile/src/features/web/{navigation.ts,WebShell.tsx}`, thêm `expo-web-browser ~57.0.3`.
- Supabase PROD (ref lhgpruivqpxfnmqixtoc): Redirect URLs trước `https://exam-prep-one-phi.vercel.app/**` → sau thêm `examprep://auth/callback` (chỉ thêm). Local: `supabase/config.toml` đã thêm cùng URL.
- Test: jest 26/26 xanh (thêm 5 test: chặn URL Google, next không an toàn, deep link hợp lệ/sai/lỗi), `tsc --noEmit` sạch, `expo lint` 0 lỗi (3 cảnh báo cũ ở i18n). Chưa chạy trên máy/emulator (việc của QA).
- Quyết định tự chọn: chặn ở URL Supabase authorize (không phải Google) vì chỉ ở đó đổi được `redirect_to`; deep link không mang `next` (giữ ở biến cục bộ) nên URL allow-list đơn giản. Ghi vào `docs/decisions.md`.
- Lưu ý git: prompt vừa bảo push main vừa bảo không push; theo quy tắc worktree/runner, mình chỉ commit, không push.
- Kinh nghiệm: OAuth qua Custom Tab cần `redirect_to` là deep link; phải đổi trước khi vào Chrome.
- Đã dọn: không có tiến trình/tệp tạm (chỉ /tmp/auth.json chứa cấu hình, đã xoá).

## Mục: Duyệt kỹ thuật
Vai: tech-lead
Phụ thuộc: Làm
- [x] Rà diff: không lộ code/token ra log, deep link chỉ nhận đúng đường `auth/callback` của app, web không đổi hành vi, Supabase chỉ thêm URL
- [x] Ghi lỗi tìm được + đã sửa vào `### Kết quả`

### Kết quả
Kết luận: **đạt**. 0 phải sửa, 0 nên sửa, 2 tuỳ (không chặn).
- Log/token: diff không có `console.*`; `code` chỉ đi từ deep link vào URL `${config.apiUrl}/auth/callback` (đã `encodeURIComponent`), không ghi ra đâu khác.
- Deep link: `authCallbackUrl` chỉ nhận chuỗi bắt đầu bằng `examprep://auth/callback?` và phải có `code`; host đích luôn là `config.apiUrl`, nên không chuyển ra ngoài. `next` do app giữ (không lấy từ deep link), chỉ nhận `/…` không phải `//…` (`navigation.ts`); route web còn lọc lại bằng `safeNext` (`apps/web/app/auth/callback/route.ts`).
- Chặn đúng URL: chỉ `*.supabase.co/auth/v1/authorize?provider=google`; email/mật khẩu không đi qua đường này. `git diff 09d20733~1 09d20733 -- apps/web` = 0 dòng → web không đổi.
- PKCE: web gọi `signInWithOAuth` ở server action (`auth-actions.ts:52`), cookie verifier về WebView, nên đổi code trong WebView là đúng.
- Huỷ/lỗi/thiếu code → `/login`; khoá `signingIn` thả trong `finally`, không treo.
- Supabase: PROD chỉ thêm `examprep://auth/callback`; local `config.toml:164` thêm cùng URL, giữ URL cũ.
- Tuỳ 1: deep link dạng `#access_token` (implicit) bị bỏ → `/login`; web dùng PKCE nên không ảnh hưởng.
- Tuỳ 2: thêm `expo-web-browser` → build APK phải prebuild lại (release/QA biết). Chưa chạy trên máy thật: việc của QA.
- Kinh nghiệm: không có gì mới.

## Mục: Kiểm thử
Vai: qa
Phụ thuộc: Duyệt kỹ thuật
- [x] Build APK debug ở máy, chạy trên máy ảo Android (có tài khoản Google nếu được) hoặc kiểm bằng test: luồng mở Chrome → quay lại → vào app; huỷ; đăng nhập email vẫn chạy; web trên trình duyệt vẫn đăng nhập Google được
- [x] Ghi kết quả + ảnh vào `### Kết quả`; phần không kiểm được trên máy ảo → ghi rõ để owner thử trên điện thoại sau release

### Kết quả
Kết luận: **đạt phần kiểm được bằng test + PROD thật; phần Chrome/tài khoản Google trên máy chưa kiểm → owner thử sau release v0.7.0.** 0 lỗi mới.

| Ca | Kết quả | Bằng chứng |
| --- | --- | --- |
| Chặn URL Google, đổi `redirect_to`, xử lý deep link đúng/sai/lỗi, huỷ → `/login` | ĐẠT | `npx jest` ở `apps/mobile`: 5 suite, 26/26 xanh (gồm `navigation.test.ts`) |
| Kiểu dữ liệu + lint | ĐẠT | `tsc --noEmit` sạch; `expo lint` 0 lỗi, 3 cảnh báo cũ ở i18n |
| Supabase PROD nhận `examprep://auth/callback` | ĐẠT | `GET /auth/v1/authorize?provider=google&redirect_to=examprep://auth/callback` → trả liên kết sang `accounts.google.com` có `redirect_to=examprep%3A%2F%2Fauth%2Fcallback` |
| Web trên trình duyệt vẫn đăng nhập Google | ĐẠT (theo diff) | `git diff 09d20733~1 HEAD -- apps/web` = 0 dòng; chỉ chặn khi chạy trong APK |
| Email/mật khẩu trong APK | ĐẠT (theo code) | Chỉ URL `*.supabase.co/auth/v1/authorize?provider=google` bị chặn; kiểm bằng test URL khác trả `null` |
| Mở Chrome Custom Tab, hiện tài khoản có sẵn, quay về app | CHƯA KIỂM | Cần APK + máy có tài khoản Google |
| Huỷ giữa chừng trên máy thật | CHƯA KIỂM (test đơn vị đạt) | Như trên |

- Không build APK/máy ảo: máy ảo không có tài khoản Google thật, thêm `expo-web-browser` buộc prebuild lại (việc của release v0.7.0), máy dùng chung nên tránh build nặng. Không có ảnh.
- Owner thử trên điện thoại sau release: (1) bấm "Đăng nhập bằng Google" → phải hiện Chrome với tài khoản có sẵn; (2) chọn → về app, đã đăng nhập; (3) bấm Back/đóng Chrome → về màn đăng nhập, bấm lại được; (4) đăng nhập email vẫn chạy.
- Ca phá chưa làm được: mất mạng giữa chừng, bấm 2 lần (có khoá `signingIn`, chỉ kiểm bằng đọc code).
- Customer feedback: không có dòng khớp repo này/ca này.
- Kinh nghiệm: kiểm endpoint OAuth bằng `code_challenge` đủ dài (≥43 ký tự), nếu ngắn sẽ nhận 400 dù URL redirect đúng.
- Đã dọn: không có tiến trình nền; đã xoá `/tmp/qa-h.txt`.

### MR
Title: feat(mobile): Google sign-in via Chrome Custom Tab with deep link return

## Summary
- Trong APK, nút Google không còn mở trang đăng nhập Google trong WebView (không thấy tài khoản trên máy). WebView chặn URL `…supabase.co/auth/v1/authorize?provider=google`, đổi `redirect_to` thành `examprep://auth/callback`, mở bằng Chrome Custom Tab (`expo-web-browser`); Chrome hiện tài khoản có sẵn.
- Về app qua deep link, WebView nạp `/auth/callback?code=…` để đổi code lấy phiên (mã PKCE nằm trong cookie WebView). Huỷ/lỗi/thiếu code → về `/login`.
- Supabase PROD: thêm Redirect URL `examprep://auth/callback` (chỉ thêm); `supabase/config.toml` thêm cùng URL.

## Impact
- Chỉ `apps/mobile` (`navigation.ts`, `WebShell.tsx`) + thêm `expo-web-browser`: build APK phải prebuild lại. Code web không đổi; email/mật khẩu giữ nguyên.

## Note
- Đã test: jest 26/26, `tsc` sạch, lint 0 lỗi; PROD nhận redirect `examprep://auth/callback` (curl). Chưa chạy trên máy thật: owner thử sau release v0.7.0 (bấm Google → chọn tài khoản → về app; huỷ → về `/login`).
