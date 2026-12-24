# Mockup khổ điện thoại: cập nhật giống code thật

Phụ thuộc: 2026-12-24-mobile-ui-fixes-2.md

## Input
Owner (2026-12-24): "cập nhật mock up moble như code thật"

## Context
- Mockup duy nhất: `docs/specs/design/` (demo `demo/`, mô tả `screens/*.md`, ảnh `screenshots/`; chụp bằng `tools/mockup-shots.mjs`; so cạnh nhau bằng `tools/mockup-vs-web.mjs`). Quy định: `docs/decisions.md` dòng 86–87.
- Hướng: lần này **code thật là chuẩn**, mockup sửa theo code (ngược lần 2026-12-08, [mockup-web-sync](2026-12-08-mockup-web-sync.md), khi đó owner chọn "chỉ sửa code web"). Không sửa code web/app trong việc này.
- Chỉ khổ điện thoại 390×844 (quyết định owner 2026-12-24: chỉ làm khổ điện thoại, web giữ chạy). Khổ 768/1440 của mockup giữ nguyên, không xoá.
- Gồm cả màn mới chưa có/ khác trong mockup: Gia sư AI toàn màn hình trên điện thoại, màn Tôi (bỏ thanh trên + dòng phiên bản), Hằng ngày/Chủ đề, Cài đặt → API key, Shadowing.
- Chờ đợt 2 sửa giao diện điện thoại ([mobile-ui-fixes-2](2026-12-24-mobile-ui-fixes-2.md)) xong để mockup khớp bản cuối. Web cần đăng nhập: dùng lại Supabase local + tài khoản thử mà đợt 2 ghi ở mục "Dựng môi trường thử" (`docker compose up -d`; tắt khi xong). KHÔNG dùng/tạo tài khoản PROD.
- RAM máy ít: chụp tuần tự, tắt stack khi xong.
- Không deploy. Cỡ: M.

Lịch: qa → dev → qa

## Mục: So lệch
Vai: qa
- [ ] Chụp web (local) và mockup cạnh nhau ở 390×844 cho mọi màn có trong cả hai (`tools/mockup-vs-web.mjs`, thêm cỡ 390 nếu tool chưa có); ảnh vào `docs/reviews/2026-12-24-mockup-mobile/`
- [ ] Bảng lệch `docs/reviews/2026-12-24-mockup-mobile/index.md`: màn · lệch gì (bố cục/màu/chữ/hành vi/thiếu màn) · ảnh; ghi số màn lệch
- [ ] Chia ô việc ở mục Sửa mockup theo nhóm màn (≤ 5 ô)

### Kết quả

## Mục: Sửa mockup
Vai: dev
Phụ thuộc cứng: So lệch
- [ ] Sửa demo mockup (`docs/specs/design/demo/`) theo bảng lệch, nhóm khung chung trước (thanh dưới, thanh trên, Gia sư AI), rồi từng nhóm màn
- [ ] Thêm màn còn thiếu; cập nhật `screens/*.md` liên quan
- [ ] Chụp lại ảnh 390 vào `screenshots/` bằng `tools/mockup-shots.mjs`; `node tools/check-doc-links.mjs` sạch

### Kết quả

## Mục: Kiểm lại
Vai: qa
Phụ thuộc cứng: Sửa mockup
- [ ] Chạy lại so cạnh nhau 390; ghi màn còn lệch (nếu có) vào bảng lệch
- [ ] Kết luận đạt / chưa đạt; tắt stack docker

### MR
