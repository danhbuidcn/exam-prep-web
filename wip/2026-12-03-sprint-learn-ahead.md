# Sprint "Học vượt + cuốn hút" (Q35–Q41)

Trạng thái: 🔄 đang chạy bằng hàng đợi (`coord-run`)

### Input
- Owner (2026-12-03): theo lộ trình mỗi ngày là đủ; học xong bước 1 hôm nay thì học tiếp bước 2, 3; lộ trình 1 năm, tăng tốc để xong trong 6 tháng (chọn A mở tự do + C thi vượt chặng).
- Chia nhỏ nội dung, giải thích đơn giản; giao diện sinh động, thân thiện, đẹp; tăng Nghe/Nói, tăng lượng đề; AI chấm giao tiếp bằng Gemini free.
- Owner chấm hiện tại: UI 6/10, tốc độ 6/10. Chỉ quan tâm cái người học thấy. Tự quyết, làm luôn.

### Output
- Người học mở app → biết ngay hôm nay học gì, học vượt được, thấy mình đi trước/chậm bao nhiêu.
- Bài dạng thẻ nhỏ, dễ hiểu; Nghe và Nói mỗi kỹ năng ≥ 25% giờ; ≥ 8 đề Nghe + ≥ 8 đề Đọc mới; phòng thi Nói với AI.
- UI ≥ 8/10 (checklist `ui-ux-pro-max`), tốc độ ≥ 8/10 (LCP ≤ 2 s, INP ≤ 150 ms, Lighthouse mobile ≥ 90). Không lỗi giao diện ở 390/768/1440 × sáng/tối.

### Context
- Lịch học owner: [six-month-plan](2026-12-03-six-month-plan.md). Lộ trình: `content/road/curriculum.json` (364 ngày, 36 chặng); spec [road.md](../docs/specs/design/screens/road.md).
- Đã có: Gemini provider (`packages/core/src/ai/`), chấm Nói (`packages/core/src/ws/speaking-service.ts`), 5 bộ đề (`content/seed/ielts-tests/`).
- Q33 (kiểm cuối + deploy) đang kẹt ở lỗi chuyển trang trên bản production; release sprint (Q41) chờ Q33.

### Plan
Thứ tự: Q35 → Q36 → (Q37 ∥ Q38) → Q39 → Q40 → Q41. Mỗi việc đi plan → mockup → code.
- [ ] Q35 Học vượt + chọn tốc độ + thi vượt chặng → [learn-ahead](2026-12-03-learn-ahead.md)
- [ ] Q36 Chia nhỏ bài + giải thích dễ hiểu + tăng Nghe/Nói → [micro-lessons](2026-12-03-micro-lessons.md)
- [ ] Q37 Thêm đề Nghe/Đọc Academic → [more-tests](2026-12-03-more-tests.md)
- [ ] Q38 AI giám khảo Nói (Gemini free) → [ai-speaking](2026-12-03-ai-speaking.md)
- [ ] Q39 Làm mới giao diện ≥ 8/10 → [ui-redesign](2026-12-03-ui-redesign.md)
- [ ] Q40 Tốc độ ≥ 8/10 → [speed-8](2026-12-03-speed-8.md)
- [ ] Q41 Kiểm toàn bộ giao diện + release (`docs/release.md`, `scripts/release.sh`) → [sprint-release](2026-12-03-sprint-release.md)

### Kết quả
- (chưa có)
