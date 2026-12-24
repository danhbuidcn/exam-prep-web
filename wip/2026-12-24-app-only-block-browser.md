# Chặn trình duyệt: web PROD chỉ mở được trong app APK

## Input
Owner (2026-12-24): "tắt web, không hỗ trợ web nữa. chỉ tập trung vào mobile" → đội hỏi (APK là vỏ mở web PROD, tắt hẳn thì app trắng) → owner: "chặn trình duyệt, chỉ cho mở trong app. tạm thời dừng phát triển và không dùng web nữa, chỉ tập trung làm app thôi"

## Context
- APK = vỏ Expo + WebView mở web PROD (`apps/mobile/src/features/web/WebShell.tsx`, `docs/release.md` mục "App = WebView"). Vỏ đang giả UA Chrome và chèn cờ `window.__EXAM_APP__` (`docs/specs/shadowing-device-speech.md`).
- Cần: máy chủ web nhận ra yêu cầu đến từ app; yêu cầu từ trình duyệt thường → 1 trang "Chỉ dùng trong app" (tên app, nút/link tải APK bản mới nhất từ GitHub Release, chữ ngắn). Áp cho mọi trang người dùng; KHÔNG chặn: `/api/v1/*` app đang gọi, cron (`CRON_TOKEN`), file tĩnh/`sw.js`, link tải APK, callback đăng nhập Google/Supabase mà app cần.
- Cách nhận app (Architect chốt): ví dụ vỏ thêm hậu tố UA riêng (`ExamPrepApp/<version>`) hoặc header/cookie do vỏ đặt; kiểm ở `middleware` Next. Phải chạy cả sau khi chuyển trang và mở lại app. Cảnh giác: đăng nhập Google native (bản 0.7.x) không được hỏng.
- Bật/tắt bằng biến env (vd. `APP_ONLY=1`), chỉ bật ở PROD; dev local + Playwright + worker QA vẫn mở bằng trình duyệt được.
- **Thứ tự an toàn:** APK cũ (0.7.1, 0.7.2) chưa có dấu hiệu nhận app → nếu bật chặn trước khi owner cài APK mới thì app của owner bị chặn. Nên: APK mới có dấu hiệu → owner cài → mới bật `APP_ONLY` trên PROD (+ nâng bản tối thiểu `app_config` để máy cũ bị nhắc cập nhật). Bước bật PROD/`app_config` KHÔNG làm trong plan này (chờ owner duyệt).
- Ghi quyết định vào `docs/decisions.md`: web chỉ dùng qua app; dừng phát triển/kiểm khổ máy tính và trình duyệt.
- Việc song song: 5 nhóm sửa mockup (`docs/specs/design/demo/`) — không đụng mockup. Code giao diện điện thoại đang chờ owner duyệt mockup — không sửa giao diện màn học.
- Env: `/home/thuongbv/Documents/Projects/laboratory/exam-prep-web/apps/{web,mobile}/` (`.env.local`, `.env`; chép vào worktree, không commit).
- Không deploy. Cỡ: M.

Lịch: dev → tech-lead → qa → devops

## Mục: Làm
Vai: dev
- [ ] Chốt cách nhận app (ghi 3–5 dòng vào `### Kết quả` + `docs/decisions.md`); vỏ gửi dấu hiệu; tăng version app (0.7.3 / 13)
- [ ] `middleware` web: `APP_ONLY=1` + không phải app → trang "Chỉ dùng trong app" (có link tải APK); danh sách đường dẫn không chặn như Context
- [ ] Test: trình duyệt bị chặn, app qua, `/api/v1`, cron, tĩnh qua; `APP_ONLY` tắt → như cũ; tsc + lint + test xanh

### Kết quả

## Mục: Review
Vai: tech-lead
Phụ thuộc cứng: Làm
- [ ] Review: không lách dễ ngoài ý muốn làm hỏng app (đăng nhập Google, chuyển trang, mở lại), không chặn nhầm API/cron/callback; ghi đạt/chưa đạt

### Kết quả

## Mục: Kiểm
Vai: qa
Phụ thuộc cứng: Review
- [ ] Chạy web local `APP_ONLY=1`: trình duyệt thường thấy trang chặn (ảnh 390); giả UA/header app → vào được, đăng nhập được; `APP_ONLY` không đặt → như cũ
- [ ] Kết luận đạt/chưa đạt

### Kết quả

## Mục: Build APK
Vai: devops
Phụ thuộc cứng: Kiểm
- [ ] Build APK 0.7.3 (13) theo `docs/release.md` (chỉ bước APK), kiểm `aapt dump badging`; chép tới `/home/thuongbv/Downloads/exam-prep-0.7.3-13.apk`; ghi các bước owner bật chặn trên PROD (env Vercel `APP_ONLY=1`, deploy, `app_config` min 13) vào `### MR` — KHÔNG tự làm

### MR
