# Trang mục lục tra cứu mọi tài liệu của dự án (`docs/index.html`)

Nhánh: wip/docs-catalog

## Input
Owner (2026-12-25): "xong thì đưa tôi file index.html file này là quyển sánh danh mục để tra cứu tất cả các tài liệu của dự án".

Owner duyệt: 2026-12-25 "đưa tôi file index.html … quyển sách danh mục để tra cứu tất cả các tài liệu" — trang tài liệu nội bộ, không phải màn của app.

## Context
- Người đọc: owner, không chuyên kỹ thuật, muốn tìm nhanh "tài liệu X ở đâu". Như mục lục sách: có chương, mỗi tài liệu 1 dòng gồm tên dễ hiểu, 1 câu nói về gì, ngày.
- 1 file `docs/index.html` tự đủ (CSS/JS bên trong, không thư viện, không mạng), mở bằng cách bấm đúp (`file://`) chạy được; xem tốt trên điện thoại 390 và máy tính.
- Phủ mọi tài liệu ĐÃ commit: `.md` trong `docs/` (151), `wip/` (235), `playbook/` (14), `content/` (176), gốc repo + `apps/web/README.md`; 4 trang `.html` trong `docs/` (nhất là bản demo giao diện); thư mục ảnh trong `docs/reviews/` (1 dòng/thư mục, kèm số ảnh, không liệt kê 4.898 ảnh).
- Chương theo câu hỏi của người đọc, không theo tên thư mục. Gợi ý: Bắt đầu từ đây (5–8 tài liệu quan trọng nhất) · Yêu cầu và tính năng · Giao diện, mẫu · Quyết định · Phát hành · Kỹ thuật · Kết quả kiểm · Nhật ký công việc (theo tháng, mới trước) · Nội dung học. Chương dài gập lại được.
- Ô tìm: gõ không dấu vẫn ra ("quen mat khau" → "Quên mật khẩu"), tìm trong tên + mô tả + đường dẫn; lọc theo chương; hiện số kết quả; không có thì báo rõ.
- Bấm tên → bản dễ đọc trên GitHub (`https://github.com/danhbuidcn/exam-prep-web/blob/main/<path>`; repo công khai); link phụ "file trên máy" (đường tương đối). File `.html` → mở thẳng bản trên máy.
- Sinh bằng 1 script không thư viện `tools/build-doc-index.mjs` lấy danh sách từ `git ls-files` (không bao giờ lộ file bị git bỏ qua như `ENV`, `.env`, `ai_logs`), tên = tiêu đề `#`, mô tả = câu đầu có nghĩa. Tài liệu không có mô tả dùng được → viết tay trong bảng nhỏ cho nhóm "Bắt đầu từ đây". Thêm lệnh chạy lại vào `docs/index.md`.
- Giọng chữ tiếng Việt thường ngày. Đọc `/home/thuongbv/Documents/AI_coordinator/projects/exam-prep-web/taste.md`.
- Không sửa `apps/`, `packages/`. Không deploy. Không nặng máy. Cỡ: M.

Lịch: tech-writer → qa

## Mục: Làm
Vai: tech-writer
- [ ] Script sinh trang + `docs/index.html`
- [ ] Tìm không dấu, lọc chương, gập chương; 390 và 1440
- [ ] Soát tay 30 dòng ngẫu nhiên: tên và mô tả đọc hiểu được, không phải mã hay câu cụt
- [ ] Ghi cách tạo lại vào `docs/index.md`; `npm run check` không đỏ vì file mới

### Kết quả

## Mục: Kiểm
Vai: qa
Phụ thuộc cứng: Làm
- [ ] Đối chiếu `git ls-files`: không sót, không thừa; mọi link trên máy có file thật; 10 link GitHub ngẫu nhiên 200
- [ ] Mở `file://`: tìm "quen mat khau", "release", chữ không có; ảnh 390 + 1440 vào `docs/reviews/2026-12-25-docs-catalog/`
- [ ] Kết luận

### Kết quả

### MR
