# Làm rõ kiến trúc FE–BE–DB và luồng chạy

### Input
- Bạn (2026-11-03): hỏi `docs/superpowers` có cần không; cần sơ đồ architecture và phần giải thích FE, BE, DB, luồng hoạt động.

### Output
- Sơ đồ trực quan và tài liệu kiến trúc phân biệt hiện trạng code với kiến trúc FE/API tách riêng dự kiến.
- Giải thích luồng đăng nhập, truy cập dữ liệu và AI; làm rõ vai trò của `docs/superpowers/plans/`.

### Context
- Runtime hiện tại là Next.js trong `web/`; chưa có API service độc lập.
- User data qua cookie client + RLS; worker AI dùng service-role key ở server.
- S1 đang được triển khai; nhiều chức năng trong spec là kế hoạch, chưa có runtime.

### Plan
- [ ] Đối chiếu code hiện tại với spec kiến trúc và quyết định tách FE/API.
- [ ] Cập nhật kiến trúc, luồng hoạt động và sơ đồ trực quan; ghi rõ trạng thái hiện tại/tương lai.
- [x] Kiểm tra sơ đồ và tài liệu không mô tả chức năng dự kiến như đã triển khai.

### Kết quả
- Sơ đồ tương tác: `docs/specs/architecture/exam-prep.html`; nguồn: `exam-prep.architecture.json`.
- `archify validate --quality showcase`: 9/9 checks, 0 lỗi, 0 cảnh báo; browser visual-check pass tại 1440×900, 1600×1000, 1920×1080, 2048×1320.
- Cập nhật `docs/specs/architecture/index.md`, `docs/specs/index.md`, `docs/index.md` để giải thích hiện trạng FE/server/DB, luồng auth/AI và kiến trúc tách API dự kiến.