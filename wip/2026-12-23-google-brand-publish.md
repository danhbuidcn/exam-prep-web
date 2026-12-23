# Google hiện "Exam Prep": điền thương hiệu trên Google Cloud + kiểm PROD

## Input
**Đã bỏ** (2026-12-23): owner chọn "làm giống Daynest, bỏ xác minh" → xem [mobile-google-native](2026-12-23-mobile-google-native.md). Trạng thái: skipped

Phần sau của [google-brand-verify](2026-12-23-google-brand-verify.md) (đọc Context ở đó: tài khoản Google qua Chrome profile "Văn Thượng" cách C, không đổi client ID/secret/redirect URI, không xoá gì, không in secret). Chạy khi release v0.7.0 đã deploy (main có tính năng chờ `db push`) và trang chủ công khai đã merge.

Phụ thuộc cứng: 2026-12-23-google-brand-verify.md, 2026-12-23-release-v0.7.0.md

Lịch: devops → qa

## Mục: Google Cloud
Vai: devops
- Chrome của owner đang mở (profile khoá) → KHÔNG đóng hộ; dừng, ghi "cần owner đóng Chrome" vào `### Kết quả`, báo PM.
- [ ] Search Console: thêm thuộc tính URL-prefix PROD, lấy mã meta, đặt `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` trên Vercel (Production), deploy lại, bấm Xác minh
- [ ] Google Cloud › OAuth consent screen › Branding: tên "Exam Prep", logo 120×120, trang chủ, chính sách, điều khoản, authorized domain; email hỗ trợ giữ như cũ; gửi xác minh thương hiệu
- [ ] Ghi vào `### Kết quả`: project Google Cloud nào, trạng thái duyệt, ngày gửi, ảnh màn đã điền (che email)

## Mục: Kiểm thử
Vai: qa
Phụ thuộc: Google Cloud
- [ ] PROD: `/` xem được khi chưa đăng nhập; đã đăng nhập vẫn vào app; `/privacy`, `/terms` 200; thẻ meta có trên `/`
- [ ] Ghi trạng thái duyệt của Google; đã duyệt → chụp màn đăng nhập Google hiện "Exam Prep"; chưa duyệt → ghi ngày gửi, PM theo dõi
