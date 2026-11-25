# Code Đường học theo tầng (nghiên cứu 0 → 7.0) + Viết câu/đoạn + Kiểm tra mốc 3 điều kiện
Nhánh: .

Read /home/thuongbv/.claude-personal/plugins/cache/pstack-claude/pstack/0.9.151/skills/poteto-mode/worker.md before anything else (bộ pstack, owner yêu cầu 2026-11-23).

Trạng thái: 🔄 coord-run (mockup tầng đã gộp main)

## Input
Owner (2026-11-20): áp lộ trình 0 → 7.0 vào Đường học; code luôn sau mockup. Spec: [F11](../docs/specs/sprint-5/F11-road.md) (mục Nội dung theo tầng, Kiểm tra mốc, Link sâu, Cần sửa code), [F6](../docs/specs/sprint-5/F6-weekly-plan.md), Viết ngắn `docs/specs/sprint-4/F9-short-writing.md`; nghiên cứu [ielts-0-to-7-roadmaps.md](../docs/specs/sprint-5/research/ielts-0-to-7-roadmaps.md). Mockup: demo chung (đường theo tầng, `/ielts/writing/short`, `/ielts/plan/milestone/…`, chặng Ôn luyện, `/ielts/plan/week`), danh sách [s5-plan-stats.md](../docs/specs/design/screens/s5-plan-stats.md), [s4-write-speak.md](../docs/specs/design/screens/s4-write-speak.md), ảnh `s5-tiers-*`, `s4-short-writing-*`.

## Context
- Đường đã code (2026-11-19): `packages/core/src/road/curriculum.ts` sinh đường tĩnh, tiến độ ở `road_item_progress`. S4 Viết/Nói đã gộp main (6657036): dùng lại chấm AI của S4 cho Viết ngắn.
- Migration DB Cá nhân: timestamp `202611202000xx`.
- Việc `pronunciation` trỏ `/ielts/pronunciation/step/next?from=road&node=…` (màn do [code-pronunciation-f8](2026-11-20-code-pronunciation-f8.md) làm song song). Chưa có màn → như `grammar` (bảng Link sâu F11).
- Số từ đã thuộc = thẻ FSRS trạng thái Review (bảng SRS của S3/F9).
- Chạy song song với F8 và F9: không sửa file của 2 việc đó.

## Plan
Chi tiết (bước 1, sau khi đọc code):
- Mục có màn chưa có trên main thì **thay tại chỗ** (giữ vị trí → khoá mục `u…s…i…` không đổi khi màn có sau): `pronunciation` → `grammar` (tới khi F8 gộp: bỏ khỏi `PENDING_SCREEN_KINDS`), `listening_graded` / `reading_graded` → chính tả / từ mới / ngữ pháp (cái đầu chưa có trong bước), `foundation_check` → `grammar_check`, `question_type_lesson` → luyện đúng dạng đề chính của chặng. Màn Nghe/Đọc theo cấp, Kiểm tra chặng nền tảng, Bài học dạng đề không thuộc việc này.
- Định dạng: mục Đọc/Nghe mang `questionType` = dạng đề chính → `resolveRoadTargets` chọn part có dạng đó. Chính xác: mẫu riêng dồn Viết/Nói (mockup chỉ có mẫu tạm).
- Viết Task 1/2 → `/ielts/writing/[id]?task=`, Nói → `/ielts/speaking/[id]?parts=1` (Tiền IELTS/Nền tảng) hoặc `1,2,3`; màn S4 nhận `from=road` (thoát "‹ Lộ trình", kết quả có `RoadFinish`).
- Kiểm tra mốc: cúp = bước riêng sau chặng cuối mốc (mục `m{m}c1`); Chặng Ôn luyện lần r = 10 bước khoá `m{m}r{r}s{bước}i{mục}`, bước 10 có mục kiểm tra lại. Mỗi lần chưa đạt chèn 1 Chặng Ôn luyện; từ lần 2 thêm gợi ý. Kết quả lưu bảng `road_milestone_checks`; số từ đã thuộc = hàm SQL đếm từ có thẻ `review`. Chấm mốc cần 1 đề Chế độ thi xong sau khi cúp sáng; trang `/ielts/plan/milestone/[m]` là nơi bắt đầu (điều kiện + "Làm đề Chế độ thi") và hiện kết quả.

- [x] `curriculum.ts`: nội dung theo tầng (chặng 1–12 không dạng đề IELTS; ngữ pháp 1 chủ đề/chặng theo thứ tự F11; Phát âm F8 mỗi bước ở Tiền IELTS, 2 bước 1 mục ở Nền tảng; Viết câu 3–7 → Viết đoạn 8–12; Định dạng 1 dạng đề chính/chặng); bật Viết/Nói S4 trên đường (`ROAD_ENABLED_KINDS`); test
  - Kết quả: mẫu bước theo `TPL` mockup (Chính xác: mẫu riêng Đọc 40/Viết T2 · Nghe/Nói P1–3 · Viết T1/Nói); `PENDING_SCREEN_KINDS` thay tại chỗ (`buildItems`, mục giữ `planned`); `FOUNDATION_GRAMMAR` → `nextGrammarLessonIn` (chủ đề ngữ pháp có bài đầu tiên); `MAIN_QUESTION_TYPES` → `resolveRoadTargets` lọc part có dạng đó; Viết T1/T2 + Nói chọn đề chưa làm (`listWriting`/`listSpeaking`), Nói `parts=1` ở Tiền IELTS/Nền tảng. Màn S4 nhận `from=road` (thoát "‹ Lộ trình" hiện cả trên điện thoại, kết quả có `RoadFinish`). Dải chặng/danh sách chặng hiện trọng tâm (ngữ pháp/dạng đề). Test core 24/24, web road 10/10, `tsc` xanh.
- [x] Mẫu tuần F6 (`generateWeek`) theo bảng mới của Tiền IELTS / Nền tảng; test
  - Kết quả: `WEEK_TEMPLATES` pre/foundation theo bảng F6 (Nghe/Đọc theo cấp, Viết câu/đoạn, Phát âm, CN = `foundation_check`); đổi điểm yếu chỉ giữa Nghe/Đọc theo cấp, Nói, Viết câu/đoạn; thay thế/độn giờ không bao giờ ra dạng đề IELTS; `shortWriting` đổi Viết câu → Viết đoạn; CN thi thử thay `foundation_check`. Test plan 39/39. `AVAILABLE_KINDS` giữ nguyên (việc chưa có tín hiệu "xong hôm nay" vẫn được thay khi lưu tuần).
- [x] Viết câu/đoạn: API + màn `/ielts/writing/short` (chấm AI từng câu, hết lượt AI thì lưu chấm sau), `from=road`
  - Kết quả: bảng `short_writing_attempts` (migration `20261120200001`); đề theo chặng 3–12 × 2 biến thể (`short-text.ts`, chữ hiển thị `sw.prompt.u{unit}v{n}` trong i18n S4), xoay vòng theo số bài đã nộp; job hàng đợi `grade_short_writing` (1 lượt AI, hết lượt → chờ, mở lại thấy kết quả), bỏ fix không có trong câu; API `POST/GET/PUT /ielts/writing/short…` (open, draft, submit, refresh, regrade). Màn: đề + yêu cầu (đếm được tự ✓, còn lại "AI kiểm tra"), tự lưu, Nộp tắt tới khi đủ; kết quả điểm /10 + chip + Cấu trúc đoạn + Nhận xét từng câu (gạch đỏ/chữ xanh, Câu tốt hơn); `from=road` → "‹ Lộ trình" + `RoadFinish` ngay khi nộp (cả khi hết lượt). Test API 4/4, core 4/4, `tsc` xanh. Chưa làm: đưa nhận xét vào danh sách Nhận xét/Nhật ký lỗi (bảng `feedback` chỉ nhận bài Task/Nói).
- [x] Kiểm tra mốc 3 điều kiện + màn kết quả + chặng Ôn luyện chèn khi chưa đạt (DB nếu cần); test
  - Kết quả: migration `20261120200002` (bảng `road_milestone_checks`, hàm `learned_word_count()`, khoá `road_item_progress` nhận `m{m}c1` / `m{m}r{r}s…i…`). Core: `road/milestone.ts` (cúp = bước 11 của chặng cuối mốc, `evaluateMilestone` 3 điều kiện, mẫu Chặng Ôn luyện dồn vào kỹ năng thấp/từ thiếu), `progress.ts` viết lại theo "chặng đường" (46 chặng + chặng Ôn luyện chèn sau chặng cuối mốc, khoá `m1r1`), `milestone-service.ts` (`readMilestone`, `runMilestoneCheck`: cần cúp đang sáng + 1 đề Chế độ thi nộp sau lúc cúp sáng). API `GET /ielts/road/milestones/:m`, `POST …/check`, `/ielts/road/units/:key` nhận `m1r1`. Web: cúp + vạch "Mốc m · Band x", cúp làm lại (xám, viền cam đứt, toast), dải Chặng Ôn luyện sọc cam + "Thiếu: …", danh sách chặng có Ôn luyện, thẻ "Đạt Mốc m / Đã chèn Chặng Ôn luyện" (đóng được) + toast, trang `/ielts/plan/milestone/[m]` (3 điều kiện, Làm đề Chế độ thi → Chấm mốc, đạt → mở Mốc sau, chưa đạt → Chặng Ôn luyện, lần 2 → gợi ý). Test core 311/311 (road 29), API 52/52 (mốc 5: khoá → sáng → cần đề thi → chưa đạt → Ôn luyện → chưa đạt lần 2 → đạt mở chặng 13), web road 12/12, `tsc` + `eslint` xanh.
- [ ] Web giống mockup 390/768/1440 × sáng/tối; e2e (`tools/road-e2e.mjs` mở rộng) + ảnh `docs/reviews/2026-11-20-road-tiers/`; `npm test`, `tsc`, `lint` xanh; tự review, sửa Critical/Important

## Kết quả
