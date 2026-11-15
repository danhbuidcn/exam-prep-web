# Worker exam-prep đi qua cổng tài nguyên chung của AI_coordinator

## Input
Owner (2026-11-15): mọi worker trên máy dùng chung 1 cổng tài nguyên (RAM/load/swap, trần 5 worker). Hiện `tools/claude-worker.sh` chạy worker không kiểm tra máy → máy quá tải (lúc đo: 3 worker exam-prep + 2 kidguard, load 15/12 CPU, swap 56%).
Giữ nguyên quy trình leader/worker, registry, board :4400 của repo này; chỉ thêm bước chờ cổng.

## Plan
- [ ] Đọc `tools/claude-worker.sh` và README/usage của `~/Documents/projects/AI_coordinator/bin/health --wait`
- [ ] Trước khi chạy `claude -p`: nếu có `$COORD_ROOT/bin/health` (mặc định `~/Documents/projects/AI_coordinator`) → gọi `bin/health --wait`; trong lúc chờ ghi trạng thái `waiting` (lý do) vào `<name>.json` để board :4400 hiện "chờ máy". Không có AI_coordinator (máy khác) → chạy luôn như cũ
- [ ] Board `tools/agent-board.py` hiện trạng thái chờ nếu cần
- [ ] Thử: giả lập cổng đóng (`COORD_FAKE_HEALTH` hoặc `COORD_MAX_WORKERS=0`) → worker chờ; mở → chạy
- [ ] Ghi quyết định vào `docs/decisions.md` (1 dòng)
- [ ] Commit (không commit file trạng thái `.superpowers/workers/*`)

## Kết quả
