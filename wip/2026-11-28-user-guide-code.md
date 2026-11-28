# Trang Hướng dẫn sử dụng: code + release

Nhánh: main.
Phụ thuộc: 2026-11-28-user-guide-mockup.md

### Input
Mockup + nội dung Q17. Owner đã cho phép deploy (decisions 2026-11-28).

### Output
Mục "Hướng dẫn sử dụng" trong Tài khoản, mở trang hướng dẫn giống mockup (390/768/1440 × sáng/tối); live trên PROD.

### Plan
- [ ] Đọc mockup + spec; tạo route trong `(app)/account/` + mục trong trang Tài khoản; nội dung từ file nội dung (i18n nếu app dùng)
- [ ] Test + e2e + ảnh; `npm test`, `tsc`, `lint` xanh; tự review
- [ ] Release: `docs/release.md` (tăng version, `deploy.sh`, ghi `app_config`); sao lưu DB nếu có migration; kiểm PROD (`/login` 200, trang hướng dẫn mở được sau đăng nhập bằng tài khoản test local)
- [ ] Cập nhật `wip/index.md`, `docs/decisions.md`; push
## Kết quả
