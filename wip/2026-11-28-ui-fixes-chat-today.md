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
- [ ] Chụp mockup và web hiện tại cho Gia sư AI ở 390/1440; liệt kê mọi chỗ lệch
- [ ] Sửa ô nhập (tự cao, ẩn thanh cuộn khi chưa đầy) và các chỗ lệch khác của khung chat
- [ ] Thiết kế lại Hôm nay desktop trong mockup (2 cột), cập nhật `road.md`; quét trang `(app)` khác có khoảng trống lớn, sửa mockup + code
- [ ] Code khớp mockup; `npm test`, `tsc`, `lint`, e2e xanh; ảnh trước/sau vào `docs/reviews/2026-11-28-ui-fixes/`
- [ ] Deploy PROD (`docs/release.md`), kiểm `/login` 200; `wip/index.md`, `docs/decisions.md`; push
## Kết quả
