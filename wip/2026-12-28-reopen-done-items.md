# Mục đã xong bấm vào được (xem kết quả, làm lại), rồi phát hành 1.0.5

Owner duyệt: 2026-12-28 07:55 "Xong rồi mà click vào thì vẫn cho làm lại. Làm xong thì release luôn nhé."
Owner duyệt: 2026-12-27 23:59 "Xong rồi mà click vào thì vẫn cho làm lại. Đúng thì có âm thanh đúng, sai cos aam thanh sai. Muốn hiển thị button âm thanh để nghe âm thanh khi câu đúng"
Owner duyệt release: 2026-12-28 07:55 "Làm xong thì release luôn nhé"

Chạy: tại chỗ
Nhịp: lớn
Lịch: dev → dev → dev → dev → tech-lead → qa → devops

## Input
Owner (2026-12-28 07:55): câu trích trên. Ghi chú điều phối: chia mục "Mở lại kết quả" (bị chặn sau 2 phiên chưa commit mã) thành phần nhỏ, rồi Rà code, Kiểm thử, Phát hành. Âm thanh và nút loa đã xong, không làm lại. Mỗi lúc 1 worker.

## Context
Plan này **thay phần còn lại** của [plan cũ](2026-12-28-done-review-answer-sounds.md). Không chạy lại plan cũ. Đọc `## Context` và `### Handoff` của mục "Mở lại kết quả" ở plan cũ (nguyên nhân gốc, bảng loại mục); không điều tra lại.

Ai · để làm gì · thành công: người học trên app điện thoại · xem lại và làm lại bài đã xong · AC1–AC3 đạt trên bản phát hành.

| Mã | Given / When / Then |
| --- | --- |
| AC1 | Given "Ngữ pháp: Am, is, are" đã Xong, đúng 16/20 · When bấm mục trên Lộ trình · Then hiện kết quả 16/20 và đáp án đã chọn, không phải "Câu 1/20" |
| AC2 | Given đang xem kết quả đó · When bấm "Làm lại" · Then bài chạy từ câu 1; mục vẫn "Xong", tiến độ bước không giảm |
| AC3 | Given mục Phát âm hoặc Chép chính tả đã Xong · When bấm · Then hiện kết quả đã lưu và nút làm lại. Loại không lưu đáp án · Then mở lại bài/trang luyện |
| AC4, AC5 | Âm đúng/sai và nút loa: đã code (bảng AC ở plan cũ), chỉ còn kiểm và phát hành |

Giả định (hoàn tác được, tầng 1–2):
- Giữ cách đã chọn ở plan cũ: bấm mục xong → xem kết quả, có nút làm lại. Cách khác (bấm là làm lại ngay) ít code hơn nhưng người học không xem được bài đã làm.
- Làm lại không ghi đè điểm lần đầu (máy chủ đang làm vậy).
- Từ mới và các loại không lưu đáp án: chỉ cho mở lại bài, không thêm lưu đáp án (cần đổi dữ liệu). PM hỏi owner ở demo.

Ràng buộc:
- 1 worker mỗi lúc: các mục nối nhau bằng `Phụ thuộc cứng`.
- Giao diện: chỉ (a) "✓ Xong" bấm được, hình không đổi; (b) nút "Làm lại" ở màn kết quả ngữ pháp, kiểu nút đang có; (c) hiện màn kết quả sẵn có của Phát âm và Chép chính tả. Không vẽ màn mới.
- Mỗi mục dev: commit + push ngay sau mỗi ô, không dồn cuối phiên (2 phiên trước mất công vì vậy).
- Mỗi mục dev: chỉ chạy test của phần mình sửa; cả bộ để mục Kiểm thử.
- Bản đồ mã: `/home/thuongbv/Documents/AI_coordinator/projects/exam-prep-web/codemap/README.md`.

| Yêu cầu | Tiêu chí | Mục | Kiểm |
| --- | --- | --- | --- |
| Bấm vào mục xong | AC1, AC3 | Link, Ngữ pháp, Phát âm, Chính tả | test + QA |
| Vẫn cho làm lại | AC2, AC3 | Ngữ pháp, Phát âm, Chính tả | test + QA |
| Release | AC1–AC5 trên bản mới | Phát hành | kiểm PROD |

## Plan

## Mục: Link mục đã xong
Vai: dev
- [x] 1. Test đỏ: trên bản đồ Lộ trình, mục xong có `href` là link (`day-map.test.tsx`). → đỏ đúng lý do: 0 link (1 failed, 10 passed).
- [x] 2. Sửa `ItemRow` trong `apps/web/src/_pages/road/map/ui/day-map-parts.tsx`: giữ hình "✓ Xong", bọc `Link` `prefetch={false}`, bấm được cả hàng (`after:absolute after:inset-0`, `li` thêm `relative`). Test xanh, commit, push. `### Kết quả`. → xong, `9638e16e` đã push.

### Kết quả
- Mục xong có link giờ bấm được cả hàng, mở đúng bài; mục không có link vẫn là chữ "✓ Xong" như cũ.
- Test: `vitest run src/_pages/road/map` 14/14; `tsc --noEmit` và `eslint` không lỗi.
- Trình duyệt Chromium 390×844, hàng mẫu dựng từ CSS thật của app (không phải app đang chạy): ảnh hàng trước và sau giống hệt; bấm 4 điểm dọc hàng đều trúng link, bấm ngoài hàng thì không. Trên app thật: để mục Kiểm thử.
- Bản đồ mã: không đổi (không thêm, xoá, đổi tên file).
- Lời khách: diff chỉ đúng điểm (a) đã duyệt (2026-12-28 07:55), hình không đổi. Chưa đặt cạnh mockup vì không đổi hình.
- Cho mục sau: bấm mục xong hiện mới mở bài; màn kết quả do các mục Ngữ pháp, Phát âm, Chính tả làm.
- Đã dọn: thư mục tạm, trình duyệt; không bật tiến trình nền.
- Kinh nghiệm: so ảnh hàng trước/sau bằng CSS đã biên dịch kiểm được "hình không đổi" mà không cần dựng docker.

## Mục: Kết quả ngữ pháp
Vai: dev
Phụ thuộc cứng: Link mục đã xong

- [x] 1. Test AC1: `PracticeRunner` nhận đủ `prior` thì hiện điểm + đáp án (code đã tự làm, `model/use-practice-run.ts`; chỉ thêm test). Commit. → test xanh, `2a743213`.
- [x] 2. Test đỏ AC2: bấm "Làm lại" chạy từ câu 1, không gọi `DELETE /ielts/grammar/progress`. → đỏ đúng lý do (chưa có nút "Làm lại"), sau khi sửa: 4/4 xanh; `tsc`, `eslint`, `prettier` không lỗi.
- [x] 3. Thêm nút `btnOutline` `t(locale,"road.redo")` vào `features/grammar/ui/practice-summary.tsx` (chỉ `mode === "lesson"`); `practice-runner.tsx` tách phần thân, đổi `key`, truyền `prior={{}}`. Test xanh, commit, push. `### Kết quả`. → xong, `3c6450ed` đã push; thử trên app thật đạt.

### Kết quả
- Bài ngữ pháp đã xong mở lại hiện điểm và đáp án; nút "Làm lại" chạy lại từ câu 1, điểm đã lưu giữ nguyên.
- Thử thật (`next dev`, Supabase cục bộ, Chromium 390×844, "Am, is, are" 20 câu): AC1 đạt (mở lại thấy "16/20 đúng", câu sai hiện đáp án đã chọn); AC2 đạt (bấm "Làm lại" → "Câu 1/20"; trả lời sai 1 câu, dòng `grammar_progress` không đổi; không gọi `DELETE`). Đạt cả khi mở thẳng bài và khi mở kèm `from=road&node=d1i1`; chưa bấm từ màn Lộ trình.
- Test: `vitest run src/features/grammar` 4/4; `tsc --noEmit` không lỗi.
- Bản đồ mã: không đổi (không thêm, xoá, đổi tên file).
- Lời khách: chỉ thêm 1 nút đã duyệt (2026-12-28 07:55), dùng kiểu nút đang có. Ở màn 390px, khi mở ngoài Lộ trình có 3 nút nên chữ "Xem lại đáp án" và "Bài tiếp →" xuống 2 dòng; không đổi bố cục vì chưa được duyệt.
- Cho mục Rà code: mở lại từ Lộ trình vẫn gọi ghi "xong bước" như trước (`RoadFinish`); phiên này không sửa, nên xem việc gọi lại có vô hại không.
- Cho mục Kiểm thử, Phát hành: `next dev --turbopack` lỗi `apps/web/app/favicon.ico` "The PNG is not in RGBA format"; `next dev` thường chạy được. Chưa thử `next build`.
- Quyết định tự chọn: làm lại bằng cách dựng lại màn làm bài (đổi `key`), không xoá tiến độ trên máy chủ; cách kia (gọi `DELETE` progress) làm mất điểm lần đầu.
- Đã dọn: tắt web và Supabase tôi bật (dữ liệu cục bộ còn, có tài khoản thử `redo-check-*`). Chưa xoá `/tmp/ep-redo` (lệnh dọn bị từ chối).
- Kinh nghiệm: trang trắng khi thử bằng Turbopack là lỗi favicon, đổi sang `next dev` thường.

## Mục: Kết quả phát âm
Vai: dev
Phụ thuộc cứng: Kết quả ngữ pháp

- [x] 1. Core: hàm lấy lượt đã xong gần nhất, trả `PronResult`, gọi lại không ghi gì (repo supabase phát âm + `finish-pronunciation.ts`). Test, commit, push. → `readLastPronunciationResult`, trả `null` nếu bước chưa đạt; test đỏ rồi xanh 20/20, `tsc`, `eslint` không lỗi; truy vấn Supabase thật chưa chạy (kiểm ở bước 2).
- [x] 2. API: trả dữ liệu đó cho trang bước phát âm. Test, commit, push. → `GET /ielts/pronunciation/steps/:code/result`; test Supabase thật 7/7 xanh (người B nhận `null`), `tsc`, `eslint` không lỗi.
- [x] 3. Web: `pronunciation-step-page.tsx` truyền vào `use-pron-lesson.ts` (phase `result`, không gọi `start()`), chỉ khi mở từ Lộ trình (`roadNode`) và bước đã đạt. Nút `pn-again` đã có. Test, commit, push. `### Kết quả`. → xong, `8d66555c` đã push; thử trên app thật đạt.

Ghi chú DEV (thiết kế): core thêm `attempts.findLastFinished` + `readLastPronunciationResult` (trả `null` nếu bước chưa đạt, chưa có lượt, hoặc nội dung đã đổi id câu; dùng lại `finishPronunciationAttempt` vì lượt đã xong thì không ghi); API `GET /ielts/pronunciation/steps/:code/result`.

### Kết quả
- Bước phát âm đã đạt, mở từ Lộ trình, hiện kết quả đã lưu; nút "Làm lại" chạy lại từ câu 1. Mở ngoài Lộ trình thì vào bài như cũ.
- Thử thật (`next dev`, Supabase cục bộ, Google Chrome 390×844, bước `s0-1`): hiện "88% · Đạt · 7/8 câu đúng" và câu sai; số lượt làm trước/sau khi mở 1/1 (mở không ghi lượt mới); "Làm lại" → "Câu 1/8", thành 2 lượt; `best_percent` 88, `passed_at` giữ nguyên. Mới thử bước làm lại đến câu 1, chưa làm hết lượt 2. Chưa bấm từ màn Lộ trình (mở thẳng đường dẫn có `from=road&node=d1i1`).
- Test: `vitest run src/_pages/pronunciation` 12/12, `tsc`, `eslint` không lỗi (phiên trước, mã không đổi từ đó).
- Bản đồ mã: thêm `pronunciation-lesson.test` vào `apps-web-src-pages-2.md`; `codemap-check` đạt (1010 file).
- Lời khách: không thêm hay đổi hình; chỉ hiện màn kết quả sẵn có (điểm (c) đã duyệt, 2026-12-28 07:55).
- Cho mục Rà code: mở lại kết quả từ Lộ trình vẫn gọi ghi "xong bước" (`RoadFinish`), màn hiện "Đang lưu tiến độ…" rồi "Đã đạt hôm nay · 1 ngày liên tiếp". Cần xem: xem lại bài cũ vào ngày khác có bị tính vào chuỗi ngày học không.
- Quyết định tự chọn: kiểm bằng Google Chrome có sẵn trên máy (Firefox lệch phiên bản, WebKit thiếu thư viện; không cài thêm).
- Còn lại: không.
- Đã dọn: tắt web và Supabase cục bộ, script đã xoá user thử. Chưa xoá `/tmp/ep-pron` (lệnh có `rm -rf` bị từ chối).
- Kinh nghiệm: `kill` nhóm tiến trình `next dev` theo pid lưu lại có thể trượt; kiểm cổng sau khi tắt.

## Mục: Kết quả chép chính tả
Vai: dev
Phụ thuộc cứng: Kết quả phát âm

### Handoff
2026-12-28: mới đọc mã, chưa sửa mã, chưa chạy test (hết hạn mức ngữ cảnh). Làm tiếp ô 1, không đọc lại từ đầu.

**Ô 1:** trong `packages/core/src/modules/dictation/application/browse-dictation.ts`, `getDictation` trả thêm `lastDoneId`: `(await attempts.listNewestFirst()).find(a => a.item_ref === id && a.finished_at)?.id ?? null`. Không lọc `mode`; không cần hàm repo mới; API tự trả theo. Test ở `modules/dictation/dictation.test.ts` (`memoryPorts()` có sẵn, `findOpen` giả trả `null`).

**Ô 2** (trong `apps/web/src/_pages/pronunciation/dictation-lesson/`): thêm `lastDoneId` vào `DictationLesson` (`model/dictation-types.ts`). `ui/dictation-lesson-page.tsx`: khi `roadNodeOf(query)` có, `!lesson.attempt` và có `lastDoneId` → `callApi<Summary>("GET", "/ielts/dictation/attempts/<id>/summary")`, truyền `prior` qua `ui/dictation-runner.tsx` vào `model/use-dictation-run.ts`: `useState<Summary | null>(prior)`, `useRef(prior ? lastDoneId : attempt?.id ?? null)` (nút lưu từ sai dùng `attemptId`, xem `use-dictation-help.ts`). `redo` đã đặt lại đủ. Kiểm thêm: `use-dictation-keys.ts` và tự phát tiếng không chạy khi đang ở màn kết quả.

**Phải kiểm trước ô 2 (có thể làm AC3 không đạt):** link Lộ trình của mục chép chính tả không trỏ cố định. `learning-road/application/road-targets.ts` dòng 82–84 chọn `bài đang dở → bài chưa làm → bài đầu tiên`, tính lại mỗi lần. Nên mục đã "✓ Xong" thường mở **bài khác, chưa làm** (không có kết quả để hiện). Ngược lại, khi mọi bài đã làm, mục **chưa xong** mở bài đầu tiên kèm kết quả cũ, và `RoadFinish` trong `ui/dictation-summary.tsx` tự ghi "xong". Vì vậy không chỉ dựa vào `roadNode`: cần biết mục đó đã xong (phát âm dùng "bước đã đạt"). Sửa cách chọn bài cho mục đã xong là quy tắc mới → nếu không có dữ liệu mục–lượt làm thì ghi Change Request cho PM, chỉ làm phần hiện kết quả khi mục đã xong và bài mở ra có lượt xong.
- [ ] 1. Core + API: `lesson` trả thêm id lượt đã xong gần nhất (`findOpen` chỉ lấy lượt dở). Test, commit, push.
- [ ] 2. Web: `use-dictation-run.ts` khởi tạo `summary` từ `GET /ielts/dictation/attempts/:id/summary`; nút `dictation.redo` đã có. Cùng điều kiện mở từ Lộ trình như phát âm. Test, commit, push. `### Kết quả`.

Ghi chú DEV (thiết kế): `getDictation` trả thêm `lastDoneId` (lượt xong gần nhất của bài, mọi chế độ vì link Lộ trình không kèm `mode`; dùng `listNewestFirst` có sẵn). Trang chỉ lấy summary khi mở từ Lộ trình và không có lượt dở.

## Mục: Rà code
Vai: tech-lead
Phụ thuộc cứng: Kết quả chép chính tả
- [ ] 1. Rà diff 4 mục trên: không mất hay ghi đè tiến độ đã lưu, không gọi `DELETE /ielts/grammar/progress`, không lộ lượt làm của người khác, giao diện đúng 3 điểm ở Ràng buộc, APK 1.0.4 mở web mới vẫn chạy. Sửa lỗi nhỏ, push. `### Kết quả`. (Phần âm/loa đã rà ở plan cũ, không rà lại.)

## Mục: Kiểm thử
Vai: qa
Phụ thuộc cứng: Rà code
- [ ] 1. Chạy web cục bộ (`docker compose up -d`), 1 trình duyệt 390×844: kiểm AC1–AC5, mỗi AC ghi ĐẠT/KHÔNG + ảnh trước/sau vào `wip/assets/2026-12-28/`. Tắt docker sau khi xong.
- [ ] 2. Chạy cả bộ `npm test` + `npm run check`; rà chữ tạm. Tiếng trong APK chưa thử thì ghi "chưa kiểm" + danh sách thử tay cho owner.
- [ ] 3. Lỗi thì sửa nhỏ và kiểm lại; chưa đạt thì viết `## Handoff`, không tick. `### Kết quả`.

## Mục: Phát hành
Vai: devops
Phụ thuộc cứng: Kiểm thử
Deploy: có
- [ ] 1. Kiểm khoá ký (`docs/release.md` § "Kiểm khoá ký TRƯỚC khi chạy", SHA-1 `19:2E:…:86:6F`) và biến môi trường bản build (gồm mã client Google). Ghi đường lùi: commit web đang chạy, Vercel Instant Rollback, `app_config` 1.0.4 / 18, release cũ đặt lại Latest.
- [ ] 2. Release theo `docs/release.md`: `scripts/release.sh 1.0.5 19` (dry-run trước). Bắt buộc build APK mới (`apps/mobile` đổi: cầu đọc `say`).
- [ ] 3. Kiểm bản đã phát hành: web PROD (mở ≥ 3 lần cùng phiên), link tải trả 302, SHA-256 APK khớp, `app_config` = 1.0.5 / 19, AC1 + AC4 trên PROD bằng tài khoản thử. Không đạt thì lùi.
- [ ] 4. Ghi chú phát hành vào `docs/release.md` (nút loa chỉ kêu sau khi cài APK mới), quyết định AC1/AC2 vào `docs/decisions.md`; commit, push. `### Kết quả` + danh sách thử trên điện thoại cho owner.

## Kết quả
