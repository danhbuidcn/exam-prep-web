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
- [x] `git pull` main, tsc + test web xanh; deploy web PROD; ghi URL deploy + commit vào `### Kết quả`
- [x] `curl` PROD: trang mở được, JS mới có chữ `Phiên bản`; ghi lệnh + kết quả; ghi `Cần PO:` owner mở màn Tôi trên điện thoại kiểm

### Kết quả
- Commit deploy: `c6763a82` (chứa main sau PR #22). `tsc --noEmit` sạch; vitest web 231/231 đạt.
- Deploy: `apps/web/scripts/deploy.sh` từ worktree sạch → `exam-prep-gjt0wmdx0-exam-prep11.vercel.app`, PROD `https://exam-prep-one-phi.vercel.app`. `db push --dry-run` báo up to date (không migration).
- Kiểm: `curl /` → 307, `/login` → 200. Chunk `9428-ad2f7b88947a0b20.js` có `appVersion:"Phiên bản"` (chữ nằm trong từ điển i18n, không phải chuỗi trần; màn Tôi cần đăng nhập nên không curl được trang).
- Đã dọn: xoá `apps/web/.env.local` chép tạm, `/tmp/epjs.txt`; không còn tiến trình chạy.
- Kinh nghiệm: không có gì mới.
- Cần PO: owner mở màn Tôi trên điện thoại, kiểm không còn thanh trên cùng và có dòng "Phiên bản …".

### MR
Title: docs(wip): record web deploy of Me page (version label, no top bar)

Summary
- Deployed the web app to Vercel PROD from commit c6763a82 (Me page without top bar, shows version).
- Plan ticked, result written.

Impact
- Web only; no migration, no APK, no tag. Mobile WebView gets the change on next open.

Note
- Tested: tsc clean, vitest 231/231; PROD `/login` 200, `/` 307; deployed chunk contains the `Phiên bản` label. Me page needs login, owner checks on phone.
