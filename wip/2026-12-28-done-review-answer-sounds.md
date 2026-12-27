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

### Handoff
2026-12-29 00:10: bước 1 xong; bước 2 mới xong hàm âm. Làm tiếp bước 2 từ việc gắn hàm, không khảo sát lại.

**Đã có:** `shared/lib/answer-sound.ts` (`playAnswerSound`, export ở `@/shared/lib`) + `answer-sound.test.ts` (xanh). Chưa gắn vào màn nào. Test màn: mock `playAnswerSound`, đếm số lần gọi.

**Khảo sát thêm (đã đọc):**
- `say()` + `SayButton` đặt ở `shared/ui` (cạnh `storedRate` trong `take-audio.tsx`). Kiểu nút: theo `_pages/vocabulary/irregular-verbs/ui/verb-quiz.tsx:108-116` (nút tròn `Volume2`); `aria-label` dùng key có sẵn `irregularVerbs.listen`.
- Câu đọc: ngữ pháp `recognition` → đáp án là chữ của `options` theo `answers` (A–D), đa số đề có `___`. `fill` → đề `___ (verb)`: thay cả phần ngoặc bằng `answers[0]`. `correct` → `answers[0]` (`alreadyCorrect` → đọc đề). `transform` → `answers[0]` (đề có "(→ tiếng Việt)", không đọc đề).
- Bài học: kiểu ở `packages/i18n/src/lesson-types.ts` (`choice`: `prompt`, `options[answer]`; `short`: `accepted[0]`; `open`: không có đáp án). `prompt` có thể là tiếng Việt → không đọc chữ Việt. `exercise-block.tsx` có hàm `speak` riêng cho `dictation` → cho dùng `say()` để APK nghe được.
- Phát âm: loại thiếu nút loa: `count`, `group`, `silent`, `sort` (các loại khác đã có). `count/group/silent` đọc `item.word`; `sort` đọc `item.words`.
- Ôn từ: `IntroExercise`/`FlipExercise` đã có `ListenButtons`; `ChoiceExercise` và gõ chữ chưa có. Đọc `w.exampleEn` hoặc `w.text` ở `review-feedback.tsx` khi `ok && !later` và `step.exercise !== "flip"`.

**Bước 1 – kết luận:** WebView Android không có `speechSynthesis` → `say()` câm trong APK, phải làm bước 4. Nguồn: MDN browser-compat-data 8.1.14, `api.SpeechSynthesis` `webview_android: false` (crbug.com/40417848), https://unpkg.com/@mdn/browser-compat-data/data.json, đọc 2026-12-28. Web Audio (`AudioContext`) chạy được (WebView ≥ 37). Máy thật `cmsotot8jnt8w4i7` đang cắm (`adb`), chưa thử trên máy.

**Thiết kế đã chốt:**
- `shared/lib/answer-sound.ts`: `playAnswerSound(ok)`, 1 `AudioContext` dùng chung, `resume()`, bọc `try`. Gọi trong hàm chấm (không gọi lúc render, nên xem lại câu cũ không phát). Lần trả lời lại (retry) cũng phát.
- Chuyển `say()` từ `features/vocabulary/model/say-word.ts` xuống `shared/` (nó dùng `storedRate` của `shared/ui`), export lại ở `features/vocabulary`. Thêm `SayButton` kiểu nút `Volume2` đang có.
- Bước 4: `say()` gửi `{v:1,type:"say",text,lang,rate}` qua `window.ReactNativeWebView` khi `__EXAM_APP__.tts`; app cũ 1.0.4 không có cờ → như cũ. Sửa `apps/mobile/src/features/web/{speech-bridge,useDeviceSpeech}.ts` (`appFlagScript`, `parseSpeechCommand`, test `src/__tests__/speech-bridge.test.ts`), thêm `expo-speech` bằng `npx expo install expo-speech`. Mẫu cầu phía web: `apps/web/src/shared/lib/app-speech.ts`.
- Câu để đọc: đề có chỗ trống `___` thì điền đáp án; không thì đọc đáp án tiếng Anh. Không đọc chữ tiếng Việt (kiểm dữ liệu từng loại trước).

**Màn cần gắn** (dưới `apps/web/src/`):
| Màn | Chỗ gắn âm | Nút loa |
| --- | --- | --- |
| Ngữ pháp (bài + sổ lỗi) | `features/grammar/model/use-practice-run.ts`: `submit` (trừ `typo`), `checkAgain` | thêm ở `ui/practice-question.tsx` (`result && retry.open && ok`) |
| Từ: trắc nghiệm nhóm | `_pages/vocabulary/group-session/ui/mcq-step.tsx` `pick` | thêm |
| Từ: nghe chép | `.../listen-step.tsx` `finish` | đã có `AudioBar`, không thêm |
| Từ: ghép cặp | `.../match-step.tsx` `pickDefinition` | không (không có câu để đọc) |
| Từ: viết câu (AI chấm) | `.../write-step.tsx` `check`, `status === "done"` theo `grammarOk` | thêm khi đúng |
| Ôn từ | `_pages/vocabulary/review/model/use-review-session.ts` `answer` (`opts.correct`; không phát khi `later`, không phát cho thẻ lật tự chấm nếu không có đúng/sai) | `ui/review-feedback.tsx`; kiểm `review-exercises.tsx` đã có loa chưa |
| Động từ bất quy tắc | `irregular-verbs/ui/verb-quiz.tsx` `check` | đã có, không thêm |
| Bài học | `_pages/study/lesson/ui/exercise-block.tsx` mọi `onResolve` sau chấm (không phát khi `skip`) | thêm; loại `dictation` đã có |
| Phát âm | `_pages/pronunciation/step/model/use-pron-lesson.ts` `settle` (`counted && !skipped`) | thêm ở `ui/exercise-foot.tsx` chỉ khi `pronunciation-items.tsx` chưa hiện `PlayButton`/`pn-plays` cho loại đó; xem cả `letter-stages.tsx`, `sort-stage.tsx` |
| Chép chính tả | `_pages/pronunciation/dictation-lesson/model/use-dictation-run.ts` `check` (`marks.every`) | đã có trình phát câu, không thêm |
| Chủ đề | `_pages/topics/ui/topic-quiz.tsx` `onClick` chọn đáp án | thêm |

Không gắn (chấm cuối bài / đề thi): `grammar/check` (chuyển câu ngay, không báo đúng sai), `road/stage-exam`, thi thử. Chưa xem: `_pages/grammar/overview/ui/lesson-card*.tsx` (có so `.answer`), `mock-test/error-log`.

Lưu ý: worker mục "Mở lại kết quả" sửa `features/grammar/ui/practice-runner.tsx`, `practice-summary.tsx`: xem `git log` trước khi sửa vùng ngữ pháp.
- [x] 1. Kiểm `speechSynthesis` trong WebView APK (tài liệu chính thức; máy thật nếu đang cắm, không mở máy ảo). Ghi kết luận và nguồn. → không có; xem `### Handoff`.
- [ ] 2. AC4: một hàm âm đúng/sai dùng chung, gắn vào mọi màn chấm ngay; test hàm được gọi đúng 1 lần, đúng loại.
- [ ] 3. AC5: nút loa sau câu đúng, đọc câu đã điền đủ; màn nào đã có nút loa thì không thêm nút thứ hai. Test.
- [ ] 4. Nếu WebView không đọc được: thêm cầu đọc ở `apps/mobile` (xem Context), có test.
- [ ] 5. `npm test` + `npm run check` xanh; commit, push. `### Kết quả` (liệt kê màn đã gắn).

## Mục: Rà code
Vai: tech-lead
Phụ thuộc cứng: Âm đúng sai và nút loa
- [ ] 1. Rà diff 2 mục trên: không mất hay ghi đè tiến độ đã lưu, không đổi giao diện ngoài 3 điểm, không phá APK bản cũ (app 1.0.4 mở web mới vẫn chạy). Sửa lỗi nhỏ tại chỗ. `### Kết quả`.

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
