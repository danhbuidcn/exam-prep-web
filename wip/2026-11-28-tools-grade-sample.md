# Công cụ: dán bài để chấm + sinh bài mẫu (thay "Sắp có" ở Công cụ)

Nhánh: main.
Phụ thuộc: việc trước trong docs/queue.md

### Input
`toolsMoreTitle` + `s6.tools.soonBody`: "Dán bài có sẵn để chấm và tự sinh bài mẫu theo đề đang được làm".

### Output
- Màn Công cụ có 2 chức năng chạy được: dán bài Viết để chấm AI (cùng thang chấm S4), sinh bài mẫu band mục tiêu cho đề đang làm; giới hạn dùng theo `AI_DAILY_LIMIT`, trạng thái đang chờ/lỗi/hết lượt rõ ràng.
- Mockup trước, code khớp mockup; test (AI giả) + e2e.

### Context
- Tái dùng hàng đợi AI + chấm của S4 (`packages/core` jobs, Gemini); đừng gọi Gemini thật trong test.
- Giữ trong giới hạn gói free; không thêm dịch vụ trả phí.

### Plan
- [ ] Đọc chấm AI + jobs hiện có; chốt luồng 2 chức năng
- [ ] Mockup màn Công cụ
- [ ] Core + API + web; test với AI giả; e2e + ảnh
- [ ] Bỏ khối "Sắp có" ở `tools/page.tsx`; push
## Kết quả
