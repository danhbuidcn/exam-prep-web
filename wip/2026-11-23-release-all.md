# Release tổng: merge, push, deploy PROD (1 DB, từ vựng đầy đủ, lộ trình 7.0, mockup)

Nhánh: .
Phụ thuộc: 2026-11-20-code-pronunciation-f8.md, 2026-11-20-code-road-tiers.md, 2026-11-23-code-sync-dashboard.md, 2026-11-23-code-sync-practice.md, 2026-11-23-code-sync-progress.md, 2026-11-23-code-sync-account.md, 2026-11-23-single-db-cloud.md, 2026-11-23-vocab-full-verify.md, 2026-11-23-road-7-code.md, 2026-11-23-mockup-real-final-shots.md

## Input
Owner (2026-11-23): "làm xong thì tự động commit và push, deploy". Tự làm, không hỏi lại.

## Context
- Các nhánh `mockup/real`, `content/vocab-full`, `feature/single-db`, `road/seven` tự merge vào main khi xong; nhánh `merge_wait` thì merge tay ở đây (thứ tự: single-db → vocab-full → road/seven → mockup). Chỉ còn việc dở của cũ (F8 phát âm, road-tiers, vocab b2 lỗi): xem `~/Documents/projects/AI_coordinator/state/workers/*.json`; phần đã merge thì giữ, phần chưa xong ghi vào Kết quả (không chặn release).
- PROD đã ở 1 DB nhờ [single-db-cloud](2026-11-23-single-db-cloud.md); plan này nạp thêm nội dung từ vựng đầy đủ + chương trình lộ trình lên đó, rồi deploy bản cuối.
- Không mua, không nhập thanh toán, không xoá tài khoản/project (decisions). Không build APK (quyết định 2026-11-06).

## Plan
- [ ] Merge các nhánh còn chờ vào `main`, giải xung đột; `npm test`, `tsc`, `lint`, e2e xanh
- [ ] Review độc lập (tài khoản khác tác giả) diff từ bản PROD trước tới nay; sửa Critical/Major
- [ ] Nạp nội dung mới lên DB chính PROD: nhóm từ + gốc từ đầy đủ (`word-groups/seed.mjs`), chương trình lộ trình (`content/road`), audio; đếm khớp
- [ ] Tăng version, `docs/release.md` bước 1–4: `db push` (dry-run xanh trước), commit `chore(release): v<version>`, `git push origin main`, `scripts/release.sh` phần deploy web (bỏ APK), ghi `app_config`
- [ ] Kiểm tra PROD: mở trang, luồng người mới (khảo sát → "Hôm nay" Ngày 1 → học 1 nhóm từ → quay về tick), danh sách gốc từ có ≥150 gốc; ảnh vào `docs/reviews/2026-11-23-release/`
- [ ] Cập nhật `wip/index.md` (dòng các plan 2026-11-23 → ✅), `docs/decisions.md`; push
## Kết quả
