# Chuyển hàng đợi exam-prep-web sang `coord-run`
Nhánh: chore/queue-to-coord-run
Phụ thuộc: 2026-11-29-ep-profile-for-coordinator.md
Model: opus — thiết kế cutover an toàn cho hệ thống đang chạy thật

### Input
Owner (2026-11-29): "chuyển sang runner mới" (runner mới = `coord-run` trong AI_coordinator). Owner giao toàn quyền, chỉ quan tâm kết quả và chất lượng.

### Context
- Đọc trước: `~/Documents/projects/AI_coordinator/docs/queue-runner.md` (hành vi coord-run + đề xuất chuyển 1–5), `playbook/decisions.md`, bản `~/Documents/projects/AI_coordinator/profiles/exam-prep-web.md`.
- Hiện tại: `tools/queue-run.py` + `queue-supervisor.sh` + `queue-watchdog.sh` đọc `docs/queue.md` (bảng Q1…Q34, cột Cần/Trạng thái/File wip), spawn `tools/claude-worker.sh`; worker tự đổi dòng thành `done`. Có 2 làn song song (`QUEUE_ONLY`/`QUEUE_SKIP`, làn B ở `.worktrees/lane-b`).
- **HÀNG ĐỢI ĐANG CHẠY THẬT** (Q20b ở làn A, Q22 ở làn B, các Q còn lại là `todo`). **Cấm tuyệt đối** kill/làm gián đoạn worker đang chạy, sửa/ghi đè file chúng đang dùng, `git reset`/`checkout` thư mục chính, hay xoá `tools/queue-*` khi chúng còn dùng. Thư mục chính đang có thay đổi chưa commit của worker/owner (kể cả `.superpowers/workers/*`, `docs/specs/design/*`): không động vào, chỉ commit file của bạn bằng `git commit -- <path>`.
- Hành vi cần giữ nguyên: worker commit thẳng `main` và push sau mỗi lô (xem commit `2c9370c`), thứ tự Q (phụ thuộc mềm như hiện nay), việc 🚀 hoặc Q12/Q15/Q18/Q19/Q20 được deploy (quy trình release: sao lưu DB, dry-run, rollback), chỉ `--account personal`, 2 làn song song khi việc không đụng cùng file. Chọn cách coord-run đạt được điều này đơn giản nhất (không bắt buộc làm đúng như đề xuất; ghi lý do).
- Cổng tài nguyên, watchdog (30 phút), chờ hạn mức, lockfile: dùng của coord-run, đừng viết lại.

### Plan
- [ ] Đọc `docs/queue-runner.md`, `tools/queue-run.py`, `queue-supervisor.sh`, `queue-watchdog.sh`, `claude-worker.sh`, `docs/queue.md`; liệt kê hành vi cũ cần giữ và khác biệt với coord-run (bảng ngắn vào `### Kết quả`)
- [ ] Chuyển các dòng `todo`/đang chạy của `docs/queue.md` thành file plan cho coord-run (mỗi việc 1 mục `## Mục:` hoặc dùng file wip có sẵn), `Phụ thuộc:` mềm giữ nguyên thứ tự, `Deploy: có` cho việc được deploy kèm quy trình release trong mục đó; script chuyển đổi có test, chạy trên bản sao, so sánh với bảng cũ (cùng số việc, cùng thứ tự, không rớt việc)
- [ ] Thiết kế cutover không gián đoạn: việc đang chạy ở runner cũ chạy tới khi xong; script `tools/queue-cutover.sh` (idempotent, có lockfile) chờ worker đang chạy kết thúc, dừng runner cũ CHỈ bằng pid file/pid chính xác (không `pgrep -f`/`pkill -f`), rồi chạy `coord-run` cho phần còn lại; thử trên môi trường giả (worker giả) trước, gồm trường hợp kill giữa chừng rồi chạy lại
- [ ] `.gitignore` cho `.superpowers/workers/` và `.superpowers/sdd/`; `git rm -r --cached` các file trạng thái (làm trong script cutover trên thư mục chính, vì ở đó đang có sửa đổi chưa commit: chỉ bỏ theo dõi, không mất nội dung)
- [ ] Cập nhật `docs/queue.md` thành trang hướng dẫn ngắn (lệnh chạy mới, xem trạng thái, đặt `skipped`/`blocked`), bỏ đoạn mô tả runner cũ; `docs/decisions.md` thêm 1 dòng quyết định; `CLAUDE.md` chỉ sửa nếu có chỗ nhắc runner cũ
- [ ] Kích hoạt: khi nhánh đã merge và không có worker nào của runner cũ đang chạy, hoặc chạy `tools/queue-cutover.sh` nền để tự chuyển khi runner cũ rảnh; xác nhận bằng bằng chứng thật (panel/`state/workers`, pid, log) rằng runner mới đã nhận đúng việc kế tiếp và không có việc chạy hai lần
- [ ] Sau khi runner mới chạy ổn ≥ 1 việc thật: xoá `tools/queue-run.py`, `queue-supervisor.sh`, `queue-watchdog.sh` và tham chiếu tới chúng (commit riêng)
- [ ] Cuối: ghi trong `### Kết quả` bảng việc còn lại, cách theo dõi, và `bin/tokens` của chính worker này

### Kết quả
