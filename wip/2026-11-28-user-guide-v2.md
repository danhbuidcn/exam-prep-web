# Hướng dẫn sử dụng v2: trang riêng, nội dung đầy đủ, ảnh minh hoạ, câu hỏi thường gặp

Nhánh: main.
Phụ thuộc: Q33 (chạy khi sản phẩm đã hoàn thiện, để ảnh chụp đúng bản cuối)

### Input
Owner (2026-11-28, kèm ảnh menu người dùng ở chân sidebar): "Hướng dẫn sử dụng đặt trên item Thông báo trong ảnh và mở trang mới. Nội dung đầy đủ, có thể kèm ảnh khi sản phẩm hoàn thiện, hoặc một số câu hỏi. Tham khảo một số trang web nổi tiếng để học hỏi format trang hướng dẫn."

### Output
- **Vị trí:** mục "Hướng dẫn sử dụng" nằm ĐẦU menu người dùng (trên "Thông báo", trước Tài khoản/Cài đặt/Đăng xuất), cả sidebar desktop lẫn menu điện thoại; bấm mở **trang mới** `/guide` (không còn nằm trong Tài khoản). `/account/guide` chuyển hướng sang `/guide`.
- **Cấu trúc** (học theo Help Center của Duolingo, Notion, Stripe Docs, Linear: tất cả đều có):
  - Trang chủ hướng dẫn: ô tìm kiếm to ở đầu; "Bắt đầu nhanh" 4–5 bước đánh số; lưới thẻ chủ đề có icon + mô tả 1 dòng; mục "Câu hỏi hay gặp" nổi bật.
  - Mục lục cố định bên trái (desktop) / thu gọn thành danh sách ở điện thoại; mỗi chủ đề là 1 trang `/guide/<slug>` có "Trong trang này" bên phải, tiêu đề neo (#), liên kết "Trước / Tiếp" cuối trang, đường dẫn breadcrumb.
  - Trong bài: các bước đánh số kèm ảnh chụp thật có chú thích; khối "Mẹo" / "Lưu ý" / "Quan trọng" tách màu; bảng phím tắt; từ khoá in đậm; 1 ý một đoạn.
  - FAQ dạng thu gọn (accordion) theo nhóm; cuối mỗi bài "Bài này có hữu ích không? 👍 👎" (lưu local hoặc bảng nhỏ), "Cập nhật lần cuối", liên kết "Cần giúp thêm? Hỏi Gia sư AI".
  - Tìm kiếm chạy phía client trên toàn bộ nội dung (tiêu đề + nội dung + FAQ), gạch chân từ khớp, không kết quả thì gợi ý.
- **Nội dung đầy đủ** (tiếng Việt đơn giản; có bản tiếng Anh nếu app có i18n): Bắt đầu (đăng ký, khảo sát, band mục tiêu, phút/ngày), Hôm nay và Lộ trình 0→7.0, Đường học theo tầng, Từ vựng (nhóm, gốc từ, ôn lại, SRS), Ngữ pháp, Chính tả, Phát âm (IPA, 8 chặng, chữ ↔ âm), Đọc, Nghe, Viết (chấm AI, đọc phản hồi), Nói (ghi âm, chấm), Đề thi thử, Công cụ (chấm bài dán vào, bài mẫu), Shadowing (audio riêng), Nhật ký lỗi, Gia sư AI, Thống kê, XP/chuỗi ngày/cấp, Thông báo, Cài đặt và Tài khoản (đổi mật khẩu, xoá dữ liệu), Mẹo học hiệu quả theo band. Phải khớp từng tính năng thật trong bản cuối: không hứa cái chưa có.
- **Ảnh minh hoạ:** chụp tự động từ bản chạy thật (stack Docker local, tài khoản test, dữ liệu mẫu) bằng 1 script chạy lại được `tools/guide-shots.mjs`, lưu `apps/web/public/guide/*.webp` (nén, ≤ 150 KB/ảnh), sáng + tối theo chủ đề, có `alt`; nạp lười. Thêm ảnh chú thích (khung đỏ/số) bằng script, không sửa tay.
- **Câu hỏi hay gặp:** ≥ 30 câu theo nhóm (Tài khoản và đăng nhập, Học và tiến độ, Chấm AI và giới hạn lượt, Âm thanh và micro, Lỗi thường gặp, Quyền riêng tư).

### Context
- Hiện có: trang `/account/guide`, nội dung `apps/web/src/lib/guide-content.ts`, mockup `docs/specs/design/screens/user-guide.md` (Q17/Q18). Menu người dùng: `apps/web/src/components/shell/sidebar-footer.tsx` (mục Thông báo/Tài khoản/Cài đặt/Đăng xuất) và menu điện thoại tương ứng.
- Worker không có công cụ tìm web; có thể `curl` xem vài trang Help Center công khai để tham khảo cấu trúc, nhưng KHÔNG sao chép nội dung hay hình, chỉ học bố cục. Quy trình: plan → mockup → code.
- Nội dung nằm trong dữ liệu có cấu trúc (mảng bài viết: slug, tiêu đề, mô tả, các khối), render bằng component; không nhúng HTML dài vào JSX. Bài ngắn gọn, không chữ kỹ thuật.
- Được deploy PROD (owner đã cho phép); không migration trừ khi lưu "hữu ích" vào DB (ưu tiên không lưu hoặc localStorage để khỏi migration).

### Plan
- [ ] Tham khảo bố cục (curl vài Help Center công khai), ghi nhận xét ngắn vào Kết quả
- [ ] Mockup: mục menu, trang chủ hướng dẫn, trang bài (mục lục, trong trang này, ảnh có chú thích, callout, FAQ, hữu ích?), tìm kiếm, điện thoại; cập nhật `user-guide.md`; ảnh 390/1440 sáng/tối; các kiểm tra mockup xanh
- [ ] Viết toàn bộ nội dung + FAQ (vi, en nếu có i18n) theo bản cuối
- [ ] Script `tools/guide-shots.mjs` sinh ảnh minh hoạ từ bản chạy thật; ảnh vào `public/guide/`
- [ ] Code: menu, routes `/guide`, `/guide/[slug]`, tìm kiếm, redirect `/account/guide`; test + e2e + ảnh; `npm test`, `tsc`, `lint` xanh
- [ ] Deploy PROD, kiểm `/login` 200 và `/guide` chuyển về đăng nhập khi chưa có phiên; `wip/index.md`, `decisions.md`; push
## Kết quả
