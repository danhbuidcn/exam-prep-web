# Tích hợp Đường học + Từ vựng + Viết/Nói, release PROD

Phụ thuộc: 2026-11-19-code-road-f11.md, 2026-11-19-code-vocab-f9.md, 2026-11-20-code-pronunciation-f8.md, 2026-11-20-code-road-tiers.md, 2026-11-19-vocab-content-a2.md, 2026-11-19-vocab-content-b1a.md, 2026-11-19-vocab-content-b1b.md, 2026-11-19-vocab-content-b2.md

## Input
Owner (2026-11-20): "xong hết thì deploy luôn" — gồm cả Phát âm F8 và Đường học theo tầng.
Owner (2026-11-19): "muốn sớm có sản phẩm nhất" → bản PROD học được ngay: Đường học → Từ vựng nhóm / Đọc / Nghe / Ngữ pháp / Viết / Nói.

## Context
- Các nhánh trước tự merge vào main khi xong; nhánh nào xung đột thì đang `merge_wait` (xem `~/Documents/projects/AI_coordinator/state/workers/*.json`, trường `branch`, `status`) → merge tay ở đây, thứ tự: F11 → S4 → F9 → nội dung.
- Danh sách việc cắm Viết/Nói vào đường: phần Kết quả của [s4-finish](2026-11-19-s4-finish.md).
- Release: [docs/release.md](../docs/release.md) (`scripts/release.sh`); quyết định 2026-11-06: chưa build APK. Gồm deploy web, migration cloud (DB chính + content), seed content cloud (nhóm từ đợt 1, đề S4).
- Không mua, không nhập thanh toán, không xoá tài khoản (docs/decisions.md).

## Plan
- [x] S4 (`feature/s4-finish`) đã merge tay (6657036, leader 2026-11-20)
- [x] F9 (`wip/code-vocab-f9`) đã merge tay (64c635e, leader 2026-11-20; sửa xung đột db-types; test 534 xanh)
- [ ] Merge các nhánh còn chờ vào main, giải xung đột; `npm test`, `tsc`, toàn bộ e2e xanh
- [ ] Nối: `vocab_new` → nhóm tiếp theo, `vocab_review` → ôn; node Viết/Nói trên đường → màn S4 + quay về
- [ ] Seed local đủ nội dung đợt 1 (`seed.mjs`) + nội dung phát âm 8 chặng + audio, đi thử luồng người mới: đăng ký → đầu vào → đường (tầng Tiền IELTS) → Phát âm → học nhóm → ôn → Viết câu → về đường; Kiểm tra mốc đạt/chưa đạt (ảnh 390/1440)
- [ ] Review toàn bộ thay đổi (code-review độc lập, không phải tác giả), sửa Critical/Major
- [ ] Push main; release PROD theo `docs/release.md` (web + migration cloud DB Cá nhân + Nội dung, seed content cloud gồm nhóm từ, đề S4, phát âm + audio; không APK); kiểm tra trang PROD mở được, luồng trên chạy
- [ ] Ghi đợt 2 nội dung (~200 nhóm còn lại trong plan-v2) thành wip mới cho lần sau

## Kết quả
