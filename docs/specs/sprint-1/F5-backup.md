# F5 — Sao lưu

Thuộc: [Sprint 1](index.md).

## Mục tiêu

- Không mất dữ liệu học: 1 lệnh sao lưu, 1 lệnh khôi phục.

## Logic

- `web/scripts/backup.sh`: sao DB + file Storage → `BACKUP_DIR/backup-YYYYMMDD-HHMM.tar.gz`.
- `BACKUP_DIR` mặc định `~/exam-prep-backups`. Giữ 14 bản mới nhất. Ghi giờ vào `latest.txt`.
- `web/scripts/restore.sh <file>`: hỏi xác nhận rồi khôi phục.

## Luồng

```text
backup.sh → sao DB + Storage → nén → xoá bản cũ → latest.txt
restore.sh <file> → xác nhận → khôi phục
```

## Mô tả

- Không có màn riêng. Cài đặt hiện lần sao lưu gần nhất.
