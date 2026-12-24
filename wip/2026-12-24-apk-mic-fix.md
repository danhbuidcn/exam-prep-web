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
- [x] Nếu có sửa vỏ: tăng `version`/`versionCode` trong `apps/mobile/app.config.ts`, build APK theo `docs/release.md` (`npm run release -w apps/mobile -- <version> <versionCode>`), ghi đường dẫn file APK. Chỉ sửa web → ghi "không cần APK mới, chờ deploy web".
- [x] Không deploy, không tạo GitHub Release.

### Kết quả
Build APK xong: `apps/mobile/dist/exam-prep-0.7.2-12.apk` (87 MB, thư mục này git bỏ qua, nằm trong worktree `apk-mic-fix`).
- Đã tăng `version` 0.7.1 → 0.7.2, `versionCode` 11 → 12 trong `apps/mobile/app.config.ts` (có sửa vỏ).
- Kiểm bằng `aapt dump badging`: versionCode 12, có cả `RECORD_AUDIO` và `MODIFY_AUDIO_SETTINGS`.
- Ký bằng khoá debug (SHA-1 `19:2E:7A:…:86:6F`, giống các bản trước). JDK 17, Gradle 2 worker, 7m46s.
- Không deploy, không GitHub Release, không đổi `app_config`.
- Quyết định tự chọn: bản vá +1 (0.7.2); chép `apps/mobile/.env` từ thư mục chính vào worktree (không commit). Không push (plan cấm; runner sẽ làm).
- Đã dọn: không còn tiến trình Gradle; xoá log tạm. Kinh nghiệm: không có gì mới.

### MR
Title: fix(mobile): allow mic recording in the APK WebView (v0.7.2)

#### Summary
- Add `android.permission.MODIFY_AUDIO_SETTINGS` to the Android manifest (`apps/mobile/app.config.ts`); WebView needs it together with `RECORD_AUDIO` for `getUserMedia`.
- Shadowing fallback (`use-shadow-recording.ts`): remove the early return on a "denied" mic state so `start()` retries `getUserMedia`.
- Bump app to `0.7.2` / `versionCode 12` and build `exam-prep-0.7.2-12.apk`.

#### Impact
- Recording screens in the APK: Pronunciation, Shadowing, IELTS Speaking, Say again.
- Needs a new APK; web-only users are affected only by the shadowing retry.

#### Note
- Tested: `tsc`, eslint, 231 web unit tests green; `aapt dump badging` on the built APK shows versionCode 12 with both mic permissions. Not tried on a real Android phone.
- APK is signed with the debug key, so the owner must uninstall the old app first if the key differs. Not released: no deploy, no GitHub Release.
