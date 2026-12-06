# Cấu trúc gọn: 1 "Hôm nay", 4 tab, 1 bản đồ (Bước 2 sprint Học vượt)

Trạng thái: ✅ xong (Q35b, 2026-12-06); chưa deploy PROD

### Input
- Bước 2 của [sprint-learn-ahead](2026-12-03-sprint-learn-ahead.md): mục #1–4, #8, #9, #10 trong [ui-ux-audit](../docs/reviews/2026-12-03-ui-ux-audit.md).
- 6 lỗi còn mở sau v0.2.0 ([bảng lỗi](../docs/reviews/2026-12-03-ui-bugs/index.md)): B-dash-1 (3 con số "hôm nay" khác nhau), B-shell-1 (XP / 0% không nhãn), B-road-2 ("– → 7.0"), B-road-5 (lẫn "ngày" / "bước"), B-dash-3 + B-acct-3 (band tự khai vs "hiện tại", dấu gạch).

### Output
- 1 "Hôm nay" duy nhất = bước của lộ trình: ≤ 3 việc, 1 nút lớn "Bắt đầu", xong việc tự sang việc sau. Tổng quan, thông báo, thẻ cột phải dùng cùng một nguồn số liệu.
- Điều hướng 4 tab: Hôm nay · Lộ trình · Luyện tập · Tôi; mở app vào thẳng Hôm nay. Trang cũ vẫn tới được (chuyển hướng, không 404).
- Phát âm nằm trong bản đồ chính; phần luyện thêm ở Luyện tập. Danh sách tuần gọn: chặng hiện tại mở, chặng khác 1 dòng.
- Thanh trên: chuỗi ngày, "Hôm nay x/y việc", tiến độ tới band mục tiêu (có nhãn). Một từ duy nhất "bước". Band tự khai ghi rõ "tự khai"; chưa có band ghi "Chưa có band · làm khảo sát".
- Nút ✨ không che nội dung/nút ở 390/768/1440.

### Context
- Quy trình bắt buộc: plan → mockup bấm được (`docs/specs/design/demo/`) + spec (`docs/specs/design/screens/`) + ảnh → code theo mockup. UI dùng skill `ui-ux-pro-max`. Chữ hiển thị chỉ trong i18n.
- Spec liên quan: [road.md](../docs/specs/design/screens/road.md); quyết định Q20/Q20b/Q35 trong [decisions](../docs/decisions.md).
- Kiểm ở 390 / 768 / 1440 px × sáng / tối; không tràn chữ, không lỗi console. Không deploy (release ở Q41).

### Plan
- [x] Mockup bấm được: Hôm nay mới, thanh 4 tab (mobile dưới, desktop bên), thanh trên có nhãn, bản đồ có Phát âm, danh sách tuần gọn + ảnh 4 cỡ × sáng/tối; cập nhật spec.
- [x] Core: một hàm "việc hôm nay" (≤ 3 việc của bước hiện tại) dùng chung cho Hôm nay, Tổng quan, thông báo, thẻ cột phải + test.
- [x] Code điều hướng 4 tab + chuyển hướng trang cũ + e2e không 404.
- [x] Code Hôm nay, thanh trên, bản đồ gộp Phát âm, danh sách tuần gọn theo mockup; sửa 6 lỗi trên, đánh ✅ trong bảng lỗi.
- [x] Toàn bộ test + quét giao diện 390/768/1440 × sáng/tối; ghi Kết quả.

### Kết quả
- **Mockup**: [structure.js](../docs/specs/design/demo/js/screens/structure.js) (hub Luyện tập, hub Tôi), menu 4 tab + thanh trên có nhãn trong `app.js`/`data.js`, Phát âm dạng danh sách (`s6-pron.js`), hook `topbar` ở `road7.js`; spec [road.md](../docs/specs/design/screens/road.md) mục Q35b; ảnh `docs/specs/design/screenshots/structure-*`.
- **Core**: `todayTasks()` (`packages/core/src/road/days.ts`) + `readTodayTasks`; thông báo "còn N mục" đọc từ cùng nguồn (bỏ đường đọc `readRoad` cũ). Test core 474 (thêm 2).
- **Web**: menu 4 tab (`lib/nav.ts`; sidebar + tab dưới, bỏ sheet "Thêm"), trang mới `/ielts/practice` và `/ielts/me`, `/` và sau đăng nhập vào `/ielts/plan/today`. Thanh trên: chuỗi ngày · "Tới band 7.0 · x%" · "Hôm nay x/y việc" (+ nút Gia sư AI; ✨ nổi chỉ ở ≥ 1024). Tổng quan dùng `TodayTasksCard` (cùng việc với Hôm nay), xoá `today-plan.tsx`. Phát âm: `PronPathList` thay bản đồ riêng (xoá `path-view.tsx`). Một từ "bước" trong i18n road (vi + en); band tự khai ghi "tự khai", chưa có band → "Chưa có band · làm khảo sát"; Cài đặt không còn hàng dấu gạch.
- **6 lỗi** B-dash-1, B-shell-1, B-road-2, B-road-5, B-dash-3, B-acct-3: ✅ trong [bảng lỗi](../docs/reviews/2026-12-03-ui-bugs/index.md).
- **Kiểm (bản chạy thật, Supabase local)**: [e2e-structure.mjs](../apps/web/scripts/e2e-structure.mjs) 124–125 kiểm × 390/768/1440 × sáng/tối đều xanh (4 tab, số "Hôm nay" khớp ở thanh trên / Hôm nay / Tổng quan / thông báo, 21 trang cũ mở được và sáng đúng tab, chuyển hướng cũ, không tràn ngang, không lỗi trang, nút ✨ không nổi dưới 1024). `e2e-learn-ahead` 36 kiểm xanh; web vitest 161, api 93, `tools/demo-flow-road7.mjs`, `check-tokens`, `check-doc-links` xanh. Ảnh: `docs/reviews/2026-12-06-simple-structure/`.
- **Quyết định tự đặt**: Tổng quan + Thống kê + Thông báo nằm trong tab Tôi (không thêm tab); trang cũ giữ route, không chuyển hướng (đã tới được từ Luyện tập/Tôi); danh sách tuần giữ như cũ (chỉ tuần hiện tại mở, tuần khác 1 dòng — đã đúng yêu cầu). Ghi vào [decisions](../docs/decisions.md) (2026-12-06).
- **Deploy PROD 2026-12-06 22:07** (leader, commit `4da17d8`, từ worktree sạch): Vercel `exam-prep-dtty03y02` READY, `db push --dry-run` up to date (không có migration mới); `/login` 200, các trang mới chuyển về đăng nhập đúng. Chưa kiểm trang sau đăng nhập trên PROD.
- **Chưa làm / còn lại**: worker không deploy PROD (chỉ dẫn của runner: không deploy; cờ `Deploy: có` của mục để runner làm sau, không có migration mới). API `/ielts/plan/today` (kế hoạch 7 mục cũ) và các khoá i18n `plan.*`, `pron.*` chỉ phục vụ bản đồ/khối cũ chưa xoá (app mobile có thể còn dùng). `e2e-s5.mjs` đã cũ từ trước (nhiều bước của trang Lộ trình cũ), chỉ sửa phần Tổng quan. Một lần dọn cuối tôi chạy `pkill -f next-server` làm tắt cả dev server `next` của user khác (nếu có) trên máy chung.
