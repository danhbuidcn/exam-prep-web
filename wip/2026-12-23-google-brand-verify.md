# Google hiện "Exam Prep" khi đăng nhập (xác minh thương hiệu OAuth)

## Input
Owner (2026-12-23), gửi ảnh màn đăng nhập Google trên điện thoại: "Tiếp tục tới lhgpruivqpxfnmqixtoc.supabase.co" — "lỗi, hiển thị tên không xác định khi đăng nhập bằng google thay vì Exam prep". Chọn **A** (xin Google xác minh tên app, miễn phí) và "bạn tự làm giúp tôi" → đội tự làm cả phần trên Google Cloud.

## Context
- Không phải lỗi code: Google hiện tên miền nơi nhận kết quả đăng nhập (Supabase). Muốn hiện tên app → Google Cloud › OAuth consent screen (Branding): tên "Exam Prep", logo, trang chủ, chính sách, điều khoản, authorized domain; rồi gửi Google duyệt brand verification.
- PROD: `https://exam-prep-one-phi.vercel.app`. Kiểm 2026-12-23: `/privacy` 200, `/terms` 200, `/` → 307 sang `/login` (Google hay từ chối trang chủ phải đăng nhập mới xem được).
- Tên miền `vercel.app` của app: chứng minh sở hữu bằng Google Search Console (thuộc tính URL-prefix, thẻ meta `google-site-verification`).
- Tài khoản Google: dùng Chrome profile "Văn Thượng" (`~/.config/google-chrome/Profile 6`), cách C ở `AI_coordinator/playbook/tools.md` — chỉ khi Chrome đã đóng; không chép profile đi nơi khác. Tìm project Google Cloud chứa OAuth client mà Supabase đang dùng (client ID trong Supabase › Auth › Providers › Google hoặc env). Không thấy project trong tài khoản này → dừng, ghi rõ, báo PM.
- Mọi thay đổi giao diện: mockup + ảnh cho owner xem trước, `ok` mới sửa code (`AI_coordinator/projects/exam-prep-web/taste.md`).
- KHÔNG đổi OAuth client ID/secret, KHÔNG đổi redirect URI, KHÔNG xoá gì trong Google Cloud. Không in secret ra log/wip.
- Không deploy trước release v0.7.0 ([release-v0.7.0](2026-12-23-release-v0.7.0.md)): main đang có tính năng chờ `db push`.
- Cỡ: M.

Lịch: ba → designer → (owner duyệt) → dev → devops → qa

## Mục: Chuẩn bị
Vai: ba
- [ ] Liệt kê yêu cầu brand verification hiện hành của Google (nguồn chính thức, ghi link): trang chủ công khai mô tả app, link chính sách trên trang chủ, chính sách nói rõ dùng dữ liệu Google, logo 120×120, authorized domain đã xác minh, scope dùng
- [ ] So với app hiện tại (`/`, `/privacy`, `/terms`, scope đang xin): thiếu gì, sửa gì; ghi bảng vào `### Kết quả`
- [ ] Viết đoạn chữ cho trang giới thiệu công khai (vi + en): Exam Prep là gì, dùng Google đăng nhập để làm gì, link chính sách/điều khoản

## Mục: Mockup
Vai: designer
Phụ thuộc: Chuẩn bị
- [ ] Mockup trang chủ công khai cho người chưa đăng nhập (`/`: giới thiệu ngắn + nút Đăng nhập + link chính sách/điều khoản; đã đăng nhập vẫn vào app như cũ); logo PNG 120×120 từ icon hiện có
- [ ] Chụp 390/1440 sáng + tối vào `docs/specs/design/screenshots/public-home-v1/`; link GitHub ảnh chính (điện thoại trước) vào `### Kết quả`. DỪNG chờ owner duyệt.

## Sau khi owner duyệt mockup
PM đổi 3 tiêu đề dưới thành `## Mục:` khi có `ok` (để runner không tự chạy trước).

### Mục: Làm
Vai: dev
Phụ thuộc cứng: Mockup
- [ ] Trang chủ công khai theo mockup; thẻ meta `google-site-verification` đọc từ env `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` (không có env → không in thẻ); sửa chính sách nếu Chuẩn bị yêu cầu
- [ ] Test + tsc + lint xanh; thêm tên env vào `.env.example`

### Mục: Google Cloud
Vai: devops
Phụ thuộc cứng: Làm, 2026-12-23-release-v0.7.0.md
- [ ] Search Console: thêm thuộc tính URL-prefix PROD, lấy mã meta, đặt `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` trên Vercel (Production), deploy lại, bấm Xác minh
- [ ] Google Cloud › OAuth consent screen › Branding: tên "Exam Prep", logo 120×120, trang chủ, chính sách, điều khoản, authorized domain; email hỗ trợ giữ như cũ; gửi xác minh thương hiệu
- [ ] Ghi vào `### Kết quả`: project Google Cloud nào, trạng thái duyệt, ngày gửi, ảnh màn đã điền (che email)

### Mục: Kiểm thử
Vai: qa
Phụ thuộc: Google Cloud
- [ ] PROD: `/` xem được khi chưa đăng nhập; đã đăng nhập vẫn vào app; `/privacy`, `/terms` 200; thẻ meta có trên `/`
- [ ] Ghi trạng thái duyệt của Google; đã duyệt → chụp màn đăng nhập Google hiện "Exam Prep"; chưa duyệt → ghi ngày gửi, PM theo dõi
