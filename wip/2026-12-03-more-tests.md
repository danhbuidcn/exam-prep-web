# Thêm đề Nghe/Đọc Academic

Trạng thái: ⏳ trong hàng đợi

### Input
- App chỉ có 2 đề Nghe + 3 bài Đọc (`content/seed/ielts-tests/`); 54 buổi Nghe dùng lại ~8 audio.

### Output
- Thêm ≥ 8 đề Nghe (4 Section, đủ dạng câu) + ≥ 8 đề Đọc Academic (3 Passage, đủ dạng câu), nội dung tự viết (không chép đề Cambridge), audio bằng cách đang dùng cho đề hiện có.
- Mỗi câu có giải thích đáp án bằng tiếng Việt đơn giản + chỉ chỗ trong bài/transcript.
- Curriculum dùng đề mới, không lặp 1 đề quá 2 lần trong lộ trình.

### Context
- Sprint "Học vượt + cuốn hút": kế hoạch chung [sprint-learn-ahead](2026-12-03-sprint-learn-ahead.md). Lịch học của owner: [six-month-plan](2026-12-03-six-month-plan.md).
- Owner chỉ quan tâm cái người học **thấy**: đẹp, vui, dễ hiểu, nhanh, không lỗi giao diện. Owner cho toàn quyền, tự quyết rồi làm.
- Quy trình bắt buộc (decisions 2026-11-15): plan → mockup bấm được (`docs/specs/design/demo/`) + spec + ảnh → code theo mockup. UI dùng skill `ui-ux-pro-max`.
- Chữ hiển thị chỉ nằm trong i18n (decisions 2026-11-04). Chỉ dùng gói free (Gemini free, đã có `GEMINI_API_KEY` trong `apps/web/.env.local`).
- Kiểm ở 390 / 768 / 1440 px × sáng / tối; không tràn chữ, không vỡ khung, không lỗi console.

### Plan
- [ ] Đề tự sinh theo pipeline hiện có (`content/scripts/ielts-tests/`), kiểm cấu trúc + đáp án tự động.
- [ ] Audio + seed local; nạp PROD ở bước release của sprint.
- [ ] Gắn đề mới vào curriculum + test không lặp.
- [ ] Ghi Kết quả.

### Kết quả

- (chưa có)
