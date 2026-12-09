# Mockup ↔ web giống nhau (hành vi, màu, giao diện)

Trạng thái: 🔄 đang làm (owner ok 2026-12-08)

## Handoff (2026-12-08, 22:30)
- Web xong hết các bước sửa. Còn: dựng APK v0.4.0 (build 4) → tag + GitHub Release → `app_config` (xem bước cuối).
- Web PROD đã deploy từ worktree `.worktrees/deploy-v040` ở commit `6117a105`; migration `20261208100001_oauth_signup_consent.sql` đã lên PROD (sao lưu trước: `~/backups/exam-prep-web/prod-public-2026-12-08-v040.dump`).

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
- [x] Sửa từng nhóm màn theo bảng: Hôm nay · Lộ trình · Luyện tập (Từ vựng, Ngữ pháp, Chính tả, Shadowing, Phát âm, Đề thi, Nhận xét, Nhật ký lỗi, Bài mẫu) · Tôi (Tổng quan, Thống kê, Thông báo, Tài khoản, Cài đặt, Hướng dẫn) · màn học. Mỗi nhóm: sửa mockup + code, chụp lại, commit. Đã: Luyện tập, Tôi, Hôm nay, Lộ trình. Hôm nay (web): cột chính rộng hết (bỏ 880 px) + khối "Sắp tới" 3 bước kế (`core/road/upcoming.ts`, `day-upcoming.tsx`) theo góp ý owner "vẫn trống". Thêm: Ngữ pháp nhóm cấp gấp/mở + thanh tiến độ; Chế độ thi đã có thẻ làm dở; quét 1920: Tốc độ học 3 cột, Tài khoản 2 cột (Tuần, Tôi giữ 1 cột: danh sách dài / owner duyệt).
- [-] Gom bản mockup cũ vào "Lưu trữ": bỏ, owner "chỉ sửa code web".
- [ ] Toàn bộ test + quét 1920; release v0.4.0 theo `docs/release.md`. → test xanh (ws.int đỏ do hết 80 lượt AI/ngày ở DB local, chạy lại với `AI_DAILY_LIMIT=100000` xanh); sửa nhãn mobile cho mục mới (339c8e02); migration + web PROD xong (`/login` 200); APK đang dựng.

### Kết quả
- (đang làm)
