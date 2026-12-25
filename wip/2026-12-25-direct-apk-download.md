# Bấm tải trong app là tải thẳng APK mới nhất, không qua trang GitHub

Nhánh: wip/direct-apk-download

## Input
Owner (2026-12-25): "tôi muốn click download ở app thì cho download latest version luôn thay vì redirect đến github tag. vì có thể tôi sẽ chuyển repo sang private."

## Context
- APK khoảng 87 MB, đang ở GitHub Release. Repo private → link `github.com/.../releases/...` trả 404 với người ngoài.
- **Hướng (coordinator chọn; đổi thì ghi lý do):** 1 đường cố định trên máy chủ của app, ví dụ `GET /api/v1/app-download` (`/api/v1/*` đã mở cho trình duyệt), trả 302:
  - Có env `GITHUB_RELEASE_TOKEN` (token chỉ đọc, chỉ ở máy chủ): gọi GitHub API lấy asset của tag, `Accept: application/octet-stream`, `redirect: manual` → chuyển tiếp tới link tạm có chữ ký GitHub trả về. File không chạy qua Vercel. Chạy được khi repo private.
  - Chưa có token: 302 tới link APK công khai (không gọi API GitHub, vì giới hạn 60 lần/giờ mỗi IP).
  - Tải đúng bản trong `app_config` (tag `v<version>`, file `exam-prep-<version>-<versionCode>.apk`), không lấy "latest" của GitHub. Lỗi → 503 JSON ngắn, không chuyển về trang GitHub. `cache-control: no-store`.
  - Không nhận tham số từ người gọi (tránh chuyển hướng tuỳ ý). Không để lộ token trong response, log, lỗi, bundle trình duyệt. Kiểm host của link nhận về thuộc GitHub.
- `app_config` updateUrl → đường trên. App đã cài (1.0.x) đọc link từ máy chủ nên KHÔNG cần APK mới; kiểm lại điều này trong code `apps/mobile/src/features/version/`.
- Bỏ mọi link `github.com/.../releases` mà người dùng gặp: trang chặn (`apps/web/middleware.ts`: `APK_URL` và điều kiện chỉ nhận `https://github.com/`), mục Phiên bản trong Cài đặt web, chỗ khác nếu có.
- Bấm link này TRONG WebView: cùng host nên `staysInApp` giữ lại trong app, sau đó 302 sang host khác. Đọc `WebShell.tsx`: phải mở ra trình duyệt để tải, không được ra trang trắng. Không chắc trên APK đã phát hành → cho nút trong Cài đặt web dùng cách chắc chắn hơn; ghi rõ phần chưa kiểm trên máy thật.
- `scripts/release.sh`, `docs/release.md`: bản sau ghi updateUrl = đường cố định; kiểm tải qua đường này thay link GitHub. Ghi mục "Trước khi chuyển repo sang private": đặt token, kiểm tải bằng token, thứ khác phụ thuộc repo public.
- KHÔNG đổi chữ, màu, vị trí, hộp thông báo. KHÔNG đổi repo sang private (owner tự làm). KHÔNG build APK, không mở máy ảo. Giữ `APP_ONLY=1`.
- Token owner sẽ đặt ở `/home/thuongbv/Documents/Projects/laboratory/ENV/Exam Prep Web/github-release.env`. Lúc này CÒN TRỐNG → làm hết phần không cần token; test nhánh có token bằng server giả. Có token lúc deploy → đặt vào Vercel Production (không in ra) rồi kiểm thật.
- Cỡ: M.

Lịch: dev → security → devops → qa

## Mục: Làm
Vai: dev
- [ ] Test đỏ trước (có token, không token, GitHub lỗi, thiếu `app_config`, host lạ); code; `npm test`, tsc, lint xanh
- [ ] Đổi trang chặn, Cài đặt web, `release.sh`, `docs/release.md`; ghi Kết quả

### Kết quả

## Mục: Rà bảo mật
Vai: security
Phụ thuộc cứng: Làm
- [ ] Token không lộ; không chuyển hướng tuỳ ý; quyền token tối thiểu ghi trong docs

### Kết quả

## Mục: Đưa lên
Vai: devops
Phụ thuộc cứng: Rà bảo mật
Deploy: có — owner (2026-12-25): "click download ở app thì cho download latest version luôn": deploy web PROD + đổi updateUrl trong `app_config`.
- [ ] Deploy web từ worktree sạch; kiểm đường tải ra APK 1.0.3 SHA-256 `7ff0c3fe…81e0` TRƯỚC, rồi mới đổi updateUrl (giữ 1.0.3 / 17); ghi lệnh lùi cả hai

### Kết quả

## Mục: Kiểm PROD
Vai: qa
Phụ thuộc cứng: Đưa lên
- [ ] Trình duyệt giả điện thoại: bấm nút ở trang chặn → tải file ngay, không qua trang GitHub; `/api/v1/app-version` trả link mới; SHA-256 khớp
- [ ] App mở ≥ 3 lần (có service worker) vẫn vào được; trình duyệt thường vẫn 403; HTML/JS người dùng nhận không còn link `releases/`
- [ ] Phần cần điện thoại thật → ghi "chưa kiểm" + các bước. Kết luận

### Kết quả

### MR
