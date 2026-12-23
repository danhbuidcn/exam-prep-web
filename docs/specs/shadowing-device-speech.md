# Shadowing dùng bộ nhận giọng của máy (APK)

Trạng thái: thiết kế (2026-12-23). Plan: [wip](../../wip/2026-12-23-shadowing-device-speech.md).

## Mục tiêu
Trong app APK, shadowing và Hằng ngày nghe giọng bằng bộ nhận giọng của Android (`expo-speech-recognition`, `en-US`). Chữ nghe được đi vào đúng chỗ chữ Whisper đang đi. Không gửi audio, không cần API key. Ngoài app: giữ nguyên.

## Phát hiện chính (đọc code)
- Hằng ngày dùng lại bài shadowing (id `dc-`/`dt-`), nên **một hook web** phủ cả hai: `use-shadow-recording.ts` (`apps/web/src/_pages/pronunciation/shadowing-lesson/model/`).
- Hook đã có nút: ghi → `/ielts/speaking/transcribe` → `scoreShadowAction(id, index, text)`. Chỉ cần thay bước "ghi + chuyển chữ" bằng "chữ từ vỏ"; bước chấm `scoreShadowAction` giữ nguyên.
- Vỏ giả User-Agent Chrome (`CHROME_USER_AGENT`) → web không nhận ra app qua UA. Vỏ phải đặt cờ bằng `injectedJavaScriptBeforeContentLoaded`.
- `RECORD_AUDIO` đã có trong `apps/mobile/app.config.ts` (đã kiểm). Chưa có plugin `expo-speech-recognition`.

## Phương án
| | Được | Mất |
|---|---|---|
| **A. Vỏ nhận giọng, gửi chữ qua cầu WebView (chọn)** | 0 đ, không audio lên máy chủ, ít đổi web (1 hook) | Cần build APK mới; độ chính xác phụ thuộc Google trên máy |
| B. Web Speech API trong WebView | Không đổi vỏ | Android WebView không hỗ trợ ổn định; không kiểm soát được |
| C. Giữ Whisper | Không đổi gì | Tốn tiền/máy chủ, trễ vì upload |

Chọn A: B không chạy chắc trên WebView, C là điều owner muốn bỏ.

## Cầu nối (JSON qua `postMessage`)
Cờ: vỏ chèn `window.__EXAM_APP__ = { speech: true }` trước khi trang tải (chỉ khi `SpeechRecognition.isRecognitionAvailable()`; nếu không có thì không đặt cờ → web dùng cách cũ).

Web → vỏ (`window.ReactNativeWebView.postMessage(JSON.stringify(m))`):
- `{ v:1, type:"speech.start", id, lang:"en-US" }` — `id` do web tạo (số tăng dần) để ghép phản hồi.
- `{ v:1, type:"speech.stop", id }`

Vỏ → web (`injectJavaScript` gọi `window.dispatchEvent(new CustomEvent("examapp:speech", {detail}))`):
- `{ id, type:"partial", text }` chữ tạm
- `{ id, type:"final", text }` chữ cuối (kết thúc phiên)
- `{ id, type:"error", reason:"denied" | "no-speech" | "unavailable" | "other" }` (kết thúc phiên)

Luật:
- Web bật/tắt: bấm nút ghi = `start`; bấm lại = `stop`. Vỏ không tự bắt đầu.
- Mic chỉ xin quyền khi nhận `start` (`requestPermissionsAsync`); từ chối → `error denied`.
- Timeout: vỏ tự `stop` sau `autoStopSeconds(seconds / speed)` (hàm có sẵn) + 2 s; web đặt timer riêng bằng giá trị đó + 5 s, quá hạn → coi như `no-speech` và gửi `stop`.
- Rời màn / gỡ component / app xuống nền: web gửi `stop`; vỏ cũng `abort()` khi WebView điều hướng (`onNavigationStateChange`) và khi app vào nền.
- Chỉ một phiên cùng lúc; `start` mới khi đang nghe → vỏ `abort` phiên cũ.
- An toàn nguồn: vỏ chỉ nhận tin khi `staysInApp`-nguồn của trang hiện tại là `config.apiUrl` (so host qua `hostOf`); tin sai dạng/`v` lạ bị bỏ. Chỉ cho `lang` trong danh sách (`en-US`). Không có API nào ngoài `start/stop`.
- Web kiểm `id` khớp phiên đang chạy, bỏ tin cũ.

## Web
- Hàm mới `apps/web/src/shared/lib/app-speech.ts`: `appSpeechAvailable()` (đọc cờ), `listen({ lang, seconds, onPartial })` → `Promise<{text}|{error}>` + `cancel()`. Chứa toàn bộ phần cầu nối, test được bằng cách giả `window.ReactNativeWebView` và sự kiện.
- `use-shadow-recording.ts`: nếu `appSpeechAvailable()` → `record()` đi nhánh app: `halt()`, `listen`, rồi `scoreShadowAction(id, at, text)`. Không đổi `recorder`/Whisper ở nhánh trình duyệt. Chữ tạm hiện trong `scoring`/ghi chú sẵn có (không thêm màn).
- Ánh xạ lỗi vào ghi chú có sẵn: `denied → micDenied`, `no-speech/chữ rỗng → silent`, `unavailable/other → noSpeech`. Máy không có dịch vụ → không có cờ → cách cũ (Whisper) hoặc `micUnsupported` như hiện nay.
- Dọn: `useEffect` cleanup gọi `cancel()`.
- Không đổi UI/bố cục, không cần mockup; i18n dùng khoá sẵn (`micDenied`, `silent`, `noSpeech`). Nếu DEV thêm chữ "đang nghe" thì thêm vi+en.

## Vỏ mobile
- `package.json`: thêm `expo-speech-recognition` (đúng phiên bản Expo 57; DEV tra bằng `npx expo install` hoặc context7). Plugin trong `app.config.ts`: `["expo-speech-recognition", { microphonePermission: "...", speechRecognitionPermission: "..." }]` (iOS cần chuỗi; Android dùng `RECORD_AUDIO` sẵn có).
- File mới `apps/mobile/src/features/web/speech-bridge.ts`: phần thuần (parse tin, kiểm `v`/`type`/`lang`, dựng JS gửi về) — test được không cần native. `WebShell.tsx`: `onMessage` gọi bridge, `injectedJavaScriptBeforeContentLoaded` đặt cờ, hook nghe sự kiện của thư viện (`result`, `end`, `error`) và `webView.injectJavaScript`.
- Cấu hình nhận giọng: `lang:"en-US"`, `interimResults:true`, `continuous:false`, `requiresOnDeviceRecognition:false`.
- Cần build APK mới (owner build sau); `app.config.ts` đổi bản (`version`/`versionCode`) theo quy trình release, không phải việc của plan này.

## Kiểm chứng
- Test đơn vị: `speech-bridge` (tin hợp lệ/sai nguồn/sai dạng), `app-speech` (partial→final, error, timeout, `id` cũ bị bỏ, cancel). Giả thư viện bằng jest mock.
- Rủi ro lớn nhất (độ chính xác thật trên máy) chỉ kiểm được trên máy thật: QA ghi bước 20 câu cho owner.

## Rủi ro còn lại
- Nhận giọng Google có thể sửa chữ lạ cho gần từ thật → shadowing dễ "đúng hơn" thực tế. Chấp nhận (owner chọn A; bài Phát âm và bài Nói vẫn chấm cũ).
- Máy không có dịch vụ Google → rơi về cách cũ.
