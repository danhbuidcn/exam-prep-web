# Luật responsive cho mọi thiết kế

## Input

Owner 2026-11-05: mọi thiết kế phải responsive cho điện thoại, tablet, máy tính. Mỗi mockup gồm 3 file cho 3 loại máy.

## Plan

- [x] `docs/decisions.md` (mục Sản phẩm): thêm luật 390 / 768 / 1440px, mockup 3 file, thiếu → reviewer chặn.
- [x] `docs/specs/design-system.md`: thêm mục "Responsive" (bảng 3 loại máy, tên file mockup, không cuộn ngang, vùng bấm ≥ 44px).
- [x] `wip/index.md`: thêm 1 dòng.

## Kết quả

- 2026-11-05: đã sửa 3 file trên, chưa commit (phiên `lean-docs` đang sửa chung `design-system.md`, `wip/index.md`).
- Mockup S1 hiện là 1 file `sprint-1/design/mockups.html`, chưa tách 3 file: luật áp dụng từ nay.

## Plan 2 — tách mockup S1 thành 3 file (owner 2026-11-05: có)

- [ ] Tạo `sprint-1/design/mockups/app-mobile.html` (390px), `app-tablet.html` (768px), `app-desktop.html` (1440px) từ `mockups.html`: cùng nội dung, khung cố định đúng chiều rộng, sửa chỗ vỡ ở từng cỡ.
- [ ] Xoá `mockups.html`; sửa 3 link (`sprint-1/index.md`, `screens.md`, `design-system.md`).
- [ ] `design-system.md`: đổi tên file thành `<tên-mockup>-<máy>.html` (1 mockup chứa nhiều màn).
- [ ] Chụp 3 cỡ × sáng/tối, kiểm không cuộn ngang.
- Làm sau khi phiên `lean-docs` commit.
