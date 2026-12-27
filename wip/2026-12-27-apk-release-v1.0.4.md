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

- [ ] 1. `git log -3` có `6133ced0`, `apps/mobile` sạch. Build APK bằng lệnh ở Context. SHA-1 in ra phải là `19:2E:7A:…:86:6F`; khác → xoá APK, dừng.
- [ ] 2. Tag `v1.0.4` (kho code, tại commit đã build) → GitHub Release ở `danhbuidcn/exam-prep-download` với file `exam-prep.apk`, đánh dấu Latest. Link `releases/latest/download/exam-prep.apk` trả 200 và SHA-256 khớp.
- [ ] 3. Ghi `app_config` = 1.0.4 / 18 (như bước 4/4 của `scripts/release.sh`). Kiểm `/api/v1/app-version` trả 1.0.4 / 18, `/api/v1/app-download` trả 302 rồi tải đúng file.
- [ ] 4. `docs/release.md` § "Kiểm khoá ký": ghi thêm nơi để khoá và lệnh dùng qua env; thêm ghi chú v1.0.4 (SHA-256 APK).
- [ ] 5. Đóng việc cũ: trong `wip/2026-12-27-road-step-and-daily-filter.md` tick ô "Build + release APK", ghi 1 dòng dẫn sang file này, bỏ dòng `Cần owner/PO:` của Handoff. Cập nhật 2 dòng tương ứng ở `wip/index.md`. Xoá `apps/mobile/android` và APK tạm. `### Kết quả phát hành` (tag, link, SHA-256, cách lùi, danh sách thử tay cho owner).

## Kết quả
