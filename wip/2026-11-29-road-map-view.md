# Khôi phục "Đường học" kiểu bản đồ (F11) làm màn Lộ trình, gắn vào chương trình 0→7.0

Nhánh: main. Trạng thái: ✅ xong (2026-11-29).
Phụ thuộc: 2026-11-28-ui-fixes-chat-today.md

### Input
Owner (2026-11-29): "Road map đâu? Tôi nhớ mockup trước đó có road cho mỗi step. Bạn đã thay đổi giao diện đúng không, vui lòng giữ concept đó."

### Sự thật (đã kiểm bằng trình duyệt headless + git)
- Đúng, đã đổi ở Q10 (commit `48b88d6`, 2026-11-28): màn bản đồ F11 bị thay bằng "Hôm nay" + "Lộ trình" dạng danh sách tuần. Bản đồ cũ chỉ còn ở `?s=live` / `?s=mid`, không còn là màn mặc định, và `#/ielts/plan/map` hiện "Sắp có". Đó là sai so với ý owner: [F11](../docs/specs/sprint-5/F11-road.md) ghi rõ "chỉ quan tâm tab Lộ trình; bấm nút và đi theo đường" (owner 2026-11-15, 2026-11-18, 2026-11-23).
- Concept cần giữ (theo F11): đường = chuỗi **Bước** (1 Bước = 1 ngày học gồm nhiều mục); chỉ hiện các bước của **chặng đang chọn**; mỗi bước là **nút tròn 3D** (76×68, bóng đáy, màu theo tầng) xếp **lượn** ±44/72 px quanh giữa, không chữ dưới nút; **Bước hiện tại** nút to hơn, vòng đoạn x/y mục, bóng chữ nhún "TIẾP TỤC / BẮT ĐẦU · x/y mục"; **thanh trên dính** (band dự đoán → mục tiêu · Mốc · Chặng c/tổng · chuỗi · "Hôm nay: 1 mục là đạt"); **dải chặng dính** (CHẶNG N · TẦNG · tên chủ đề · x/y bước ▾ · nút ‹ ›); bấm nút → **thẻ Bước** (các mục, Bắt đầu); cuối chặng: vạch chia + "Xem chặng N+1" + "Dạng danh sách"; chặng cuối mốc: cúp **Kiểm tra mốc**; danh sách chặng để chọn.

### Output
- **Lộ trình = bản đồ F11**, là màn mặc định ở menu "Lộ trình" (`#/ielts/plan` trong mockup và web), dựa trên chương trình ngày mới `content/road/curriculum.json` (mỗi ngày = 1 Bước/nút; `unit` = chặng; `tier` = tầng/màu; mục bắt buộc/bổ sung; ngày kiểm tra/ôn có biểu tượng riêng). Mở một ngày chỉ khi xong mục bắt buộc ngày trước và đã sang ngày mới (quy tắc Q10/Q11 giữ nguyên).
- **Hôm nay** giữ như lối tắt nhanh (một nút "Bắt đầu" cho mục kế tiếp, 3 mục, dải 7 ngày) nhưng KHÔNG thay bản đồ: đặt thành tab/thẻ phía trên bản đồ hoặc cạnh bản đồ, thống nhất ở mockup. Nút "nhún" ở bước hiện tại và thẻ "Hôm nay" dẫn tới cùng một việc.
- Dạng danh sách (52 tuần) vẫn có, qua link "Dạng danh sách" cuối đường như F11.
- Desktop không còn vùng trống: bản đồ ở cột giữa, thẻ Bước/Hôm nay ở cột phải (như mockup F11 cột phải, mục 5 "Chi tiết bước"); điện thoại 1 cột, thẻ Bước dạng sheet dưới.
- Bỏ trang "Sắp có" ở `plan/map`, `plan/road`; một đường dẫn chính, đường dẫn cũ chuyển hướng.
- Mockup và web khớp nhau; không đổi quy tắc mở khoá/XP.

### Context
- Mã mockup cũ còn trong repo: `docs/specs/design/demo/js/screens/road.js`, `css/road.css`; spec `docs/specs/sprint-5/F11-road.md`; ảnh cũ `docs/specs/design/screenshots/flow-road-*`, `road-*`; wip `2026-11-15-road-candy.md`, `2026-11-18-road-daily-step.md`, `2026-11-20-code-road-tiers.md` (code web đường theo tầng, Q6) → tái dùng, không viết lại.
- Web đã có `apps/web/src/app/(app)/ielts/plan/{map,road,week}` và component road theo tầng (Q6): kiểm tra cái nào là bản đồ F11 và dùng làm gốc; nối dữ liệu với `todayPlan`/`/road/days` của Q11.
- `docs/specs/design/screens/road.md` đang ghi "thay màn bản đồ": sửa lại (bản đồ là màn chính, Hôm nay là lối tắt).
- Hiệu năng: số nút/chặng nhỏ (chỉ chặng đang chọn), không dựng cả 364 nút.
- Quy trình: plan → mockup → code. Cập nhật spec, ảnh 390/768/1440 sáng/tối, kiểm tra mockup xanh.

### Plan
- [x] Đọc F11, `road.js`/`road.css`, code web Q6/Q11; ghi quyết định về bố cục "bản đồ + Hôm nay" vào Kết quả
- [x] Mockup: đưa bản đồ F11 về làm màn Lộ trình mặc định, nối với `data/road.js` (curriculum ngày); thêm Hôm nay làm lối tắt; sửa `road.md`; mọi trạng thái (ngày đầu, đang làm dở, xong, ngày kiểm tra/ôn, xem trước chặng sau, ngày khoá); ảnh + kiểm tra xanh
- [x] Core + API: `roadMap` (packages/core/src/road/day-map.ts), `readRoadMap`, `GET /ielts/road/map?unit=` + test (core 13, API 6 xanh)
- [x] Code web khớp mockup, tái dùng component hiện có; chuyển hướng đường dẫn cũ; test + e2e (mở bản đồ, bấm bước hiện tại, làm 1 mục, sang ngày mai, bước kế sáng) + ảnh
- [x] push
## Kết quả

### Quyết định bố cục (2026-11-29, bước 1)
- Đường dẫn: `/ielts/plan` = **bản đồ** (menu "Lộ trình"); `/ielts/plan/today` = **Hôm nay** (lối tắt, tab cạnh Lộ trình trên bản đồ + nút "Hôm nay" ở thanh trên); `/ielts/plan/week` = **Dạng danh sách** (52 tuần, màn `RoadScreen` hiện có); `/ielts/plan/road` và `/ielts/plan/map` chuyển hướng (road → `/ielts/plan/week`, map → `/ielts/plan`). Ra khỏi bài làm xong vẫn về `/ielts/plan` (bản đồ), nút nhún ở bước hiện tại = nút "Bắt đầu" của Hôm nay (cùng mục kế tiếp).
- Mô hình: 1 ngày của `curriculum.json` = 1 Bước = 1 nút; 1 `unit` = 1 chặng (36 chặng, 10 ngày + ngày 11 là Kiểm tra mốc ở chặng 14/26/31/36); tầng → màu `u-s/u-p/u-l/u-r`. Ngày cuối chặng = cúp "Kiểm tra chặng"; ngày chỉ có ôn (`vocab_review`/`mistake_log`) = biểu tượng ôn; ngày `milestone_check` = cúp lớn kèm vạch "Mốc N · Band X". Ngày bị khảo sát bỏ qua hiện mờ "đã bỏ qua".
- Tái dùng: CSS `road.css` (nút 3D, dải chặng, thẻ bước, cột phải) cả mockup lẫn web; chỉ viết thêm lớp dữ liệu theo ngày (`roadMap` trong core + API `/ielts/road/map?unit=`) và component `DayMap` thay cho `RoadMap` kiểu 46 chặng × 10 bước (không xoá code cũ trong lượt này, chỉ ngừng dùng ở route).
- Hiệu năng: server chỉ gửi danh sách 36 chặng (nhỏ) + ngày/mục của MỘT chặng được chọn (`?unit=`), không dựng 364 nút.

### Kết quả bước 2 (mockup, 2026-11-29)
- `#/ielts/plan` = bản đồ (menu + tab dưới "Lộ trình"), `/plan/today` = Hôm nay (tab + nút "Hôm nay" ở thanh trên + thẻ "Hôm nay" ở cột phải), `/plan/week` = Dạng danh sách (+ "Về bản đồ"), `/plan/road` chuyển về bản đồ. Code [road7.js](../docs/specs/design/demo/js/screens/road7.js) (sửa lỗi hai hàm `side` trùng tên của bản nháp lượt trước), CSS dùng lại `road.css`.
- Spec [road.md](../docs/specs/design/screens/road.md) viết lại (bản đồ là màn chính); 25 route `road7` trong registry; ảnh `screenshots/road7-*` (4 cỡ × sáng/tối) và `flow-road7-*`.
- Kiểm: `node tools/demo-flow-road7.mjs` OK (bản đồ → bắt đầu mục → xong → Hôm nay → ngày mai sáng ngày 2 → chặng ‹ › + danh sách chặng → danh sách tuần → chuyển hướng cũ → khảo sát); `demo-flow-{day,account,plan-stats,grammar,vocab,road}` OK; `mockup-shots` OK (không tràn ngang); `check-doc-links` OK; `mockup-audit` không báo lỗi road7.

### Kết quả bước 3 (code web, 2026-11-29)
- Route: `/ielts/plan` = bản đồ ([day-map.tsx](../apps/web/src/components/road/day-map.tsx) + [day-map-parts.tsx](../apps/web/src/components/road/day-map-parts.tsx), tái dùng `road.css`, `Ring`), `/ielts/plan/today` = Hôm nay, `/ielts/plan/week` = Dạng danh sách (52 tuần, có "Về bản đồ"), `/ielts/plan/road` → `/week`, `/ielts/plan/map` → `/ielts/plan`. Menu + tab dưới đổi nhãn "Hôm nay" → "Lộ trình" (`nav.plan`). Xong bài về bản đồ (nút "Về Lộ trình"), toast + nút nhảy cho ngày vừa làm (`road:day-just` trong sessionStorage).
- Hiệu năng: server chỉ gửi 36 chặng (nhỏ) + ngày/mục của MỘT chặng (`/ielts/road/map?unit=`), chặng khác tải khi mở (server action, cache theo chặng).
- Không đụng quy tắc mở khoá/XP. Code 46 chặng cũ (`road-view.tsx`, `RoadMap`) giữ nguyên nhưng không còn route nào dùng.
- Kiểm: web 138 test, core 435, api 73 xanh; `tsc` sạch; `eslint` (components/road, plan, nav) sạch; `tools/road7-e2e.mjs` xanh trên app thật (Docker web + Supabase local): bản đồ ngày 1 sáng → Bắt đầu mở bài với `from=road&node` → Hôm nay → xong mục bắt buộc → sang ngày sau ngày 2 sáng → ‹ › chặng + danh sách chặng + xem trước khoá → popover điện thoại → danh sách tuần + chuyển hướng cũ → khảo sát band 5.5 mở chặng 21/ngày 202; không tràn ngang ở 390/768/1440 sáng/tối. Ảnh: [docs/reviews/2026-11-29-road-map](../docs/reviews/2026-11-29-road-map/).
