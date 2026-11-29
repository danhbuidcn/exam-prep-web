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
- [x] Dựng bản build production local + giả lập trễ DB; đo TTFB từng trang chính (5 lần, lấy p50), ghi bảng vào Kết quả (`tools/nav-latency.mjs` + `tools/nav-latency-preload.cjs`)
- [x] Đếm truy vấn mỗi trang (preload đếm fetch tới Supabase); liệt kê trang chậm nhất và vì sao
- [x] Sửa theo số đo (giả thuyết 1–5), mỗi sửa một commit nhỏ, đo lại; không đổi hành vi (xem Kết quả: loading.tsx từng trang, Từ vựng client component, bớt đọc trùng hồ sơ; staleTimes KHÔNG đổi, lý do bên dưới)
- [x] `npm test`, `tsc`, `lint`, e2e (`tools/release-e2e.mjs`) xanh (web 126 test, core 42 test, eslint 0, e2e "all checks passed" trên bản build production local)
- [x] Deploy PROD (`docs/release.md`; không có migration thì bỏ db push); kiểm PROD `/login` 200; ghi số trước/sau (sao lưu `~/backups/exam-prep-web/prod-public-2026-11-29-q19.dump` 5,3 MB, 60 bảng; `deploy.sh` dry-run xanh; deploy exam-prep-ia6j03ia3 → https://exam-prep-one-phi.vercel.app; `/login` 200, `/api/v1/app-version` 200, `/ielts/vocab` và `/ielts/plan` 307 về login. Không có tài khoản PROD nên chưa bấm thử khung chờ trực tiếp trên PROD; số đo là trên build production local)
- [x] Ghi `docs/decisions.md` (nếu đổi staleTimes/cache), `wip/index.md`; push
## Kết quả

### Baseline (2026-11-28, `next build && next start` local, DB local + trễ giả lập 25 ms mỗi truy vấn, p50 của 5 lần, request RSC có đăng nhập)

| Trang | tổng ms (p50) | số truy vấn Supabase | RSC KB |
| --- | --- | --- | --- |
| Hôm nay `/ielts/plan` | 255 | 27 | 18 |
| Lộ trình `/ielts/plan/week` | 244 | 27 | 19 |
| Dashboard | 255 | 35 | 27 |
| Thống kê | 237 | 38 | 43 |
| **Từ vựng** | **520** | 33 | **1166** |
| Ngữ pháp / Mock test / Chính tả / Phát âm / Phản hồi / Thư viện | 215–231 | 25–30 | 16–28 |
| Tài khoản / Hướng dẫn / Cài đặt | 214–222 | 25–27 | 13–29 |

### Nguyên nhân (từ số đo)
- Trang con chỉ thêm 0–10 truy vấn; **~25 truy vấn là của layout `(app)`** ở mọi lần bấm: `getProfile` (4 bảng) + `getProgressSummary` (xp_total, streaks, **đọc profile lại 4 bảng**, xp_events) + `getNotifications` (**lại** `getProgressSummary` 7 truy vấn, `readTimezone`, đếm thẻ ôn, **cả `readRoad`** ≈ 10 truy vấn nối tiếp 4–5 bước, xp_events, notifications). Hồ sơ đọc 3 lần, tiến độ 2 lần.
- Đường găng của layout = nhánh thông báo (readRoad nối tiếp), trong khi thông báo chỉ là chấm đỏ.
- Từ vựng: RSC 1,1 MB (danh sách nhóm/gốc), 520 ms.
- Auth không phải thủ phạm: không có lời gọi `/auth/v1/user`; PROD có JWKS ES256, `getClaims()` kiểm cục bộ.

### Phát hiện quan trọng hơn giả thuyết ban đầu
- **Bấm nav không có phản hồi nào suốt thời gian server dựng**: `loading.tsx` chỉ nằm ở cấp `(app)`. Boundary đó đã hiện sẵn khi đổi giữa các trang con, nên React giữ trang cũ (transition) tới khi trang mới xong; prefetch cũng chỉ trả 168 byte. Đo bằng trình duyệt: bấm Từ vựng → địa chỉ đổi sau 824–1151 ms, không có khung chờ nào.
- Khi bấm nav thật, Next **bỏ qua layout** (chỉ dựng lại trang con): 7–19 truy vấn/lần bấm, không phải 25+. Stream thông báo/`/me/shell` thử rồi **bỏ**: không giúp lần bấm (router chờ hết luồng) và thêm 4 truy vấn mỗi trang.

### Sửa đã làm
1. `loading.tsx` trong từng thư mục trang `(app)` (37 file, cùng re-export [page-loading](../apps/web/src/components/shell/page-loading.tsx)): khung chờ hiện **~65–95 ms** sau khi bấm (trước: không hiện). Prefetch của Link giờ mang khung này.
2. Tab Nhóm từ của Từ vựng thành client component: RSC **1166 KB → 300 KB**, server **520 → 245 ms**; bấm tới hết khung chờ **853–1151 → 560–656 ms**.
3. `readNotifications` đọc hồ sơ một lần (bỏ `readTimezone` + đọc hồ sơ lần hai trong tiến độ): bớt ~5 truy vấn mỗi lần tải trang đầu.

### Không làm (và vì sao)
- `experimental.staleTimes.dynamic = 30`: bấm lại trang vừa xem sẽ tức thì, nhưng 3/17 file server action không `revalidatePath`/`redirect` và nhiều luồng ghi dữ liệu (nộp bài, chấm mục lộ trình) rồi quay về trang cũ trong 30 s sẽ thấy dữ liệu cũ (ví dụ mục chưa tick). Gọi `revalidatePath` mỗi lần ghi lại render lại trang đang mở (gồm cả lúc tự lưu bài làm). Cần quyết định/audit riêng; để làm sau.
- Phân trang danh sách Từ vựng (875 nhóm + 332 gốc): đổi cách hiển thị, là quyết định sản phẩm. Hiện còn ~300 ms dựng thẻ phía trình duyệt.
- Song song hoá `getProfile()` với truy vấn dữ liệu ở ~51 trang: mỗi trang đỡ 1 bước nối tiếp (~20–40 ms) nhưng đụng nhiều file; chưa cần khi khung chờ đã hiện ngay.

### Trước / sau (build production local, DB local trễ 25 ms/truy vấn)
| Việc | Trước | Sau |
| --- | --- | --- |
| Khung chờ hiện sau khi bấm | không hiện (trang cũ đứng im 80–1150 ms) | ~65–95 ms |
| Từ vựng: RSC / server p50 | 1166 KB / 520 ms | 300 KB / 245 ms |
| Từ vựng: bấm → hết khung chờ | 853–1151 ms | 560–656 ms |
| Các trang khác: bấm → có nội dung | 150–300 ms | không đổi (khung chờ hiện trước) |

Việc còn lại (để owner/lần sau quyết): staleTimes (cần audit luồng ghi), phân trang Từ vựng, song song hoá `getProfile()` ở từng trang. Đo lại trên PROD khi có tài khoản thử.
