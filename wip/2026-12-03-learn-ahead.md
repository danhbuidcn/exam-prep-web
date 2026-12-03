# Học vượt + chọn tốc độ + thi vượt chặng

Trạng thái: ⏳ trong hàng đợi

### Input
- Học xong bước hôm nay thì học tiếp bước sau ngay (bỏ luật "1 ngày thật = 1 ngày học", bỏ nút "Sang ngày mai").
- Lộ trình 1 năm nhưng có thể xong trong 6 tháng. Owner chọn A + C.

### Output
- **A. Mở tự do:** xong mục bắt buộc của bước → bước sau mở ngay, có hiệu ứng mở khoá. Kiểm tra chặng < 70% → gợi ý ôn (không khoá).
- **Chọn tốc độ** (khảo sát + Tài khoản): 12 tháng (1 bước/ngày) · 9 tháng · 6 tháng. "Hôm nay" hiện mục tiêu theo tốc độ: vd "Hôm nay: Bước 23 → 24 (2 bước)". Chế độ 6 tháng tăng dần như lịch owner: tuần đầu 1 bước/ngày, từ ngày 31 đủ ~2 bước/ngày.
- Thanh trên bản đồ: "Đúng tiến độ / Đi trước 3 ngày / Chậm 2 ngày" + ngày dự kiến xong.
- **C. Thi vượt chặng:** nút "Thi vượt" ở dải chặng; bài trộn 15–20 câu ~10 phút; đạt ≥ 80% → cả chặng thành ✓ (màu khác "đã học"), mở chặng sau.
- Chuỗi ngày: ngày đạt = xong ít nhất mục tiêu tối thiểu của tốc độ đã chọn.

### Context
- Sprint "Học vượt + cuốn hút": kế hoạch chung [sprint-learn-ahead](2026-12-03-sprint-learn-ahead.md). Lịch học của owner: [six-month-plan](2026-12-03-six-month-plan.md).
- Owner chỉ quan tâm cái người học **thấy**: đẹp, vui, dễ hiểu, nhanh, không lỗi giao diện. Owner cho toàn quyền, tự quyết rồi làm.
- Quy trình bắt buộc (decisions 2026-11-15): plan → mockup bấm được (`docs/specs/design/demo/`) + spec + ảnh → code theo mockup. UI dùng skill `ui-ux-pro-max`.
- Chữ hiển thị chỉ nằm trong i18n (decisions 2026-11-04). Chỉ dùng gói free (Gemini free, đã có `GEMINI_API_KEY` trong `apps/web/.env.local`).
- Kiểm ở 390 / 768 / 1440 px × sáng / tối; không tràn chữ, không vỡ khung, không lỗi console.

### Plan
- [ ] Mockup bấm được các trạng thái: mở bước sau ngay, chọn tốc độ, thanh tiến độ, thi vượt (đạt/không đạt) + ảnh 4 cỡ × sáng/tối.
- [ ] Cập nhật spec (`docs/specs/design/screens/road.md`, F11) + `docs/decisions.md` (bỏ luật khoá ngày).
- [ ] Code theo mockup + test + e2e.
- [ ] Ghi Kết quả.

### Kết quả

- (chưa có)
