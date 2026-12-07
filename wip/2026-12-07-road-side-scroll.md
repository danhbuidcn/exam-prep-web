# Lộ trình: bỏ cuộn lồng ở cột phải, banner không che nút (Q36d)

Trạng thái: ⏳ trong hàng đợi (Q36d)

### Input
Owner 2026-12-07 (`/ielts/plan`, 1920 px, ảnh: cuộn bị nhảy):
- Cột phải (`.road .rside`, `road.css:191`: `max-height: calc(100vh - 96px); overflow: auto; overscroll-behavior: contain`) có thanh cuộn riêng bên trong trang cũng có thanh cuộn → hai thanh cuộn; chuột đặt trên cột phải thì trang không cuộn, cột phải tự cuộn → cảm giác "nhảy"/kẹt. Thẻ cuối bị cắt ("Chưa có band · làm khảo sát" vỡ thành "làm / khảo sát").
- Banner chặng xanh dính trên cùng che nửa nút đầu tiên của bản đồ.
- Thanh trên: chip "Hôm nay: xong 1 bước là đạt" + "Đúng tiến độ" + "Hôm nay" + "Chưa có band · làm khảo sát" chen nhau; kiểm lại không trùng thông tin với cột phải (chuỗi ngày, band tự khai).

### Output
- Một thanh cuộn duy nhất (trang). Cột phải dính (sticky) khi đủ chỗ; cao hơn màn hình thì cuộn theo trang (không `overflow:auto` lồng). Không cắt chữ, chip band không vỡ dòng giữa cụm từ.
- Banner chặng không che nút (khoảng đệm trên đầu bản đồ = chiều cao banner).
- Không trùng thông tin giữa thanh trên và cột phải.
- e2e: cuộn bằng con lăn trên cột phải → `scrollY` của trang tăng; không có phần tử nào có thanh cuộn dọc riêng trong `(app)` trừ khung chat/danh sách chọn; 390/768/1440/1920 × sáng/tối.

### Context
- Theo mockup [road.md](../docs/specs/design/screens/road.md); mockup cũng sai thì sửa mockup trước. Chữ chỉ trong i18n. Không sửa màn học (Q36c), Luyện tập/Từ vựng/Nói/Gia sư (Q36b).

### Plan
- [x] Sửa mockup (nếu cần) + code cột phải, banner, thanh trên; quét cả `(app)` tìm cuộn lồng khác và sửa.
- [x] e2e + ảnh 4 cỡ × sáng/tối; ghi Kết quả; deploy PROD.

### Kết quả
- Cột phải (`.rside`) bỏ `max-height` + `overflow:auto`; `day-map.tsx` tính `--rside-top` = min(dưới thanh trên + 16, cao khung − cao cột − 16) nên cột cao hơn khung thì đáy dính, cuộn theo trang. Đã xoá `--vh` (không ai đặt).
- Thanh trên ≥ 1024 chỉ còn chip tiến độ + nút Hôm nay (ẩn band, mốc, chuỗi, mục tiêu hôm nay: đã có ở thẻ cột phải; vẫn còn trong DOM nên các tool e2e cũ chạy tiếp). < 1024 giữ nguyên. Chip band `white-space:nowrap`; thẻ Mục tiêu: "Chưa có band" / "làm khảo sát" mỗi cụm một dòng.
- `revealOnOpen` coi nút nằm dưới dải chặng dính là "chưa thấy" nên cuộn xuống; mockup `road.md` đã thêm mục "Cuộn (Q36d)".
- Quét `(app)` 390 + 1440, 27 trang: chỉ còn khung chat Gia sư có cuộn riêng (được phép). Dải chặng/`.upk` là danh sách chọn, giữ.
- `tools/road-side-scroll-e2e.mjs` (390/768/1440/1920 × sáng/tối, 36 ý đều xanh): không cuộn lồng, không tràn ngang, dải chặng không che nút đầu, thanh trên không lặp, con lăn trên cột phải → `scrollY` tăng (0 → 400), thẻ cuối cột phải nằm trọn trong khung. Ảnh ở `/tmp` (không đưa vào repo). Vitest road 35/35, tsc + eslint sạch.
- Deploy PROD: sao lưu `~/backups/exam-prep-web/prod-public-2026-12-07-q36d.dump` (pg_dump qua container supabase_db_web), `deploy.sh` từ worktree sạch ở 05a4faa (tự kiểm `db push --dry-run` xanh, không migration), Vercel `exam-prep-17bdylkvy` READY, alias `exam-prep-one-phi.vercel.app`; `/login` 200, `/api/v1/app-version` 200. Chưa mở `/ielts/plan` trên PROD (cần đăng nhập).
- `road-view.tsx` (RoadView cũ) không còn trang nào dùng ngoài test; chưa xoá (ngoài phạm vi).
