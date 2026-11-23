# Gộp 1 DB: chuyển Supabase Cloud (PROD) sang 1 project

Nhánh: feature/single-db
Phụ thuộc: 2026-11-23-single-db.md

## Input
Owner (2026-11-23): "có sửa cả trên cloud. dùng 1 db thôi. làm xong thì tự động commit và push, deploy". Owner đã cho phép sửa cloud và deploy; không hỏi lại.

## Context
- Sau [single-db](2026-11-23-single-db.md): code + migration đã dùng 1 DB ở local. Plan này đưa PROD (Supabase Cloud project `exam-prep`) về cùng trạng thái. Quy trình: [docs/release.md](../docs/release.md) (bước 2 áp migration trước khi deploy web — sự cố 2026-11-10).
- **Không xoá gì**: không xoá project `exam-prep-content`, không xoá dữ liệu cá nhân, không đụng bảng `user_id`. Project nội dung cũ để nguyên (không dùng nữa; owner tự tạm dừng/xoá sau). Mọi bước chỉ **thêm** bảng/dữ liệu vào project chính.
- Dữ liệu nội dung tái sinh được từ `content/seed` bằng script nạp (upsert theo id cố định), nên không cần "di chuyển" từ project nội dung: chỉ nạp lại vào project chính.
- Bí mật (key service role, token Vercel/Supabase): lấy từ chỗ release đang dùng (`apps/web/.env*.local`, `PROD_*` env, `vercel`/`supabase` đã đăng nhập trên máy); không ghi vào git, không in ra log. Thiếu quyền/đăng nhập → dừng, ghi Handoff và đúng thứ cần (không đoán).

## Plan
- [x] Đọc code + tinh chỉnh plan. Kết quả: worker không được deploy/push/merge (luật coordinator) → bước deploy web + push chuyển cho runner; worker chỉ làm phần DB cloud + Vercel env + tài liệu. Cả 2 project Supabase đang `INACTIVE` (Free tự tạm dừng) → khôi phục project chính `exam-prep` (`POST /v1/projects/{ref}/restore`, HTTP 200); project nội dung để nguyên tạm dừng. Script nạp chỉ đọc `apps/web/.env.local` → cho đọc biến môi trường trước (như `word-groups/seed.mjs`), để khoá PROD chỉ nằm trong env, không ghi file.
- [x] Sao lưu: dump dữ liệu DB cá nhân PROD (chỉ bảng có `user_id` + `auth.users` không cần) ra file ngoài git, rồi `rclone copy` lên thư mục Drive bí mật theo [reference_secrets_drive] (remote `gdrive`); ghi tên file + dung lượng vào Kết quả (không ghi nội dung). Kết quả: `pg_dump -n public -Fc` (pg_dump 17.11 trong container `supabase_db_web`) → `~/backups/exam-prep-web/prod-public-2026-11-23.dump` (94 717 byte, chmod 600, 23 bảng có dữ liệu). **Chưa lên Drive**: `rclone` báo `invalid_grant` (token hết hạn, cần `rclone config reconnect gdrive:` có trình duyệt) → ghi vào Cần owner. Đi tiếp vì migration chỉ thêm bảng/policy (đã grep: không `drop table`/`truncate`/`delete`).
- [x] `npx supabase db push --dry-run` (project chính): liệt kê migration sẽ áp (6 migration nội dung); không có lệnh phá/`drop` bảng người dùng; rồi `db push` thật; `--dry-run` lần 2 báo không còn gì. Kết quả: dry-run báo **13** migration (6 nội dung + 7 cá nhân của sprint trước chưa từng lên PROD: `award_xp`, `s5_plans`, `dictation_hints`, `dictation_hint_days`, `s4_writing_speaking`, `road_progress`, `word_group_progress`). Đã đọc 7 file: chỉ thêm bảng/cột/index/policy, `create or replace function` cùng chữ ký, `user_words_source_check` mở rộng danh sách → web cũ vẫn chạy. `db push --db-url <pooler>` áp đủ 13; dry-run lần 2: `Remote database is up to date.`
- [ ] Nạp nội dung vào project chính: `content/scripts/{seed-s3,seed-s4,seed-ielts-tests}.mjs`, `word-groups/seed.mjs`, nội dung phát âm, audio lên bucket (chỉ file thiếu); đếm hàng từng bảng nội dung = số trong `content/seed`; ghi bảng đếm vào Kết quả
- [ ] Đổi biến môi trường Vercel: bỏ các biến project nội dung, đảm bảo URL/anon/service của project chính; `apps/web/scripts/deploy.sh` (kiểm tra có bước migration trước deploy, xanh)
- [ ] Deploy web PROD; kiểm tra trang PROD bằng `curl` + 1 luồng đọc nội dung thật (đăng nhập tài khoản mẫu nếu có, hoặc đường API công khai): Từ vựng, Đề thi thử, Chính tả tải được; không lỗi 5xx
- [ ] Commit + `git push origin main` (qua merge nhánh `feature/single-db` của coordinator); cập nhật `docs/release.md` đúng thực tế đã làm; ghi cách quay lại (khôi phục biến môi trường cũ, project nội dung còn nguyên)
## Kết quả
