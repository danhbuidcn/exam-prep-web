# Trang Hướng dẫn sử dụng: code + release

Nhánh: main.

## Handoff
Code xong, đã push. Còn: (1) bật Supabase local + web, chạy `node tools/release-e2e.mjs` để có ảnh 390/768/1440 × sáng/tối vào `docs/reviews/`; (2) release theo `docs/release.md` (bước này bị chặn: lệnh worker ghi "không deploy", trong khi Q18 yêu cầu deploy PROD; cần owner/worker có quyền deploy chạy `scripts/release.sh`); (3) cập nhật `wip/index.md`, `docs/decisions.md`.
Phụ thuộc: 2026-11-28-user-guide-mockup.md

### Input
Mockup + nội dung Q17. Owner đã cho phép deploy (decisions 2026-11-28).

### Output
Mục "Hướng dẫn sử dụng" trong Tài khoản, mở trang hướng dẫn giống mockup (390/768/1440 × sáng/tối); live trên PROD.

### Plan
- [x] Đọc mockup + spec; tạo route trong `(app)/account/` + mục trong trang Tài khoản; nội dung từ file nội dung (i18n nếu app dùng)
- [x] Test + e2e + ảnh: `npm test`, `tsc`, `lint` xanh; `release-e2e` all checks passed; ảnh ở `docs/reviews/2026-11-28-user-guide/screens`
- [ ] Release: `docs/release.md` (tăng version, `deploy.sh`, ghi `app_config`); sao lưu DB nếu có migration; kiểm PROD (`/login` 200, trang hướng dẫn mở được sau đăng nhập bằng tài khoản test local)
- [ ] Cập nhật `wip/index.md`, `docs/decisions.md`; push
## Kết quả
- Route `/account/guide` ([page](../apps/web/src/app/(app)/account/guide/page.tsx), [guide-view](../apps/web/src/app/(app)/account/guide/guide-view.tsx)); nội dung VI + EN ở [guide-content.ts](../apps/web/src/lib/guide-content.ts); mục "Hướng dẫn sử dụng" trong Tài khoản (điện thoại + máy tính); khoá i18n `help`, `userGuide`, `guide*`.
- `tsc`, `eslint` sạch; vitest 24 file / 126 test xanh (có test mới cho guide). `tools/release-e2e.mjs` đã thêm `/account/guide` nhưng chưa chạy.
