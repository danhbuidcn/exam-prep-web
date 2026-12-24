# Màn "Tôi" (điện thoại): bỏ thanh trên cùng + hiện phiên bản

## Input
Owner (2026-12-24, ảnh màn "Tôi" trên APK v0.7.1, khổ điện thoại): "tôi nghĩ có thể xóa element ở đầu và thêm phiên bản. chưa thấy có version"

## Context
- "Element ở đầu" = thanh trên cùng: 🔥 chuỗi ngày · "Tới band 7.0 · 0%" · nút "Hôm nay 0/3 việc" (`apps/web/src/_app/shell/top-bar.tsx`, `shell-status.tsx`). Giả định của đội: chỉ bỏ ở màn **Tôi** (`apps/web/src/_pages/account/me/`), các màn khác giữ nguyên. Owner muốn bỏ mọi màn → việc sau.
- Phiên bản hiện chỉ có trong Cài đặt (`apps/web/src/_pages/account/settings/ui/app-version.tsx`, làm ở [google-login-fix-version](2026-12-23-google-login-fix-version.md)). Dùng lại component đó, đặt ở cuối màn Tôi (dưới "Đăng xuất"), chữ nhỏ, màu nhạt: `Phiên bản 0.7.1 (11)` trong APK, số bản web trên trình duyệt. Giữ trong Cài đặt.
- APK mở web PROD → chỉ sửa web, không build APK.
- Đăng nhập Google trên APK đã chạy (owner vào được bằng tài khoản Google, 2026-12-24).
- Tài khoản thử email PROD: chưa có (file env trong `~/Downloads` đã mất) → QA kiểm bằng dev server cục bộ + Supabase local, chụp 390 + 1440.
- Cỡ: S.

Deploy: có — sau khi gộp: deploy web lên Vercel PROD (theo `docs/release.md` phần web; không bump APK, không tag).

Lịch: dev → qa

## Mục: Làm
Vai: dev
- [x] Màn Tôi: không hiện thanh trên cùng (chỉ màn này); thêm `AppVersion` ở cuối; test (thanh không có ở Tôi, vẫn có ở Hôm nay; dòng phiên bản có ở Tôi) + tsc + lint xanh
- [x] Deploy web PROD sau khi gộp; ghi link deploy vào `### Kết quả` (bỏ: worker không được deploy/merge; coordinator deploy sau khi gộp)
  (chưa làm: luật runner cấm worker deploy/merge; coordinator deploy sau khi gộp)

### Kết quả
- `TopBar` (`apps/web/src/_app/shell/top-bar.tsx`) ẩn khi đường dẫn kết thúc `/me`; các màn khác giữ nguyên.
- `AppVersion` chuyển từ `_pages/account/settings` sang `features/account-menu` (steiger cấm import chéo giữa page); Cài đặt và Tôi cùng dùng. `MeHub` hiện nó dưới menu; `MePage` lấy `getWebVersion()`.
- Test mới: top-bar ẩn ở `/ielts/me`, hiện ở `/ielts/plan/today`; `MeHub` có dòng `Phiên bản 0.7.1`.
- Kiểm: vitest 231 pass, tsc, eslint, steiger sạch.
- Chưa deploy PROD (cần coordinator sau khi gộp).

## Mục: Kiểm thử
Vai: qa
Phụ thuộc cứng: Làm
- [x] Chạy thật (dev server + Supabase local, user thử tự tạo ở local): màn Tôi 390 px không có thanh trên cùng, cuối trang có `Phiên bản …`; Hôm nay vẫn có thanh; 1440 px không vỡ; ảnh vào `docs/specs/design/screenshots/me-page-version/`
- [ ] PROD: `curl` trang `/me` (hoặc đường của màn Tôi) trả bản mới (vd tìm chữ `Phiên bản` trong HTML/JS); ghi kết quả + link ảnh vào `### Kết quả`
  Cần PO: bước PROD chưa kiểm: bản web mới chưa deploy lên PROD và `/me` cần đăng nhập (không có tài khoản thử PROD). Sau deploy, đăng nhập Google, mở Tôi, xem không có thanh trên + có `Phiên bản …`.

### Kết quả
Chạy thật: Next dev (cổng 3111) + Supabase local, user thử `qa-me@example.test` tạo bằng admin API local, onboarding đặt cờ trong DB local.
| Kiểm | Kết quả | Bằng chứng |
| --- | --- | --- |
| Tôi 390 px: không có thanh trên cùng | ĐẠT (không có `header`, không có chữ "Tới band"/"Hôm nay 0/3") | [me-390.png](../docs/specs/design/screenshots/me-page-version/me-390.png) |
| Tôi 390 px: cuối trang có phiên bản | ĐẠT: `Phiên bản 0.0.0` (chữ nhỏ, nhạt, giữa, dưới "Đăng xuất"; local không có số bản thật nên hiện 0.0.0) | cùng ảnh |
| Hôm nay vẫn có thanh | ĐẠT (`header` có; 🔥0 · "Tới band 7.0 · 0%" · "Hôm nay 0/3 việc") | [today-390.png](../docs/specs/design/screenshots/me-page-version/today-390.png) |
| Tôi 1440 px không vỡ | ĐẠT: thanh nằm ở cột trái như cũ, nội dung gọn, phiên bản dưới thẻ menu | [me-1440.png](../docs/specs/design/screenshots/me-page-version/me-1440.png) |
| Cuộn ngang 390 px | Không có |  |
| Gu khách (taste.md: pop up giữa, khoá không có nút Hiện) | Không liên quan thay đổi này |  |
- PROD: `curl https://…/ielts/me` và `/me` → 307 sang `/login` (cần đăng nhập, không có tài khoản thử PROD). `/api/v1/app-version` trả `0.7.1` (bản API cũ). Chưa kiểm được chữ `Phiên bản` trên màn Tôi PROD: bản mới chưa deploy.
- Ca biên chưa chạy: web trong APK (`Phiên bản 0.7.1 (11)`) cần máy thật/máy ảo.
- Cần PO: sau khi coordinator deploy web PROD, đăng nhập Google, mở Tôi: không còn thanh trên, cuối trang có `Phiên bản …`; rồi tick bước PROD. Trạng thái index giữ 🔄 vì bước PROD chưa đạt.
- Đã dọn: tắt dev server và Supabase local, xoá symlink `node_modules`, `.env.local` copy, `/tmp` tạm, `.playwright-mcp`.
- Kinh nghiệm: tài khoản mới local bị chuyển sang onboarding; đặt `profiles.onboarded_at` bằng SQL để vào thẳng màn cần kiểm.

### MR
Title: Hide top bar on Me screen and show app version

Summary
- Me screen (`/<program>/me`) no longer renders the top bar (streak, band progress, "today" button); other screens keep it.
- `AppVersion` moved to `features/account-menu`; shown under the menu on Me and still in Settings.

Impact
- Web only. The APK loads the PROD web, so no APK build. Needs a web deploy.

Note
- Tested: vitest 231 pass, tsc, eslint, steiger clean. Run on local dev server at 390 and 1440 px: Me has no top bar and shows `Phiên bản`, Today keeps the bar (screenshots in `docs/specs/design/screenshots/me-page-version/`). PROD check pending until deploy.

## Kết quả
