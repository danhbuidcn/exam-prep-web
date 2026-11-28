# Sidebar chậm ~1s khi bấm mục trên PROD

Nhánh: main.

### Input
Owner (2026-11-28): "UI chưa mượt trên PROD, bấm 1 mục trong nav thì trễ khoảng 1s".

### Output
- Số đo trước/sau: thời gian dựng server (TTFB của RSC) cho các trang chính: Hôm nay, Lộ trình, Từ vựng, Phát âm, Đường học, Thống kê, Tài khoản.
- Mục tiêu: bấm nav có phản hồi thấy được < 100 ms (khung loading hiện ngay) và trang xong < 400 ms ở lần bấm lặp lại.
- Bản sửa đã deploy PROD, kiểm lại.

### Context (đã xác nhận)
- Mọi trang `(app)` là `force-dynamic`; layout gọi 4 API song song (`requireUser`, `getProfile`, `getProgressSummary`, `getNotifications`), mỗi lần `call()` lại `auth.getSession()` rồi gọi API trong tiến trình tới Supabase; trang lại gọi thêm.
- Đã có `next/link`, `LinkPending`, `app/(app)/loading.tsx`. Hàm Vercel ở `sin1` (apps/web/vercel.json), DB Supabase `ap-southeast-1`: vùng không phải thủ phạm.
- `next.config.ts` chưa đặt `experimental.staleTimes` (mặc định dynamic = 0: mỗi lần bấm là một request server mới, kể cả trang vừa xem).
- Không có tài khoản PROD để đo trực tiếp: đo trên bản build production local (`next build && next start`) với DB local, có thể giả lập trễ DB 20–30 ms.

### Giả thuyết cần kiểm (đo trước, sửa theo số đo)
1. Số truy vấn DB tuần tự trong từng trang (await nối tiếp thay vì `Promise.all`); N+1.
2. Truy vấn nội dung tĩnh (nhóm từ, gốc từ, curriculum, phát âm) tính lại mỗi lần: cache bằng `unstable_cache`/`cache` theo phiên bản nội dung.
3. `getSession()` + `getClaims()` lặp trong middleware và mỗi `call()`; gom một lần mỗi request.
4. Trang nặng trả JSON lớn qua RSC (danh sách 875 nhóm, 332 gốc): phân trang hoặc nạp lười.
5. `staleTimes.dynamic` 30 giây để bấm lại trang vừa xem là tức thì (hành động ghi dữ liệu đã `revalidatePath`/`router.refresh`).
6. Cold start: hàm lạnh sau khi nhàn rỗi.

### Plan
- [ ] Dựng bản build production local + giả lập trễ DB; đo TTFB từng trang chính (5 lần, lấy p50), ghi bảng vào Kết quả
- [ ] Đếm truy vấn mỗi trang (log trong `call()`/`userDb`); liệt kê trang chậm nhất và vì sao
- [ ] Sửa theo số đo (giả thuyết 1–5), mỗi sửa một commit nhỏ, đo lại; không đổi hành vi
- [ ] `npm test`, `tsc`, `lint`, e2e (`tools/release-e2e.mjs`) xanh
- [ ] Deploy PROD (`docs/release.md`; không có migration thì bỏ db push); kiểm PROD `/login` 200; ghi số trước/sau
- [ ] Ghi `docs/decisions.md` (nếu đổi staleTimes/cache), `wip/index.md`; push
## Kết quả
