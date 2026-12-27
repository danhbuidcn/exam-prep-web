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
2026-12-28: dừng vì hết ngân sách ngữ cảnh, khi đang làm bước 1. Chưa sửa code, chưa chạy test.

Đã đọc mã (chưa tái hiện bằng chạy app):
- Link mở bài: `directHref` trong `packages/core/src/modules/learning-road/application/road-links.ts`. Bước 1 = `pron:s0-1`, `grammar:a1a2/to-be#1`, `dictation:a1-01-at-the-market` (`content/road/curriculum.json`).
- Ngữ pháp: đáp án đã lưu từng câu (`grammar_progress.answers`); `PracticeRunner` nhận đủ `prior` thì tự hiện kết quả + đáp án. Vậy "Câu 1/20" nghĩa là `prior` rỗng hoặc lệch.
  - Nghi 1: bộ nhớ đệm trang của Next, `staleTimes.dynamic: 30` (`apps/web/next.config.ts:40`). `learningApiAction` gọi `/ielts/grammar/answers` không `revalidate`.
  - Nghi 2: mục "Xong" mà không có đáp án (`loadDays` trong `road-days.ts`: đề mốc/thi đơn vị đạt, ngày bị bỏ qua trước `startDay`).
  - Nghi 3: id câu hỏi đổi sau khi nạp lại nội dung (chưa kiểm).
- `practice-summary.tsx` KHÔNG có nút "Làm lại" (chỉ "Xem lại", bài tiếp). Plan ghi là đang có: cần grep i18n xem nút/chữ "Làm lại" ở đâu. API xoá có sẵn (`apps/api/src/routes/grammar.routes.ts:45`), web chưa gọi. `reset` xoá cả `completed_at`; ô "Xong" của Lộ trình lưu riêng (`doneDayItems`).
- Phát âm: `use-pron-lesson.ts` luôn tạo lượt mới (`startPronAction`). `pronunciation_progress` chỉ lưu `best_percent, last_percent, passed_at`; chưa kiểm bảng lượt làm có lưu đáp án không (`supabase/migrations/20261120100001_pronunciation.sql`). Màn kết quả: `ui/pron-result.tsx`.

Bước tiếp: (1) lập bảng loại mục: grammar, pronunciation, dictation, vocab_new, còn lại (xem `PLAN_KIND`, `FIXED`); (2) tái hiện ngữ pháp bằng test hoặc app cục bộ để chốt nghi 1/2/3; rồi bước 2–4.

- [ ] 1. Tìm nguyên nhân trên từng loại mục của Lộ trình (link mở bài, màn bài học, dữ liệu đã lưu). Ghi bảng loại · lưu gì · có màn kết quả không · nguyên nhân.
- [ ] 2. Viết test đỏ cho AC1 và AC2 rồi sửa ít nhất cho qua. "Làm lại" không được làm mất trạng thái "Xong".
- [ ] 3. Làm AC3 cho các loại còn lại theo giả định trên.
- [ ] 4. `npm test` + `npm run check` xanh; commit, push. `### Kết quả`.

## Mục: Âm đúng sai và nút loa
Vai: dev
Phụ thuộc: Mở lại kết quả
- [ ] 1. Kiểm `speechSynthesis` trong WebView APK (tài liệu chính thức; máy thật nếu đang cắm, không mở máy ảo). Ghi kết luận và nguồn.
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
