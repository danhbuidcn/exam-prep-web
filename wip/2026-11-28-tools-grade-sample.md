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
Quyết định (worker, không hỏi owner): gọn nhất = chấm/sinh bài **Viết Task 2** đồng bộ qua `askNow` (cùng hạn mức `AI_DAILY_LIMIT`, cache), **không** thêm bảng, không lưu lịch sử (spec F6 "Lịch sử" để sau). Mockup F6 đã có sẵn `wt2-check` / `wt2-sample` (`s6-practice.js`) → dùng lại, không vẽ mới. Chấm Nói, Task 1, thư GT: chưa làm.
- [x] Đọc chấm AI + jobs hiện có; chốt luồng 2 chức năng
- [x] Mockup màn Công cụ (đã có `wt2-check`, `wt2-sample` trong demo F6)
- [ ] Core (`ws/tools.ts`: chấm bài dán dùng `gradeWriting`, handler `sample_writing`) + test AI giả
- [ ] API `POST /ielts/tools/grade-writing`, `/sample-writing` + web trang `/ielts/tools/writing` + i18n + test
- [ ] Bỏ khối "Sắp có" ở `tools/page.tsx`; kiểm thật (build/test); push
## Kết quả
