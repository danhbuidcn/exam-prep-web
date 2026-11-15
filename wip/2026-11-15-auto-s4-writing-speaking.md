# Tự động: S4 Viết + Nói + chấm AI (giai đoạn 2 của Đường học)

## Input
Owner 2026-11-15: học IELTS sớm nhất, đi theo Đường học ([F11](../docs/specs/sprint-5/F11-road.md)). S4 chạy song song với nhánh F11 (`worker/ep-auto-s5-dashboard-roadmap`); không sửa `packages/core/src/plan/`, `components/plan/`, `/ielts/plan`, `TakeHeader`.

## Plan
- [ ] Đọc spec S4 + mockup `docs/specs/sprint-4/design/`; chốt phần treo (ghi ngắn ở đây)
- [ ] DB: migration S4 riêng (timestamp mới), RLS, db-types.ts
- [ ] core + API `/api/v1`: bài Viết/Nói, chấm AI qua `AiProvider`, nhận giọng, Nâng cấp diễn đạt, Nhận xét (có test)
- [ ] Web: F1–F8 theo mockup, 390/768/1440 × sáng/tối, chữ i18n riêng `lib/i18n-s4/`
- [ ] e2e-s4 + ảnh chụp; `npm test`, `tsc`, e2e xanh; tự review, sửa Critical/Important
- [ ] Ghi danh sách việc cần làm để cắm W/S vào Đường học sau khi merge F11 (không tự làm)

## Kết quả
