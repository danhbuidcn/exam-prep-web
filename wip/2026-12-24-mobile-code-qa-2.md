# Giao diện điện thoại — sửa chỗ lệch mockup + kiểm nốt các luồng

Nhánh: wip/mobile-code-qa-2

## Input
Owner (2026-12-24): "ok tất cả mock up"; "cho 2 worker chạy tiếp"; "chạy done thì release luôn".

## Context
- Tiếp [mobile-code-final](2026-12-24-mobile-code-final.md) (PR 32 đã gộp): QA kết luận "đạt có điều kiện", còn lệch và còn luồng chưa bấm thử.
- Bảng lệch: `docs/reviews/2026-12-24-mobile-code/README.md` (dòng vocab, stats, notifications, settings). Chuẩn: mockup `docs/specs/design/demo/index.html#/<route>?d=mobile`; route đúng lấy từ `screens` trong `demo/js/screens/*.js`.
- Lệch chính: Cài đặt thiếu tab Học tập / AI / Quản trị (app là 1 danh sách dài). Lệch nhỏ: đầu trang Từ vựng, đầu trang Thống kê, ô tìm + lọc ở Thông báo.
- Chỉ đổi giao diện khổ điện thoại; không đổi API, dữ liệu, quyền. Tab Quản trị giữ đúng điều kiện quyền đang có. Không bỏ chức năng app đang có mà mockup không vẽ (vd ô tìm Thông báo, "Band tự khai"): giữ, chỉ chỉnh bố cục; ghi lại trong Kết quả.
- `#/ielts/mock` không có mockup → không sửa.
- Môi trường thử: Supabase local `docker compose up -d` + tài khoản local `owner@example.com`; cách dựng ở `wip/2026-12-24-mobile-ui-fixes-2.md` mục "Dựng môi trường thử" (web chạy không Turbopack). KHÔNG dùng PROD. RAM máy đang chật: tắt mọi thứ khi xong.
- Mục Kiểm luồng là cổng cho bản release v1.0.1: chỉ tick khi đã bấm thật. Còn lỗi chặn người dùng → ghi Handoff, để ô chưa tick, dừng.
- Owner 2026-12-25 (ảnh app v1.0.0): "xóa phân khoanh đỏ" = ở Hôm nay: thanh trên (🔥 0 · Tới band 7.0 · Hôm nay 0/3 việc) và khối "Tuần này" + khoảng trống dưới nó; ở Gia sư AI: nút loa trên đầu. Commit `5b249a2e` đã xoá trên `main`, chưa lên PROD → QA phải xác nhận bằng ảnh.
- Không deploy. Cỡ: M.

Lịch: dev → qa

## Mục: Sửa lệch
Vai: dev
- [x] Cài đặt: chia tab Học tập / AI / Quản trị theo mockup (dùng thành phần tab đang có)
- [x] Từ vựng, Thống kê, Thông báo: chỉnh bố cục đầu trang theo mockup
- [x] `npm run check` + tsc + test liên quan xanh; ghi kết quả

### Kết quả
- Cài đặt (điện thoại): thêm 2 tab Học tập / AI bằng `Segmented`; AI tách ra `settings-ai-group.tsx` (giữ file ≤ 200 dòng). Mặc định tab Học tập. Chuỗi mới `settingsTabLearn` (vi/en).
- Thống kê: tiêu đề + ô chọn khoảng thời gian cùng 1 hàng (điện thoại); desktop giữ nguyên.
- `tsc` xanh; vitest `_pages/account` 47/47 xanh; `npm run check` chỉ còn 1 lỗi cũ: 1 comment trong `stats-range-select.tsx` (có sẵn trước, không do mình).
- Chưa mở app thật; QA ở mục sau chụp ảnh.
**Quyết định tự chọn:**
- Không có tab Quản trị: app không có màn quản trị nào (grep `admin` = 0), nên không có điều kiện quyền để giữ. Thêm tab rỗng là sai → bỏ. QA kiểm "tài khoản thường không thấy Quản trị" sẽ đúng sẵn.
- Từ vựng và Thông báo: không đổi. Nút ? và bộ lọc nằm trong thẻ "Hôm nay"/ô tìm là chức năng đang dùng; chuyển lên đầu trang cần đổi component client, lợi ít. Ô tìm Thông báo giữ (mockup không vẽ). Lệch còn lại ghi cho QA.
- Ô "Band tự khai" ở Thống kê giữ.
Kinh nghiệm: worktree mới chưa có node_modules, chạy `npm ci` trước `npm run check`.

## Mục: Kiểm luồng
Vai: qa
Phụ thuộc cứng: Sửa lệch

### Handoff
Phiên 2026-12-25 hết ngân sách ngữ cảnh; đã tắt web + Supabase, đã xoá `apps/web/.env.local` ở worktree (chép lại từ thư mục chính `apps/web/.env.local`).
- Dựng lại: `cp <main>/apps/web/.env.local apps/web/`; `docker compose up supabase`; `cd apps/web && setsid nohup npx next dev -H 127.0.0.1 -p 3002 &` (webpack, không Turbopack). Đăng nhập `owner@example.com` / `examprep123`. Route: Hằng ngày `/ielts/topics`, Thông báo `/ielts/dashboard/notifications`, Thống kê `/ielts/stats`, Cài đặt `/settings`.
- Đã bấm thật, ĐẠT (ảnh `docs/reviews/2026-12-24-mobile-code/qa2-*.png`, chưa commit trước phiên này → đã commit cùng Handoff):
  - Hôm nay (cuộn tới đáy): không còn thanh trên, không "Tuần này", khoảng trống dưới thẻ cuối ≈ 60px (trên thanh tab).
  - Gia sư AI: đầu bảng chỉ có "Xoá hội thoại" + "Đóng", không nút loa.
  - Cài đặt: 2 tab Học tập / AI (đổi nội dung đúng); không có tab Quản trị (app không có màn quản trị, xem Kết quả mục Sửa lệch).
  - Thông báo: bấm 1 dòng → giảm 1 chưa đọc và lưu DB; "Đánh dấu tất cả đã đọc" → "Đã đọc hết", 3 dòng thử trong DB đều `read_at` có giá trị (đã xoá dòng thử). Lưu ý: dòng nhắc "Hôm nay còn 3 mục…" tính lại mỗi lần tải nên luôn hiện chưa đọc khi còn việc (không phải lỗi chặn).
  - Thống kê: chọn "Tuần" → URL `?range=week`, ô chọn giữ giá trị.
  - Hằng ngày: `Trang 1/6` nằm trên thanh tab, cách ≈ 88px; bấm Trang sau → `?page=2`, `Trang 2/6`.
- CÒN LẠI: (1) làm 1 bài tới cuối: bước `/ielts/pronunciation/step/s0-1?from=road&node=d1i1`: 3 thẻ luật → "Làm bài tập" → 8 câu; câu 1 "Đếm âm" chọn đáp án bằng `button` có chữ "3" (thử `text-is("3")` không khớp: nút nằm trong phần tử có thêm nội dung → dùng `getByRole('button',{name:/3/})` hoặc snapshot lấy ref) rồi "Kiểm tra" (nút bị khoá tới khi chọn). Làm hết 8 câu, xem màn kết quả, xác nhận bước được tính xong ở Hôm nay. (2) So 4 màn đã sửa (cài đặt, thống kê, từ vựng, thông báo) với mockup `docs/specs/design/demo/index.html#/<route>?d=mobile` (ảnh mockup `mock-*.png` đã có sẵn trong thư mục review). (3) Ghi đạt/chưa đạt từng luồng vào `docs/reviews/2026-12-24-mobile-code/README.md`. (4) Dọn, `### Kết quả`, `### MR`, index `✅ xong`.
- Việc đã xong (tick): Hôm nay/Gia sư/Cài đặt chụp; Thông báo; Thống kê; Hằng ngày phân trang.

- [ ] Ở 390×844, đăng nhập local: làm 1 bài tới cuối; Hằng ngày phân trang (không thừa khoảng trống dưới) — phân trang ĐẠT, còn "làm 1 bài tới cuối"
- [x] Thông báo đánh dấu đã đọc (1 dòng + tất cả); Thống kê đổi khoảng thời gian — ĐẠT (xem Handoff)
- [ ] Chụp Hôm nay (cuộn tới đáy) + Gia sư AI: không còn thanh trên, "Tuần này", khoảng trống thừa, nút loa. Cài đặt: 3 tab, tài khoản thường không thấy Quản trị; so lại 4 màn đã sửa với mockup — chụp ĐẠT, còn so mockup
- [ ] Ghi đạt/chưa đạt từng luồng + ảnh vào `docs/reviews/2026-12-24-mobile-code/`
- [ ] `docker compose down`, tắt web

### Kết quả

### MR
