# AI giám khảo Nói (Gemini free)

Trạng thái: ✅ xong · đã deploy PROD

### Input
- Đã có chấm Nói (`packages/core/src/ws/speaking-service.ts`) và Gemini key. Owner muốn AI chấm giao tiếp.

### Output
- **Phòng thi Nói với AI:** AI hỏi Part 1 → 2 → 3 như giám khảo (chữ + giọng đọc), người học ghi âm trả lời; có chế độ luyện nhanh 3 câu (~5 phút) cho bài hằng ngày.
- Chấm sau mỗi câu và cả bài: 4 tiêu chí (trôi chảy, từ vựng, ngữ pháp, phát âm) bằng band + 1 câu nhận xét dễ hiểu + "Nói lại thế này" (câu trả lời sửa) + từ phát âm sai.
- Giới hạn gói free: có hàng đợi/thông báo dễ hiểu khi hết lượt, không bao giờ hiện lỗi kỹ thuật cho người học.

### Context
- Sprint "Học vượt + cuốn hút": kế hoạch chung [sprint-learn-ahead](2026-12-03-sprint-learn-ahead.md). Lịch học của owner: [six-month-plan](2026-12-03-six-month-plan.md).
- Owner chỉ quan tâm cái người học **thấy**: đẹp, vui, dễ hiểu, nhanh, không lỗi giao diện. Owner cho toàn quyền, tự quyết rồi làm.
- Quy trình bắt buộc (decisions 2026-11-15): plan → mockup bấm được (`docs/specs/design/demo/`) + spec + ảnh → code theo mockup. UI dùng skill `ui-ux-pro-max`.
- Chữ hiển thị chỉ nằm trong i18n (decisions 2026-11-04). Chỉ dùng gói free (Gemini free, đã có `GEMINI_API_KEY` trong `apps/web/.env.local`).
- Kiểm ở 390 / 768 / 1440 px × sáng / tối; không tràn chữ, không vỡ khung, không lỗi console.

### Plan
- [x] Mockup phòng thi Nói + màn kết quả + ảnh: [spec](../docs/specs/design/screens/speaking-exam.md), `#/ielts/speaking/exam` trong demo.
- [x] Code theo mockup (dùng provider Gemini sẵn có), test với provider giả + 1 lần thật.
  - [x] Phần lõi + API (Q38a, không giao diện): [examiner.ts](../packages/core/src/ws/examiner.ts), [examiner-routes.ts](../apps/api/src/examiner-routes.ts). Kết quả: xem `### Kết quả` của mục Q38a trong [queue](2026-11-29-queue.md).
  - [x] Giao diện phòng thi + màn kết quả gọi API trên (Q38).
- [x] Gắn vào curriculum: mục speaking hằng ngày mở `/ielts/speaking/exam?mode=quick` ([hrefs.ts](../packages/core/src/road/hrefs.ts)); thẻ vào phòng thi ở danh sách Nói.
- [x] Ghi Kết quả.

### Kết quả

- Xong và đã deploy PROD 2026-12-08: xem `### Kết quả` của mục Q38 trong [queue](2026-11-29-queue.md).
