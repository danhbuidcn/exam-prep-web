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
### Handoff
- 2026-12-23: SHA-1 của `~/.android/debug.keystore` (alias `androiddebugkey`): `19:2E:7A:01:09:E5:95:2C:EC:92:37:F2:2F:08:42:1E:87:21:86:6F` (keytool: `/home/thuongbv/development/jdk-17/bin/keytool`).
- Chrome đã đóng, nhưng MCP playwright mở trình duyệt riêng, chưa đăng nhập: trang Google Cloud đòi đăng nhập → dừng, không gõ mật khẩu.
- Owner làm tay (2 phút): Cloud Console › project 897940022687 › APIs & Services › Credentials › Create OAuth client ID › Android; package `com.danhbuidcn.examprep`, SHA-1 như trên. Gửi lại client ID (không phải secret). Sau đó thêm client ID đó vào Supabase PROD › Auth › Google › Authorized Client IDs.
- Hoặc chạy lại worker với MCP playwright cấu hình `--browser chrome --user-data-dir ~/.config/google-chrome --profile-directory="Profile 6"` (Chrome đóng).

- [ ] Lấy SHA-1 của `~/.android/debug.keystore`; tạo OAuth client loại Android (package + SHA-1) trong project `897940022687`; ghi client ID (không phải secret) vào `### Kết quả`
- [ ] Supabase PROD › Auth › Google: thêm client ID Android vào Authorized Client IDs nếu Google Sign-In yêu cầu (chỉ thêm); ghi trước/sau

## Mục: Làm
Vai: mobile-dev
- [ ] APK: nút "Đăng nhập bằng Google" trong WebView → bảng chọn tài khoản Android (`@react-native-google-signin/google-signin`, `webClientId` = client web) → `idToken` → web tạo phiên → vào app; huỷ → ở lại màn đăng nhập; lỗi bảng chọn → dùng đường mở Chrome cũ
- [ ] Web: đường nhận `idToken` bằng POST, `signInWithIdToken` server, đặt cookie, `next` an toàn; không ghi token ra log
- [ ] Test đơn vị (mobile + web) + tsc + lint xanh; ghi quyết định vào `docs/decisions.md`; env mới (nếu có) thêm tên vào `.env.example`

## Mục: Duyệt kỹ thuật
Vai: tech-lead
Phụ thuộc: Làm, Google Cloud
- [ ] Rà diff: token không lộ (URL/log/state), chỉ app gọi được đường nhận token theo đúng cách, web trên trình duyệt không đổi, Supabase/Google chỉ thêm
- [ ] Ghi lỗi tìm được + đã sửa vào `### Kết quả`

## Mục: Kiểm thử
Vai: qa
Phụ thuộc: Duyệt kỹ thuật

### Handoff
2026-12-23: chưa kiểm được. Chưa có code `@react-native-google-signin/google-signin` trong `apps/mobile`, các mục Làm / Google Cloud / Duyệt kỹ thuật chưa tick, chưa có commit nào ngoài docs. Máy không có `adb` trong PATH (cần Android SDK; `~/.android/avd/` có sẵn). Bước tiếp: chạy lại worker QA sau khi "Duyệt kỹ thuật" xong; build APK debug ký `~/.android/debug.keystore`, chạy emulator có Google Play, rồi làm 2 bước dưới.

- [ ] Build APK debug (ký `~/.android/debug.keystore`), chạy máy ảo Android có Google Play nếu được: bảng chọn hiện, chọn → vào app; huỷ; email vẫn chạy; web trình duyệt vẫn đăng nhập Google
- [ ] Ghi kết quả + ảnh vào `### Kết quả`; phần không kiểm được → ghi các bước owner thử trên điện thoại sau release
