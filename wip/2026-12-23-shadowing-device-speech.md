# Shadowing trong app APK dùng bộ nhận giọng của máy (expo-speech-recognition)

## Input
Owner (2026-12-23): hỏi "mobile dùng công nghệ này thay vì AI để luyện giọng được không ?" (ảnh: một dự án khác dùng `expo-speech-recognition`, bộ nhận giọng Google có sẵn trên Android, 0 đ). Coordinator đề xuất A: dùng cho shadowing / nhắc lại câu; phát âm chi tiết và chấm bài Nói giữ như cũ. Owner: "ok, vậy thì shadowing app apk dùng thư viện".

## Context
- App mobile = vỏ Expo + WebView mở web PROD (`docs/decisions.md` 2026-12-13): `apps/mobile/app.config.ts`, `apps/mobile/src/features/web/WebShell.tsx`, `apps/mobile/src/features/shell/ui.tsx`. Ghi âm trong app: plan v0.6.0 có ghi `RECORD_AUDIO` chưa có trong manifest ([user-api-keys-shadowing-topics](2026-12-22-user-api-keys-shadowing-topics.md) dòng ~28–29) — kiểm lại.
- Shadowing hiện tại: ghi âm → gửi máy chủ → chuyển thành chữ (Whisper nếu có `WHISPER_URL`, `packages/core/src/modules/writing-speaking/infrastructure/speech.ts:85`; phát âm `packages/core/src/modules/pronunciation/infrastructure/transcriber-speech.ts`) → so với câu mẫu. Module shadowing: `packages/core/src/modules/shadowing`, màn web shadowing + mục "Hằng ngày" (`/ielts/topics`).
- Làm: trong app APK, shadowing/nhắc lại câu (Hằng ngày + Shadowing) dùng `expo-speech-recognition` (tiếng Anh `en-US`, có kết quả tạm thời) ở vỏ app, gửi chữ sang web qua cầu nối WebView (`postMessage`/`injectJavaScript`); web nhận chữ rồi so với câu mẫu bằng logic so sánh đang có (tô từ đúng/sai), không gửi audio lên máy chủ, không cần API key.
- Ngoài app (trình duyệt): giữ nguyên cách cũ. Máy không có dịch vụ nhận giọng / bị từ chối quyền mic → web dùng cách cũ hoặc báo rõ (Architect chốt).
- KHÔNG đổi: chấm phát âm từng âm (bài Phát âm), chấm bài Nói IELTS (AI).
- Giao diện: không đổi bố cục; chỉ thêm trạng thái nhỏ nếu cần (đang nghe, không nghe được, xin quyền mic) theo kiểu sẵn có. Nếu cần màn/trạng thái mới → Architect dừng, ghi `Cần PO:` kèm mockup (owner: xem ảnh trước, ok mới làm).
- Owner (2026-12-23): chưa build/ký APK ("tôi sẽ tìm cách build app sau") → không build APK, không deploy. Kiểm bằng `tsc`, test đơn vị (cầu nối, so chữ), lint; giả lập thư viện trong test.
- Env: `/home/thuongbv/Documents/Projects/laboratory/exam-prep-web/apps/{web,mobile}/` (symlink vào worktree, không commit).
- Đang chạy song song: [shared-components-refactor](2026-12-23-shared-components-refactor.md), [ai-keys-popup-code](2026-12-23-ai-keys-popup-code.md) — giữ thay đổi trong vỏ mobile + module shadowing.
- Cỡ: M.

Lịch: architect → dev → tech-lead → qa

## Mục: Thiết kế
Vai: architect
- [x] Đọc vỏ mobile + luồng shadowing web; chốt cách nối (message format, ai bật/tắt mic, timeout, fallback), quyền `RECORD_AUDIO` + cấu hình plugin Expo
- [x] Ghi thiết kế ngắn vào `docs/specs/` + quyết định vào `docs/decisions.md`; chia ô việc DEV cụ thể ở mục dưới (sửa nếu cần)

### Kết quả
- Spec: [shadowing-device-speech.md](../docs/specs/shadowing-device-speech.md); quyết định ghi ở `docs/decisions.md` (2026-12-23).
- Phát hiện: Hằng ngày dùng lại bài shadowing → chỉ sửa 1 hook web `use-shadow-recording.ts` (thay bước ghi+Whisper bằng chữ từ vỏ, giữ `scoreShadowAction`). `RECORD_AUDIO` đã có trong manifest. Vỏ giả UA Chrome → vỏ phải chèn cờ `window.__EXAM_APP__`.
- Quyết định tự chọn: phương án A (vỏ nhận giọng + cầu postMessage) thay B (Web Speech API trong WebView, không chắc chạy) và C (giữ Whisper). Không cần màn mới, không cần `Cần PO`.
- Ô việc DEV (giữ nguyên 4 mục): thêm `speech-bridge.ts` + `app-speech.ts` (file mới, test được), sửa `WebShell.tsx`, `app.config.ts`, `use-shadow-recording.ts`.
- Còn lại: độ chính xác thật chỉ kiểm trên máy thật (QA ghi bước). Kinh nghiệm: không có gì mới.

## Mục: Làm
Vai: dev
Phụ thuộc: Thiết kế
- [x] Vỏ mobile: thêm `expo-speech-recognition` (plugin + quyền mic), cầu nối gửi chữ tạm/chữ cuối sang WebView
- [x] Web: phát hiện đang trong app, shadowing/nhắc lại câu dùng chữ từ vỏ thay vì gửi audio; ngoài app giữ cũ
- [x] Trạng thái: đang nghe / không nghe được / bị từ chối mic (dùng kiểu sẵn có, i18n vi+en)
- [x] Test đơn vị (cầu nối, so chữ, fallback) + tsc + lint xanh

### Kết quả
- Vỏ: `expo-speech-recognition@58.2.0` + plugin trong `app.config.ts`; [speech-bridge.ts](../apps/mobile/src/features/web/speech-bridge.ts) (phần thuần, chỉ nhận tin từ đúng host `config.apiUrl`, `v:1`, `lang` en-US); [useDeviceSpeech.ts](../apps/mobile/src/features/web/useDeviceSpeech.ts) (xin mic khi nhận `start`, gửi partial/final/error, `abort` khi trang điều hướng); `WebShell.tsx` chèn cờ `__EXAM_APP__` (chỉ khi máy có dịch vụ nhận giọng).
- Web: [app-speech.ts](../apps/web/src/shared/lib/app-speech.ts) + `use-shadow-recording.ts` (trong app: chữ từ vỏ → `scoreShadowAction`; ngoài app giữ cũ; cleanup khi rời màn). Nút ghi/dừng dùng lại `recorder.recording/stop` nên UI không đổi; lỗi dùng ghi chú sẵn có (`micDenied/silent/noSpeech`) → không thêm i18n.
- Kiểm: mobile `tsc` + `jest` 21/21 + `expo lint` 0 lỗi; web `tsc` + `vitest` 210/210 + eslint sạch. Chưa chạy trên máy thật (owner chưa build APK).
- Quyết định tự chọn: bỏ timer tự dừng ở vỏ (web đã có timer `seconds+5` s gửi `stop`, Android tự dừng khi im lặng); mở cổng chỉ cho `en-US`.
- Còn lại: bản `version/versionCode` chưa tăng (theo release). Phiên bản thư viện 58.2.0 (peer `expo: *`) cần xác nhận khi `expo prebuild`. Kinh nghiệm: không có gì mới. Đã dọn: không có tiến trình/tmp.

## Mục: Duyệt kỹ thuật
Vai: tech-lead
Phụ thuộc: Làm
- [x] Rà diff: quyền mic chỉ xin khi bấm nói, tắt mic khi rời màn, cầu nối chỉ nhận tin từ đúng nguồn (không cho trang lạ gọi), không đổi phần chấm phát âm/bài Nói
- [x] Ghi lỗi tìm được + đã sửa vào `### Kết quả`

### Kết quả
Kết luận: đạt, 1 lỗi nhỏ đã sửa.
- Quyền mic: chỉ xin khi nhận `start` (`useDeviceSpeech.ts`), không xin lúc mở app. Đạt.
- Rời màn: web `useEffect` cleanup gọi `cancel()` → `stop`; chuyển trang thật → vỏ `abort()` khi `state.loading`. Đạt.
- Nguồn tin: `parseSpeechCommand` so host trang hiện tại với `config.apiUrl`, chỉ nhận `v:1`, `start` với `en-US`, `stop`; JSON hỏng/lang lạ bị bỏ. Đạt (test có).
- Phạm vi: diff chỉ vỏ mobile + `use-shadow-recording.ts` + `app-speech.ts`; chấm phát âm và bài Nói không đổi. Ngoài app: nhánh cũ giữ nguyên.
- Lỗi tìm được (nên sửa, đã sửa): bấm dừng/rời màn lúc hộp xin quyền mic còn mở → lệnh `stop` bị bỏ, sau đó mic vẫn bật không ai dừng. Sửa: `useDeviceSpeech.ts` thêm `wanted` (id đang chờ quyền); `stop`/`abort` xoá nó, sau khi có quyền mà `wanted` đã đổi thì không `start`.
- Kiểm: mobile `tsc` sạch, `jest` 21/21, `expo lint` 0 lỗi (3 cảnh báo cũ). Phần sửa là code gắn thư viện máy, không có test đơn vị; chỉ kiểm được trên máy thật (QA ghi bước).
- Nợ nhỏ (tuỳ, không sửa): `end` không có chữ trả `no-speech` — khớp thiết kế. Khách hàng: không có dòng khớp trong customer-feedback.md.
- Kinh nghiệm: việc chờ bất đồng bộ (xin quyền) giữa `start` và `stop` cần cờ huỷ. Đã dọn: không có tiến trình/tmp.

## Mục: Kiểm thử
Vai: qa
Phụ thuộc: Duyệt kỹ thuật
- [x] Chạy web ở máy: ngoài app shadowing vẫn như cũ; giả lập tin từ vỏ app → web tô từ đúng/sai đúng
- [x] Ghi các bước kiểm trên máy thật cho owner (sau khi owner build APK): 20 câu, ghi số câu nghe sai; ghi vào `#

### Kết quả
Kết luận: đạt phần kiểm được trên máy dev; độ chính xác thật chưa kiểm (chưa có APK).
- Test mới [use-shadow-recording.test.tsx](../apps/web/src/_pages/pronunciation/shadowing-lesson/model/use-shadow-recording.test.tsx) giả lập vỏ app (`ReactNativeWebView` + `examapp:speech`): 6/6 xanh.
  - Trong app: tin `final "hello world"` → `scoreShadowAction("l1", 0, "hello world")`, không upload audio, nút ghi về trạng thái nghỉ.
  - Lỗi vỏ: `denied`→`micDenied`, `no-speech`→`silent`, `unavailable`→`noSpeech`, không chấm.
  - Chữ trống → `silent`; rời màn → vỏ nhận `stop`.
  - Ngoài app (không có cờ `__EXAM_APP__`): không gọi vỏ (nhánh cũ giữ nguyên).
- Hồi quy: web `vitest` 210/210 trước khi thêm test (nay +6), `tsc` sạch, eslint file mới sạch; mobile `jest` 21/21. Logic tô từ đúng/sai là `score.test.ts` ở core (không đổi).
- Không chạy trình duyệt thật: trang shadowing cần đăng nhập + dữ liệu; hook là điểm đổi duy nhất, đã kiểm bằng test hành vi.
- Quyết định tự chọn: test hook bằng `renderHook` thay vì e2e (rẻ, ổn định).
- Khách hàng: không có dòng khớp trong customer-feedback.md. Kinh nghiệm: không có gì mới. Đã dọn: không có tiến trình/tmp.

#### Bước kiểm trên máy thật (owner làm sau khi build APK, Android có Google)
1. Cài APK, đăng nhập, mở một bài Shadowing. Bấm nói lần đầu → hộp xin mic hiện; chọn Cho phép.
2. Đọc to 20 câu liên tiếp (câu rõ, tốc độ bình thường). Mỗi câu: thấy trạng thái đang nghe, dừng, rồi từ được tô đúng/sai.
3. Ghi bảng: số câu nghe sai (chữ khác hẳn câu bạn đọc) / 20. Ngưỡng đề xuất: ≤ 3/20 thì dùng được; > 5/20 thì cân nhắc giữ Whisper.
4. Thử thêm: từ chối mic (phải thấy ghi chú `micDenied`), im lặng 5 s (`silent`), bấm dừng lúc hộp xin quyền còn mở (mic không được bật sau đó), thoát màn khi đang nghe (mic tắt), tắt mạng (xem còn nhận giọng không).
5. Mục "Hằng ngày" (`/ielts/topics`): lặp lại bước 2 với 5 câu.
6. Mở cùng bài trong trình duyệt điện thoại (ngoài app): vẫn ghi âm + Whisper như cũ.

## Kết quả`

## Kết quả

### MR

Title: test(shadowing): cover device speech flow in useShadowRecording

## Summary
- Add `use-shadow-recording.test.tsx` (6 cases) simulating the mobile shell bridge: final text is scored without uploading audio, shell errors map to the right notes, blank text is silent, unmount sends `stop`, outside the app the shell is never called.
- Add the on-device check steps (20 sentences, error cases) for the owner to run after building the APK.

## Impact
- Test only; no runtime code changes.

## Note
- Tested: web vitest 210 + 6 new pass, tsc and eslint clean, mobile jest 21/21. Real recognition accuracy is not tested (no APK yet).
