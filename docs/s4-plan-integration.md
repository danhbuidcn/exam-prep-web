# Cắm Viết/Nói (S4) vào Đường học (S5) — danh sách việc

Dùng cho bước tích hợp sau khi S4 và S5 cùng nằm trên `main`. Chưa làm trong nhánh `feature/s4-finish`.

Hiện trạng: Đường học (`packages/core/src/plan/`) đã có loại việc `writing_t1`, `writing_t2`, `speaking`, `rewrite` trong [week-template.ts](../packages/core/src/plan/week-template.ts) nhưng chúng **chưa có trong `AVAILABLE_KINDS`**, nên máy chọn việc thay chúng bằng `FALLBACK_KINDS` (từ vựng, chép chính tả, ngữ pháp).

## 1. Bật loại việc Viết/Nói

- [ ] `week-template.ts`: thêm `writing_t1`, `writing_t2`, `speaking`, `rewrite` vào `AVAILABLE_KINDS` (sửa lại chú thích "Writing, speaking (S4) … come later").
- [ ] `week-template.ts`: thêm `"w"` và `"s"` vào `PRACTICE_SKILLS` nếu muốn kỹ năng trọng tâm được chọn trong Viết/Nói (hiện chỉ `r`, `l`). Kiểm tra `generate-week.ts` và `adaptive.ts` không giả định chỉ có R/L.
- [ ] Giữ giới hạn "tối đa 3 việc chấm AI mỗi ngày" (`AI_KINDS`) — đã có, chỉ cần kiểm tra lại bằng test sau khi bật.

## 2. Chọn đề cho từng việc (`pick-content.ts`)

- [ ] `writing_t1` / `writing_t2`: chọn 1 đề Viết chưa làm gần đây từ `writing_prompts` (bên Nội dung), theo dạng cần học (xem mục 5). `contentRef` = `test_id` của đề; lưu thêm task (1 hoặc 2).
- [ ] `speaking`: chọn Part/đề Nói chưa làm (hoặc 1 lượt Impromptu khi việc chỉ 10 phút); `contentRef` = `test_id` hoặc id chủ đề Impromptu.
- [ ] `rewrite`: không cần đề; trỏ tới thẻ "Nâng cấp diễn đạt" của bài chấm gần nhất chưa sửa hết (`/ielts/feedback/<id>`). Không có bài nào → bỏ qua việc này (fallback).

## 3. Đường dẫn khi bấm việc (`apps/web/src/components/plan/shared.tsx`, `taskHref`)

- [ ] `writing_t1` / `writing_t2` → `/ielts/writing/<contentRef>?task=1|2` (luyện 1 task, không tính band).
- [ ] `speaking` → `/ielts/speaking/<contentRef>?parts=1,2,3` hoặc `/ielts/impromptu`.
- [ ] `rewrite` → `/ielts/feedback/<writingAttemptId|speakingAttemptId>#rewrite`.
- [ ] Biểu tượng đã có (`PenLine`, `Mic`); thêm biểu tượng cho `rewrite` nếu chưa có.

## 4. Tự đánh dấu xong (`completion.ts`)

`DayActivity` hiện chỉ đếm từ vựng, ngữ pháp, chép chính tả, đề Nghe/Đọc. Cần thêm đọc từ S4:

- [ ] `DayActivity`: thêm `writings: { task: 1 | 2; testRef: string | null }[]`, `speakings: number` (gồm Impromptu), `rewrites: number`.
- [ ] Nguồn dữ liệu (trong `data.ts` của plan): `writing_submissions` có `status in ('graded','grading')` và `submitted_at` trong ngày (kèm `task`, `prompt_ref`); `speaking_attempts` đã nộp trong ngày; thẻ rewrite đã kiểm tra đúng trong ngày (bảng thẻ/`xp_events` kind rewrite).
- [ ] `consume()`: thêm nhánh `writing_t1` / `writing_t2` (khớp `task`, ưu tiên cùng `contentRef`), `speaking`, `rewrite`.
- [ ] Bài `too_short` không được tính là đã làm.

## 5. Mức thành thạo theo dạng bài (`mastery.ts`, `stats-service.ts`)

- [ ] `stats-service.ts` đang truyền `[]` cho `masteryOf("wt2" | t1 | "sp2", …)` ("No graded Writing / Speaking yet"). Thay bằng danh sách `GradedTask[]` lấy từ `feedback` (S4) theo thứ tự thời gian: dạng đề (`writing_prompts.type`, `speaking_prompts` category), band đạt được.
- [ ] Xác định "đạt" cho 1 lượt chấm: band của bài ≥ band vòng hiện tại (`firstRoundBand`) — chốt cùng owner.
- [ ] Bài mẫu band 9 chưa có (S6) → không phụ thuộc vào đó.

## 6. Dự đoán band và Kiểm tra đầu vào

- [ ] `readBandInput` / `band.ts`: dùng band Viết/Nói thật từ `feedback.overall` (bài đã chấm, ưu tiên cả đề `scope = 'full'`) thay cho ước lượng; `writingTestBand` (Task 2 tính gấp đôi) đã có trong core S4.
- [ ] Kiểm tra đầu vào (`/ielts/diagnostic`): spec cho dùng lại màn Viết/Nói của S4 — thêm bước Viết 1 task + Nói 1 part ở cuối, dùng cùng `startWriting` / `startSpeaking` (attempt kind riêng để không lẫn với bài luyện). Quyết định cùng owner có đưa vào lượt đầu hay để sau.

## 7. Thông báo, XP, Bảng điều khiển

- [ ] Thẻ "Việc hôm nay" ở `/ielts/dashboard`: hiển thị việc Viết/Nói và trạng thái "đang chấm" (bài đã nộp nhưng `grading`) thay vì "chưa làm".
- [ ] XP: S4 đã cộng +20 XP khi nộp Viết/Nói, +10/+20 khi sửa đúng thẻ. Kiểm tra `award_xp` không cộng đôi khi việc Đường học cũng cộng.
- [ ] Hết lượt AI trong ngày (`quota`): việc Viết/Nói vẫn làm được (bài chấm ngày mai) — việc trong kế hoạch tính là xong khi đã nộp.

## 8. Test sau khi cắm

- [ ] `plan-logic.test.ts`: việc Viết/Nói xuất hiện đúng ngày theo `week-template`, không quá 3 việc AI/ngày.
- [ ] `services.test.ts` (cần Supabase local): nộp 1 bài Viết → việc `writing_t2` của hôm nay thành xong; Impromptu → `speaking` xong.
- [ ] Mở rộng `e2e-s5.mjs`: bấm việc Viết trên `/ielts/plan` → vào màn Viết → nộp → quay lại thấy việc đã xong.

## Điểm cần lưu ý khi merge

- `components/ws/ws-header.tsx` dùng riêng, không đụng `TakeHeader`.
- Lỗi "kết quả AI từ cache làm trang kết quả treo" đã sửa ở `jobs-state.ts` (`waitingState`); khi thêm việc mới dùng AI cache, giữ nguyên hành vi: job `done` mà chưa có `feedback` vẫn là "đang chấm" cho tới lần `refresh` kế tiếp.
