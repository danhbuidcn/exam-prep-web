# Sửa UI: ô nhập chat có thanh cuộn, chat lệch mockup, trang Hôm nay trống

Nhánh: main.
Phụ thuộc: 2026-11-28-nav-latency.md

### Input
Owner (2026-11-28, kèm 2 ảnh PROD 1440px):
1. Gia sư AI: ô nhập có thanh cuộn (mũi tên lên/xuống), khung chat khác mockup.
2. Hôm nay (`/ielts/plan`): cột nội dung chỉ rộng ~580 px, bên phải và phía dưới trống hoàn toàn; UI bất hợp lý.

### Output
- Ô nhập chat: 1 dòng, tự cao theo nội dung đến tối đa ~5 dòng rồi mới cuộn; không hiện thanh cuộn khi 1 dòng; khung chat giống mockup (Gia sư AI, bong bóng, lề, gợi ý).
- Hôm nay (desktop ≥ 1024): bố cục dùng hết chiều rộng, không còn vùng trống lớn: cột chính (danh sách mục hôm nay + Bắt đầu) và cột phụ (tuần này, chuỗi ngày, tiến độ tầng, việc kế tiếp, nhắc ôn); điện thoại giữ 1 cột. Quét cả các trang `(app)` khác tìm cùng lỗi cột hẹp và sửa.
- Mockup được cập nhật trước (đúng quy trình plan → mockup → code), rồi code khớp mockup; ảnh 390/768/1440 sáng/tối.

### Context
- Chat: `apps/web/src/components/tutor/tutor-chat.tsx` (textarea ~dòng 153); mockup Gia sư AI: `docs/specs/design/screens.md` (tìm "Gia sư"), demo `docs/specs/design/`.
- Hôm nay/Lộ trình: mockup Q10 (`docs/specs/design/screens/road.md`), code Q11.
- So khớp từng chi tiết với ảnh mockup bằng `tools/mockup-shots.mjs`; lệch thì sửa code theo mockup, trừ chỗ Hôm nay (mockup chưa tính màn rộng: sửa mockup trước).
- Được deploy PROD sau khi xong (owner đã cho phép); không có migration.

### Plan
- [x] Chụp mockup và web hiện tại cho Gia sư AI ở 390/1440; liệt kê mọi chỗ lệch
- [x] Sửa ô nhập (tự cao, ẩn thanh cuộn khi chưa đầy) và các chỗ lệch khác của khung chat
- [x] Thiết kế lại Hôm nay desktop trong mockup (2 cột), cập nhật `road.md`; quét trang `(app)` khác có khoảng trống lớn, sửa mockup + code
- [x] Code khớp mockup; `npm test`, `tsc`, `lint`, e2e xanh; ảnh trước/sau vào `docs/reviews/2026-11-28-ui-fixes/`
- [x] Deploy PROD (`docs/release.md`), kiểm `/login` 200; `wip/index.md`, `docs/decisions.md`; push
## Kết quả
- Lệch chat (web vs mockup `s6-practice.css`): (1) ô nhập có thanh cuộn: textarea `border-box` nhưng JS gán `height = scrollHeight` (không gồm viền 2px) → luôn thiếu 2px → hiện thanh cuộn; (2) thiếu nút "Tự đọc câu trả lời" ở header và nút mic "Nói thành chữ" cạnh ô nhập; (3) bong bóng 15px, mockup 16px/26px, góc "đuôi" 4px (người dùng góc dưới phải, gia sư góc dưới trái); (4) ô nhập cao 44px, mockup 48px, padding 12; nút gửi 44px, mockup 48px; (5) trạng thái trống: icon Sparkles, mockup icon bot; 5 gợi ý xuống 2 hàng ở 1440, mockup 1 hàng; (6) điện thoại: mockup có dòng "‹ Gia sư AI" (sub-page), web chỉ có h1; header chat padding mockup 10/12/10/20.
- Hôm nay 1440: `max-w-xl` (576px) cho cả trang → phải, dưới trống (ảnh `docs/reviews/2026-11-28-ui-fixes/` sẽ có trước/sau).
- Chat đã sửa: ô nhập 48px, cao theo nội dung tới 5 dòng (144px) rồi mới cuộn; thêm nút tự đọc + mic; bong bóng 16px có góc đuôi; icon bot; gợi ý 1 hàng; điện thoại có dòng `‹ Gia sư AI`. Kiểm bằng `tools/ui-fixes-e2e.mjs`.
- Quét 20 trang `(app)` ở 1440 (độ phủ cột nội dung): chỉ Hôm nay và Lộ trình hẹp (0,51); còn lại ≥ 0,97 hoặc là form 1 cột chủ ý (Khảo sát 880). Lộ trình đổi `max-w-xl` → 880 px cho khớp mockup (`--page-narrow`).
- Mockup Hôm nay: 2 cột ≥ 1024 (`road7.js` + `road7.css`), ảnh `road7-*` chụp lại, `tools/demo-flow-road7.mjs` xanh (thêm kiểm 7 chấm tuần phụ + 4 tầng).
- Code: `day-side.tsx` (cột phụ), `day-view.tsx`, `ROAD_TIER_RANGES` ở core. Kiểm: `npm test` (4 gói xanh: web 128, api 69, shared 45, core 430), `tsc` 3 gói sạch, `eslint` web sạch, `tools/ui-fixes-e2e.mjs` (ô nhập 1 dòng/5 dòng, Hôm nay phủ 1120/1184 px + cột phải), `tools/road7-e2e.mjs`, `tools/release-e2e.mjs` xanh. Ảnh trước (`before-*`) / sau (`tutor-*`, `today-*`, `road-*`) ở [docs/reviews/2026-11-28-ui-fixes](../docs/reviews/2026-11-28-ui-fixes/). Lưu ý: Turbopack dev đôi khi báo lỗi module/HMR sau khi sửa file hoặc khi chạy tsc cùng lúc; khởi động lại container web rồi chạy lại.
- Deploy PROD 2026-11-29: không có migration; sao lưu `~/backups/exam-prep-web/prod-public-2026-11-29-q20.dump` (5,3 MB, 180 mục TABLE); `db push --dry-run` = Remote database is up to date; `deploy.sh` → exam-prep-2ma2r581s → https://exam-prep-one-phi.vercel.app; `/login` 200, `/api/v1/app-version` 200, `/ielts/plan` và `/ielts/tutor` 307 về login. Không có tài khoản PROD nên chưa bấm thử màn đã đăng nhập trên PROD; ảnh là từ build dev local.
