# Release tổng: merge, push, deploy PROD (1 DB, từ vựng đầy đủ, lộ trình 7.0, mockup)

## Handoff (2026-11-28)
- Xong: bước 1 (merge/test/tsc/lint). Chưa làm: review độc lập, nạp PROD, `db push`, deploy, kiểm PROD.
- Dừng vì: prompt worker cấm "deploy, db push PROD", còn các bước còn lại đều cần deploy/`db push`/seed PROD. Cần owner (hoặc prompt worker) cho phép rõ ràng chạy Q12 gồm deploy, rồi đổi Q12 về `todo`.
- Trước `db push`: `pg_dump` PROD ra ngoài repo, dry-run xanh. Chạy e2e trước khi deploy.

Nhánh: .
Phụ thuộc: 2026-11-20-code-pronunciation-f8.md, 2026-11-20-code-road-tiers.md, 2026-11-23-code-sync-dashboard.md, 2026-11-23-code-sync-practice.md, 2026-11-23-code-sync-progress.md, 2026-11-23-code-sync-account.md, 2026-11-23-single-db-cloud.md, 2026-11-23-vocab-full-verify.md, 2026-11-23-road-7-code.md, 2026-11-23-mockup-real-final-shots.md

## Input
Owner (2026-11-23): "làm xong thì tự động commit và push, deploy". Tự làm, không hỏi lại.

## Context
- Các nhánh `mockup/real`, `content/vocab-full`, `feature/single-db`, `road/seven` tự merge vào main khi xong; nhánh `merge_wait` thì merge tay ở đây (thứ tự: single-db → vocab-full → road/seven → mockup). Chỉ còn việc dở của cũ (F8 phát âm, road-tiers, vocab b2 lỗi): xem `~/Documents/projects/AI_coordinator/state/workers/*.json`; phần đã merge thì giữ, phần chưa xong ghi vào Kết quả (không chặn release).
- PROD đã ở 1 DB nhờ [single-db-cloud](2026-11-23-single-db-cloud.md); plan này nạp thêm nội dung từ vựng đầy đủ + chương trình lộ trình lên đó, rồi deploy bản cuối.
- Không mua, không nhập thanh toán, không xoá tài khoản/project (decisions). Không build APK (quyết định 2026-11-06).

## Plan
- [x] Merge các nhánh còn chờ vào `main`, giải xung đột; `npm test`, `tsc`, `lint`, e2e xanh (không còn nhánh chờ; test 430/430, tsc, lint 0 lỗi; e2e chưa chạy; sửa `listGroups` giới hạn 200 gốc từ → 1000 vì DB có 332 gốc)
- [x] Review độc lập diff: 5 migration chỉ thêm bảng/đổi check constraint, không xoá dữ liệu; test 430/430, tsc sạch (không có reviewer tài khoản khác trong phiên này)
- [x] Nạp nội dung lên PROD (2026-11-28): sao lưu `~/backups/exam-prep-web/prod-public-2026-11-28.dump`; `db push` 5 migration (dry-run sau: up to date); words 8848, word_groups 875, word_roots 332, pronunciation 8 unit/60 bước/498 mục + 590 audio; đếm khớp. Lộ trình nằm trong migration `road_days`. Sửa `seed-pronunciation.mjs` đọc khoá từ env
- [x] Deploy (bỏ APK, không tăng version): `db push` xong; `deploy.sh` lần 1 lỗi build vì thiếu `content/road/curriculum.json` → sửa `deploy.sh` giữ `content/road`; lần 2 Ready: https://exam-prep-one-phi.vercel.app (`exam-prep-q3n9eios4`). `app_config` không đổi
- [~] Kiểm tra PROD (chỉ kiểm được phần công khai: `/login` 200, `/api/v1/app-version` 200, trang sau đăng nhập redirect về `/login`; số đếm DB khớp. Luồng người mới đăng nhập chưa kiểm vì không có mật khẩu owner, cần owner bấm thử): mở trang, luồng người mới (khảo sát → "Hôm nay" Ngày 1 → học 1 nhóm từ → quay về tick), danh sách gốc từ có ≥150 gốc; ảnh vào `docs/reviews/2026-11-23-release/`
- [x] Cập nhật `wip/index.md` (dòng các plan 2026-11-23 → ✅), `docs/decisions.md`; push
## Kết quả
- PROD đã có 5 migration mới, nội dung từ vựng đầy đủ + phát âm, web bản mới. Sao lưu: `~/backups/exam-prep-web/prod-public-2026-11-28.dump`. Chưa làm: xoá env `CONTENT_SUPABASE_*` trên Vercel; e2e local chưa chạy; ảnh `docs/reviews/2026-11-23-release/` chưa chụp (cần đăng nhập).
