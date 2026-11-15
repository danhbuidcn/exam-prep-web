# S5: chốt docs + mockup bấm được (Đầu vào, Dashboard, Lộ trình, Thống kê)

Trạng thái: ⏭ bỏ qua — S5 code thẳng theo spec, không dựng mockup ([auto-s5](2026-11-11-auto-s5-dashboard-roadmap.md)); ảnh màn thật ở `sprint-5/design/screenshots/` · Tạo: 2026-11-10 

## Plan

### Input
- Owner: "tiếp tục viết docs và cải thiện UI/UX". S2, S3, S4 đã có docs + mockup. S5 chưa có `design/` và mockup.

### Output
- Docs [sprint-5](../docs/specs/sprint-5/index.md) F1–F10 khớp nhau và khớp bản UX review (Dashboard 4 khối, menu 9 mục, Thống kê nhận khối 7–11).
- `sprint-5/design/screens.md` + mockup bấm được `sprint-5/design/demo/` (copy nguyên từ demo S4, thêm màn S5).
- Ảnh mỗi màn × 3 thiết bị × sáng/tối.

### Context
- Làm giống [S4](2026-11-10-s4-docs-mockup.md). Chỉ docs + mockup, không code app.
- Áp dụng [báo cáo UX](2026-11-10-ux-review-report.md): mỗi màn 1 việc chính, phần phụ gấp lại.

### Plan
- [ ] 1. Đọc F1–F10; ghi lỗi / mâu thuẫn / thiếu vào Kết quả. Chỗ ảnh hưởng requirement → hỏi owner
- [ ] 2. Sửa docs S5 theo bước 1
- [ ] 3. Viết `sprint-5/design/screens.md`
- [ ] 4. Dựng khung mockup: copy demo S4 → `sprint-5/design/demo/`
- [ ] 5. Màn đầu vào (F1–F3) + Band dự đoán (F4)
- [ ] 6. Màn Dashboard, Kế hoạch hôm nay, Lộ trình (F5, F6, F8)
- [ ] 7. Màn Mastery, Thông báo, Thống kê (F7, F9, F10)
- [ ] 8. Bấm thử tự động + chụp ảnh
- [ ] 9. Cập nhật `sprint-5/index.md`, `wip/index.md`; báo owner xem

## Kết quả

- 2026-11-15 · Việc [auto S5](2026-11-11-auto-s5-dashboard-roadmap.md) đã dựng màn thật (không qua mockup) cho F1, F2, F4–F8, F10 theo spec + design-system; ảnh 3 cỡ × sáng/tối chụp bằng `apps/web/scripts/e2e-s5.mjs --shots`. Mockup S5 (bước 3–8 ở trên) không còn cần cho các màn này; F3, F9 vẫn chưa có mockup.
