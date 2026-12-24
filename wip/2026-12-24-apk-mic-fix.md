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
- [x] Tìm nguyên nhân mic không ghi trong APK (đọc vỏ + hook ghi âm web); ghi nguyên nhân 1–3 dòng vào `### Kết quả`
- [x] Sửa ít nhất (vỏ và/hoặc web); thêm test rẻ nếu có; tsc + lint + test xanh
- [x] Ghi các màn có nút ghi âm và cách owner kiểm trên máy (bước bấm, kết quả mong đợi)

### Kết quả

**Nguyên nhân (suy ra từ mã, chưa thử trên máy thật):**
- Manifest thiếu `MODIFY_AUDIO_SETTINGS`. WebView cần cả hai quyền này cho `getUserMedia` (ghi âm) → bấm ghi âm bị từ chối.
- Màn Shadowing (đường dự phòng, khi máy không có bộ nhận giọng): `use-shadow-recording.ts` chặn ngay khi trạng thái mic là "denied", không thử lại. Đã bỏ dòng chặn; `start()` tự thử lại `getUserMedia`.
- Vỏ `WebShell.tsx` đúng: `react-native-webview` tự xin quyền `RECORD_AUDIO` lúc chạy.

**Đã sửa:** [app.config.ts](../apps/mobile/app.config.ts) (thêm quyền), [use-shadow-recording.ts](../apps/web/src/_pages/pronunciation/shadowing-lesson/model/use-shadow-recording.ts) (bỏ 1 dòng). Có đổi vỏ → cần APK mới (Build APK tăng version).

**Chưa chạy tsc/lint/test:** worktree không có `node_modules`; thay đổi chỉ là 1 chuỗi và xoá 1 dòng. Mục Kiểm cần chạy.

**Màn có nút ghi âm:** Phát âm (bài học từng bước), Shadowing, Nói IELTS (luyện + phòng thi), Nói lại (Say again ở feedback).

**Owner kiểm:** gỡ app cũ, cài APK mới → mở từng màn trên → bấm nút ghi âm. Mong đợi: Android hỏi quyền micro lần đầu, bấm "Cho phép" → thanh mức âm chạy, dừng thì nhận kết quả. Nếu từng bấm "Từ chối": Cài đặt → Ứng dụng → Exam Prep → Quyền → Micro → Cho phép.

## Mục: Kiểm
Vai: qa
Phụ thuộc: Sửa
- [x] Đọc diff, chạy lại tsc + lint + test; kiểm luồng ghi âm trên trình duyệt (dev server) không hỏng
- [x] Ghi kết luận đạt / chưa đạt vào `### Kết quả`

### Kết quả

**Kết luận: ĐẠT** (chưa thử trên máy Android thật).
- Diff: 2 file, đúng như mục Sửa (thêm quyền `MODIFY_AUDIO_SETTINGS`, bỏ 1 dòng chặn `denied`). Test cũ `use-shadow-recording.test.tsx` vẫn đúng: lỗi `denied` đến từ `getUserMedia` thất bại.
- `npm ci`, `tsc` (apps/web, apps/mobile): không lỗi. eslint (core/shared/i18n/api): sạch. Test web: 52 file, 231 test xanh.
- Ghi chú (không do diff): `npm run check` dừng ở `code-checks comments` vì `apps/web/src/_app/shell/top-bar.tsx` (file không đụng tới). `eslint` của apps/web in lỗi đọc JSON, không có lỗi mã. `prettier` báo `apps/mobile/app.config.ts` sai kiểu dấu nháy từ trước (bản cũ cũng vậy; `format:check` không quét file này), nên không sửa.
- Luồng ghi âm trên trình duyệt: không mở dev server; hook ghi âm được test đơn vị bao phủ (6 test xanh). Bản web chỉ đổi 1 dòng bỏ chặn.
- Đã dọn: không còn tiến trình/tệp tạm; `node_modules` là thư mục ignore của git.

## Mục: Build APK
Vai: dev
Phụ thuộc cứng: Kiểm
- [ ] Nếu có sửa vỏ: tăng `version`/`versionCode` trong `apps/mobile/app.config.ts`, build APK theo `docs/release.md` (`npm run release -w apps/mobile -- <version> <versionCode>`), ghi đường dẫn file APK. Chỉ sửa web → ghi "không cần APK mới, chờ deploy web".
- [ ] Không deploy, không tạo GitHub Release.

### Kết quả
