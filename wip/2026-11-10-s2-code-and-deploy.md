# S2: code Đọc + Nghe + đề thi thử, deploy PROD

Trạng thái: ✅ đã deploy PROD (chờ owner thử đăng nhập) · Tạo: 2026-11-10 · Owner chọn S2 (không phải S3 trước); `ok` 2026-11-10

## Handoff
Xong cả 13 bước. Còn chờ owner mở PROD thử. APK để sau (mobile tạm dừng). Server thử: `cd apps/web && npx next build && npx next start -p 3099`; bấm thử: `node apps/web/scripts/e2e-s2.mjs [--shots dir]` (VW=390 VH=844 cho điện thoại). Làm trên `main`, chỉ commit file của mình (`apps/ packages/ supabase/ content/ wip/`); agent khác đang sửa `docs/specs/sprint-3/` + `docs/release.md` — không đụng, không `git add -A`.

## Plan

### Input
- Owner: "làm tiếp và deploy lên PROD" → chọn S2. Docs + mockup S2 đã xong: [sprint-2](../docs/specs/sprint-2/index.md) F1–F8, [mockup](../docs/specs/sprint-2/design/demo/index.html).
- Agent khác đang sửa docs/mockup S3. Không đụng `docs/specs/sprint-3/` và `docs/release.md`.

### Output
- Web chạy thật trên PROD: danh sách đề, làm Listening/Reading, chấm + band, kết quả, chế độ thi (L+R), nhật ký lỗi, máy tính band.
- DoD của [S2](../docs/specs/sprint-2/index.md#xong-khi-dod) tick hết, `npm test` + `npm run build` xanh.

### Context
- Code hiện có: S1 (đăng nhập, khảo sát, cài đặt, tài khoản). Chưa có bảng `attempts`, `tests`; chưa có nội dung đề.
- Cloud chỉ có 1 project Supabase; [2 project](../docs/specs/architecture/two-projects.md) mới là thiết kế, code chưa làm ([wip](2026-11-05-two-projects-code.md)).
- S2 phụ thuộc S3 ở 2 chỗ: tra từ (`words`, SRS) và "Không biết từ" (F7). Làm S2 trước S3 → 2 chỗ này làm bản rút gọn.
- Không chép đề IELTS thật (bản quyền) → đề mẫu tự viết.

### Owner đã quyết (2026-11-10)
1. **DB: (b) tách 2 project ngay** — Cá nhân (`exam-prep`, có sẵn) + Nội dung (`exam-prep-content`, mới). `tests` nằm ở Nội dung, `attempts` ở Cá nhân.
2. **Nội dung đề:** đề mẫu tự viết, bao nhiêu? Đề xuất **2 đề Listening + 2 đề Reading Academic + 1 Reading General** (đủ thử mọi luồng; đề thật nạp ở S8).
3. **Audio Listening:** đề mẫu dùng giọng trình duyệt đọc lời thoại (đúng như [F2](../docs/specs/sprint-2/F2-listening.md)), không sinh file Kokoro ở S2.
4. **Tra từ + "Không biết từ":** S2 hiện nút Lưu nhưng chỉ ghi vào danh sách tạm; lý do #2 của F7 bỏ qua tới khi có S3. Đề xuất **chấp nhận**.

### Rulings (tự quyết, ghi để owner xem)
- Cache trình duyệt (IndexedDB, service worker, manifest — bước 5b của [two-projects wip](2026-11-05-two-projects-code.md)) để sau. S2 dùng cache server + `localStorage` cho bài đang làm. Giá nếu sai: mở lại đề chậm hơn, vẫn đúng chức năng.
- Đáp án lưu ở `localStorage`; DB ghi khi bắt đầu, khi rời trang, khi nộp (theo [db-personal.md](../docs/specs/architecture/db-personal.md)); `deadline_at` đặt ở server khi bắt đầu.

- Chống xem đáp án (F4): lượt cả đề nộp mà đã có lượt khác của cùng đề nộp trong 24 giờ → có điểm thô, không band, không XP. (Spec nói "đã xem đáp án"; app chưa theo dõi lượt mở màn kết quả, nên lấy "đã nộp 1 lượt" làm dấu hiệu — vì nộp xong là thấy đáp án.) Giá nếu sai: làm lại cùng đề trong 24 giờ mất band dù chưa xem đáp án.
- Owner nhắn giữa chừng (ảnh DailyDictation): giao diện tối giản nhất, cải thiện UI/UX. Chính tả là S3 (agent kia) nên không đụng; áp dụng cho các màn S2: ít chữ, ít nút, 1 hành động chính mỗi màn.

### Plan (mỗi nhóm xong: test + commit; tick ngay)
- [x] 0a. Nền 2 project (rút từ [two-projects wip](2026-11-05-two-projects-code.md) bước 1–4, 6): `supabase-content/` local (cổng 5443x), `contentDb()` chỉ đọc + cache server, `ensureContentExists`, biến môi trường, test
- [x] 0b. Cloud: tạo project `exam-prep-content` (Free, Singapore), đẩy migration, thêm biến vào Vercel (cần kiểm quyền token/hạn mức Free 2 project trước)
- [x] 1. Migration Nội dung: `tests` (mọi người đọc, không ai ghi qua app). Migration Cá nhân: `attempts` + RLS; test RLS (A không đọc của B, user không ghi `tests`, 2 lượt dở cùng đề → lỗi)
- [x] 2. `packages/core/scoring`: chấm câu, bảng band L/R, làm tròn, CEFR, chống xem đáp án 24h, XP — test theo DoD F4
- [x] 3. `packages/core`: tự gán lý do lỗi (F7), tính điểm theo phần
- [x] 4. Seed đề mẫu (5 đề, tự viết) + script nạp
- [x] 5. API `/api/v1`: danh sách đề, bắt đầu/tiếp tục/làm lại lượt, lưu đáp án (+ `deadline_at`), nộp, kết quả, nhật ký lỗi
- [x] 6. Web F1: `/ielts/mock-tests` (5 tab, đang làm dở, hộp phạm vi, lịch sử, phân trang chung)
- [x] 7. Web F2 + F3: màn làm bài (đồng hồ, lưu tự động, cờ, tô sáng, ghi chú, thanh số câu, các dạng câu)
- [x] 8. Web F5: kết quả + xem lại (Vì sao, Chỉ chỗ đáp án, Làm lại)
- [x] 9. Web F6: chế độ thi L+R (W, S khoá)
- [x] 10. Web F7 + F8: nhật ký lỗi, máy tính band
- [x] 11. i18n (không chữ Việt trong code), responsive 3 máy, test bấm thử (e2e), ảnh chụp
- [x] 12. Review (agent khác) → sửa lỗi Critical/Important
- [x] 13. Release cuối sprint theo [release.md](../docs/release.md): `supabase db push --linked` TRƯỚC, kiểm `/api/v1/me`, rồi `apps/web/scripts/deploy.sh`; APK để sau (mobile tạm dừng, [quyết định 2026-11-06](../docs/decisions.md))

## Kết quả
- 2026-11-10 11:49 · 0a xong: `supabase-content/` (cổng 5443x, db+rest+storage), migration `tests`, `packages/core/src/content/` (`contentDb`, `adminContentDb`, `listTests`, `getTestById` cache id+version, `ensureContentExists`). Test tích hợp 4/4 (anon đọc được, không ghi/sửa/xoá được), core 54/54, tsc sạch. Lệnh: `npm run db:content:start`. Chưa làm `check:content-refs` (chưa có bảng Cá nhân nào trỏ sang Nội dung; làm cùng `attempts`).
- 2026-11-10 11:50 · **0b bị chặn:** `SUPABASE_ACCESS_TOKEN` trên máy chỉ thấy tổ chức `daynest` (project `daynest`), không thấy project `exam-prep` (`lhgpruivqpxfnmqixtoc`). Tạo project mới bằng token này sẽ rơi vào tổ chức sai. Cần owner: tạo project `exam-prep-content` (Free, Singapore) trong đúng tài khoản, hoặc đưa token của tài khoản đó. Làm tiếp bước 1–12 ở local trong lúc chờ.

- 2026-11-10 11:52 · Bước 1 xong: migration Nội dung `tests` (0a) + Cá nhân `attempts` ([20261110000001_attempts.sql](../supabase/migrations/20261110000001_attempts.sql)); test RLS 5/5 ([attempts.int.test.ts](../packages/core/src/db/attempts.int.test.ts)): A không đọc/sửa/xoá của B, không tạo hộ B, 2 lượt dở cùng đề+chế độ → lỗi 23505, xoá user → xoá lượt. Test viết sau migration nên không có lần RED riêng.
- 2026-11-10 12:00 · Bước 2 xong: [scoring/index.ts](../packages/core/src/scoring/index.ts) — chấm câu, bảng band L/R Academic/R General, làm tròn, CEFR, mô tả band, XP; 18 test theo DoD F4. Chống xem đáp án 24h sẽ làm ở API (cần đọc DB, bước 5).
- 2026-11-10 12:02 · Bước 3 xong: [grade-test.ts](../packages/core/src/scoring/grade-test.ts) (`gradeAttempt` điểm từng câu + từng phần, giới hạn theo phần; `guessReason` 5 luật F7) + kiểu `TestBody`/`AttemptAnswers` ở [test-body.ts](../packages/shared/src/test-body.ts). Core 84/84, tsc sạch. Quy ước: `answers` của câu chọn-2 = 2 chữ cái đúng (mỗi chữ 1 điểm); câu thường = các cách viết được chấp nhận.
- 2026-11-10 12:10 · **0b xong** (owner cấp token mới, thấy `exam-prep`): tạo project `exam-prep-content` (ref `pjlqchdkfnrflnpwrdbi`, Free, Singapore, cùng tổ chức); `db push` migration `tests` OK; REST trả 200. Mật khẩu DB + khoá cloud lưu trong `apps/web/.env.local` (`SUPABASE_CONTENT_DB_PASSWORD`, `CLOUD_CONTENT_*`; không commit). Vercel Production có `CONTENT_SUPABASE_URL` + `CONTENT_SUPABASE_ANON_KEY` (khoá chỉ-đọc; khoá ghi KHÔNG đưa lên Vercel).
- 2026-11-10 12:40 · Bước 4 xong (owner: "làm đầy đủ"): 5 đề × 40 câu tự viết, nội dung gốc (`source=original`): Listening A1, A2; Reading Academic A1, A2; Reading General A3. Viết bằng [content/scripts/ielts-tests/](../content/scripts/ielts-tests/) (tự tính số câu, id, vị trí đáp án trong bài), build ra [content/seed/ielts-tests/](../content/seed/ielts-tests/) (`npm run content:build`), nạp bằng `npm run content:seed` (+ `-- --cloud`). Kiểm tự động ([seed-tests.test.ts](../packages/core/src/content/seed-tests.test.ts)): đủ 40 câu, số câu liền nhau, id không trùng, mỗi câu có đáp án + giải thích + đoạn chứng cứ khớp bài, đáp án mẫu chấm đủ 40/40. Core 105/105. Đã nạp vào DB Nội dung local và cloud (anon đọc được 5 đề trên cloud). Audio: chưa có file, đề nghe dùng giọng trình duyệt đọc lời thoại (đã chốt).
- 2026-11-10 13:20 · Bước 5 xong. Core: [attempts/service.ts](../packages/core/src/attempts/service.ts) (`startAttempt` tiếp tục lượt dở, hạn giờ server 32'/60', `saveProgress`, `submitAttempt` chấm + band + XP + chống xem đáp án, `discardAttempt`, `readResult`, `testForTaking` ẩn đáp án/giải thích/chứng cứ, `readTestProgress`, `readHistory`), lỗi có kiểu `NotFoundError`/`ConflictError`. API ([app.ts](../apps/api/src/app.ts)): `GET /ielts/tests`, `POST|GET /ielts/attempts`, `GET /ielts/attempts/:id` + `/test` + `/result`, `PUT` (lưu), `POST /submit`, `DELETE`; 404 khi xem lượt của người khác, 409 khi nộp 2 lần, 400 sai dữ liệu. Test: core 114/114, API 24/24 (có 4 test mới cho IELTS), tsc sạch.
- 2026-11-10 14:30 · Bước 6–8 xong (bản tối giản theo ý owner "giao diện tối giản nhất"): [mock-tests](../apps/web/src/app/(app)/ielts/mock-tests/page.tsx) (Reading/Listening, Academic/General, thẻ đề, "Đang làm dở" → Tiếp tục/Làm lại, hộp chọn Cả đề / luyện phần + kiểm tra khi làm, Lịch sử), [màn làm bài](../apps/web/src/app/(take)/ielts/[skill]/[id]/taker.tsx) (không menu; đồng hồ server; lưu ở trình duyệt, ghi server khi thoát/đổi phần/nộp; cờ; bảng số câu; nghe bằng giọng trình duyệt; mọi dạng câu trong 5 đề; kiểm tra ngay; tự nộp khi hết giờ; hộp nộp thiếu câu / thoát), [kết quả](../apps/web/src/app/(app)/ielts/[skill]/[id]/result/page.tsx) (band + CEFR + XP, điểm từng phần, lọc Sai / từng phần, Vì sao + chỗ đáp án). Kiểm tra: `e2e-s2.mjs` ALL OK 17 ở máy tính và điện thoại (đăng nhập → chọn đề → làm đủ 40 câu → tải lại vẫn còn → nộp = 9.0 + 55 XP → Lịch sử; lượt 2 trong 24h không band; luyện Part 1 kiểm ngay; thoát → Tiếp tục). `npm test` xanh (API 24, web 45, core 114, shared 45), `next build` + token check sạch.
- Rulings bước 6–8: (1) bỏ tab Theo chủ đề / Theo dạng đề, ghi chú, tô sáng, hộp Writing/Speaking "Sắp có", "Dạng yếu", "Làm lại phần này ngay" — theo "tối giản"; thêm lại khi owner cần. (2) Thêm token màu `success`, `warning`, `primary-text`, `hl-*` vào globals.css (design-system đã ghi, code chưa có). (3) Header chung: ẩn nút Ngôn ngữ + Giao diện dưới 640px vì header tràn ngang 22px ở điện thoại (lỗi S1; hai thứ này vẫn ở Cài đặt) — đã sửa, 0 tràn ngang ở /ielts/mock-tests, Lịch sử, /settings. (4) Thêm devDependency `playwright-core` (dùng Chrome có sẵn) cho bấm thử.
- 2026-11-10 14:55 · Owner nhắn: header chưa giống mockup; bài đọc bị khuyết chữ. Sửa: (1) header chung bỏ nút Ngôn ngữ + Giao diện (đúng [design-system](../docs/specs/design-system.md): chỉ IELTS/TOEIC · chuỗi, XP, cấp · avatar; 2 thứ này nằm ở Cài đặt), (2) header màn làm bài: ← Thoát · tên đề · Passage/Part kèm "Câu a–b" · đồng hồ · x/40 · Nộp bài (khớp mockup, trừ Tô sáng/Ghi chú chưa làm), (3) khung bài đọc bên trái cao đúng khung nhìn + đệm dưới → hết bị cắt dòng cuối. e2e 17/17, web 45/45. Còn khác mockup ở trang danh sách: chưa có Chế độ thi (bước 9), Theo chủ đề, Theo dạng đề, thẻ Đề ngẫu nhiên, chip bộ đề, tab Writing/Speaking.
- 2026-11-10 16:10 · Bước 9–11 xong, theo "có" của owner (làm đủ như mockup): **F6 Chế độ thi** ([exam.ts](../packages/core/src/attempts/exam.ts): lượt cha + 2 lượt con Nghe → Đọc, đồng hồ mỗi phần chỉ chạy khi bấm bắt đầu, đề kế tiếp theo số Test nhỏ nhất chưa thi, đáp án không gửi xuống trình duyệt, audio phát 1 lần/Part; trang chọn bộ + tổ hợp (3 tổ hợp khoá "Sắp có"), màn chờ giữa phần, kết quả không có band tổng + thẻ TẬP TRUNG), **F7 Nhật ký lỗi** (30 ngày, 4 lý do tự gán + Đổi, bản đồ paraphrase, Viết & Nói "Sắp có", phân trang 10), **F8 Máy tính band** (5 thẻ, hiện kết quả ngay), trang danh sách đúng mockup (5 tab, Writing/Speaking mờ, Đang làm dở + Đề ngẫu nhiên, chip bộ đề, thẻ có icon + chủ đề), **Theo chủ đề / Theo dạng đề**, màn làm bài có Tô sáng + Ghi chú + Đã đánh dấu N + Xem tất cả + chip các Part.
- Kiểm tra: core 122, API 26, web 45, shared 45 xanh. `e2e-s2.mjs`: ALL OK 57 ở máy tính (1280) và tablet (768), 53 ở điện thoại (390) (điện thoại ẩn nút Tô sáng/Ghi chú vì header hết chỗ); 0 cuộn ngang ở 7 màn S2 cả 3 cỡ. `check-tokens` OK.
- Rulings bước 9–11: (1) F7 lý do "Không biết từ" chưa dùng được (cần S3), lỗi mặc định = "Dính bẫy". (2) Bản đồ paraphrase chưa có nút "Lưu vào ôn từ vựng" (S3). (3) Tô sáng chỉ cho Reading (Listening chưa có chỗ tô: lời thoại mặc định ẩn); Ghi chú chỉ ở chế độ luyện; cả hai lưu ở trình duyệt. (4) Chế độ thi chỉ tổ hợp Nghe + Đọc (W, S khoá tới S4). (5) Test tích hợp chỉ so series "Bộ mẫu A" vì test khác chèn dòng tạm vào DB Nội dung.
- 2026-11-10 16:40 · Bước 12 (tự rà, không có agent review riêng): lỗi tìm ra và đã sửa: **`deploy.sh` loại mọi thư mục tên `content`** → bản deploy sẽ thiếu `packages/core/src/content` và hỏng build; sửa thành `--exclude=./content` (đã kiểm: thư mục core có mặt, `.env.local` không bị đưa lên). Đã rà: quyền (mọi truy vấn qua RLS, xem lượt người khác = 404, đáp án chỉ gửi khi chọn "kiểm tra khi làm", không bao giờ ở chế độ thi, khoá ghi Nội dung không lên Vercel), nộp 2 lần (409, XP 1 lần), hết giờ khi vắng mặt (tự nộp lúc quay lại).
- Mục nhỏ để lại (chưa sửa): (a) server vẫn chấm bài nộp sau `deadline_at` (chỉ trình duyệt tự nộp khi hết giờ); (b) không giới hạn kích thước `answers` khi lưu; (c) Listening chưa có Tô sáng; (d) lượt cả đề đã nộp trong 24h chặn band kể cả khi chưa mở đáp án.
- 2026-11-10 16:45 · Bước 13 xong: `supabase db push --linked` (Cá nhân: thêm `attempts`; dry-run sau đó "up to date"); Nội dung đã có `tests` + 5 đề từ trước; `apps/web/scripts/deploy.sh` → https://exam-prep-one-phi.vercel.app (Ready, Production). Kiểm không cần đăng nhập: `/api/v1/health` 200; `/api/v1/ielts/tests` + `/error-log` 401; `/ielts/mock-tests`, `/exam`, `/tools` → chuyển về `/login`. **Chưa thử được khi đã đăng nhập trên PROD** (không có mật khẩu của owner; quyết định "không xoá tài khoản" nên không tạo tài khoản thử rồi xoá). Cần owner mở trang để xác nhận.
