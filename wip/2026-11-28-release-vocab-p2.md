# Release nội dung Đợt 2 (từ vựng p2) lên PROD

Nhánh: main.
Phụ thuộc: 2026-11-28-vocab-p2-groups.md, 2026-11-23-release-all.md

### Input
Owner (2026-11-28): deploy để user dùng sản phẩm thật. Q12 phát hành trước; Q4b (157 nhóm Đợt 2) viết sau, cần đưa lên PROD.

### Output
PROD có đủ nhóm từ Đợt 2; số bản ghi PROD khớp số file; trang Từ vựng chạy.

### Plan
- [x] Sao lưu DB PROD ra ngoài repo; `word-groups/seed.mjs` lên DB PROD; đếm khớp
- [ ] Tăng version, `docs/release.md`, `deploy.sh`, ghi `app_config`; commit, push
- [ ] Kiểm PROD: danh sách nhóm Đợt 2 mở được, 1 nhóm học được; lỗi thì rollback Vercel
## Kết quả
- Sao lưu: `~/backups/exam-prep-web/prod-public-2026-11-28-p2.dump` (4,8 MB). `seed.mjs --cloud`: word_groups 875 → 1032 (+157), word_roots 332, đúng số file.
