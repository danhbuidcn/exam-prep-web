# Khôi phục "Đường học" kiểu bản đồ (F11) làm màn Lộ trình, gắn vào chương trình 0→7.0

Nhánh: main.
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
- [ ] Đọc F11, `road.js`/`road.css`, code web Q6/Q11; ghi quyết định về bố cục "bản đồ + Hôm nay" vào Kết quả
- [ ] Mockup: đưa bản đồ F11 về làm màn Lộ trình mặc định, nối với `data/road.js` (curriculum ngày); thêm Hôm nay làm lối tắt; sửa `road.md`; mọi trạng thái (ngày đầu, đang làm dở, xong, ngày kiểm tra/ôn, xem trước chặng sau, ngày khoá); ảnh + kiểm tra xanh
- [ ] Code web khớp mockup, tái dùng component hiện có; chuyển hướng đường dẫn cũ; test + e2e (mở bản đồ, bấm bước hiện tại, làm 1 mục, sang ngày mai, bước kế sáng) + ảnh
- [ ] push
## Kết quả
