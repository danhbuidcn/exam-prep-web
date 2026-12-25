# GẤP: app thật bị trang "Chỉ dùng trong app" chặn từ lần mở thứ 2

Nhánh: wip/app-blocked-by-service-worker

## Input
Owner (2026-12-25 13:26, ảnh chụp trong app): "đã tải bản mới rồi vào thì vẫn bắt cập nhật. tôi muốn khi cập nhật thì cho tải bản mới nhất luôn".

## Context
- **Nguyên nhân (coordinator đã tái hiện trên PROD):** `userAgent` của WebView chỉ áp cho trang, không áp cho yêu cầu do service worker (`apps/web/public/sw.js`) tự gửi. Lần mở 1: chưa có SW → 200. SW cài xong; lần mở 2 vào `/`: SW gọi `fetch` với UA mặc định, thiếu `ExamPrepApp` → `apps/web/src/middleware.ts` trả 403. Kết quả: lần 1 = 200 (`fromServiceWorker` false), lần 2, 3 = 403 (`fromServiceWorker` true).
- Cách tái hiện: Playwright + Chromium có sẵn ở `~/.cache/ms-playwright/chromium-1255`; KHÔNG đặt `userAgent` ở context; mỗi trang gọi CDP `Emulation.setUserAgentOverride` (chỉ áp cho trang, giống WebView); mở `/` 3 lần trong cùng context, chờ 4 giây mỗi lần.
- **Hướng sửa đề xuất** (chỉ web, KHÔNG build APK; dev chọn cách tốt hơn được, ghi lý do):
  1. Middleware: yêu cầu có dấu app → đặt cookie httpOnly, Secure, SameSite=Lax, hạn dài; yêu cầu có cookie đó cũng được qua. SW gửi cookie cùng nguồn nên qua được. Cookie phải có cả trên response chuyển hướng (307 → `/login`).
  2. **Máy đang kẹt phải tự hết:** trang 403 thêm script: nếu `navigator.userAgent` có `ExamPrepApp` → gỡ service worker, xoá cache, tải lại (tối đa 1–2 lần, chống lặp vô hạn). Người dùng không phải xoá dữ liệu hay cài lại; phiên đăng nhập giữ nguyên.
  3. Kiểm mọi đường SW tự gọi (điều hướng, RSC, ảnh/âm thanh, `/api/*`).
- **Nút tải:** `href` ở trang chặn đang mở trang danh sách GitHub (`releases/latest`). Đổi để bấm là tải thẳng file APK mới nhất, tự theo bản phát hành (đọc từ `app_config.updateUrl` hoặc đường chuyển hướng mở cho trình duyệt); lỗi đọc → về `releases/latest`. Phải chạy cả trong trình duyệt lẫn WebView. Nút ở màn "Cần cập nhật" đã dùng link APK thẳng, không đổi.
- **Giao diện:** KHÔNG đổi chữ, màu, vị trí, bố cục của trang chặn hay màn nào khác. Cần đổi → dừng, hỏi owner.
- Chặn trình duyệt thường phải giữ: UA thường, không cookie → vẫn 403. Cookie giả/đánh dấu sai không mở thêm quyền dữ liệu (đăng nhập vẫn bắt buộc); security ghi nhận.
- KHÔNG mở máy ảo Android. Không đổi SMTP, mẫu thư, `app_config`.
- Deploy: worktree sạch, `apps/web/scripts/deploy.sh`, giữ `APP_ONLY=1`, theo `docs/release.md`; ghi link deploy trước đó để rollback.
- **Kiểm sau deploy hỏng → lùi về deploy cũ + gỡ `APP_ONLY`** (điều kiện lùi đã có trong plan release-v1.0.2-and-block: có dấu app mà không vào được), ghi rõ.
- Cỡ: M. Đang ảnh hưởng mọi người dùng app: làm nhanh, không mở rộng phạm vi.

Lịch: dev → security → devops → qa

## Mục: Sửa
Vai: dev
- [ ] Test đỏ trước: middleware (cookie, 307 có cookie, trình duyệt thường vẫn 403), trang chặn có script tự gỡ
- [ ] Sửa theo Context; `npm test`, tsc, lint xanh
- [ ] Bản production chạy local với `APP_ONLY=1`: kịch bản 3 lần mở đều vào được; kịch bản "máy đang kẹt" (SW cũ, không cookie) tự hết; ghi Kết quả

### Kết quả

## Mục: Rà bảo mật
Vai: security
Phụ thuộc cứng: Sửa
- [ ] Cookie, script trang chặn, đường tải APK (không chuyển hướng tới địa chỉ tuỳ ý); không vòng lặp; trình duyệt thường vẫn bị chặn

### Kết quả

## Mục: Đưa lên
Vai: devops
Phụ thuộc cứng: Rà bảo mật
Deploy: có — owner (2026-12-25) báo lỗi chặn app và muốn bấm là tải bản mới nhất: deploy web PROD.
- [ ] Gộp vào `main`, deploy web, `APP_ONLY=1` giữ; kiểm nhanh kịch bản 3 lần mở; ghi link deploy + lệnh lùi

### Kết quả

## Mục: Kiểm PROD
Vai: qa
Phụ thuộc cứng: Đưa lên
- [ ] Kịch bản 3 lần mở trên PROD: lần nào cũng vào được, kể cả đã đăng nhập (nếu có tài khoản thử; không có → ghi chưa kiểm)
- [ ] Kịch bản máy đang kẹt tự hết
- [ ] Trình duyệt thường `/`, `/login` 403; `/terms`, `/privacy` 200; nút tải ra đúng file APK 1.0.3 (SHA-256 `7ff0c3fe…81e0`); ảnh trang chặn trước/sau giống nhau
- [ ] Thêm bài học vào `docs/release.md`: đổi chặn/UA thì phải mở app ≥ 2 lần có service worker, curl không đủ. Kết luận

### Kết quả

### MR
