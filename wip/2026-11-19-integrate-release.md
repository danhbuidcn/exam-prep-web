# Tích hợp Đường học + Từ vựng + Viết/Nói, release PROD

Phụ thuộc: 2026-11-19-code-road-f11.md, 2026-11-19-code-vocab-f9.md, 2026-11-19-s4-finish.md, 2026-11-19-vocab-content-a2.md, 2026-11-19-vocab-content-b1a.md, 2026-11-19-vocab-content-b1b.md, 2026-11-19-vocab-content-b2.md

## Input
Owner (2026-11-19): "muốn sớm có sản phẩm nhất" → bản PROD học được ngay: Đường học → Từ vựng nhóm / Đọc / Nghe / Ngữ pháp / Viết / Nói.

## Context
- Các nhánh trước tự merge vào main khi xong; nhánh nào xung đột thì đang `merge_wait` (xem `~/Documents/projects/AI_coordinator/state/workers/*.json`, trường `branch`, `status`) → merge tay ở đây, thứ tự: F11 → S4 → F9 → nội dung.
- Danh sách việc cắm Viết/Nói vào đường: phần Kết quả của [s4-finish](2026-11-19-s4-finish.md).
- Release: [docs/release.md](../docs/release.md) (`scripts/release.sh`); quyết định 2026-11-06: chưa build APK. Gồm deploy web, migration cloud (DB chính + content), seed content cloud (nhóm từ đợt 1, đề S4).
- Không mua, không nhập thanh toán, không xoá tài khoản (docs/decisions.md).

## Plan
- [ ] Merge các nhánh còn chờ vào main, giải xung đột; `npm test`, `tsc`, toàn bộ e2e xanh
- [ ] Nối: `vocab_new` → nhóm tiếp theo, `vocab_review` → ôn; node Viết/Nói trên đường → màn S4 + quay về
- [ ] Seed local đủ nội dung đợt 1 (`seed.mjs`), đi thử luồng người mới: đăng ký → đầu vào → đường → học nhóm → ôn → Viết → về đường (ảnh 390/1440)
- [ ] Review toàn bộ thay đổi (code-review), sửa Critical/Major
- [ ] Push main; release PROD theo `docs/release.md` (web + migration cloud + seed content cloud; không APK); kiểm tra trang PROD mở được, luồng trên chạy
- [ ] Ghi đợt 2 nội dung (~200 nhóm còn lại trong plan-v2) thành wip mới cho lần sau

## Kết quả
