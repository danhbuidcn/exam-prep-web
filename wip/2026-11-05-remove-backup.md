# Bỏ chức năng sao lưu (F5)

Trạng thái: ✅ xong · Tạo: 2026-11-05

## Plan

- [x] 1. Xoá `docs/specs/sprint-1/F5-backup.md`, `web/scripts/backup.sh`, `web/scripts/restore.sh`, `web/src/scripts/backup.test.ts` (`git rm`).
- [x] 2. Bỏ dòng `BACKUP_DIR` trong `web/.env.example`.
- [x] 3. Sửa chữ: `docs/specs/sprint-1/index.md` (dòng F5 + dòng kiểm tra `backup.sh`), `docs/specs/index.md` (bỏ "sao lưu"), `F2-settings.md` dòng 42, `README.md` dòng 19 và 69.
- [x] 4. Chạy `npm test` trong `web/` kiểm tra không vỡ.

Không đụng: wip cũ, `docs/decisions.md`, `.superpowers/` (lịch sử). Việc bỏ F5 ghi vào decisions.md chỉ khi owner muốn.
