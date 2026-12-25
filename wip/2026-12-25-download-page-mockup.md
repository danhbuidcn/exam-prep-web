# Bản mẫu trang tải app trên github.io

Nhánh: wip/download-page-mockup

## Input
Owner (2026-12-25): "tại trang github io phục vụ việc tải => trang web tạm thời dừng phát triển. trang github io này sẽ mặc định lấy tag release mới nhất để download".

## Context
- Trang thật sau này: `https://danhbuidcn.github.io/exam-prep-download/`, 1 file `index.html` tĩnh trong kho công khai `exam-prep-download` (kho do plan `2026-12-25-public-apk-repo.md` tạo). Plan NÀY CHỈ LÀM MẪU để owner duyệt: không đăng trang, không bật GitHub Pages, không đụng kho đó, không sửa code app.
- Nội dung tối thiểu: tên + logo app có sẵn trong repo (không vẽ mới); 1 câu báo phiên bản web tạm dừng phát triển, hãy dùng app Android; 1 nút tải lớn; dòng số phiên bản mới nhất; 3 bước cài ngắn. Không link kho code, không trang danh sách release, không email, tên người.
- Nút: `https://github.com/danhbuidcn/exam-prep-download/releases/latest/download/exam-prep.apk`. Số phiên bản: đọc release mới nhất qua API công khai của GitHub lúc mở trang; lỗi → ẩn dòng đó, nút vẫn chạy.
- Màu, chữ, bo góc theo design token của app (`apps/web`). Tham khảo bố cục https://danhbuidcn.github.io/social_housing_site/ . Khổ điện thoại trước, máy tính sau; sáng + tối; nút ≥ 44px; không font, script ngoài.
- Không mở máy ảo. Cỡ: S.

Lịch: designer

## Mục: Mẫu
Vai: designer
- [ ] `docs/reviews/2026-12-25-download-page/index.html` (đúng file sẽ đăng nếu duyệt) + ảnh điện thoại 390px sáng/tối, máy tính 1280px
- [ ] Liệt kê nguyên văn mọi câu chữ trên trang trong Kết quả để owner duyệt

### Kết quả

### MR
