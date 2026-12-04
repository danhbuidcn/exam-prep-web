# Sửa lỗi giao diện từ đợt điều tra 2026-12-03

Trạng thái: ✅ xong · đã release v0.2.0

## Handoff
- Xong và đã release v0.2.0 (2026-12-04). Còn mở: 6 lỗi nhóm B1 (một nguồn số "hôm nay"/band) → Bước 2 của [sprint-learn-ahead](2026-12-03-sprint-learn-ahead.md); B-listen-4 (ô điền từ chưa có gợi ý), B-c1-2 (trang bài học 1440 trống) 🟡.
- Owner quyết: repo GitHub đang private nên link tải APK trong app chỉ mở được khi đã đăng nhập GitHub; `min_version_code` để 1 (không chặn app cũ).

### Input
- Owner 2026-12-04: `ok` — sửa lỗi giao diện trước, rồi mới quay lại sprint "Học vượt" ([sprint-learn-ahead](2026-12-03-sprint-learn-ahead.md)).
- Danh sách lỗi: [ui-bugs/index.md](../docs/reviews/2026-12-03-ui-bugs/index.md) — 48 lỗi (0🔴 · 10🟠 · 38🟡), 10 nhóm nguyên nhân.

### Output
- Hết 10 lỗi 🟠 và phần lớn 🟡; mỗi nhóm nguyên nhân sửa ở 1 chỗ chung (component/chuỗi), không vá từng màn.
- Kiểm lại bằng `tools/ui-bug-crawl.mjs`: chữ cắt / tràn / 404 tiếng Anh không còn ở các route đã sửa; ảnh trước/sau.
- Bản mới trên PROD theo `docs/release.md`.

### Context
- Lỗi phần A là lỗi kỹ thuật, không đổi thiết kế → không cần mockup. Phần B đổi chữ/bố cục → cập nhật mockup trước (quyết định 2026-11-15: plan → mockup → code).
- B1 (một nguồn số "hôm nay"/band) trùng Bước 2 của sprint Học vượt ("1 Hôm nay duy nhất") → làm ở đó, đây chỉ ghi liên kết.
- Chữ hiển thị chỉ nằm trong `apps/web/src/lib/i18n*.ts` (quyết định 2026-11-04).
- Email liên hệ trang pháp lý: danhbuidcn@gmail.com (decisions 2026-12-04).

### Plan
Phần A — lỗi kỹ thuật, không cần mockup (🟠 trước):
- [x] A1. Chữ giữ chỗ: email liên hệ ở `packages/shared/src/legal.ts` (B-auth-1); khẩu hiệu bỏ TOEIC (B-auth-2).
  - Kết quả: email ở web + mockup `s1-account.js`; khẩu hiệu "Học IELTS mỗi ngày".
- [x] A2. Dấu "~" → "khoảng" ở mọi chuỗi thời lượng/giờ (B-onb-1).
  - Kết quả: 24 chuỗi trong `i18n*.ts` (vi "khoảng", en "about"); vitest web 159/159 qua.
- [x] A3. `not-found.tsx` tiếng Việt có nút về Lộ trình (B-vocab-2); mở thẳng URL thì chuyển về trang đúng: `grammar/check/result` → `check` (B-gram-4), `plan/exam` không chặng → bài thi chặng hiện tại hoặc bản đồ (B-road-4).
  - Kết quả: `components/shell/not-found-view.tsx` + `app/not-found.tsx` + `app/(app)/not-found.tsx` (trong khung app); kiểm trình duyệt: URL lạ → "Không tìm thấy trang này · Về Lộ trình", `check/result` → `check`, `plan/exam` → `?unit=1`.
- [x] A4. `/account` lỗi render máy chủ ở `password-row.tsx` (B-acct-1); hydration không khớp ở `dictation/[id]` (B-listen-3).
  - Kết quả: không tái hiện (mở lại 1440, bắt console: 0 lỗi ở `/account` ×2 và `dictation/[id]`). Lỗi lúc quét là module bị nạp lại giữa chừng trên máy chủ dev → không sửa code.
- [x] A5. Một component hàng cuộn ngang có bóng mờ ở mép cho mọi hàng tab/chip (B-test-1, B-vocab-4, B-ws-2, B-ws-1, B-listen-1, B-gram-2, B-listen-4); ô lọc ngữ pháp tràn (B-gram-1).
  - Kết quả: utility CSS `scroll-fade-x` (globals.css, mờ mép theo vị trí cuộn, hàng vừa khung thì không mờ) gắn vào 13 hàng cuộn ngang (tab, chip, hàng số câu, ô lọc); tab Nhật ký lỗi thành hàng cuộn 1 dòng. Ảnh 390: vocab, mock-tests, error-log, shadowing đều mờ mép phải.
- [x] A6. Bản đồ tự cuộn chừa chỗ cho thanh trên / băng chặng dính (B-road-1, B-pron-1).
  - Kết quả: `revealOnOpen` trong `components/road/helpers.ts` (chỉ cuộn khi nút hiện tại nằm dưới mép màn) dùng cho bản đồ Lộ trình, bản đồ ngày, bản đồ Phát âm. Ảnh 390/1440: chip tiến độ, "Hôm nay", "Thi vượt chặng", tab Chính tả/Shadowing/Phát âm hiện đủ.
- [x] A7. Vùng bấm ≥ 44 px: ô tick đăng ký, link chữ trang đăng nhập, chấm chuyển bước bài từ vựng (B-auth-3, B-auth-4, B-vocab-3).
  - Kết quả: nhãn ô tick cao 44 px (bấm cả dòng chữ), link chân form + trang pháp lý `inline-flex min-h-11`, vạch chuyển bước có vùng bấm mở rộng (`before:-inset-y-4`). Đo /signup, /privacy: 44 px. /login dùng chung `auth-form.tsx`; lúc đo máy chủ dev còn giữ bản cũ của /login, cần đo lại ở C2.
- [x] A8. Nút ✨: trang chừa khoảng dưới để không đè nội dung cuối (B-shell-3, B-dash-2).
  - Kết quả: `main` trong `(app)/layout.tsx` thêm `pb-24` (96 px > nút 56 px + lề). Ảnh cuộn đáy 390 (ready, dashboard) và 1440 (dashboard): nút cuối và "Xem thống kê" không còn bị đè.

Phần B — đổi chữ / bố cục (mockup trước, rồi code):
- [ ] B1. Một nguồn số "hôm nay" + từ ngữ "bước/ngày", "band tự khai" (B-dash-1, B-dash-3, B-acct-3, B-road-2, B-road-5, B-shell-1) → làm trong Bước 2 của [sprint-learn-ahead](2026-12-03-sprint-learn-ahead.md).
- [x] B2. Việt hoá nhãn còn tiếng Anh (B-dash-4, B-test-2, B-ws-3, B-ws-4, B-onb-2): cập nhật mockup + i18n.
  - Quy tắc (Claude chọn): giữ thuật ngữ thi chính thức (Writing Task 2, Speaking Part 2, 4 tiêu chí chấm, tên dạng câu hỏi, paraphrase); Việt hoá nhãn giao diện: tên kỹ năng Nghe/Đọc/Viết/Nói, "Series" → "Bộ đề", "Testlet" → "Phần", "Impromptu" → "Nói ngay", "Mastery" → "Thành thạo theo dạng đề", dạng bài Viết/Nói (Biểu đồ đường, Nêu ý kiến, Người…).
  - Kết quả: 49 chuỗi vi trong `i18n*.ts`; mockup `s2-tests.js`, `s4-write-speak.js`, `s5-plan-stats.js` (nhãn hiển thị; tên dạng bài trong dữ liệu mẫu mockup để nguyên vì dùng làm khoá). vitest 159/159.
- [x] B3a. Sửa nhỏ, không đổi thiết kế: B-gram-3, B-vocab-5, B-vocab-6, B-road-3, B-gram-5, B-listen-1, B-shell-2.
  - Kết quả: `components/ui/kbd-hint.tsx` (gợi ý phím ẩn trên màn cảm ứng) cho Kiểm tra/Tiếp/Chấm; câu ôn từ rỗng "Chưa có từ nào cần ôn lúc này…"; nghĩa gốc từ và tên mục Lộ trình xuống dòng thay vì "…" (cả mockup `road.css`); bỏ phụ đề trùng tên bài ngữ pháp; Shadowing ẩn loại 0 bài; tab "Thêm" chỉ sáng với trang trong menu Thêm. Kiểm điện thoại cảm ứng: đúng cả 5 trang; vitest 159/159.
- [x] B3b. Bố cục (mockup trước rồi code): B-dash-2, B-pron-2, B-onb-3, B-onb-4, B-onb-5, B-acct-2, B-acct-4, B-test-3, B-listen-2.
  - Kết quả: trang Lộ trình sẵn sàng — thẻ tuần lấy chặng + bài đầu từ `/ielts/road/days`, "+N tuần" thành link tới danh sách tuần, biểu đồ tối đa 480 px, nút chính rộng full trên điện thoại (đúng mockup sẵn có); Tổng quan cột phải `grid-rows-[auto_auto_1fr]` (đúng mockup); ô mật khẩu máy tính `max-w-md` (+ mockup); Hướng dẫn bỏ lặp mục Bắt đầu nhanh trong Chủ đề; Đề thi thử thêm 1 dòng giải thích "Chế độ thi" (+ mockup); thanh phân trang dính có bóng + nền mờ (+ mockup `lists.css`); mockup đổi hết "~" → "khoảng". B-pron-2 rút lại (đo lại: thanh dưới rộng 720 px, thẳng hàng với thẻ). Ảnh 390/1440 đúng; vitest 159/159.

Phần C — kiểm và phát hành:
- [x] C1. Mở luồng thật cho route động chưa kiểm (`[skill]/[id]` + result, `exam/run/[id]` + review, `samples/[slug]`, `lessons/[code]`, `impromptu/run/[id]`, `writing/[id]`, `speaking/[id]`, `shadowing/[id]`); sửa `templateOf` trong `tools/ui-bug-crawl.mjs`; ghi lỗi mới vào `ui-bugs/index.md`.
  - Kết quả: `templateOf` ưu tiên route ít tham số. Bấm luồng thật mở được đề Đọc/Nghe, bài mẫu, bài học, shadowing, phiên Chế độ thi (390/1440): hiển thị đúng. Lỗi mới: B-c1-1 (cảnh báo Base UI khi `Button` vẽ thành `Link`, sửa: `nativeButton={false}` ở 8 nút), B-c1-2 (trang bài học 1440 để trống nhiều, 🟡 để sau). Chưa vào được: trang kết quả sau nộp, chạy Nói ngay, đề Viết/Nói lẻ (danh sách không có link thẳng).
- [x] C2. Chạy lại `tools/ui-bug-crawl.mjs` + e2e, so ảnh trước/sau, cập nhật trạng thái từng mã lỗi.
  - Kết quả: quét lại 378 lượt: tràn ngang 0, HTTP lỗi 0; route có chữ bị cắt (trừ email) 5 → 3 (còn lại là "…" cố ý); lỗi `/account` chỉ ở bản dev (Turbopack "module factory is not available"), trên PROD 0 lỗi. Kiểm PROD 11 trang bằng user tạm (đã xoá): 0 lỗi console; tìm thêm và sửa link "Làm khảo sát" ở Hôm nay trỏ tới trang không có (`/ielts/onboarding` → `/ielts/diagnostic`). `npm test`: 159 + 93 + 56 + 472 qua.
- [x] C3. Release theo `docs/release.md` (`scripts/release.sh <version> <versionCode>`): deploy web, APK, GitHub Release, `app_config`.
  - Kết quả: sao lưu `~/backups/exam-prep-web/prod-public-2026-12-04-v0.2.0.dump`; `db push` migration `20261203100001_learn_ahead.sql` (Q35); deploy Vercel https://exam-prep-one-phi.vercel.app (2 lần, lần 2 kèm sửa link khảo sát); APK 0.2.0 (build 2) dựng bằng JDK 21; GitHub Release [v0.2.0](https://github.com/danhbuidcn/exam-prep-web/releases/tag/v0.2.0); `app_config` latest 0.2.0, `min_version_code` 1. `deploy.sh` bỏ `apps/mobile/{android,dist,.env}` khỏi bản tải lên.

### Kết quả
- 40/52 lỗi đã sửa (✅ trong `ui-bugs/index.md`), 4 lỗi rút lại/không tái hiện, còn mở 8 (6 thuộc B1 làm trong sprint Học vượt, 2 🟡).
- Release v0.2.0: web PROD + migration Q35 + APK trên GitHub Release.
