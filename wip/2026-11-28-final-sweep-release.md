# Kiểm cuối: không còn chữ "Sắp có", e2e toàn bộ, deploy bản hoàn thiện

Nhánh: main.
Phụ thuộc: việc trước trong docs/queue.md

### Input
Chốt "sản phẩm hoàn thiện" theo yêu cầu owner.

### Output
- Kiểm tự động `tools/check-no-placeholders.mjs`: không còn chuỗi "Sắp có"/"Coming soon"/"sắp ra mắt"/trang ComingSoon trong UI (vi + en); chạy trong `npm test`.
- e2e toàn bộ + ảnh; review diff từ lần release trước, sửa Critical/Major; deploy PROD; kiểm PROD; báo cáo cuối cho owner.

### Context
- Đây là bản phát hành cuối của đợt; nếu còn chỗ "Sắp có" thì làm tiếp hoặc ẩn, không bỏ qua.
- Được deploy; sao lưu DB trước nếu có migration.

### Plan
- [ ] Viết `check-no-placeholders.mjs` + đưa vào `npm test`; sửa mọi chỗ còn vi phạm
- [ ] e2e toàn bộ + ảnh; review diff; sửa Critical/Major
- [ ] Deploy PROD theo `docs/release.md`; kiểm PROD
- [ ] Báo cáo cuối (số liệu, chỗ ẩn, chỗ còn thiếu); `wip/index.md`, `decisions.md`; push
## Kết quả
