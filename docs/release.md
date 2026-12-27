# Release cuối sprint

Mỗi sprint kết thúc bằng 1 bản release: web mới trên mạng + file APK trên GitHub Release của kho tải. Người dùng luôn có bản mới nhất.

## Các bước

- Nhiều worker cùng sửa thư mục chính: `deploy.sh` đóng gói cả thư mục đang làm, nên chỉ chạy nó trong worktree sạch ở commit đã push (`git worktree add --detach .worktrees/deploy-x <commit>` + chép `apps/web/.env.local`).

1. Tăng số phiên bản: `version` (MAJOR.MINOR) và `versionCode` (+1 mỗi lần).
2. Áp migration lên Supabase thật (nếu có): `npx supabase db push`.
   - Deploy web lẻ bằng `apps/web/scripts/deploy.sh` cũng phải làm bước này trước. Quên → web mới gọi bảng chưa có → mọi trang sau đăng nhập lỗi (sự cố 2026-11-10, [wip](../wip/2026-11-10-fix-prod-dashboard-error.md)).
   - Không link được project (worktree không có `supabase/.temp`) → dùng `--db-url "postgresql://postgres.lhgpruivqpxfnmqixtoc:<SUPABASE_DB_PASSWORD đã mã hoá URL>@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres"`.
   - Kiểm tra: `npx supabase db push --dry-run` phải báo `Remote database is up to date`. `apps/web/scripts/deploy.sh` tự kiểm bước này và dừng nếu còn migration (cần `SUPABASE_DB_PASSWORD` trong env hoặc `apps/web/.env.local`).
   - Supabase Free tự tạm dừng project sau ~7 ngày không dùng (`INACTIVE`): khôi phục bằng `POST https://api.supabase.com/v1/projects/<ref>/restore` (Bearer `SUPABASE_ACCESS_TOKEN`), đợi `ACTIVE_HEALTHY` (~3 phút).
   - **Chuyển PROD từ 2 project sang 1 (2026-11-23)**:
     - Đã làm: (a) sao lưu `public` của `exam-prep` (`pg_dump -n public -Fc` → `~/backups/exam-prep-web/prod-public-2026-11-23.dump`); (b) `db push` 13 migration (6 `*_content_*` + 7 cá nhân còn thiếu); (c) nạp nội dung: `node content/scripts/{seed-ielts-tests,seed-s3,seed-s4}.mjs --cloud` + `node content/scripts/word-groups/seed.mjs --cloud`, khoá truyền qua env `CLOUD_SUPABASE_URL` / `CLOUD_SUPABASE_SERVICE_ROLE_KEY` (lấy bằng `GET /v1/projects/<ref>/api-keys?reveal=true`), `seed-s3` tự tải 240 file audio chính tả lên bucket `audio`; (d) kiểm đọc nội dung qua `packages/core` với env PROD.
     - Còn lại (runner): deploy web bằng `deploy.sh`; kiểm Từ vựng, Đề thi thử, Chính tả trên PROD; rồi xoá `CONTENT_SUPABASE_URL`, `CONTENT_SUPABASE_ANON_KEY` trên Vercel (`DELETE https://api.vercel.com/v9/projects/<project>/env/<id>?teamId=<team>`; id lấy từ `GET .../env`).
     - Owner: tạm dừng/xoá project `exam-prep-content` khi muốn (đang `INACTIVE`, không dùng nữa).
     - Quay lại nếu deploy mới lỗi: Vercel → Deployments → Instant Rollback về bản trước (bản cũ giữ env cũ, vẫn đọc `exam-prep-content`; cần khôi phục project đó bằng lệnh `restore` ở trên). Bảng/dữ liệu mới thêm vào `exam-prep` không ảnh hưởng code cũ. Dữ liệu cá nhân: `pg_restore` từ file sao lưu.
3. Commit `chore(release): v<version>`.
4. Chạy `scripts/release.sh <version> <versionCode>` (thêm `--dry-run` để xem trước). Script làm: test → deploy web → build APK → tag ở kho code + Release (file `exam-prep.apk`) ở kho tải → kiểm SHA-256 qua link `latest` → ghi `app_config`.
5. Kiểm tải qua đường cố định (sau khi `app_config` đã ghi): `curl -sI https://<web>/api/v1/app-download` phải trả `302`, `location` là link APK (không phải trang GitHub). Tải file, so SHA-256.
6. Cài APK lên máy thật, thử nhanh.

Biến môi trường cho bước ghi `app_config`: `PROD_SUPABASE_URL`, `PROD_SUPABASE_SERVICE_ROLE_KEY` (project `exam-prep`).

## Tải APK qua máy chủ của app

- APK nằm ở kho công khai riêng `danhbuidcn/exam-prep-download` (README, trang tải `index.html` + Release). Kho code có thể khoá (private) mà link tải vẫn mở.
- `updateUrl` trong `app_config` luôn là `<web>/api/v1/app-download` (script `release.sh` ghi sẵn). Đường này chỉ trả 302 tới `https://github.com/danhbuidcn/exam-prep-download/releases/latest/download/exam-prep.apk`. GitHub tự trỏ tới release mới nhất; không đọc `app_config`, không gọi API, không cần token.
- Vì vậy mọi release của kho tải phải có file tên cố định `exam-prep.apk` và đánh dấu Latest (không draft, không prerelease). `release.sh` làm sẵn, rồi tải thử qua link `latest` và so SHA-256 trước khi ghi `app_config`.
- Release ở kho code (tag `v<version>`) vẫn giữ; release cũ không xoá.
- App đã cài đọc `updateUrl` từ máy chủ, nên không cần APK mới.

### Trước khi chuyển kho code sang private

Link tải không còn phụ thuộc kho code. Còn các thứ sau (kiểm lại bằng `grep -rn "danhbuidcn/exam-prep-web"`):

1. GitHub Actions: workflow đang có trong `.github/workflows/` (nếu có); kho private dùng hạn mức phút riêng.
2. Link `raw.githubusercontent.com` hoặc `github.com/.../releases` của kho code trong README, `docs/`, ghi chú cũ: sẽ 404 với người ngoài.
3. Trang 403 "Chỉ dùng trong app": `APP_APK_URL` phải là `/api/v1/app-download` hoặc link kho tải, không phải link kho code.
4. Máy khác, CI, worktree: cần quyền đọc kho (SSH key hoặc `gh auth`).
5. APK cũ (nếu có) đọc link từ `app_config` nên không bị ảnh hưởng.

## Bài học: đổi chặn theo UA (2026-12-25)

- `userAgent` của WebView chỉ áp cho trang, không áp cho yêu cầu do service worker tự gửi. Chặn theo UA qua `curl` hay mở 1 lần đều không lộ lỗi.
- Đổi chặn/UA/cookie ở middleware → kiểm trên PROD bằng trình duyệt có service worker: mở `/` ≥ 3 lần trong cùng 1 phiên (UA đặt bằng CDP `Emulation.setUserAgentOverride`, không đặt ở context), kèm ca "máy kẹt" (xoá cookie khi SW đã cài). Lần 2 trở đi phải vẫn 200.

## Kiểm khoá ký TRƯỚC khi chạy `release.sh`

- APK đã phát hành ký bằng khoá SHA-1 `19:2E:7A:…:86:6F`. Kiểm khoá dùng để build (lệnh chạy từ gốc repo): `keytool -list -v -keystore apps/mobile/keys/debug.keystore -storepass android | grep SHA1`.
- Khác → KHÔNG chạy `release.sh`: script chỉ in SHA-1, không tự dừng. APK khác khoá không cài đè được, đăng nhập Google hỏng, và `min_version_code` mới sẽ chặn app đang cài.
- Máy của owner ngày 2026-12-27 có khoá `85:A4:80:37:…` (không khớp). JDK 17 không có; JDK 21 ở `~/.local/opt/jdk-21.0.11+10` build được (~17 phút, 2 worker).
- Khoá đúng để ở `apps/mobile/keys/debug.keystore` (git bỏ qua; repo public nên không bao giờ commit). Bản sao trên Google Drive của owner: `Exam Prep Web/mobile/keys/debug.keystore`. `git clean -x` xoá mất file này và worktree mới không có nó: chép lại từ Drive. Không ghi đè `~/.android/debug.keystore`; truyền khoá qua env, không in chuỗi base64:
  ```bash
  ANDROID_KEYSTORE_BASE64="$(base64 -w0 apps/mobile/keys/debug.keystore)" ANDROID_KEYSTORE_PASSWORD=android ANDROID_KEY_ALIAS=androiddebugkey scripts/release.sh <version> <versionCode>
  ```

## Ghi chú v1.0.4 (2026-12-27, build 18)

- Vỏ app không đổi so với v1.0.3, chỉ đổi số phiên bản. Phần mới là giao diện web đã lên PROD (commit `6133ced0`).
- APK ký khoá debug, SHA-1 `19:2E:7A:…:86:6F`. SHA-256 APK: `52ffa00e2b344a49155cc57f77ae78cbda97c91fae8a70cac7dc003feb3af0b8`.

## Ghi chú v1.0.3 (2026-12-25, build 17)

- Vỏ app không đổi so với v1.0.2. Phần mới là "quên mật khẩu bằng mã" ở web, đã lên PROD từ trước.
- APK ký khoá debug, SHA-1 `19:2E:7A:…:86:6F`. SHA-256 APK: `7ff0c3fe25236c48edbe784b5cb4685ca7b07e2548406c93c8f7cbb2705c81e0`.

## Ghi chú v0.7.1 (2026-12-23, build 11)

- Sửa đăng nhập Google trong APK: web không còn chặn `/auth/native-google`.
- Cài đặt hiện đúng số phiên bản.
- Script build APK tự tìm JDK 17 và in SHA-1 khoá ký (phải khớp SHA-1 đã đăng ký ở Google Cloud).
- APK ký khoá debug như v0.7.0 (SHA-1 `19:2E:7A:…:86:6F`).

## Ghi chú v0.7.0 (2026-12-23, build 10)

- Pop up API key: thêm/sửa key, chọn model, không có nút hiện key.
- Chủ đề Hằng ngày v4: 51 chủ đề theo nhóm, mỗi chủ đề 3 bài.
- Nút AI chat nổi góc phải dưới, mở khung chat.
- Shadowing trong app APK nhận giọng bằng bộ nhận giọng của máy (cần APK mới).
- Đăng nhập Google trong APK chọn tài khoản có sẵn của Android.
- Gom code chung thành component; màu tối cho vỏ app.
- APK ký khoá debug như các bản trước (owner chưa có keystore thật).

## Ghi chú v0.2.0 (2026-12-04)

- APK dựng được bằng JDK 17 (`JAVA_HOME=~/development/jdk-17`, kiểm 2026-12-23; JDK 21 không còn ở `~/.local/opt`). `scripts/release.sh` lỗi `JDK 17 not found` → đặt `JAVA_HOME` rồi chạy tiếp bước build APK, không chạy lại cả script (sẽ deploy web lần nữa).
- `apps/mobile/.env` (không commit) phải có `EXPO_PUBLIC_API_URL=https://exam-prep-one-phi.vercel.app`, `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` của project `exam-prep`; thiếu thì APK không gọi được máy chủ.
- Repo GitHub public từ 2026-12-06 → link tải APK mở được khi chưa đăng nhập (từ 2026-12-25 người dùng tải qua `/api/v1/app-download`, xem mục dưới). `scripts/release.sh` đặt `min_version_code` = build mới (app cũ bắt buộc cập nhật).
- Khoá PROD (`service_role`) lấy lúc chạy qua `GET /v1/projects/<ref>/api-keys?reveal=true`, không ghi ra file.

## App kiểm tra phiên bản

- `GET /api/v1/app-version` (công khai) trả `{ latestVersion, minVersionCode, updateUrl }`.
- App so số build của nó với `minVersionCode`. Nhỏ hơn → màn chặn "Cần cập nhật" với nút mở `updateUrl` (link APK).
- Lỗi mạng hoặc lỗi đọc → cho vào app bình thường.
- Mục "Phiên bản" trong Cài đặt hiển thị số phiên bản, số build và nút "Kiểm tra cập nhật".
- Build APK riêng: `npm run release -w apps/mobile -- <version> <versionCode>` (cần JDK 17 ở `~/development/jdk-17`, Android SDK ở `~/Android/Sdk`, mất khoảng 8 phút). `version` và `versionCode` trong `apps/mobile/app.config.ts` phải khớp, nếu không script dừng. Chưa có keystore thật trong `.env` thì APK ký bằng khoá debug.

## Cloudflare Workers (bản preview, chưa cắt PROD)

- Hosting PROD vẫn là Vercel (`apps/web/scripts/deploy.sh`). Cloudflare chỉ là bản preview `exam-prep-web-preview` (`*.workers.dev`), DB vẫn Supabase.
- Build: `apps/web/scripts/deploy-cloudflare.sh --dry-run` (OpenNext, ~2 phút, in kích thước gzip). Deploy preview: bỏ `--dry-run` (chưa chạy lần nào).
- Kết quả đo 2026-11-28: Worker 16,3 MB, **gzip 3137 KiB, vượt giới hạn gói free 3072 KiB (3 MiB) khoảng 65 KiB**. Gói free còn giới hạn 10 ms CPU mỗi request, SSR Next + Supabase nhiều khả năng vượt. Gói trả phí ($5/tháng, giới hạn 10 MiB) là việc owner quyết, Claude không mua.
- Env cần: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (lúc build), `SUPABASE_SERVICE_ROLE_KEY`, khoá Gemini, `CRON_TOKEN` (`wrangler secret put`).

## App = WebView (từ 2026-12-13)

- `apps/mobile` chỉ còn vỏ WebView mở `EXPO_PUBLIC_API_URL`; `.env` chỉ cần biến này. Sửa web là app có ngay, không cần build APK mới (chỉ build khi đổi vỏ).
- Cache 1 ngày nằm ở web (`apps/web/public/sw.js`, đổi `CACHE` khi đổi cách cache). Sau deploy web, app lấy `sw.js` mới ở lần mở kế tiếp.
