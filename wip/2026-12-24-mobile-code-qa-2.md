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
- [ ] Cài đặt: chia tab Học tập / AI / Quản trị theo mockup (dùng thành phần tab đang có)
- [ ] Từ vựng, Thống kê, Thông báo: chỉnh bố cục đầu trang theo mockup
- [ ] `npm run check` + tsc + test liên quan xanh; ghi kết quả

### Kết quả

## Mục: Kiểm luồng
Vai: qa
Phụ thuộc cứng: Sửa lệch
- [ ] Ở 390×844, đăng nhập local: làm 1 bài tới cuối; Hằng ngày phân trang (không thừa khoảng trống dưới)
- [ ] Thông báo đánh dấu đã đọc (1 dòng + tất cả); Thống kê đổi khoảng thời gian
- [ ] Chụp Hôm nay (cuộn tới đáy) + Gia sư AI: không còn thanh trên, "Tuần này", khoảng trống thừa, nút loa. Cài đặt: 3 tab, tài khoản thường không thấy Quản trị; so lại 4 màn đã sửa với mockup
- [ ] Ghi đạt/chưa đạt từng luồng + ảnh vào `docs/reviews/2026-12-24-mobile-code/`
- [ ] `docker compose down`, tắt web

### Kết quả

### MR
