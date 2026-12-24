# Deploy web PROD: màn Tôi bỏ thanh trên cùng + hiện phiên bản

## Input
Owner (2026-12-24): "tôi nghĩ có thể xóa element ở đầu và thêm phiên bản. chưa thấy có version" ([me-page-version](2026-12-24-me-page-version.md)). Code đã gộp `main` (PR #22), QA cục bộ đạt; chưa deploy.

## Context
- Deploy web theo `docs/release.md` phần web (Vercel PROD). Không bump APK, không tag, không `db push` (không có migration).
- Kiểm sau deploy bằng `curl`: trang chạy (200/307 về login), bundle JS mới có chữ `Phiên bản`. Màn Tôi cần đăng nhập → owner xem trên điện thoại.
- Cỡ: S.

Deploy: có

Lịch: release-manager

## Mục: Deploy web
Vai: release-manager
- [ ] `git pull` main, tsc + test web xanh; deploy web PROD; ghi URL deploy + commit vào `### Kết quả`
- [ ] `curl` PROD: trang mở được, JS mới có chữ `Phiên bản`; ghi lệnh + kết quả; ghi `Cần PO:` owner mở màn Tôi trên điện thoại kiểm

## Kết quả
