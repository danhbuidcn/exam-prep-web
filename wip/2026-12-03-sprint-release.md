# Kiểm toàn bộ giao diện + release sprint

Trạng thái: ⏳ trong hàng đợi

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
- [ ] e2e + chụp ảnh toàn bộ, sửa lỗi giao diện.
- [ ] Release theo `docs/release.md`, kiểm PROD.
- [ ] Ghi Kết quả.

### Kết quả

- (chưa có)
