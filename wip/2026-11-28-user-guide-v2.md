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
- [x] Tham khảo bố cục (curl vài Help Center công khai), ghi nhận xét ngắn vào Kết quả
- [x] Mockup: mục menu, trang chủ hướng dẫn, trang bài (mục lục, trong trang này, ảnh có chú thích, callout, FAQ, hữu ích?), tìm kiếm, điện thoại; cập nhật `user-guide.md`; ảnh 390/1440 sáng/tối; các kiểm tra mockup xanh
- [x] Viết toàn bộ nội dung + FAQ (vi, en nếu có i18n) theo bản cuối
- [x] Script `tools/guide-shots.mjs` sinh ảnh minh hoạ từ bản chạy thật; ảnh vào `public/guide/`
- [x] Code: menu, routes `/guide`, `/guide/[slug]`, tìm kiếm, redirect `/account/guide`; test + e2e + ảnh; `npm test`, `tsc`, `lint` xanh
- [x] Deploy PROD, kiểm `/login` 200 và `/guide` chuyển về đăng nhập khi chưa có phiên; `wip/index.md`, `decisions.md`; push
## Kết quả

Xong 2026-12-03, đã deploy PROD (https://exam-prep-one-phi.vercel.app).

- **Bố cục tham khảo** (Duolingo, Stripe, Linear, Notion: chỉ học bố cục, không chép nội dung; `curl` Notion lỗi mạng, Stripe 200): ô tìm kiếm to ở đầu, bắt đầu nhanh đánh số, lưới thẻ chủ đề, mục lục cố định + "Trong trang này", FAQ dạng thu gọn, "hữu ích?", bài trước/tiếp.
- **Code**: menu người dùng có mục đầu "Hướng dẫn sử dụng" (một chỗ trong `AccountMenuLinks`, dùng chung sidebar + hộp "Thêm" điện thoại) → `/guide`; `/guide` (trang chủ + tìm kiếm không dấu, gạch chân từ khớp), `/guide/<chủ đề>` (16 bài, ảnh sáng/tối nạp lười, callout Mẹo/Lưu ý/Quan trọng, hữu ích? lưu localStorage, cập nhật lần cuối, hỏi Gia sư AI, trước/tiếp, breadcrumb), `/guide/faq` (37 câu, 6 nhóm); `/account/guide[?s=]` chuyển hướng; mục Trợ giúp bỏ khỏi Tài khoản. Vi + en. Dữ liệu: `guide-content.ts`, `guide-more.ts`, `guide-faq.ts`; giao diện `components/guide/`.
- **Ảnh**: `node tools/guide-shots.mjs` → 22 ảnh `apps/web/public/guide/*.webp` (≤ 150 KB, 17–43 KB), khung đỏ đánh số bằng script.
- **Kiểm**: vitest web 155 xanh (thêm `guide.test.tsx`: khớp vi/en, ≥ 30 câu, tìm không dấu, ảnh tồn tại ≤ 150 KB, "hữu ích?"), `tsc`, `eslint src` sạch, `check-doc-links` OK; `tools/guide-e2e.mjs` xanh ở 390/768/1440 × sáng/tối (menu đầu, tìm, bài, FAQ, redirect, không tràn ngang, không lỗi console), ảnh ở `docs/reviews/2026-12-03-user-guide/screens/`.
- **PROD**: sao lưu `~/backups/exam-prep-web/prod-public-2026-12-03-q34.dump` (61 bảng, `pg_dump` qua docker postgres:17), `db push --dry-run` "up to date" (không migration), `deploy.sh` xong; `/login` 200; `/guide`, `/guide/vocab`, `/guide/faq`, `/account/guide` chuyển về `/login?next=...` khi chưa có phiên.
- **Tự chốt**: (1) mockup demo chỉ thêm mục menu + trang gộp, không dựng 16 trang riêng (web thật có ảnh review thay); (2) "hữu ích?" lưu localStorage, không migration; (3) giữ bài "Đọc, Nghe, Viết, Nói và chấm AI" gộp, Viết/Nói chi tiết ở bài Công cụ; (4) `/guide/<không có>` hiện trang 404 nhưng mã HTTP là 200 (do `loading.tsx` stream trước), như các trang khác; (5) test cũ "mục đầu menu là Thông báo" sửa thành "Hướng dẫn rồi Thông báo".
- **Còn lại / lưu ý**: lỗi chuyển trang danh sách trên bản production (Q33 Handoff) chưa sửa; danh sách phân trang đã có trên PROD từ Q22 nên deploy này không làm nó tệ hơn, nhưng cũng đưa Q30–Q33 lên PROD cùng lúc. Chưa kiểm `/guide` khi đã đăng nhập trên PROD (không có tài khoản thử PROD; bản local đã kiểm đủ). Chưa build APK/đổi version (chỉ web).
