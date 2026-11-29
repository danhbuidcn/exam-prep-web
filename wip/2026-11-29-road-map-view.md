# Bản đồ lộ trình 0→7.0 (nhìn toàn bộ hành trình): mockup → code

Nhánh: main.
Phụ thuộc: 2026-11-28-ui-fixes-chat-today.md

### Input
Owner (2026-11-29, mở mockup `docs/specs/design/demo/index.html`): "Road map đâu? Tại sao không thấy road map trong mockup."

### Kiểm tra đã làm (bằng trình duyệt headless, 1440 px)
- Mockup có `Hôm nay` (`#/ielts/plan`) và `Lộ trình` (`#/ielts/plan/week`): chỉ là tuần này + việc hôm nay + thanh "Chặng 1/12"; KHÔNG có hình bản đồ toàn bộ hành trình 364 ngày (tầng → chặng → ngày).
- Mockup `#/ielts/plan/map` hiện trang "Sắp có" (ComingSoon); trong khi web thật có `ielts/plan/map` và `ielts/plan/road` (màn bản đồ cũ F11). Mockup và web lệch nhau, và menu bên trái chỉ có "Hôm nay", không có mục Lộ trình.

### Output
- Màn **Lộ trình** là bản đồ trực quan của cả hành trình: tầng (Tiền IELTS → Nền tảng → … → 7.0) → chặng → ngày, đường đi nối các nút; nút ngày đã xong / hôm nay / sắp tới / khoá, mốc kiểm tra nổi bật, cờ "Band 7.0" ở đích; cuộn tới vị trí hiện tại khi mở; bấm một ngày xem việc của ngày đó (ngày đã qua: xem lại, ngày sau: xem trước, chưa mở: ghi điều kiện mở).
- Tóm tắt trên đầu: ngày thứ N/364, chặng, % tiến độ, ước tính ngày đạt mục tiêu theo phút/ngày hiện tại.
- Điện thoại: bản đồ dọc cuộn mượt; desktop: bản đồ rộng hết khung (không vùng trống), có mục lục chặng bên cạnh để nhảy nhanh.
- Mục **Lộ trình** có trong menu (hoặc tab rõ ràng cạnh Hôm nay trên cả mockup lẫn web).
- Mockup và web thống nhất: bỏ trang "Sắp có" ở `/ielts/plan/map` và `/ielts/plan/road`; một màn bản đồ duy nhất, các đường dẫn cũ chuyển hướng về đó.

### Context
- Dữ liệu: `content/road/curriculum.json` (từng ngày: tier, unit, step, items, required), API `/api/v1/ielts/road/days` (Q11), `todayPlan` trong `packages/core`.
- Tham khảo ý tưởng bản đồ cũ F11: `docs/specs/sprint-5/F11-road.md`, `wip/2026-11-15-road-candy.md`, `docs/specs/design/screens/road.md`.
- Quy trình: plan → mockup → code. Cập nhật `road.md`, ảnh 390/768/1440 sáng/tối, `check-shell.mjs`, `check-tokens.sh` xanh.
- Hiệu năng: 364 nút không dựng hết một lượt trên điện thoại: nhóm theo chặng, chặng xa thu gọn, dựng lười khi cuộn.

### Plan
- [ ] Đọc spec F11 + curriculum, chốt dạng bản đồ (đường uốn lượn theo chặng) và trạng thái nút; ghi quyết định
- [ ] Mockup `#/ielts/plan/map` (và mục menu/tab) với dữ liệu thật `data/road.js`; mọi trạng thái; cập nhật `road.md`; ảnh + kiểm tra mockup xanh
- [ ] Code web khớp mockup (dùng lại route `plan/map`, chuyển hướng `plan/road`); dựng lười; test + e2e (mở bản đồ, cuộn tới hôm nay, bấm một ngày) + ảnh
- [ ] push
## Kết quả
