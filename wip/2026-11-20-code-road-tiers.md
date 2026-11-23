# Code Đường học theo tầng (nghiên cứu 0 → 7.0) + Viết câu/đoạn + Kiểm tra mốc 3 điều kiện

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
- [ ] `curriculum.ts`: nội dung theo tầng (chặng 1–12 không dạng đề IELTS; ngữ pháp 1 chủ đề/chặng theo thứ tự F11; Phát âm F8 mỗi bước ở Tiền IELTS, 2 bước 1 mục ở Nền tảng; Viết câu 3–7 → Viết đoạn 8–12; Định dạng 1 dạng đề chính/chặng); bật Viết/Nói S4 trên đường (`ROAD_ENABLED_KINDS`); test
- [ ] Mẫu tuần F6 (`generateWeek`) theo bảng mới của Tiền IELTS / Nền tảng; test
- [ ] Viết câu/đoạn: API + màn `/ielts/writing/short` (chấm AI từng câu, hết lượt AI thì lưu chấm sau), `from=road`
- [ ] Kiểm tra mốc 3 điều kiện + màn kết quả + chặng Ôn luyện chèn khi chưa đạt (DB nếu cần); test
- [ ] Web giống mockup 390/768/1440 × sáng/tối; e2e (`tools/road-e2e.mjs` mở rộng) + ảnh `docs/reviews/2026-11-20-road-tiers/`; `npm test`, `tsc`, `lint` xanh; tự review, sửa Critical/Important

## Kết quả
