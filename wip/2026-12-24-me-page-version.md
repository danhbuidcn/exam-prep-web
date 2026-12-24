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
- [ ] Chạy thật (dev server + Supabase local, user thử tự tạo ở local): màn Tôi 390 px không có thanh trên cùng, cuối trang có `Phiên bản …`; Hôm nay vẫn có thanh; 1440 px không vỡ; ảnh vào `docs/specs/design/screenshots/me-page-version/`
- [ ] PROD: `curl` trang `/me` (hoặc đường của màn Tôi) trả bản mới (vd tìm chữ `Phiên bản` trong HTML/JS); ghi kết quả + link ảnh vào `### Kết quả`

## Kết quả
