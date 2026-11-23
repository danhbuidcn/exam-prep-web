# Code đồng bộ: Shadowing, Bài học, Trợ lý, Kho mẫu/Công cụ (đang là "Sắp có")

Trạng thái: 🔄 owner ok (toàn quyền, 2026-11-23). Độc lập các plan khác về file (thêm route mới + `packages/shared/src/nav.ts`).

## Input
Báo cáo [web vs mockup](../docs/reviews/2026-11-23-web-vs-mockup-gaps.md) (Major: màn mockup có, web rơi vào `ComingSoon`). Mockup chuẩn: [s6-practice.md](../docs/specs/design/screens/s6-practice.md), `demo/js/screens/s6-practice.js`; spec sprint-6 tương ứng.

## Context
- `app/(app)/[program]/[[...slug]]/page.tsx` trả `ComingSoon` cho `shadowing`, `lessons`, `tutor`, `samples`, `tools`.
- Menu "Nghe & Nói" đã có tab Chính tả · Shadowing · Phát âm; Phát âm do [F8](2026-11-20-code-pronunciation-f8.md) làm — không đụng.
- Chấm AI dùng lại hạ tầng S4; lượt 80/ngày; chữ qua i18n riêng (`lib/i18n-s6/`).
- **Cần owner chốt trước khi chạy:** làm cả 5 màn hay chỉ Shadowing + Bài học (Trợ lý/Kho mẫu lớn).

## Plan
- [ ] Shadowing: lộ trình + bài + chấm (theo mockup), nối Nghe & Nói
- [ ] Bài học (`lessons`): danh sách + bài theo dạng đề (`qtype/lesson` đã thuộc road-tiers — dùng chung, không làm lại)
- [ ] Trợ lý / Kho mẫu / Công cụ: làm theo phạm vi owner chốt; phần chưa làm giữ `ComingSoon`
- [ ] Đối chiếu Impromptu và phản hồi Viết/Nói với mockup, sửa lệch
- [ ] Chụp 390/1440 sáng so ảnh `s6-*`; `npm test`, `tsc`, `lint` xanh
