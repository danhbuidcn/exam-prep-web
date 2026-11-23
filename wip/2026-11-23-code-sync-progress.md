# Code đồng bộ: bảng band, XP, ghi nhận lệch cố ý

Trạng thái: 🔄 owner ok (toàn quyền, 2026-11-23). Chỉ `packages/core/src/scoring`, `progress/xp.ts`, spec/mockup; độc lập các plan khác.

## Input
Báo cáo [web vs mockup](../docs/reviews/2026-11-23-web-vs-mockup-gaps.md) (3 dòng Minor: bảng band, band Viết, XP). Mockup chuẩn: `demo/js/engine.js`.

## Context
- Web đúng hơn mockup ở: band Viết `(Task1 + 2·Task2)/3`, FSRS thay Leitner → **không đổi web**, sửa mockup/spec cho khớp.
- Bảng band Nghe/Đọc: web dừng ở hàng thấp nhất rồi "≤ band" (sàn 3.5 / 3.0) có test; mockup liệt kê tới 0. Giữ web.
- XP: web theo loại (`XP` map) + `award_xp`; mockup theo mục, làm lại không cộng.

## Plan
- [x] Đọc code, chỉnh plan. Kết quả: chống cộng trùng hiện có theo `ref` + unique index (chỉ kind S3/S4). Từ vựng (`group:<slug>`), ngữ pháp (id câu), chính tả (`firstSeenHere`) đã đúng "làm lại không cộng". Lệch: Nghe/Đọc (`attempts`, ref = id lượt làm, không có index), Viết và Nói theo đề (ref = id lượt làm) → làm lại cùng đề vẫn cộng. Mockup khoá theo đề: `<đề>` cả đề, `<đề>#<phần>` luyện phần. Band Viết cả đề: mockup đã dùng `(T1 + 2·T2)/3` ở `s4-write-speak.js` (viết tay), `engine.score.band('writing')` = trung bình 4 tiêu chí của 1 task (khớp `criteriaBand` web).
- [x] Kiểm `award_xp`/`progress/service.ts`: làm lại cùng bài không cộng XP lần 2; nếu có, thêm test, nếu không, sửa
  - `awardXpOnce` tự tra `xp_events` (user, kind, ref) trước khi ghi → dùng được cho mọi kind, không cần migration mới (tránh đụng plan single-db đang sắp lại migration); vẫn bắt 23505 khi có index
  - `submitAttempt` (Nghe/Đọc), `submitWriting`, `finishSpeaking` (đề, không phải Impromptu) dùng `awardXpOnce` với ref theo đề: `test:<đề>` / `test:<đề>#<phần>`
  - Test: unit cho `awardXpOnce` + ref; sửa test tích hợp `attempts.int.test.ts` (tra XP theo ref mới, thêm ca làm lại không cộng)
  - Kết quả: kiểm thấy **có lệch** (Nghe/Đọc/Viết/Nói theo đề cộng lại mỗi lượt) → đã sửa. Hàm mới `testXpRef` ở [service.ts](../packages/core/src/progress/service.ts). Bỏ `xpForAttempt` (trùng bảng `XP`, không ai gọi). Test: unit 5/5 (`service.unit.test.ts`), tích hợp `attempts.int.test.ts` + `ws.int.test.ts` 16/16 trên Supabase local (ca mới: luyện lại cùng phần 0 XP, phần khác vẫn +10; Viết/Nói làm lại cùng đề 0 XP).
- [x] Đổi band Viết ở `engine.js` + test `engine.test.mjs` + spec s4 sang công thức Task1/Task2: thêm `score.writingTest(t1, t2)`, `s4-write-speak.js` gọi hàm này thay công thức viết tay
  - Kết quả: [engine.js](../docs/specs/design/demo/js/engine.js) có `score.writingTest` (làm tròn như web); `node tools/engine.test.mjs` 10/10 (ca mới 5 phép tính); `node tools/demo-flow-write-speak.mjs --no-shots` all good; spec [s4-write-speak.md](../docs/specs/design/screens/s4-write-speak.md) ghi công thức 1 task / cả đề + XP làm lại không cộng.
- [x] Ghi vào spec s2/s4 rằng band dưới hàng thấp nhất hiển thị "≤ band" (web) để mockup không lệch
  - Kết quả: [s2-tests.md](../docs/specs/design/screens/s2-tests.md) mục Chạy thật: sàn theo F4 ("≤ 3.5" L < 10 câu, "≤ 3.0" R Academic < 8 / General < 12) ở Kết quả, Chế độ thi, Máy tính band; bảng tới 0 + "< 4.0" của mockup chỉ là đơn giản hoá. [s4-write-speak.md](../docs/specs/design/screens/s4-write-speak.md): Viết/Nói không có sàn. Không đổi code mockup (giữ ảnh chụp). `node tools/check-doc-links.mjs` OK.
- [ ] `npm test`, `tsc`, `lint`, `node tools/engine.test.mjs` xanh
