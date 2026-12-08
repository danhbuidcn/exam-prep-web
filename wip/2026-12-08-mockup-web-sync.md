# Mockup ↔ web giống nhau (hành vi, màu, giao diện)

Trạng thái: 🔄 đang làm (owner ok 2026-12-08)

## Handoff (2026-12-08)
- Đang ở: bước "Sửa từng nhóm màn". Owner: **chỉ sửa code web** (không sửa mockup nữa).
- Xong (web): bố cục màn học chung; chip IELTS; Gia sư AI khung bên phải; Tôi có dòng band; Hôm nay rộng hết + "Sắp tới".
- Tiếp theo (web): Ngữ pháp: nhóm cấp gấp/mở + thanh tiến độ trong thẻ (bảng lệch); Chế độ thi: thẻ "Tiếp tục bài đang làm dở"; rồi quét mọi màn `(app)` ở 1920 px tìm chỗ trống lớn (`node tools/mockup-vs-web.mjs <dir>`, SIZES=1920x1080).
- File: [bảng lệch](../docs/reviews/2026-12-08-mockup-web/index.md), [tools/mockup-vs-web.mjs](../tools/mockup-vs-web.mjs). Dev server 3002 có lúc giữ code cũ → `docker restart exam-prep-web-web-1`.

### Input
Owner 2026-12-08: "web và mock up khác nhau quá nhiều, về cả hành vi và màu, giao diện. phải fix cả mock up và giao diện cho giống nhau". Ảnh owner: mockup `#/redesign/practice` (sidebar còn "Tôi", ô Luyện tập 4 cột, Gia sư AI là khung bên phải) khác bản web.
Kèm theo, cùng ngày: "kiểm tra lại toàn bộ giao diện và cách bố cục, trống quá nhiều" (màn học Phát âm ở 1920 px).

### Output
- Mỗi màn web có đúng 1 màn mockup tương ứng, và hai bên giống nhau về bố cục, màu, chữ, hành vi (bấm gì → đi đâu, trạng thái rỗng/lỗi/tải).
- Mockup chỉ còn **1 bản hiện hành** cho mỗi màn. Bản cũ (redesign/road/road7 chồng lên nhau) gom vào mục "Lưu trữ" hoặc xoá, để không ai so nhầm.
- Có công cụ chụp **mockup ↔ web cạnh nhau** (1440 + 390) chạy lại được, ra bảng lệch theo màn.

### Context
- Màu gốc (biến CSS) mockup `demo/css/base.css` và web `apps/web/src/app/globals.css` **đã trùng nhau** (đo 2026-12-08). Lệch nằm ở từng màn/thành phần.
- Mockup: 19 nhóm, 533 trạng thái (`js/screens/*.js`). Công cụ có sẵn: `tools/mockup-shots.mjs`, `tools/ui-ux-pass.mjs`.
- Bên nào đúng khi lệch (owner ok 2026-12-08): (1) quyết định mới nhất của owner thắng (vd. "Tôi" chỉ ở chân sidebar, 2026-12-08); (2) **hành vi** theo web (đã chạy thật, có test); (3) **giao diện/màu/bố cục** theo mockup, trừ chỗ mockup để trống nhiều hoặc trái (1). Mỗi lần chọn ghi 1 dòng lý do trong bảng lệch.

- Gia sư AI: khung bên phải như mockup (owner 2026-12-08); nội dung trang co lại, không bị che.

- Owner 2026-12-08 (giữa chừng): **"chỉ cần sửa code web"** → từ đây không sửa mockup nữa; chỉ sửa web cho đúng bố cục/màu/hành vi, bớt trống.

### Plan
- [x] Màn học: bố cục chung (rộng 920 px, canh giữa dọc ≥ 1440) cho Phát âm, Chính tả, Ngữ pháp, Ôn từ, Bài học, Thi vượt → `components/take/stage.ts`, commit `f7f0d5dd`.
- [x] Ghép cặp: mockup dùng cùng đường dẫn với web (`#/ielts/...`), nên route web = hash mockup.
- [~] Công cụ [mockup-vs-web.mjs](../tools/mockup-vs-web.mjs) + [bảng lệch](../docs/reviews/2026-12-08-mockup-web/index.md): 30 cặp 1440 đã chụp, 10 màn đã ghi lệch + luật chọn. CÒN: 20 màn chưa so + cỡ 390.
- [~] Sửa phần dùng chung trước. Đã: mockup bỏ "Tôi" ở menu bên + chân thanh bên như web + bỏ nút nổi; web thêm chip IELTS; Gia sư AI = khung bên phải 420 px ở cả hai, nội dung co lại (web `tutor-panel.tsx`, nút ở chân thanh bên, nhớ mở/đóng). ✅ S5 độ rộng (Luyện tập, Tôi).
- [ ] Sửa từng nhóm màn theo bảng: Hôm nay · Lộ trình · Luyện tập (Từ vựng, Ngữ pháp, Chính tả, Shadowing, Phát âm, Đề thi, Nhận xét, Nhật ký lỗi, Bài mẫu) · Tôi (Tổng quan, Thống kê, Thông báo, Tài khoản, Cài đặt, Hướng dẫn) · màn học. Mỗi nhóm: sửa mockup + code, chụp lại, commit. Đã: Luyện tập, Tôi, Hôm nay, Lộ trình. Hôm nay (web): cột chính rộng hết (bỏ 880 px) + khối "Sắp tới" 3 bước kế (`core/road/upcoming.ts`, `day-upcoming.tsx`) theo góp ý owner "vẫn trống".
- [ ] Gom bản mockup cũ vào "Lưu trữ"; cập nhật `docs/specs/design/README.md`.
- [ ] Toàn bộ test + quét 390/768/1440/1920 × sáng/tối; release theo `docs/release.md`.

### Kết quả
- (đang làm)
