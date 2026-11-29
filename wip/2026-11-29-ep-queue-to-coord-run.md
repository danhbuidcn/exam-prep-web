## Handoff
Làm xong: converter, script cutover (đã test), docs. CHƯA làm (cần runner cũ rảnh + nhánh đã merge, worker không tự làm được): bước "Kích hoạt" và "xoá `queue-*` cũ".
Việc kế (coordinator/owner): 1) merge nhánh; 2) từ thư mục chính chạy `tools/queue-cutover.sh` (nền: `nohup setsid tools/queue-cutover.sh >>.superpowers/workers/cutover.out 2>&1 &`; `REPO_NAME` mặc định = tên thư mục `exam-prep-web`). Nó đóng băng + kill CHỈ 2 runner cũ (pid 616264, 616268; đã thử nhận diện đúng trên máy thật, chưa kill), chờ Q20b/Q22 xong, sinh `wip/2026-11-29-queue.md`, `.gitignore`, bỏ theo dõi `.superpowers/{workers,sdd}`, commit, push, chạy `coord-run`. 3) Xác nhận trên panel/`state/schedule.json`/log; 4) sau ≥ 1 việc thật chạy ổn: commit riêng xoá `tools/queue-run.py`, `queue-supervisor.sh`, `queue-watchdog.sh` (+ file `tools/queue-cutover*` nếu muốn).
Lưu ý merge: nhánh viết lại `docs/queue.md`; nếu worker cũ còn sửa bảng trên `main` thì lấy bản nhánh. Nên chạy cutover TRƯỚC khi merge hoặc merge khi không còn runner cũ (runner cũ đọc `docs/queue.md`). `wip/index.md` cần thêm dòng cho `wip/2026-11-29-queue.md` (tôi không sửa theo luật).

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
- [x] Đọc `docs/queue-runner.md`, `tools/queue-run.py`, `queue-supervisor.sh`, `queue-watchdog.sh`, `claude-worker.sh`, `docs/queue.md`; liệt kê hành vi cũ cần giữ và khác biệt với coord-run (bảng ngắn vào `### Kết quả`)
- [x] Chuyển các dòng `todo`/đang chạy của `docs/queue.md` thành file plan cho coord-run (mỗi việc 1 mục `## Mục:` hoặc dùng file wip có sẵn), `Phụ thuộc:` mềm giữ nguyên thứ tự, `Deploy: có` cho việc được deploy kèm quy trình release trong mục đó; script chuyển đổi có test, chạy trên bản sao, so sánh với bảng cũ (cùng số việc, cùng thứ tự, không rớt việc)
- [x] Thiết kế cutover không gián đoạn: việc đang chạy ở runner cũ chạy tới khi xong; script `tools/queue-cutover.sh` (idempotent, có lockfile) chờ worker đang chạy kết thúc, dừng runner cũ CHỈ bằng pid file/pid chính xác (không `pgrep -f`/`pkill -f`), rồi chạy `coord-run` cho phần còn lại; thử trên môi trường giả (worker giả) trước, gồm trường hợp kill giữa chừng rồi chạy lại
- [x] `.gitignore` cho `.superpowers/workers/` và `.superpowers/sdd/`; `git rm -r --cached` các file trạng thái (làm trong script cutover trên thư mục chính, vì ở đó đang có sửa đổi chưa commit: chỉ bỏ theo dõi, không mất nội dung)
- [x] Cập nhật `docs/queue.md` thành trang hướng dẫn ngắn (lệnh chạy mới, xem trạng thái, đặt `skipped`/`blocked`), bỏ đoạn mô tả runner cũ; `docs/decisions.md` thêm 1 dòng quyết định; `CLAUDE.md` chỉ sửa nếu có chỗ nhắc runner cũ
- [ ] Kích hoạt: khi nhánh đã merge và không có worker nào của runner cũ đang chạy, hoặc chạy `tools/queue-cutover.sh` nền để tự chuyển khi runner cũ rảnh; xác nhận bằng bằng chứng thật (panel/`state/workers`, pid, log) rằng runner mới đã nhận đúng việc kế tiếp và không có việc chạy hai lần
- [ ] Sau khi runner mới chạy ổn ≥ 1 việc thật: xoá `tools/queue-run.py`, `queue-supervisor.sh`, `queue-watchdog.sh` và tham chiếu tới chúng (commit riêng)
- [x] Cuối: ghi trong `### Kết quả` bảng việc còn lại, cách theo dõi, và `bin/tokens` của chính worker này

### Kết quả

**Hành vi cũ → coord-run**
| Hành vi cũ | coord-run | Xử lý |
| --- | --- | --- |
| `todo` đầu tiên có `Cần` đã done/skipped/blocked | `Phụ thuộc:` mềm (done/skipped/failed/blocked) | `Cần` → `Phụ thuộc:` (bỏ dep đã done), thứ tự bảng = thứ tự mục |
| 2 làn tay (`QUEUE_ONLY/SKIP`, `.worktrees/lane-b`) | việc độc lập tự chạy song song (tới `inplace_max`=5) | không cần làn: Q20b và Q22 không phụ thuộc nhau nên chạy cùng lúc |
| commit thẳng `main` + push | `repo-prompts/exam-prep-web.md` đã dặn; `Nhánh: main` = làm tại chỗ | dùng `Nhánh: main` (không worktree/MR) |
| deploy: tuple Q12/15/18/19/20 + 🚀 | `Deploy: có` theo mục | converter ghi + đoạn quy trình release vào mục |
| hết token → supervisor chờ 30 phút | `limit_wait` tới giờ reset | bỏ supervisor |
| 3 lỗi → `blocked` | 3 lỗi liên tiếp → blocked | như nhau |
| `blocked` tay trong bảng | `Trạng thái: skipped` ở mục | converter bỏ qua dòng blocked/skipped; `hold`/trạng thái lạ → báo lỗi |
| watchdog 40 phút (kill tool call treo) | watchdog riêng của coord (30 phút) | bỏ |
| `git pull --rebase --autostash` mỗi vòng | không pull | bỏ |
| flock theo `pgrep -f` (supervisor) | `state/run-<repo>.lock` | bỏ |
| worker tự đổi dòng bảng thành `done` | worker tick `- [ ]` cuối mục | ô cuối mục ghi rõ "tick CUỐI CÙNG" |

**Đã làm**
- [tools/queue-to-plan.py](../tools/queue-to-plan.py) + test (`python3 tools/queue-to-plan.test.py`): trên bảng thật ra đúng các mục `todo` (cùng số việc, cùng thứ tự, cùng phụ thuộc đã lọc; parser thật của coord đọc ra đủ mục, checklist, `Deploy`, `Nhánh: main`).
- [tools/queue-cutover.sh](../tools/queue-cutover.sh) + `queue-cutover.test.sh` (worker giả: bình thường, kill giữa lúc chờ rồi chạy lại, chạy lại khi đã xong; file chưa commit của owner không bị đụng; nội dung `.superpowers/*` còn nguyên sau `git rm --cached`).
- [docs/queue.md](../docs/queue.md) thành hướng dẫn; [docs/decisions.md](../docs/decisions.md) thêm 1 dòng. `CLAUDE.md` không nhắc runner cũ → không sửa.

**Quyết định tự đặt**
- Plan sinh lúc cutover (không sinh sẵn) để khớp trạng thái thật sau khi worker cũ xong; do đó `.gitignore`/untrack nằm trong script, không nằm trên nhánh (tránh xung đột với thay đổi chưa commit ở thư mục chính).
- `git commit -- <thư mục>` trả file đã `rm --cached` về index (đã kiểm), nên script commit index và từ chối (exit 4) nếu có file khác đang staged.
- Nhận diện runner cũ bằng /proc (argv + cwd chính xác), kill -STOP trước để nó không kịp mở worker mới, ghi pid+starttime con vào `.superpowers/queue-cutover.pids` để chạy lại sau khi bị kill vẫn chờ đúng worker.

**Còn lại**: kích hoạt + xoá script cũ (xem Handoff). Token của worker này: `bin/tokens` chưa liệt kê (phiên đang chạy), khoảng ~40 lượt.
