# 2026-11-06 — Quy trình release cuối sprint (web + APK + kiểm tra phiên bản) — ⏳ chờ duyệt

## Input
- Cuối mỗi sprint: deploy web, build APK, gắn APK vào GitHub Release → user dùng bản mới nhất.
- App có mục "Phiên bản". Có bản mới → báo/bắt cập nhật (như Daynest).
- Đã chọn: **A** (chia 2 việc: việc 1 = quy trình + API; việc 2 = app Expo khi tới sprint mobile) · version lưu **bảng `app_config` + API `/api/v1/app-version`**.

## Output (việc 1 này)
- Bảng `app_config` + endpoint công khai `GET /api/v1/app-version` (có test).
- Script `scripts/release.sh`: deploy web → (nếu có app) build APK → ghi version vào `app_config` → `gh release create`.
- Quy trình "Cuối sprint" ghi vào `docs/` + `CLAUDE.md`.
- **Chưa làm:** app Expo, màn Phiên bản (việc 2).

## Context
- Daynest: bảng `app_config(min_version_code, update_url)`; app so `nativeBuildVersion` với `min_version_code`, nhỏ hơn → màn chặn; lỗi mạng → cho qua. Release: `gh release create v<version> <file>.apk`.
- Repo này: deploy web bằng [deploy.sh](../apps/web/scripts/deploy.sh); API Hono ở [app.ts](../apps/api/src/app.ts); chưa có `apps/mobile`; `gh` đã đăng nhập.
- Quyết định cũ: app chỉ gọi `/api/v1`, không gọi thẳng Supabase.

## Plan
Giả định (sửa nếu sai): bắt buộc cập nhật như Daynest · `app_config` nằm ở project Supabase **Cá nhân** · endpoint không cần đăng nhập · số phiên bản dạng `MAJOR.MINOR` + `versionCode` tăng 1 mỗi release.

- [x] 1. Migration (`supabase/migrations/20261106000001_app_config.sql`, đã áp local, đã sinh lại `db-types.ts`) `app_config` — RLS bật, không policy: chỉ service role đọc/ghi.
- [x] 2. `packages/core`: hàm đọc `app_config`; `packages/shared`: kiểu `AppVersionInfo`.
- [x] 3. `apps/api`: `GET /api/v1/app-version` (không cần token) + test.
- [x] 4. `scripts/release.sh <version> <versionCode>`: chạy test → deploy web → build APK nếu có `apps/mobile` (chưa có thì bỏ qua, in cảnh báo) → cập nhật `app_config` → tag + `gh release create` kèm APK.
- [x] 5. (đã ghi `docs/release.md`; đề xuất CLAUDE.md ở wip/2026-11-06-claude-md-release-rule.md, chờ ok) Ghi bước "Cuối sprint" vào `docs/` (file quy trình) + 1 dòng trong `CLAUDE.md` (bản sửa `CLAUDE.md` gửi bạn duyệt trước, theo Rule 7).
- [x] 6. Chạy thử: test API pass; `release.sh` chế độ `--dry-run` (không deploy thật).
- [x] 5b. (Bạn yêu cầu thêm giữa chừng, 2026-11-06) Không phải nhắc lại mỗi sprint:
  - [x] Viết đề xuất rule vào `wip/2026-11-06-claude-md-release-rule.md` (thêm vào `CLAUDE.md`: "mỗi sprint kết thúc bằng bước Release"), chờ `ok` rồi mới sửa `CLAUDE.md`.
  - [x] Thêm sẵn 1 dòng todo `Release: chạy scripts/release.sh <version> <versionCode>` vào cuối `docs/specs/sprint-N/index.md` của các sprint chưa xong.
- [x] 7. Ghi việc 2 vào `wip/index.md`: "Dựng app Expo + màn Phiên bản" (chưa làm).

## Kết quả (2026-11-06)
- `npm test -w apps/api`: 16 pass (gồm `/app-version`); typecheck core/shared sạch; `release.sh 1.1.0 2 --dry-run` chạy đúng (chưa có `apps/mobile` → chỉ deploy web).
- Đã áp `app_config` lên Supabase thật bằng `db query` (không `db push`: prod còn thiếu 2 migration 20261105 của việc profiles, đẩy sẽ làm hỏng web đang chạy). Lần `db push` sau cần `--include-all`.
- Đã sửa CLAUDE.md, đã commit 9784709 (chưa push).
