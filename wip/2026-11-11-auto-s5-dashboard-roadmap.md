# S5: kiểm tra đầu vào, Tổng quan, Lộ trình, Thống kê (docs + code)

## Input
Owner (2026-11-11): chạy tự động, dùng hết token 2 account để làm xong app. Toàn quyền theo `docs/decisions.md`; docs/mockup S5 coi như được duyệt, Claude tự chốt theo phương án đề xuất.
Liên quan: [s5-docs-mockup](2026-11-10-s5-docs-mockup.md), `docs/specs/sprint-5/`. Phạm vi chỉ IELTS (decisions 2026-11-11). Việc chạy song song: cache/nút (apps/web màn làm bài), C1 audio (phát âm S3) — tránh sửa file của 2 việc đó.

## Plan
- [ ] Đọc spec S5, wip s5-docs-mockup, code khung app; chốt phần docs/mockup còn treo (ghi ngắn vào file này)
- [ ] DB: migration riêng cho S5 (tên file timestamp mới), RLS
- [ ] core + API `/api/v1`: kiểm tra đầu vào, lộ trình 15 tháng sinh bằng luật, kế hoạch hôm nay, thống kê (có test)
- [ ] Web: màn Kiểm tra đầu vào, Tổng quan, Lộ trình, Thống kê theo mockup, responsive 390/768/1440, sáng/tối; chữ trong i18n
- [ ] Ảnh chụp 3 cỡ × sáng/tối, so mockup; e2e S5
- [ ] `npm test`, `tsc`, toàn bộ e2e xanh; tự review diff (sửa Critical/Important)
- [ ] Cập nhật trạng thái S5 trong `docs/specs/index.md` và wip s5-docs-mockup
- [ ] Không deploy (release gộp ở việc release sau)

## Kết quả
