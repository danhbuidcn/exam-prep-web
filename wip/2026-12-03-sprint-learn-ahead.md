# Sprint "Học vượt + cuốn hút" (Q35–Q41)

Trạng thái: 🔄 đang chạy bằng hàng đợi (`coord-run`, từ 2026-12-06)

## Handoff
- 2026-12-06: đã điều tra + sửa lỗi giao diện (v0.2.0) nên Bước 1 xong. Mở lại hàng đợi: Q35b (Bước 2, [simple-structure](2026-12-06-simple-structure.md)) → Q36 → Q37 ∥ Q38 → Q39 → Q40 → Q41. Q33 bỏ (đã release ở v0.2.0).
- Theo dõi: `.superpowers/workers/coord-run.out`, panel localhost:4401. Chạy lại: lệnh trong [docs/queue.md](../docs/queue.md).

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
Trạng thái: đã chạy (owner 2026-12-04: tự làm, chỉ quan tâm kết quả cuối). Đánh giá: [ui-ux-audit](../docs/reviews/2026-12-03-ui-ux-audit.md) (số # bên dưới là số mục trong đó).
- [x] Điều tra + đánh giá UI/UX, so với dailydictation.com và eslfast.com → `docs/reviews/2026-12-03-ui-ux-audit.md`.
- [x] Bước 1. Sửa lỗi thấy ngay (#5 cắt chữ, #6 bong bóng trống, #9 nút ✨ che, #14 toast đè, #20 tab bị cắt + ô lọc trùng). Nhỏ, không cần mockup. → Xong trong [ui-bug-fixes](2026-12-04-ui-bug-fixes.md), release v0.2.0.
- [ ] Bước 2. Cấu trúc gọn (#1–4, #8, #10): 1 "Hôm nay" duy nhất theo lộ trình (≤ 3 việc, 1 nút Bắt đầu), 4 tab Hôm nay · Lộ trình · Luyện tập · Tôi, gộp bản đồ Phát âm vào lộ trình, danh sách gọn + 6 lỗi còn mở. Mockup → code. → Q35b [simple-structure](2026-12-06-simple-structure.md).
- [ ] Bước 3. Học vượt + chọn tốc độ + thi vượt chặng → [learn-ahead](2026-12-03-learn-ahead.md).
- [ ] Bước 4. Thang Nghe 7 bậc từ dễ nhất (#15–17) + khuôn màn học chung theo màn phát âm (#12) → phần Nghe của [micro-lessons](2026-12-03-micro-lessons.md).
- [ ] Bước 5. Chia nhỏ các bài còn lại (ngữ pháp, từ vựng, mẹo) + cân lại Nghe/Nói ≥ 25% → [micro-lessons](2026-12-03-micro-lessons.md).
- [ ] Bước 6. Thêm đề → [more-tests](2026-12-03-more-tests.md) ∥ AI giám khảo Nói + shadowing mới (#13) → [ai-speaking](2026-12-03-ai-speaking.md).
- [ ] Bước 7. Làm mới hình ảnh (#18, #19, #11) → [ui-redesign](2026-12-03-ui-redesign.md); tốc độ (#21) → [speed-8](2026-12-03-speed-8.md).
- [ ] Bước 8. Kiểm toàn bộ giao diện + release → [sprint-release](2026-12-03-sprint-release.md).

### Kết quả
- (chưa có)
