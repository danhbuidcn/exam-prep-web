# Làm mới giao diện: sinh động, cuốn hút, dễ dùng (6 → ≥ 8/10)

Trạng thái: ⏳ trong hàng đợi

### Input
- Owner chấm UI hiện tại 6/10.

### Output
- Đo trước: chấm mọi màn chính theo checklist `ui-ux-pro-max` (thang 10) → bảng điểm trong Kết quả; mục tiêu ≥ 8/10 mỗi màn.
- Hướng: thân thiện kiểu app học ngôn ngữ (màu tươi, minh hoạ, nút to, khoảng trắng rộng, chữ dễ đọc), mỗi màn 1 việc chính, nhãn/giải thích ngắn bằng lời thường, trạng thái trống/đang tải/lỗi đều đẹp.
- Ưu tiên: Bản đồ lộ trình, Hôm nay, màn học thẻ, kết quả bài, Từ vựng, Đề thi, Tài khoản, điều hướng điện thoại.
- Hiệu ứng nhỏ có ý nghĩa (mở khoá bước, xong mục, chuỗi ngày), tôn trọng giảm chuyển động.

### Context
- Sprint "Học vượt + cuốn hút": kế hoạch chung [sprint-learn-ahead](2026-12-03-sprint-learn-ahead.md). Lịch học của owner: [six-month-plan](2026-12-03-six-month-plan.md).
- Owner chỉ quan tâm cái người học **thấy**: đẹp, vui, dễ hiểu, nhanh, không lỗi giao diện. Owner cho toàn quyền, tự quyết rồi làm.
- Quy trình bắt buộc (decisions 2026-11-15): plan → mockup bấm được (`docs/specs/design/demo/`) + spec + ảnh → code theo mockup. UI dùng skill `ui-ux-pro-max`.
- Chữ hiển thị chỉ nằm trong i18n (decisions 2026-11-04). Chỉ dùng gói free (Gemini free, đã có `GEMINI_API_KEY` trong `apps/web/.env.local`).
- Kiểm ở 390 / 768 / 1440 px × sáng / tối; không tràn chữ, không vỡ khung, không lỗi console.

### Plan
- [ ] Chấm điểm hiện tại từng màn (ảnh + bảng).
- [ ] Mockup hướng mới (design system cập nhật + các màn ưu tiên) + ảnh 4 cỡ × sáng/tối.
- [ ] Code theo mockup, từng màn một, e2e + so ảnh.
- [ ] Chấm lại → bảng trước/sau.
- [ ] Ghi Kết quả.

### Kết quả

- (chưa có)
