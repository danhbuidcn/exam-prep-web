# Release cuối sprint

Mỗi sprint kết thúc bằng 1 bản release: web mới trên mạng + file APK trên GitHub Release. Người dùng luôn có bản mới nhất.

## Các bước

1. Tăng số phiên bản: `version` (MAJOR.MINOR) và `versionCode` (+1 mỗi lần).
2. Áp migration lên Supabase thật (nếu có): `npx supabase db push`.
   - Deploy web lẻ bằng `apps/web/scripts/deploy.sh` cũng phải làm bước này trước. Quên → web mới gọi bảng chưa có → mọi trang sau đăng nhập lỗi (sự cố 2026-11-10, [wip](../wip/2026-11-10-fix-prod-dashboard-error.md)).
   - Kiểm tra: `npx supabase db push --remote --dry-run` phải báo không còn migration nào.
   - **Chuyển PROD từ 2 project sang 1 (làm 1 lần, owner thực hiện; chưa làm)**: (a) `db push` đưa các migration `*_content_*` vào project `exam-prep`; (b) nạp lại nội dung: `npm run content:seed` + `seed-s3/seed-s4/word-groups/seed.mjs` với `NEXT_PUBLIC_SUPABASE_URL` và `SUPABASE_SERVICE_ROLE_KEY` của PROD, upload audio vào bucket audio của project chính; (c) trên Vercel bỏ `CONTENT_SUPABASE_*`, deploy; (d) kiểm tra app đọc đề, từ, audio; (e) owner tự xoá project `exam-prep-content` trên Supabase Cloud.
3. Commit `chore(release): v<version>`.
4. Chạy `scripts/release.sh <version> <versionCode>` (thêm `--dry-run` để xem trước). Script làm: test → deploy web → build APK → tag + GitHub Release kèm APK → ghi `app_config`.
5. Cài APK lên máy thật, thử nhanh.

Biến môi trường cho bước ghi `app_config`: `PROD_SUPABASE_URL`, `PROD_SUPABASE_SERVICE_ROLE_KEY` (project Cá nhân).

## App kiểm tra phiên bản

- `GET /api/v1/app-version` (công khai) trả `{ latestVersion, minVersionCode, updateUrl }`.
- App so số build của nó với `minVersionCode`. Nhỏ hơn → màn chặn "Cần cập nhật" với nút mở `updateUrl` (link APK).
- Lỗi mạng hoặc lỗi đọc → cho vào app bình thường.
- Mục "Phiên bản" trong Cài đặt hiển thị số phiên bản, số build và nút "Kiểm tra cập nhật".
- Build APK riêng: `npm run release -w apps/mobile -- <version> <versionCode>` (cần JDK 17 ở `~/development/jdk-17`, Android SDK ở `~/Android/Sdk`, mất khoảng 8 phút). `version` và `versionCode` trong `apps/mobile/app.config.ts` phải khớp, nếu không script dừng. Chưa có keystore thật trong `.env` thì APK ký bằng khoá debug.
