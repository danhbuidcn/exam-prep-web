# Kiểm toàn bộ giao diện + release sprint

Trạng thái: ✅ xong 2026-12-08 (v0.3.0)

### Input
- Cuối sprint "Học vượt + cuốn hút".

### Output
- e2e toàn bộ + chụp mọi màn 390/768/1440 × sáng/tối, 0 lỗi console, 0 tràn chữ. Review diff cả sprint.
- Release theo `docs/release.md` (`scripts/release.sh <version> <versionCode>`): deploy web, build APK, GitHub Release kèm APK, publish version trong `app_config`; nạp đề mới lên PROD.

### Context
- Sprint "Học vượt + cuốn hút": kế hoạch chung [sprint-learn-ahead](2026-12-03-sprint-learn-ahead.md). Lịch học của owner: [six-month-plan](2026-12-03-six-month-plan.md).
- Owner chỉ quan tâm cái người học **thấy**: đẹp, vui, dễ hiểu, nhanh, không lỗi giao diện. Owner cho toàn quyền, tự quyết rồi làm.
- Quy trình bắt buộc (decisions 2026-11-15): plan → mockup bấm được (`docs/specs/design/demo/`) + spec + ảnh → code theo mockup. UI dùng skill `ui-ux-pro-max`.
- Chữ hiển thị chỉ nằm trong i18n (decisions 2026-11-04). Chỉ dùng gói free (Gemini free, đã có `GEMINI_API_KEY` trong `apps/web/.env.local`).
- Kiểm ở 390 / 768 / 1440 px × sáng / tối; không tràn chữ, không vỡ khung, không lỗi console.

### Plan
- [x] Sửa lỗi "Trang 2" không chuyển trang trên bản production (colloc, phrasal, history, grammar, errors; xem Handoff Q33 trong `wip/2026-11-29-queue.md`), `tools/lists-e2e.mjs` xanh trên `next start`. → Q41a: cách vòng trong `list-frame.tsx` (tải thường nếu 2 s chưa đổi URL), commit 69e7c82, đã deploy PROD 2026-12-07; xem `### Kết quả` mục Q41a ở `wip/2026-11-29-queue.md`.
- [x] e2e + chụp ảnh toàn bộ, sửa lỗi giao diện.
- [x] Release theo `docs/release.md`, kiểm PROD.
- [x] Ghi Kết quả.

### Kết quả

- **Kiểm giao diện** (bản `next build` + `next start` + Supabase local): `tools/ui-bug-crawl.mjs` 66 trang × 3 máy (390/768/1440) × sáng/tối = 396 lượt: 0 tràn ngang, 0 lỗi console, 0 HTTP ≥ 400. Chữ bị cắt `…` chỉ ở dòng chủ đề của Đề thi thử (cố ý); xem ảnh Đề thi thử + Hướng dẫn ở 390 tối: không vỡ khung. `npm test` xanh (176 + 97 + 56 + 521). e2e xanh ở 1440 và 390: `release-e2e`, `road7-e2e`, `lists-e2e`, `e2e-structure`, `e2e-learn-ahead`, `e2e-cards`, `e2e-roots-tutor`, `e2e-grammar-topics`, `e2e-open-practice`.
- **Sửa test lỗi thời** (không phải lỗi ứng dụng): `lists-e2e` danh sách Gốc từ nằm ở `?tab=roots` từ Q36e; `e2e-roots-tutor` chờ link Gốc từ vì trang stream sau `load` (trượt ~50% trước đó). `apps/web/scripts/e2e-vocab-groups.mjs` đã lỗi thời hẳn từ Q39d (testid `group-next`, `root-card` không còn): **chưa sửa, cần viết lại** (luồng học nhóm từ đã có `e2e-structure`, `e2e-cards`, `e2e-learn-ahead` che).
- **Lỗi thật tìm thấy trên PROD** (chạy e2e vào bản PROD): lỗi React #418 (chữ server ≠ trình duyệt) ở tab Từ của tôi vì ngày in theo múi giờ máy (server UTC, người học UTC+7 → lệch ngày gần nửa đêm). Sửa: in ngày/giờ theo múi giờ cố định `DEFAULT_TIMEZONE` ở 6 chỗ (`my-words`, `feedback-views`, `impromptu` + trang lịch sử, `writing-screen`, `short-writing-screen`). Commit 1aa9a109, deploy lại PROD, `lists-e2e` PROD xanh (lần chạy đủ bộ), `road7-e2e` PROD xanh.
- **Release v0.3.0 (build 3)**: sao lưu DB PROD `~/backups/exam-prep-web/prod-public-2026-12-08-q41.dump`; `db push --dry-run` = "Remote database is up to date" (không migration mới; nội dung PROD khớp local: 21 đề, 1032 nhóm từ, 332 gốc từ, 89 bài ngữ pháp, 8848 từ nên không nạp thêm); deploy web 2 lần từ worktree sạch (0b8d93b9, rồi 1aa9a109 sau sửa múi giờ), `/login` 200; APK dựng bằng JDK 21, Gradle 2 worker (8 phút), ký khoá debug cùng chữ ký với v0.2.0 (cập nhật đè được), `versionCode 3 / 0.3.0`, có địa chỉ API PROD bên trong; tag `v0.3.0` + GitHub Release kèm APK (tải 200); `app_config` = 0.3.0 / min build 3, `GET /api/v1/app-version` PROD trả đúng.
- **Chưa làm / ghi chú**: chưa cài APK lên máy thật (không có thiết bị/giả lập chạy trong lần này, owner thử giúp); `lists-e2e` trên PROD thỉnh thoảng trượt 1 lần do lỗi chuyển trang ngẫu nhiên của Next 15.5 đã ghi ở Q41a (lần chạy lại xanh; còn 1 lần lỗi #418 kiểu HTML ở tab Nhóm từ trong 1 lần chạy, 3/3 lần chạy riêng xanh, chưa tái hiện); `release.sh` không chạy nguyên (làm tay từng bước để không deploy 2 lần).
