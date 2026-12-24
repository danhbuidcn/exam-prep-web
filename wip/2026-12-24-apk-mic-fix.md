# APK: bấm nút ghi âm không ghi được

## Input
Owner (2026-12-24): "sửa các bug giao diện, như click không ghi âm được. tôi chủ yếu dùng app .apk nên dừng bản web lại, chỉ phát triển app thôi"

## Context
- APK = vỏ Expo + WebView mở web PROD (`docs/release.md` mục "App = WebView", `docs/decisions.md` 2026-12-13). Vỏ: `apps/mobile/src/features/web/WebShell.tsx`, `apps/mobile/app.config.ts`. Bản đồ: `/home/thuongbv/Documents/AI_coordinator/projects/exam-prep-web/codemap/apps-mobile.md`.
- Lỗi: trong APK bấm ghi âm (Phát âm / Shadowing / Nói…) không ghi được. Owner chưa nói màn nào → kiểm mọi chỗ có nút ghi âm.
- Nghi vấn cần kiểm: quyền mic lúc chạy (Android hỏi `RECORD_AUDIO` khi chạy, không chỉ khai trong manifest); WebView cho phép `getUserMedia` (`mediaCapturePermissionGrantType`, `onPermissionRequest`, `allowsInlineMediaPlayback`…); việc shadowing dùng bộ nhận giọng của máy vừa làm ([shadowing-device-speech](2026-12-23-shadowing-device-speech.md), spec `docs/specs/shadowing-device-speech.md`) có làm hỏng luồng ghi âm khác không.
- "Dừng bản web": đội chưa tắt gì — APK vẫn mở web PROD nên web phải chạy. Hướng làm chờ owner trả lời. Việc này chỉ sửa mic.
- Env đã có: `apps/web/.env.local`, `apps/mobile/.env` trong thư mục chính (không commit).
- Không có máy Android thật cho worker → kiểm bằng test đơn vị + tsc + lint; build APK để owner cài thử.
- Cỡ: S–M.

Lịch: dev → qa → dev (build APK)

## Mục: Sửa
Vai: dev
- [ ] Tìm nguyên nhân mic không ghi trong APK (đọc vỏ + hook ghi âm web); ghi nguyên nhân 1–3 dòng vào `### Kết quả`
- [ ] Sửa ít nhất (vỏ và/hoặc web); thêm test rẻ nếu có; tsc + lint + test xanh
- [ ] Ghi các màn có nút ghi âm và cách owner kiểm trên máy (bước bấm, kết quả mong đợi)

### Kết quả

## Mục: Kiểm
Vai: qa
Phụ thuộc: Sửa
- [ ] Đọc diff, chạy lại tsc + lint + test; kiểm luồng ghi âm trên trình duyệt (dev server) không hỏng
- [ ] Ghi kết luận đạt / chưa đạt vào `### Kết quả`

### Kết quả

## Mục: Build APK
Vai: dev
Phụ thuộc cứng: Kiểm
- [ ] Nếu có sửa vỏ: tăng `version`/`versionCode` trong `apps/mobile/app.config.ts`, build APK theo `docs/release.md` (`npm run release -w apps/mobile -- <version> <versionCode>`), ghi đường dẫn file APK. Chỉ sửa web → ghi "không cần APK mới, chờ deploy web".
- [ ] Không deploy, không tạo GitHub Release.

### Kết quả
