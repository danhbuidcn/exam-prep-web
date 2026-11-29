# Xoá runner hàng đợi cũ và dọn làn B
Nhánh: chore/remove-old-queue-scripts

### Input
Owner (2026-11-29): giao toàn quyền. Runner mới `coord-run` đã hoàn tất Q22, Q22b, Q23, Q24 (xem `~/Documents/projects/AI_coordinator/state/workers/ep-queue-q*.json`), nên bỏ runner cũ.

### Context
- Hàng đợi ĐANG chạy thật trên `main` (Q25 trở đi, in-place): không động vào thư mục chính ngoài việc merge của runner; chỉ làm trong worktree của bạn; không kill tiến trình nào; không `git reset/checkout/stash` ở thư mục chính.
- Xoá `tools/queue-run.py`, `tools/queue-supervisor.sh`, `tools/queue-watchdog.sh`, và các tham chiếu tới chúng (`grep -rn "queue-run\|queue-supervisor\|queue-watchdog\|QUEUE_ONLY\|QUEUE_SKIP"` trừ `tools/queue-cutover.sh`/`queue-to-plan.py`, cần giữ nếu còn tham chiếu thì sửa cho đúng). Giữ `tools/queue-to-plan.py` và `queue-cutover.sh` cho tới khi owner bỏ (ghi vào Kết quả nên xoá chúng khi nào).
- Làn B cũ `.worktrees/lane-b` (nhánh theo dõi origin/main) chứa thay đổi dở của worker cũ bị tắt (vd `apps/web/src/app/(app)/error.tsx`, `docs/specs/*`, `wip/2026-11-28-lists-pagination.md`). Việc Q22 mới đã xong trên main. So sánh: có gì độc nhất, chưa có trên main thì lưu lại (patch vào `ai_logs`-ngoài-git hoặc ghi trong Kết quả); nếu mọi thứ đã có trên main hoặc bị thay thế thì gỡ worktree bằng `git worktree remove` (không `--force` khi còn thay đổi chưa lưu; nếu còn thì giữ nguyên và báo).
- Commit tiêu đề 1 dòng; quy tắc docs ngắn.

### Plan
- [ ] Liệt kê tham chiếu tới script cũ; xoá và sửa tham chiếu; kiểm `bash -n`/lint liên quan và `docs/queue.md` còn đúng
- [ ] So sánh lane-b với main, quyết định giữ/gỡ theo Context, ghi lý do
- [ ] Tests liên quan xanh; ghi `### Kết quả`

### Kết quả
