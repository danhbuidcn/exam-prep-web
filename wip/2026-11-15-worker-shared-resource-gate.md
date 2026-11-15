# Worker exam-prep đi qua cổng tài nguyên chung của AI_coordinator

## Input
Owner (2026-11-15): mọi worker trên máy dùng chung 1 cổng tài nguyên (RAM/load/swap, trần 5 worker). Hiện `tools/claude-worker.sh` chạy worker không kiểm tra máy → máy quá tải (lúc đo: 3 worker exam-prep + 2 kidguard, load 15/12 CPU, swap 56%).
Giữ nguyên quy trình leader/worker, registry, board :4400 của repo này; chỉ thêm bước chờ cổng.

## Plan
- [x] Đọc `tools/claude-worker.sh` và README/usage của `~/Documents/projects/AI_coordinator/bin/health --wait`
- [x] Trước khi chạy `claude -p`: nếu có `$COORD_ROOT/bin/health` (mặc định `~/Documents/projects/AI_coordinator`) → gọi `bin/health --wait`; trong lúc chờ ghi trạng thái `waiting` (lý do) vào `<name>.json` để board :4400 hiện "chờ máy". Không có AI_coordinator (máy khác) → chạy luôn như cũ
- [x] Board `tools/agent-board.py` hiện trạng thái chờ nếu cần
- [x] Thử: giả lập cổng đóng (`COORD_FAKE_HEALTH` hoặc `COORD_MAX_WORKERS=0`) → worker chờ; mở → chạy
- [x] Ghi quyết định vào `docs/decisions.md` (1 dòng)
- [x] Commit (không commit file trạng thái `.superpowers/workers/*`)

## Kết quả
- `tools/claude-worker.sh`: sau khi ghi dòng `start`, nếu có `$COORD_ROOT/bin/health` (mặc định `~/Documents/projects/AI_coordinator`) thì ghi `<name>.json` = `{"waiting": ...}` rồi chạy `bin/health --wait` (log ở `<name>.gate.log`); xong thì xoá json và chạy `claude -p`. Không có AI_coordinator → chạy luôn.
- `tools/agent-board.py`: worker chưa kết thúc mà json có khoá `waiting` → trạng thái "⏳ chờ máy".
- Quyết định: ghi dòng `start` trước cổng (để board thấy worker đang chờ); thời gian chạy trên board gồm cả thời gian chờ. Không đổi gì ở `bin/health`.
- Thử: health giả chặn tới khi có file → board hiện `gate`, mở file → worker chạy, `end` được ghi, không còn tiến trình nền.
- Còn lại: không. `.superpowers/workers/*` không commit.
