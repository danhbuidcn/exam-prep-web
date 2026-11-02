# F5 — Sao lưu

Thuộc: [Sprint 1](index.md).

## Mục tiêu

- Không mất dữ liệu học: 1 lệnh sao lưu DB + file, 1 lệnh khôi phục.

## Logic

- `web/scripts/backup.sh`:
  - Thư mục đích `BACKUP_DIR` (mặc định `~/exam-prep-backups`).
  - `pg_dump` tới `postgresql://postgres:postgres@127.0.0.1:54322/postgres`; thiếu `pg_dump` thì `docker exec` vào container DB Supabase.
  - Nén thêm `web/supabase/.storage` nếu có.
  - Ghi `backup-YYYYMMDD-HHMM.tar.gz` (chứa `db.sql`), giữ **14 bản mới nhất**, ghi giờ ISO vào `latest.txt`.
- `web/scripts/restore.sh <file>`: hỏi xác nhận (`read -p`) rồi khôi phục.
- Cài đặt đọc `latest.txt` để hiện lần sao lưu gần nhất.
- Chạy tay hoặc cron; nhắc đồng bộ thư mục sang cloud/USB.

## Luồng

```text
bash scripts/backup.sh → pg_dump + tar storage → backup-*.tar.gz → xoá bản cũ (>14) → latest.txt
bash scripts/restore.sh <file> → xác nhận → khôi phục DB + storage
```

## Mô tả

- Không có màn riêng; hiển thị ở mục Sao lưu trong [Cài đặt](F2-settings.md).
