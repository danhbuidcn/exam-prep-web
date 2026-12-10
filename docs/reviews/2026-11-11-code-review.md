# Review code — 2026-11-11 (sau S3, commit `be4a7aa`)

Phạm vi: `apps/web/src` (12k dòng), `apps/api/src`, `packages/core/src` (3,3k), `packages/shared/src`, migration `supabase/` + `supabase-content/`.
Trạng thái gốc: `npm run build` xanh · test 346/346 đạt (sau `db:reset` + seed nội dung local).

## Critical
Không có.

## Important

1. **App điện thoại sẽ không gọi được 10 API dùng PUT/DELETE.**
   [route.ts](../../apps/web/src/app/api/v1/[[...route]]/route.ts) chỉ xuất `GET`, `POST`, `PATCH`. API có 5 `put` + 5 `delete` (lưu bài, bỏ bài, xoá tài khoản, xoá từ, cài đặt SRS…). Web không lỗi vì gọi Hono trong cùng tiến trình (`app.request`), còn `apps/mobile` gọi qua HTTP → 405.
   Sửa: thêm `export const PUT = handle(app); export const DELETE = handle(app);` + 1 test gọi qua HTTP.

2. **Mỗi lần gọi API tốn 1 lượt hỏi Supabase Auth qua mạng.**
   [auth.ts](../../apps/api/src/middleware/auth.ts) `requireAuth` gọi `auth.getUser(token)`. 1 trang gọi 3–4 API → 3–4 lượt Auth nối tiếp (trên PROD: Vercel sin1 → Supabase). Middleware đã dùng `getClaims()` (kiểm JWT tại chỗ).
   Sửa: dùng `getClaims(token)` trong `requireAuth`; chỉ gọi `getUser` ở thao tác nhạy cảm (xoá tài khoản).

3. **Cộng XP = ~7 lượt gọi DB nối tiếp, không nằm trong 1 giao dịch.**
   [progress/service.ts](../../packages/core/src/progress/service.ts) `awardXp`: insert XP → đọc profile → đọc streak → upsert streak → tổng XP → đọc huy hiệu → đếm bài full. Ngữ pháp cộng XP theo từng câu đúng → mỗi câu chậm thêm ~7 lượt. Nếu lỗi giữa chừng: XP đã ghi nhưng streak/huy hiệu chưa.
   Sửa: gộp thành 1 hàm SQL `award_xp(kind, ref, amount)` trả `{total, level, new_badges}`.

4. **Không có khung chung cho màn làm bài → giao diện lệch nhau (bạn đã báo nhiều lần).**
   5 màn tự dựng thanh trên riêng: [taker.tsx](../../apps/web/src/app/(take)/ielts/[skill]/[id]/taker.tsx), [session.tsx](../../apps/web/src/app/(take)/ielts/vocab/review/session.tsx), [dictation/runner.tsx](../../apps/web/src/components/dictation/runner.tsx), [practice-runner.tsx](../../apps/web/src/components/grammar/practice-runner.tsx), [check-runner.tsx](../../apps/web/src/components/grammar/check-runner.tsx). Thiếu hàng chuyển câu `Câu x/N ‹ 1…N ›` ở Ngữ pháp/Chính tả (mockup có).
   Sửa: tách `components/take/take-header.tsx` + `question-strip.tsx` theo khung trong [take-screens-unify](../../wip/2026-11-11-take-screens-unify.md), 5 màn dùng chung.

## Minor

5. **Có thể "cày" XP phiên ôn từ.** `finishSession` nhận `sessionId` từ trình duyệt; tự đặt id mới + 1 câu trả lời = +25 XP. App 1 người dùng nên rủi ro thấp. Sửa: server tạo phiên (`vocab_sessions`) ở `startSession`, `finishSession` chỉ nhận id đã có.
6. **`/api/ai/run` so token bằng `===`** (lộ thời gian so). Dùng `timingSafeEqual`. Khi chưa đặt `CRON_TOKEN`, bất kỳ ai đăng nhập đều chạy được runner — nên bắt buộc có `CRON_TOKEN` trên PROD.
7. **Chữ tiếng Việt trong code** (trái quyết định 2026-11-04): danh sách chủ đề ở [mock-tests/page.tsx:13](../../apps/web/src/app/(app)/ielts/mock-tests/page.tsx#L13). Chuyển vào `i18n`.
8. **`startSession` dùng `mine.find` trong vòng lặp** (O(n²)) và tải toàn bộ từ của người học mỗi phiên. Ổn ở quy mô hiện tại; dùng `Map` theo id khi danh sách lớn.
9. **Kiểm tra dữ liệu vào không thống nhất:** `app.ts` kiểm tay (`typeof …`), `s3-routes.ts` dùng zod. Thống nhất zod cho mọi route.
10. **DB local dễ lệch:** máy cũ không `migration up` được (lịch sử migration đổi tên). Thêm vào README: "sau khi pull thấy lỗi bảng → `npm run db:reset` + `node content/scripts/seed-ielts-tests.mjs` + `seed-s3.mjs`".

## Điểm tốt
- RLS đủ cho mọi bảng người học (`user_id = auth.uid()` cho cả 4 thao tác); bảng nội dung tách project riêng.
- API dùng chung web + điện thoại; server action S3 chặn đường dẫn lạ (`..`, `%2e`, `//`).
- XP "1 lần mỗi sự kiện" dựa vào khoá duy nhất (23505), không dựa vào kiểm tra trước.
- Test tốt: core 216, web 59, shared 45, API 26; có test tích hợp RLS với 2 người dùng.

## Thứ tự sửa đề xuất
1 → 2 → 4 (cùng đợt vẽ lại mockup) → 3 → 5–10.
