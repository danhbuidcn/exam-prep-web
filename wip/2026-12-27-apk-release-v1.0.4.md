# Phát hành APK 1.0.4 bằng khoá ký cũ

Owner duyệt: 2026-12-27 17:46 "app học thi cần file khoá debug.keystore cũ mới phát hành APK được. => lấy ở https://drive.google.com/drive/u/0/folders/16GFYOLHnn-DgPKulQ2SklJpZPpNU17z9"

Chạy: tại chỗ

## Input
Owner (2026-12-27 17:46): câu trích trên. Owner (2026-12-27, việc trước): "xong thì tự build và release" · "Ok cho tự deploy và release".

## Context
- Việc này làm nốt mục "Phát hành" của [road-step-and-daily-filter](2026-12-27-road-step-and-daily-filter.md). Đọc `### Handoff` và `### Kết quả phát hành` ở đó. Bước này bị dừng vì máy không có khoá cũ.
- Web PROD đã lên ở commit `6133ced0` (`chore(release): v1.0.4`). **Không deploy web lại, không chạy `scripts/release.sh`.**
- `apps/mobile/app.config.ts` đã là 1.0.4 / 18. Chưa có tag `v1.0.4`, `app_config` vẫn 1.0.3 / 17.
- Khoá ký đã có: `/home/thuongbv/keys/exam-prep/debug.keystore` (alias `androiddebugkey`, mật khẩu chuẩn của khoá debug Android là `android`). SHA-1 `19:2E:7A:…:86:6F` đã kiểm khớp (2026-12-27).
- **Không ghi đè `~/.android/debug.keystore`.** `apps/mobile/scripts/release.sh:43` nhận sẵn khoá qua env, không cần sửa code:
  `ANDROID_KEYSTORE_BASE64="$(base64 -w0 ~/keys/exam-prep/debug.keystore)" ANDROID_KEYSTORE_PASSWORD=android ANDROID_KEY_ALIAS=androiddebugkey npm run release -w apps/mobile -- 1.0.4 18`
- Không commit file khoá, không in chuỗi base64 ra log.
- Build nhẹ máy: `GRADLE_OPTS="-Dorg.gradle.workers.max=2 -Dorg.gradle.jvmargs=-Xmx2g"`. Lần trước mất ~17 phút → chạy nền, đợi xong. JDK: `~/.local/opt/jdk-21.0.11+10`. Không mở máy ảo.
- Env mobile có ở `apps/mobile/.env` (gitignore). Khoá PROD cho `app_config`: xem `docs/release.md`, không ghi ra file.
- Không gấp về tính năng: app đang cài nhận giao diện mới qua web. Bản APK chỉ đổi số phiên bản.
- `min_version_code` = 18 làm app cũ bắt buộc cập nhật (như mọi release). Vì vậy chỉ ghi `app_config` khi SHA-1 và link tải đã đạt.
- Giả định: chỉ đổi cách lấy khoá cho lần này và ghi vào tài liệu; không đổi sang keystore thật.

Cỡ: S

## Mục: Phát hành APK
Vai: devops
Deploy: có — owner (2026-12-27): "xong thì tự build và release" · "Ok cho tự deploy và release".

- [x] 1. `git log -3` có `6133ced0`, `apps/mobile` sạch. Build APK bằng lệnh ở Context. SHA-1 in ra phải là `19:2E:7A:…:86:6F`; khác → xoá APK, dừng. → `6133ced0` là commit cha của HEAD (đã lùi quá 3 commit vì có 3 commit docs), `apps/` không đổi từ đó. Build đạt (12 phút 58 giây); SHA-1 `19:2E:7A:…:86:6F` khớp; APK ghi 1.0.4 / 18.
- [x] 2. Tag `v1.0.4` (kho code, tại commit đã build) → GitHub Release ở `danhbuidcn/exam-prep-download` với file `exam-prep.apk`, đánh dấu Latest. Link `releases/latest/download/exam-prep.apk` trả 200 và SHA-256 khớp. → Tag `v1.0.4` tại `10c772a0`, đã push; Release Latest; link `latest` trả 200, SHA-256 khớp.
- [x] 3. Ghi `app_config` = 1.0.4 / 18 (như bước 4/4 của `scripts/release.sh`). Kiểm `/api/v1/app-version` trả 1.0.4 / 18, `/api/v1/app-download` trả 302 rồi tải đúng file. → `app_config` 1.0.3 / 17 → 1.0.4 / 18; `app-version` trả 1.0.4 / 18; `app-download` 302, file tải về khớp SHA-256.
- [x] 4. `docs/release.md` § "Kiểm khoá ký": ghi thêm nơi để khoá và lệnh dùng qua env; thêm ghi chú v1.0.4 (SHA-256 APK). → Đã thêm nơi để khoá, lệnh qua env và ghi chú v1.0.4.
- [x] 5. Đóng việc cũ: trong `wip/2026-12-27-road-step-and-daily-filter.md` tick ô "Build + release APK", ghi 1 dòng dẫn sang file này, bỏ dòng `Cần owner/PO:` của Handoff. Cập nhật 2 dòng tương ứng ở `wip/index.md`. Xoá `apps/mobile/android` và APK tạm. `### Kết quả phát hành` (tag, link, SHA-256, cách lùi, danh sách thử tay cho owner). → Đã tick ô ở file cũ, bỏ cả mục Handoff cũ (đã lỗi thời), đổi 2 dòng `wip/index.md` sang ✅, xoá `android/` và APK tạm.

### Kết quả

#### Kết quả phát hành
- Tag: `v1.0.4` (commit `10c772a0`, code app giống `6133ced0`). Release: https://github.com/danhbuidcn/exam-prep-download/releases/tag/v1.0.4
- Link tải: https://exam-prep-one-phi.vercel.app/api/v1/app-download
- SHA-256: `52ffa00e2b344a49155cc57f77ae78cbda97c91fae8a70cac7dc003feb3af0b8`
- Web không deploy lại.
- Cách lùi (chưa chạy thử): (1) `gh release edit v1.0.3 --latest --repo danhbuidcn/exam-prep-download`; (2) ghi `app_config` về `latest_version` 1.0.3, `min_version_code` 17. Máy đã cài build 18 giữ nguyên, không hạ bản được nếu không gỡ app.
- Chưa kiểm (không có máy thật). Owner thử tay trên điện thoại:
  1. Mở app cũ → hiện "Cần cập nhật" → tải và cài đè được, không phải gỡ app.
  2. Cài đặt hiện phiên bản 1.0.4 (18).
  3. Đăng nhập Google được.
  4. Lộ trình mở mục "Thêm" của ngày đã xong; 3 ô lọc Hằng ngày mở gọn; Gia sư AI bấm mic được.
- Quyết định tự chọn: tag tại commit đã build (HEAD lúc build); truyền khoá qua env, không đụng `~/.android/debug.keystore`; sửa 2 dòng `wip/index.md` theo bước 5.
- Lời khách trong sổ: script kiểm mã client Google có trong APK (đạt, nếu thiếu thì dừng); bản phát hành chứa commit web `6133ced0`.
- Kinh nghiệm: không có gì mới.
- Đã dọn: `apps/mobile/android`, APK và `.idsig` trong `dist/`, `/tmp/epapk`.

## Kết quả
