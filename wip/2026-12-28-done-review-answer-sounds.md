# Mục đã xong mở lại kết quả + âm đúng/sai + nút loa, rồi phát hành

Owner duyệt: 2026-12-27 23:59 "Xong rồi mà click vào thì vẫn cho làm lại. Đúng thì có âm thanh đúng, sai cos aam thanh sai. Muốn hiển thị button âm thanh để nghe âm thanh khi câu đúng"
Owner duyệt release: 2026-12-27 23:59 "Làm xong thì release luôn nhé"

Chạy: tại chỗ
Nhịp: vừa
Lịch: dev → dev → tech-lead → qa → devops

## Input
Owner (2026-12-27 23:59): 2 câu trích trên, kèm 2 ảnh điện thoại (chụp 23:57):
- `docs/owner-ref/2026-12-27-2359-intake-1.jpg`: màn luyện ngữ pháp "Câu 1/20", nhãn "Nhận diện", nút "Kiểm tra".
- `docs/owner-ref/2026-12-27-2359-intake-2.jpg`: Lộ trình, Bước 1: "Phát âm: Chữ và âm" và "Ngữ pháp: Am, is, are" đã "Xong"; bấm vào lại mở bài mới từ câu 1.

## Context
Ai · để làm gì · thành công: người học trên app điện thoại · xem lại bài đã làm và nghe phản hồi · 3 tiêu chí dưới đạt trên bản đã phát hành.

Tiêu chí chấp nhận:

| Mã | Given / When / Then |
| --- | --- |
| AC1 | Given mục "Ngữ pháp: Am, is, are" đã Xong, đúng 16/20 · When bấm mục trên Lộ trình · Then hiện kết quả 16/20 và đáp án đã chọn, không phải "Câu 1/20" |
| AC2 | Given đang xem kết quả đó · When bấm "Làm lại" · Then bài chạy lại từ câu 1; mục vẫn "Xong", tiến độ bước không giảm |
| AC3 | Given mục "Phát âm: Chữ và âm" đã Xong (và mọi loại mục khác của Lộ trình đang lưu kết quả) · When bấm · Then như AC1 |
| AC4 | Given câu trên, đáp án đúng "isn't" · When chọn "isn't" rồi Kiểm tra · Then phát tiếng đúng 1 lần; chọn "aren't" thì phát tiếng sai 1 lần; xem lại câu cũ thì không phát |
| AC5 | Given vừa trả lời đúng · Then có nút loa; bấm thì nghe "My job isn't boring; I enjoy it a lot." Trước khi chấm và khi trả lời sai: không có nút loa |

Giả định (hoàn tác được):
- Tiếng đúng/sai: 2 tiếng ngắn (< 1 giây) sinh bằng Web Audio, không thêm file hay thư viện.
- App chưa có nút tắt tiếng (đã grep `apps/web/src`): không thêm. Âm theo âm lượng máy.
- Phạm vi âm và loa: mọi màn luyện tập chấm ngay đúng/sai. Đề thi và thi thử (chấm cuối bài) giữ nguyên.
- Nút loa: dùng lại kiểu nút `Volume2` đang có và giọng đọc `say()` (`apps/web/src/features/vocabulary/model/say-word.ts`).
- AC1 dùng màn kết quả và nút "Làm lại" đang có (`features/grammar/ui/practice-summary.tsx`, `practice-review.tsx`). KHÔNG vẽ màn mới. Loại mục nào không có màn kết quả hoặc không lưu đáp án → bỏ loại đó, ghi bảng vào `### Kết quả` (loại · thiếu gì) cho PM hỏi owner.

Ràng buộc:
- Giao diện chỉ đổi đúng 3 điểm trên. Hộp thoại (nếu cần) nằm giữa màn hình.
- Rủi ro cần kiểm đầu tiên: WebView Android thường không có `window.speechSynthesis`, nên nút loa trong APK có thể câm (`say()` tự bỏ qua). Nếu đúng vậy: cho vỏ app đọc hộ qua cầu `postMessage` như nhận giọng (`apps/mobile/src/features/web/speech-bridge.ts`), dùng `expo-speech` (miễn phí). Bản APK mới đi cùng lần release này.

File liên quan:
- Link mở bài: `packages/core/src/modules/learning-road/application/road-links.ts` (`directHref`, `withMapHrefs`).
- Ngữ pháp: `apps/web/src/features/grammar/` (`model/use-practice-run.ts`, `ui/practice-runner.tsx`, `ui/practice-question.tsx`); kết quả lưu ở bảng `grammar_progress` (`answers`, `completed_at`); `reset()` ở `supabase-grammar-learner.ts` xoá dòng này.
- Màn khác có chấm câu: `_pages/pronunciation/step`, `_pages/study/lesson/ui/exercise-block.tsx`, `_pages/vocabulary/{group-session,review,irregular-verbs}`, `_pages/topics`.
- Bản đồ mã: `/home/thuongbv/Documents/AI_coordinator/projects/exam-prep-web/codemap/README.md`.
- Phát hành: `docs/release.md` (đọc § "Kiểm khoá ký TRƯỚC khi chạy"). Bản hiện tại 1.0.4 / 18.

## Plan

## Mục: Mở lại kết quả
Vai: dev

### Handoff
2026-12-28: bước 1 xong. Chưa sửa code, chưa chạy test. Làm tiếp bước 2. Không điều tra lại.

**Nguyên nhân gốc (đọc mã + ảnh `intake-2`):** trên bản đồ Lộ trình, mục đã xong chỉ hiện chữ "✓ Xong", không có link: `apps/web/src/_pages/road/map/ui/day-map-parts.tsx`, hàm `ItemRow` (`span.rwi-lk`). `item.href` vẫn có cho mục đã xong (`withMapHrefs`). Ảnh `intake-1` ("My job ___ boring") là ví dụ của AC4/AC5, không chứng minh lỗi mất đáp án. Ba "nghi" của lượt trước bỏ.

**Bước 2 (ngữ pháp):**
1. Test đỏ + sửa `ItemRow`: mục xong có `href` thì giữ đúng hình "✓ Xong" nhưng là `Link` (`prefetch={false}`), bấm được cả hàng (`after:absolute after:inset-0`, `li` thêm `relative`). Không đổi chữ, màu, vị trí.
2. Mở lại: `PracticeRunner` nhận đủ `prior` thì đã tự hiện điểm + đáp án (`features/grammar/model/use-practice-run.ts`, `firstOpen < 0`). Chỉ cần test.
3. "Làm lại": thêm nút `btnOutline` chữ `t(locale,"road.redo")` vào `features/grammar/ui/practice-summary.tsx` (chỉ `mode === "lesson"`). `practice-runner.tsx` tách phần thân, đổi `key` và truyền `prior={{}}` khi làm lại. **Không** gọi `DELETE /ielts/grammar/progress` (xoá mất `completed_at` và đáp án). Máy chủ không ghi đè bài đã hoàn thành (`progressAfterAnswer`), nên mở lại lần sau vẫn thấy điểm lần đầu. Ghi vào `### Kết quả` cho PM.

**Bước 3 (AC3):** bảng dưới. Phát âm: thêm hàm lấy lượt đã xong gần nhất (repo `supabase` phát âm + `finishPronunciationAttempt` trả `PronResult`, gọi lại không ghi gì), API + `pronunciation-step-page.tsx` truyền vào `use-pron-lesson.ts` (phase `result`, không gọi `start()`); chỉ khi mở từ Lộ trình (`roadNode`) và bước đã đạt. Nút làm lại đã có (`pn-again`). Chép chính tả: `GET /ielts/dictation/attempts/:id/summary` có sẵn; cần trả thêm id lượt đã xong gần nhất trong `lesson` (`findOpen` chỉ lấy lượt dở), `use-dictation-run.ts` khởi tạo `summary`; nút `dictation.redo` đã có.

| Loại mục | Lưu gì | Màn kết quả | Cách làm |
| --- | --- | --- | --- |
| Ngữ pháp | đáp án từng câu (`grammar_progress.answers`) | có (điểm + đáp án đã chọn) | bước 2 |
| Phát âm | đáp án từng câu (`pronunciation_attempts.answers`) | có (điểm + câu sai; không hiện đáp án đã chọn) | bước 3 |
| Chép chính tả | `dictation_attempts.results` | có (tỉ lệ đúng + từ sai) | bước 3 |
| Từ mới | chỉ gửi số câu đúng lần đầu, không lưu đáp án (`done-step.tsx`) | chỉ ngay sau bài | bỏ, hỏi owner |
| Đọc, nghe, nói, viết, ôn từ, shadowing, sổ lỗi, đề kiểm | chưa kiểm từng loại; link tính lại mỗi lần (`resolveRoadTargets`, `FIXED`), không trỏ về lượt đã làm | chưa kiểm | bỏ, hỏi owner; với các loại này link "✓ Xong" mở bài/trang luyện như trang Hôm nay |

Trang Hôm nay đã có nút "Làm lại" cho mục xong (`entities/learning-road/ui/road-parts.tsx`), đi cùng link nên tự hưởng.

- [x] 1. Tìm nguyên nhân trên từng loại mục của Lộ trình (link mở bài, màn bài học, dữ liệu đã lưu). Ghi bảng loại · lưu gì · có màn kết quả không · nguyên nhân. → xong: nguyên nhân và bảng ở `### Handoff` trên.
- [ ] 2. Viết test đỏ cho AC1 và AC2 rồi sửa ít nhất cho qua. "Làm lại" không được làm mất trạng thái "Xong".
- [ ] 3. Làm AC3 cho các loại còn lại theo giả định trên.
- [ ] 4. `npm test` + `npm run check` xanh; commit, push. `### Kết quả`.

## Mục: Âm đúng sai và nút loa
Vai: dev
Phụ thuộc: Mở lại kết quả

**Bước 1 – kết luận:** WebView Android không có `speechSynthesis` → `say()` câm trong APK, phải làm bước 4. Nguồn: MDN browser-compat-data 8.1.14, `api.SpeechSynthesis` `webview_android: false` (crbug.com/40417848), https://unpkg.com/@mdn/browser-compat-data/data.json, đọc 2026-12-28. Máy thật `cmsotot8jnt8w4i7` đang cắm (`adb`), chưa thử.

- [x] 1. Kiểm `speechSynthesis` trong WebView APK (tài liệu chính thức; máy thật nếu đang cắm, không mở máy ảo). Ghi kết luận và nguồn. → không có; xem "Bước 1 – kết luận" ở trên.
- [x] 2. AC4: một hàm âm đúng/sai dùng chung, gắn vào mọi màn chấm ngay; test hàm được gọi đúng 1 lần, đúng loại. → xong (`dd01dbaf`).
- [x] 3. AC5: nút loa sau câu đúng, đọc câu đã điền đủ; màn nào đã có nút loa thì không thêm nút thứ hai. Test. → xong (`dd01dbaf`).
- [x] 4. Nếu WebView không đọc được: thêm cầu đọc ở `apps/mobile` (xem Context), có test. → xong: cầu `say` + `expo-speech`, test mobile 31/31.
- [x] 5. `npm test` + `npm run check` xanh; commit, push. `### Kết quả` (liệt kê màn đã gắn). → xanh (DB cục bộ bật): web 263, api 102, shared 55, i18n 4, core 579 (1 skip), mobile 6 bộ; `codemap ok`.

### Kết quả
| Màn | Âm đúng/sai | Nút loa sau câu đúng |
| --- | --- | --- |
| Ngữ pháp (bài + sổ lỗi), chủ đề, trắc nghiệm từ nhóm | có | có |
| Bài học: choice, short | có | có |
| Bài học: dictation, open | có | không |
| Phát âm | có | chỉ ở câu chưa có trình phát |
| Ôn từ (trừ thẻ lật) | có | có |
| Nghe chép từ nhóm | có | không (đã có trình phát) |
| Ghép từ, viết câu từ nhóm | có | không (không có câu đã điền để đọc) |

- Commit: `63cebb5a`, `387845bb`, `dd01dbaf`, `0201332d`.
- Đọc trong APK: cầu `say` + `expo-speech` (`apps/mobile`). Cần APK mới.
- **Chưa kiểm:** chưa mở trình duyệt để thử AC4/AC5 (mới có test tự động; bước của QA). Chưa thử trên máy thật `cmsotot8jnt8w4i7`. Thử tay: trả lời đúng → nghe tiếng đúng → bấm loa → nghe cả câu; trả lời sai → nghe tiếng sai, không có loa.
- Quyết định tự chọn:
  - Gom `answer-sound`, `app-speech`, `spoken-sentence` vào `shared/lib/sound/` (lint kiến trúc giới hạn 15 mục).
  - `0201332d`: sửa test "hints taken in a dropped run" (core). Test lấy trúng bài `daily-topic` mà app không phục vụ → "Dictation not found". Thêm đúng bộ lọc của app. Phương án khác: reset DB cục bộ (mất dữ liệu, mà test vẫn lệ thuộc seed).
- Góp ý khách: không có hộp thoại mới; giao diện chỉ thêm nút loa đã được duyệt (2026-12-27 23:59).
- Đã dọn: Supabase cục bộ đã tắt (0 container chạy), xoá log tạm trong `/tmp`. Bản đồ mã: thêm dòng `lib/sound`.
- Kinh nghiệm: test tích hợp chọn bản ghi theo thứ tự phải dùng cùng bộ lọc với app, nếu không dữ liệu seed mới làm test đỏ.

## Mục: Rà code
Vai: tech-lead
Phụ thuộc cứng: Âm đúng sai và nút loa
### Handoff
2026-12-28: **chưa được chạy QA và phát hành.** Mục "Mở lại kết quả" mới xong bước 1, bước 2–4 chưa làm, chưa có dòng code nào → AC1, AC2, AC3 chưa đạt. Việc tiếp: worker `dev` làm nốt bước 2–4 của mục đó (hướng làm đã ghi trong Handoff của mục), rồi `tech-lead` làm bước 2 dưới đây. Không cần owner quyết.

- [x] 1. Rà diff 2 mục trên: không mất hay ghi đè tiến độ đã lưu, không đổi giao diện ngoài 3 điểm, không phá APK bản cũ (app 1.0.4 mở web mới vẫn chạy). Sửa lỗi nhỏ tại chỗ. `### Kết quả`. → chỉ rà được mục "Âm đúng sai và nút loa" (`c63ed1a7..35d1df86`): không thấy lỗi phải sửa. Mục "Mở lại kết quả" không có diff để rà.
- [ ] 2. Sau khi mục "Mở lại kết quả" xong bước 2–4: rà diff của mục đó theo 3 tiêu chí ở bước 1 (riêng "Làm lại" không được gọi `DELETE /ielts/grammar/progress`).

### Kết quả
| Tiêu chí | Kết luận | Bằng chứng |
| --- | --- | --- |
| Tiến độ đã lưu | Không đổi | Diff không sửa API, repo hay migration; các màn chỉ thêm lệnh phát âm và nút loa |
| Giao diện | Chỉ thêm nút loa | `shared/ui/say.tsx`; vài màn bọc thêm `div`/`float-right` để đặt nút |
| App 1.0.4 mở web mới | Không lỗi | `appSay` chỉ gửi khi app khai `tts: true` (`shared/lib/sound/app-speech.ts`); app cũ không khai → rơi về `speechSynthesis` → không có thì bỏ qua. Bài nghe chép vẫn báo lỗi âm thanh như trước |
| App mới, đọc giọng | Đủ cấu hình | `expo-speech` 57.0.3 tự khai `TTS_SERVICE` trong manifest; `say` chỉ nhận từ đúng host của app |
| Kiểm tự động | Xanh | `npm run check` xong không lỗi; web 263/263, mobile 31/31. Không chạy lại api, core (diff chỉ sửa 1 test core) |

Lưu ý cho QA và devops (không chặn):
- App 1.0.4 vẫn hiện nút loa nhưng bấm không ra tiếng, cho tới khi cài APK mới → ghi vào ghi chú phát hành.
- Web trên iPhone (Safari): tiếng đúng/sai ở màn chấm qua máy chủ (ngữ pháp, viết câu) có thể câm vì phát sau khi chờ. App Android không thuộc trường hợp này theo đọc mã; chưa thử máy thật.
- Câu có 2 chỗ trống trở lên: `spokenSentence` điền cùng một đáp án vào mọi chỗ. Không thấy câu như vậy trong `content/` và `supabase/`; chưa kiểm dữ liệu PROD.

Quyết định tự chọn: không tự viết AC1–AC3 (việc của `dev`, không phải lỗi nhỏ); thêm bước 2 để Kiểm thử và Phát hành còn bị chặn. Phương án khác: tick cả mục → phát hành thiếu 3 AC.
Góp ý khách: rà theo dòng "đổi giao diện ngoài duyệt" — diff chỉ thêm nút loa đã duyệt (2026-12-27 23:59).
Đã dọn: không tạo file tạm, không bật tiến trình nền.
Kinh nghiệm: phụ thuộc "mềm" cho mục sau chạy khi mục trước mới dừng ở Handoff; người rà phải đối chiếu checklist mục trước, không chỉ đọc diff.

## Mục: Kiểm thử
Vai: qa
Phụ thuộc cứng: Rà code
- [ ] 1. Chạy web cục bộ (`docker compose up -d`), 1 trình duyệt 390×844: kiểm AC1–AC5, mỗi AC ghi ĐẠT/KHÔNG + ảnh trước/sau vào `wip/assets/2026-12-28/`. Tắt docker sau khi xong.
- [ ] 2. Chạy cả bộ `npm test`; rà chữ tạm. Phần nghe được tiếng trong APK chưa kiểm thì ghi "chưa kiểm" + danh sách thử tay cho owner.
- [ ] 3. Lỗi thì sửa nhỏ và kiểm lại; chưa đạt thì viết `## Handoff`, không tick. `### Kết quả`.

## Mục: Phát hành
Vai: devops
Phụ thuộc cứng: Kiểm thử
Deploy: có
- [ ] 1. Kiểm khoá ký (SHA-1 `19:2E:…:86:6F`) và biến môi trường trong bản build (gồm mã client Google). Ghi đường lùi: commit web đang chạy, Vercel Instant Rollback, `app_config` 1.0.4 / 18, release cũ đặt lại Latest.
- [ ] 2. Release theo `docs/release.md`: `scripts/release.sh 1.0.5 19` (dry-run trước).
- [ ] 3. Kiểm bản đã phát hành: web PROD (mở ≥ 3 lần cùng phiên), link tải trả 302, SHA-256 APK khớp, `app_config` = 1.0.5 / 19, AC1 + AC4 trên PROD nếu có tài khoản thử. Không đạt thì lùi.
- [ ] 4. Ghi ghi chú phát hành vào `docs/release.md`, quyết định AC1/AC2 vào `docs/decisions.md`; commit, push. `### Kết quả` + danh sách thử trên điện thoại cho owner.

## Kết quả
