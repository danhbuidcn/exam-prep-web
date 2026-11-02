# Xây web học IELTS + TOEIC cá nhân

Tạo: 2026-10-31 · Trạng thái: 🔄 đang làm (bạn giao toàn quyền, không cần duyệt từng bước)

## Handoff (2026-10-31 14:40)

- Leader = acc2 (sắp hết token); code + review giao acc3/acc1 qua `tools/claude-worker.sh <acc> <name> <prompt> <worktree> sonnet`. Kết quả ở `.superpowers/workers/<name>.out`.
- Đã xong đợt 2026-10-31 15:45: fix T5/6/8, Task 9 + fix review (88/88 test, build ok), bộ từ A1–B1 (`content/vocab/a1-b1.jsonl`, 5.021 từ). Đã merge vào `s1-foundation` và push. Không còn worker nào chạy.
- Bạn chốt (2026-10-31): giao diện thật bấm được với dữ liệu mẫu trước (Task 9b), không làm mockup tĩnh; chạy tuần tự khi đụng chung file/DB; người học không thấy chữ kỹ thuật.
- 2026-10-31 15:20: bạn yêu cầu dừng sau đợt này (review Task 9 + bộ từ vựng) để tiết kiệm token. Không giao việc mới cho tới khi bạn bảo chạy tiếp.
- Tiếp theo: merge `s1-fix*` vào `s1-foundation` → Task 9 (acc1) → review (acc3) → Task 9c (tách FE/BE, monorepo) → Task 9b (giao diện bấm được) → bạn bấm thử → Task 10 → Task 7. Plan: `docs/superpowers/plans/2026-10-31-s1-foundation.md`.
- Supabase local dùng chung (`supabase_db_web`): worker không được `db reset`/start/stop.

### Input

- Bạn (2026-10-31): web cá nhân học tiếng Anh từ cơ bản đến IELTS 7.0, bao quát 4 kỹ năng trong một web. Giao toàn quyền ([decisions.md](../docs/decisions.md)).
- Yêu cầu đã chốt: [docs/specs/index.md](../docs/specs/index.md).

### Output

- `docs/specs/` gồm thiết kế và tài liệu từng sprint.
- Code web chạy được trên máy.

### Plan

- [x] P5. Spec: [docs/specs/](../docs/specs/index.md).
- [x] P6. Kế hoạch S1: [2026-10-31-s1-foundation.md](../docs/superpowers/plans/2026-10-31-s1-foundation.md) (8 task). Các sprint sau lập kế hoạch khi tới lượt.
- [ ] P7. Code đủ mọi màn và chức năng IELTS + TOEIC theo spec (nội dung mẫu), chia sprint theo nhóm chức năng.
- [ ] P8. Nạp nội dung thật (S8).

## Kết quả

- 2026-10-31 — P5, P6 xong. Bắt đầu P7 trên nhánh `s1-foundation`, mỗi task 1 agent lập trình + 1 agent review.
- 2026-10-31 — Bạn chốt: có đăng nhập + khảo sát đầu vào; thiết kế cho ≤10 người; Supabase (local khi dev, Cloud Free khi dùng thật); thứ tự mới S1 → S3 (+ nội dung A1–B1) → S2 → S5 → S4 → S6 → S7 → S8.
