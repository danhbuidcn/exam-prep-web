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

- [x] 1. Core + API: `lesson` trả thêm id lượt đã xong gần nhất (`findOpen` chỉ lấy lượt dở). Test, commit, push. → `lesson.lastDoneId`; thêm `GET /ielts/road/items/:key/done` → `{done}` (tránh mục chưa xong hiện kết quả cũ rồi tự ghi "xong"). Test đỏ rồi xanh 109/109, `tsc` core + api không lỗi. API mới chưa gọi thử thật (kiểm ở ô 2).
- [x] 2. Web: `use-dictation-run.ts` khởi tạo `summary` từ `GET /ielts/dictation/attempts/:id/summary`; nút `dictation.redo` đã có. Cùng điều kiện mở từ Lộ trình như phát âm. Test, commit, push. `### Kết quả`. → xong, `4f45d517` đã push; thử trên app thật đạt.

Ghi chú DEV (thiết kế): `getDictation` trả thêm `lastDoneId` (lượt xong gần nhất của bài, mọi chế độ vì link Lộ trình không kèm `mode`; dùng `listNewestFirst` có sẵn). Trang chỉ lấy summary khi mở từ Lộ trình, mục đã xong và không có lượt dở.

### Kết quả
- Mục đã xong mở từ Lộ trình vào đúng bài đã làm thì hiện tổng kết đã lưu; "Làm lại" chạy từ câu 1, lượt cũ giữ nguyên. Mục chưa xong hoặc mở ngoài Lộ trình vào bài như cũ.
- **Change Request cho PM (AC3 chỉ đạt một phần):** link Lộ trình của mục chép chính tả chọn `bài đang dở → chưa làm → đầu tiên`, tính lại mỗi lần (`road-targets.ts` dòng 82–84), không lưu mục nào dùng bài nào. Nên mục "✓ Xong" thường mở bài khác chưa làm → chỉ "mở lại trang luyện"; kết quả đã lưu chỉ hiện khi bài mở ra có lượt đã xong. Muốn đạt đủ cần lưu lượt làm theo mục (quy tắc/dữ liệu mới).
- Thử thật (`next dev`, Supabase cục bộ, Google Chrome 390×844, bài "Ở chợ" 8 câu, nút `d1i1`): mục chưa xong và mở ngoài Lộ trình → vào bài; mục xong → "Tổng kết", mở không tạo lượt mới (1 → 1); "Làm lại" → "Câu 1/8", trả lời câu 1 thành 2 lượt, lượt cũ vẫn xong. Chưa bấm từ màn Lộ trình; chưa bấm "Lưu từ sai" trên kết quả mở lại.
- Test: `vitest run src/_pages/pronunciation` 15/15 (3 test mới, đỏ trước); `tsc --noEmit`, `eslint`, `prettier` không lỗi.
- Bản đồ mã: thêm `dictation-lesson-page.test` vào `apps-web-src-pages-2.md`; `codemap-check` đạt (1011 file).
- Lời khách: không thêm hay đổi hình; chỉ hiện màn tổng kết sẵn có (điểm (c) đã duyệt, 2026-12-28 07:55).
- Cho mục Rà code: như phát âm, mở lại kết quả từ Lộ trình vẫn gọi ghi "xong bước" (`RoadFinish`), màn hiện "Đã đạt hôm nay".
- Còn lại: không (trừ Change Request trên).
- Đã dọn: tắt `next dev` và Supabase cục bộ, xoá user thử và `/tmp/ep-dict`.
- Kinh nghiệm: tắt `next dev` phải kill đủ các tiến trình con rồi kiểm cổng.

## Mục: Rà code
Vai: tech-lead
Phụ thuộc cứng: Kết quả chép chính tả
- [x] 1. Rà diff 4 mục trên: không mất hay ghi đè tiến độ đã lưu, không gọi `DELETE /ielts/grammar/progress`, không lộ lượt làm của người khác, giao diện đúng 3 điểm ở Ràng buộc, APK 1.0.4 mở web mới vẫn chạy. Sửa lỗi nhỏ, push. `### Kết quả`. (Phần âm/loa đã rà ở plan cũ, không rà lại.) → xong, sửa 1 lỗi phải sửa (`18176f2f`) và 1 lỗi định dạng (`22689e72`), đã push.

### Kết quả
Kết luận: **đạt** sau khi sửa.
- **Phải sửa, đã sửa** (`pronunciation-step-page.tsx`): bước phát âm đã đạt từ trước (làm ngoài Lộ trình), mở mục Lộ trình **chưa làm** thì hiện kết quả cũ và `RoadFinish` tự ghi "xong". Nay chỉ hiện kết quả khi mục đã xong, giống chép chính tả. Test mới đỏ (1/3) rồi xanh.
- **Nên sửa, đã sửa** (`day-map-parts.tsx`): thiếu dấu cách trước `data-testid`.
- Không mất/ghi đè tiến độ: mở lại mục đã xong thì máy chủ không ghi thêm (`finish-road-item.ts`, `road-days.ts`: `alreadyDone` bỏ qua `markDone`); "Làm lại" chính tả tạo lượt mới. Ngữ pháp: theo phép thử thật của DEV, dòng `grammar_progress` không đổi.
- `DELETE /ielts/grammar/progress`: diff không gọi.
- Lượt làm người khác: phát âm lọc `user_id` và có test người B nhận `null`; chép chính tả đọc bằng client của chính người dùng (RLS, đọc mã, không chạy test riêng).
- Giao diện: diff chỉ có đúng 3 điểm (a), (b), (c); không thêm chữ hay hình khác.
- APK 1.0.4: diff 4 mục không đổi `apps/mobile`, chỉ thêm API/trường dữ liệu; chưa chạy thử trên APK.
- Test: `vitest run` pronunciation, road/map, grammar 36/36; `tsc`, `eslint` không lỗi; `prettier` chỉ cảnh báo 2 file `.css` ngoài diff; `codemap-check` đạt (1012 file). Chưa chạy cả bộ, chưa thử app thật.
- Cho Kiểm thử: (1) phát âm: thử mục Lộ trình chưa làm mà bước đã đạt → phải vào bài; (2) mở lại mục xong rồi về Lộ trình, xem có hiện lại lời chúc "vừa xong" không (chỉ là hiển thị, không ghi dữ liệu; chưa kiểm); (3) ngữ pháp: bài đã trả lời hết mà mục Lộ trình chưa xong vẫn hiện kết quả và ghi "xong" (có từ trước diff này, không sửa).
- Lời khách: không đổi gì người dùng thấy ngoài 3 điểm đã duyệt.
- Đã dọn: không tạo file tạm, không bật tiến trình.
- Kinh nghiệm: màn nào tự ghi "xong" khi hiện kết quả thì phải kiểm mục đã xong trước khi nạp kết quả cũ.

## Mục: Kiểm thử
Vai: qa
Phụ thuộc cứng: Rà code

### Handoff
**Phiên 5 (đọc đầu tiên; thay các phiên dưới):** kiểm xong hết, **chỉ còn viết `### Kết quả` và tick 3 ô** (không chạy lại).
- AC1, AC2, AC3 phát âm, AC4, AC5: ĐẠT (bằng chứng ở phiên 4).
- **AC3 chính tả ĐẠT một phần** (đúng Change Request): mở đúng bài đã làm → "Tổng kết", không tạo lượt mới; "Làm lại" → "Câu 1/8", mục vẫn xong; "Lưu từ sai" chạy được (ảnh 15, 18, 21). Bấm từ Lộ trình lại mở bài khác chưa làm (ảnh 17); plan sửa đã xếp hàng (`f1042f7e`).
- **Lỗi nhẹ, chưa sửa** (sửa là đổi thứ người dùng thấy, chưa được duyệt; `Cần owner/PO:` có ẩn không, không chặn phát hành): mở lại mục đã xong rồi "Về Lộ trình" hiện lại thông báo "Xong: <mục> · Bước 1 · 3/3 mục" cả 3 loại (ảnh 19-back-*). Không ghi thêm dữ liệu.
- Bàn phím: Enter trên "Làm lại" ngữ pháp → "Câu 1/20". Màn rộng 1830/2560: cân giữa (ảnh 20-*). Không có `DELETE` hay lỗi trang.
- `npm test` lúc đầu **đỏ** ở `check` (chú thích thừa 7 file, `day-map.test.tsx` 203 dòng, do các mục dev; DEV chỉ chạy `tsc`/`eslint`). Đã sửa nhỏ, chạy lại `npm test` (gồm `npm run check`, chữ tạm) **exit 0**: 272 + 103 + 55 + 4 + 583 test đạt, 1 bỏ qua.
- Ghi vào Kết quả: chưa kiểm tiếng trong APK và APK 1.0.4 mở web mới; thử tay: cài APK, câu đúng/sai có âm khác nhau, câu đúng có nút loa và đọc được, mở mục đã xong + "Làm lại". `next dev --turbopack` lỗi `apps/web/app/favicon.ico` (không phải RGBA).
- Đã dọn: xoá container `ep-qa-web`, tắt Supabase cục bộ và docker, trình duyệt đã đóng, xoá `/tmp/ep-qa`.

**Phiên 4 (đọc đầu tiên; thay các phiên dưới):** đã dừng web + Supabase. Ảnh ở `wip/assets/2026-12-28/`. Chưa chạy `npm test`/`check`.
- **AC1 ĐẠT** (bấm từ Lộ trình, "16/20 đúng" + đáp án đã chọn; ảnh 07, 08). **AC2 ĐẠT** (→ "Câu 1/20", `grammar_progress` không đổi, mục vẫn xong; ảnh 10, 11).
- **AC3 phát âm ĐẠT** (bấm từ Lộ trình → "88% · Đạt 7/8"; "Làm lại" → "Câu 1/8"; về Lộ trình vẫn "Xong"; ảnh 12–14).
- **AC4 ĐẠT** (đúng 660/880, sai 220/165, mỗi câu 1 lần; "Câu trước" không phát). **AC5 ĐẠT** (sai không có loa, đúng có loa, bấm đọc "Many young people are interested in technology."; ảnh 05, 06).
- **Còn: AC3 chính tả.** Người `/tmp/ep-qa/u.json` đã làm xong lượt `05c69e4d…` bài `93ccdb8b-c9c2-5a19-a07b-416309cf7e91` qua API (`check` với `answers: []`), nhưng mục `d1i3` chưa "xong". Gọi `POST /api/v1/ielts/road/items/d1i3/done` (xem body ở `apps/api/src/routes/learning-road.routes.ts:63`) rồi chạy lại `/tmp/ep-qa/s6.mjs` (bỏ vòng `check`). Ảnh 15–17 hiện là trạng thái chưa xong, chụp lại. Theo Change Request, link Lộ trình có thể mở bài khác.
- Sau đó: ca (2) Rà code (lời chúc "vừa xong" khi về Lộ trình), bước 2 (`npm test`, `npm run check`, chữ tạm), tiếng trong APK ghi "chưa kiểm" + thử tay, viết `### Kết quả` (nêu lỗi favicon Turbopack).
- Chạy lại: `docker compose run --rm supabase`, rồi lệnh `docker compose run -d --name ep-qa-web ...` ở "Nhật ký QA". Xong thì xoá `/tmp/ep-qa`.

**Phiên 3:** chưa AC nào chốt, chưa chạy `npm test`/`check`. Đã dừng web + Supabase.
- "Nghi lỗi" ca 1: **không phải lỗi**. Đạt bước phát âm thì máy chủ tự tính mục đó xong (`packages/core/src/modules/learning-road/application/road-days.ts:40-49`); ảnh `01-road-before.png` đã hiện "✓ Xong" trước khi bấm.
- `/tmp/ep-qa/s2.mjs` làm trọn AC1, AC2, AC4, AC5 trên `d1i2` (người thử mới). Lần chạy đầu hỏng vì màn làm bài không có thẻ `<main>`: đổi `page.locator("main p")` → `page.getByText(x.prompt)`, `"main button:has(svg…)"` → `"button:has(svg[class*=volume])"`, và `text()` trong `lib.mjs` đọc `body`. Phần trước đó chạy được (`skip-diagnostic`, hàng `d1i2` "Bắt đầu" → vào "Câu 1/20").
- Sau `s2`: AC3 phát âm (người `u.json`, bấm `d1i1`) và chính tả (`d1i3`; API `POST /ielts/dictation/:id/attempts {mode}`, `.../attempts/:id/reveal {index}`, `.../summary`); rồi bước 2.

**Phiên 2:** chưa AC nào chốt, chưa chạy `npm test`/`check`. Đã dừng web + Supabase.
- Chạy lại: `docker compose run --rm supabase` rồi lệnh `docker compose run -d --name ep-qa-web ...` ở "Nhật ký QA" (không cần `npm run dev` trên máy).
- `/tmp/ep-qa/lib.mjs` đã có `mkuser`, `client`, `passPron`, `doGrammar(u, 4)` (16/20, chưa chạy thử), `login` (ghi âm/giọng vào `window.__log`), `text`, `shots`. `u.json` = người thử đã đạt phát âm `s0-1` qua API (ngoài Lộ trình). `s1.mjs` mở `/ielts/plan` → bấm `day-1` → bấm `[data-item="d1i1"] a`.
- **Nghi lỗi, phải kiểm đầu tiên (ca 1 của Rà code):** trước khi bấm, thẻ bản đồ ghi "0/3 mục", nhưng bấm `d1i1` lại hiện kết quả cũ "88% · Đạt" (mong đợi: vào "Câu 1/8"), sau đó `done` = true. Chưa kết luận: xem `wip/assets/2026-12-28/01-road-before.png` (hàng đã "✓ Xong" chưa), chạy lại với người mới và đọc `GET /ielts/road/items/d1i1/done` **trước** khi bấm. Có thể máy chủ tự ghi "xong" khi nộp bài phát âm, khi đó là đúng.
- Ảnh: `01-road-before.png`, `02-pron-notdone-opens-lesson.png` (tên ảnh ghi theo mong đợi, nội dung là màn kết quả).

2026-12-28 (phiên 1): **chưa AC nào được kiểm**, chưa chạy `npm test`/`check`, không sửa mã. Mới chuẩn bị môi trường.

**Phát hiện (ghi vào Kết quả):** `docker compose up -d` chạy được nhưng web trả 500: `next dev --turbopack` lỗi `apps/web/app/favicon.ico` "PNG is not in RGBA format" (file từ `704e2914`, 2026-12-13, có trước việc này; là logo nên QA không sửa).

**Cách chạy (đã thử, `/login` trả 200):** `docker compose up -d` → `docker compose stop web` → ở gốc repo `setsid nohup npm run dev -w apps/web -- -H 127.0.0.1 -p 3002 > /tmp/ep-qa-web.log 2>&1 &`. Supabase cục bộ `127.0.0.1:54421`. Tắt: kill nhóm tiến trình giữ cổng 3002, `docker compose run --rm supabase npx supabase stop`, `docker compose down`.

**Sẵn có:** `/tmp/ep-qa/lib.mjs` (`chromium`, `mkuser(tag)` → `{id,email,password,api}`, `rest`, `del`; chỉ chạy với Supabase cục bộ). Mất thì viết lại theo `tools/browser-e2e-kit.mjs` (Chrome: `chromium.launch({channel:"chrome"})`; đăng nhập `/login`, `#email`, `#password`).

**Dữ liệu:** người mới → `POST /ielts/road/skip-diagnostic` → bản đồ `/ielts/plan` (`GET /ielts/road/map`), ngày 1: `d1i1` phát âm `s0-1`, `d1i2` ngữ pháp `to-be/1` ("Am, is, are", 20 câu), `d1i3` chính tả "Ở chợ". Trả lời ngữ pháp qua API: `POST /ielts/grammar/answers` `{lessonId, exerciseId, answer, alreadyCorrect?}`; đáp án đúng ở bảng `grammar_exercises` (`answers[0]`, `already_correct`, theo `sort_order`); danh sách câu: `GET /ielts/grammar/exercises/:lessonId`; `lessonId` = `id` của `GET /ielts/grammar/lessons/to-be/1`.

**Làm tiếp:**
1. Bấm **từ màn Lộ trình** (dev chưa bấm lần nào): AC1, AC2 (16/20), AC3 phát âm + chính tả. Chính tả theo Change Request: link có thể mở bài khác.
2. AC4/AC5 (chưa ai mở trình duyệt thử): câu "isn't"; bắt âm bằng `addInitScript` giả `AudioContext` (đúng 660/880, sai 220/165, hàm ở `apps/web/src/shared/lib/sound/`) và bọc `speechSynthesis.speak`; xem lại câu cũ không phát.
3. Ba ca từ Rà code (mục trên, dòng "Cho Kiểm thử").
4. Ảnh vào `wip/assets/2026-12-28/`, rồi bước 2 (`npm test`, `npm run check`, chữ tạm). Tiếng trong APK: "chưa kiểm" + thử tay.

- [ ] 1. Chạy web cục bộ (`docker compose up -d`), 1 trình duyệt 390×844: kiểm AC1–AC5, mỗi AC ghi ĐẠT/KHÔNG + ảnh trước/sau vào `wip/assets/2026-12-28/`. Tắt docker sau khi xong.
- [ ] 2. Chạy cả bộ `npm test` + `npm run check`; rà chữ tạm. Tiếng trong APK chưa thử thì ghi "chưa kiểm" + danh sách thử tay cho owner.
- [ ] 3. Lỗi thì sửa nhỏ và kiểm lại; chưa đạt thì viết `## Handoff`, không tick. `### Kết quả`.

Phiên 3: ảnh `01-road-before.png` đã hiện "✓ Xong" ở `d1i1` TRƯỚC khi bấm (1/3 mục) → đang xác minh máy chủ tự ghi xong khi đạt phát âm. Web docker chạy lại, `/login` 200.

Nhật ký QA: 2026-12-28 đã `docker compose up -d` (web cổng 3002, Supabase cục bộ); đang kiểm AC1–AC5. Phiên 2: web chạy trong docker không turbopack (`docker compose run -d --name ep-qa-web web sh -c "npm run dev -w apps/web -- -H 127.0.0.1 -p 3002"`, đúng quyết định 2026-11-02), `/login` 200.

## Mục: Phát hành
Vai: devops
Phụ thuộc cứng: Kiểm thử
Deploy: có
- [ ] 1. Kiểm khoá ký (`docs/release.md` § "Kiểm khoá ký TRƯỚC khi chạy", SHA-1 `19:2E:…:86:6F`) và biến môi trường bản build (gồm mã client Google). Ghi đường lùi: commit web đang chạy, Vercel Instant Rollback, `app_config` 1.0.4 / 18, release cũ đặt lại Latest.
- [ ] 2. Release theo `docs/release.md`: `scripts/release.sh 1.0.5 19` (dry-run trước). Bắt buộc build APK mới (`apps/mobile` đổi: cầu đọc `say`).
- [ ] 3. Kiểm bản đã phát hành: web PROD (mở ≥ 3 lần cùng phiên), link tải trả 302, SHA-256 APK khớp, `app_config` = 1.0.5 / 19, AC1 + AC4 trên PROD bằng tài khoản thử. Không đạt thì lùi.
- [ ] 4. Ghi chú phát hành vào `docs/release.md` (nút loa chỉ kêu sau khi cài APK mới), quyết định AC1/AC2 vào `docs/decisions.md`; commit, push. `### Kết quả` + danh sách thử trên điện thoại cho owner.

## Kết quả
