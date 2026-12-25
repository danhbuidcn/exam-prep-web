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
- [x] `docs/reviews/2026-12-25-download-page/index.html` (đúng file sẽ đăng nếu duyệt) + ảnh điện thoại 390px sáng/tối, máy tính 1280px
- [x] Liệt kê nguyên văn mọi câu chữ trên trang trong Kết quả để owner duyệt

### Kết quả
Owner duyệt: chưa. Đây chỉ là mẫu trên trang duyệt, chưa đăng, chưa bật GitHub Pages, chưa sửa app.

Files: [index.html](../docs/reviews/2026-12-25-download-page/index.html) (1 file, logo nhúng sẵn, không font/script ngoài), ảnh [phone-light](../docs/reviews/2026-12-25-download-page/phone-light.png) · [phone-dark](../docs/reviews/2026-12-25-download-page/phone-dark.png) (390px) · [desktop-light](../docs/reviews/2026-12-25-download-page/desktop-light.png) (1280px).

Nguyên văn mọi chữ trên trang:
- Tab trình duyệt: `Exam Prep – Tải app Android`
- Tiêu đề: `Exam Prep` (logo alt: `Logo Exam Prep`)
- Câu báo: `Bản web đã tạm dừng phát triển. Hãy dùng app Android.`
- Nút: `Tải app Android (.apk)` → `https://github.com/danhbuidcn/exam-prep-download/releases/latest/download/exam-prep.apk`
- Dòng phiên bản (chỉ hiện khi đọc được API): `Phiên bản mới nhất: <tag>`, ví dụ `Phiên bản mới nhất: v1.2.3`
- Khung 3 bước: `Cài đặt trong 3 bước` / `Bấm nút tải, chờ file .apk tải xong.` / `Mở file vừa tải. Nếu máy hỏi, cho phép cài app từ nguồn này.` / `Bấm Cài đặt, rồi mở Exam Prep.`

Quyết định tự chọn:
- Logo = `apps/web/public/icon-192.png` (có sẵn), nhúng base64 để 1 file chạy một mình.
- Màu/bo góc lấy từ `apps/web/app/globals.css` (nền #FAF8F5 / tối #1B1A1E, nút #5BBE98, bo 1rem). Font: system-ui (không tải font ngoài).
- Tối theo `prefers-color-scheme` của máy. Nút cao 56px (≥ 44px).
- Số phiên bản lấy `tag_name` từ `api.github.com/.../releases/latest`; lỗi → dòng ẩn (CSS `:empty`), nút vẫn chạy.

Kiểm: chụp bằng Chrome headless 3 khổ, xem ảnh: không đè chữ, nút rộng đủ. Chưa kiểm: dòng phiên bản hiện thật (API trả 404 vì kho `exam-prep-download` chưa công khai → ảnh chụp đang ở trạng thái ẩn dòng, đúng thiết kế); tải APK thật; máy thật.
Tay owner thử sau khi đăng: (1) mở trang trên điện thoại, thấy số phiên bản; (2) bấm nút, file .apk tải về; (3) bật chế độ tối, đọc rõ.
Ghi chú git: không push (luật runner: runner merge); lệnh "push main" ở đầu mâu thuẫn với worktree nên không làm.
Kinh nghiệm: ảnh chụp chế độ tối bằng Chrome headless: cờ dòng lệnh không đổi được; chụp bản tạm đã đổi `@media (prefers-color-scheme:dark)` thành `@media all`.
Đã dọn: thư mục tạm /tmp đã xoá, không còn tiến trình.

### MR
Title: docs(review): add mockup of the APK download page

#### Summary
- Add `docs/reviews/2026-12-25-download-page/index.html`: static mockup of the page to be published at github.io (logo, web-paused note, download button, latest version line, 3 install steps).
- Add 3 screenshots: phone 390px light and dark, desktop 1280px.
- Button points to `releases/latest/download/exam-prep.apk`; version line reads the GitHub releases API and hides itself on error.

#### Impact
- Review page only. No app code, no GitHub Pages, no public repo touched.

#### Note
- Tested: rendered in headless Chrome at 3 sizes and checked the screenshots. Not tested: live version line (public repo not yet created), real APK download.
- Owner approval of the look is still needed before publishing.
