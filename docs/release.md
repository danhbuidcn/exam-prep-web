# Release cuối sprint

Mỗi sprint kết thúc bằng 1 bản release: web mới trên mạng + file APK trên GitHub Release. Người dùng luôn có bản mới nhất.

## Các bước

1. Tăng số phiên bản: `version` (MAJOR.MINOR) và `versionCode` (+1 mỗi lần).
2. Áp migration lên Supabase thật (nếu có): `npx supabase db push`.
3. Commit `chore(release): v<version>`.
4. Chạy `scripts/release.sh <version> <versionCode>` (thêm `--dry-run` để xem trước). Script làm: test → deploy web → build APK → tag + GitHub Release kèm APK → ghi `app_config`.
5. Cài APK lên máy thật, thử nhanh.

Biến môi trường cho bước ghi `app_config`: `PROD_SUPABASE_URL`, `PROD_SUPABASE_SERVICE_ROLE_KEY` (project Cá nhân).

## App kiểm tra phiên bản

- `GET /api/v1/app-version` (công khai) trả `{ latestVersion, minVersionCode, updateUrl }`.
- App so số build của nó với `minVersionCode`. Nhỏ hơn → màn chặn "Cần cập nhật" với nút mở `updateUrl` (link APK).
- Lỗi mạng hoặc lỗi đọc → cho vào app bình thường.
- Mục "Phiên bản" trong Cài đặt hiển thị số phiên bản hiện tại và nút kiểm tra cập nhật.
- `apps/mobile` chưa có: tới lúc dựng app thì làm phần này (xem [wip/index.md](../wip/index.md)). Khi chưa có app, `release.sh` chỉ deploy web.
