# Cấu trúc gọn: 1 "Hôm nay", 4 tab, 1 bản đồ (Bước 2 sprint Học vượt)

Trạng thái: ⏳ trong hàng đợi (Q35b)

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
- [ ] Core: một hàm "việc hôm nay" (≤ 3 việc của bước hiện tại) dùng chung cho Hôm nay, Tổng quan, thông báo, thẻ cột phải + test.
- [ ] Code điều hướng 4 tab + chuyển hướng trang cũ + e2e không 404.
- [ ] Code Hôm nay, thanh trên, bản đồ gộp Phát âm, danh sách tuần gọn theo mockup; sửa 6 lỗi trên, đánh ✅ trong bảng lỗi.
- [ ] Toàn bộ test + quét giao diện 390/768/1440 × sáng/tối; ghi Kết quả.

### Kết quả
- Mockup xong: [structure.js](../docs/specs/design/demo/js/screens/structure.js), spec cuối [road.md](../docs/specs/design/screens/road.md) mục Q35b, ảnh `screenshots/structure-*` (4 cỡ × sáng/tối). Quyết định tự đặt: ✨ chỉ nổi ở ≥ 1024, dưới đó là nút trên thanh trên; Tổng quan + Thống kê + Thông báo nằm trong tab Tôi.
- (còn lại: xem các bước chưa tick)
