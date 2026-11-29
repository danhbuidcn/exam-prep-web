# Hàng đợi worker

Hàng đợi chạy bằng `coord-run` (AI_coordinator). Danh sách việc nằm trong **một file plan**: [wip/2026-11-29-queue.md](../wip/2026-11-29-queue.md); mỗi việc là một mục `## Mục: Q<id>` trỏ tới file wip chi tiết của nó.

## Chạy
```
~/Documents/projects/AI_coordinator/bin/coord-run exam-prep-web wip/2026-11-29-queue.md --account personal --model sonnet --effort high
```
Chạy nền: thêm `nohup setsid ... &`. Lần chạy thứ hai báo pid và thoát (khoá của coord-run). Dừng: `kill <pid>` (pid ghi trong thông báo), không dùng `pkill -f`. Dừng/chạy lại lúc nào cũng an toàn: trạng thái nằm trong file plan.

## Quy tắc
- Worker làm thẳng trên `main`, commit nhỏ, push sau mỗi lô. Việc độc lập nhau chạy song song khi máy còn chỗ; việc có `Phụ thuộc:` chạy theo thứ tự (phụ thuộc mềm: việc trước `done`/`skipped`/`blocked`/`failed` là đủ).
- Chỉ mục có dòng `Deploy: có` (việc 🚀, Q12, Q15, Q18–Q20) được deploy và `db push` PROD, theo `docs/release.md`: sao lưu DB PROD ra ngoài repo, dry-run xanh, kiểm PROD, lỗi thì Instant Rollback. Owner đã cho phép (decisions 2026-11-23, 2026-11-28).
- Worker lỗi được chạy tiếp tới 3 lần liên tiếp rồi mục thành `blocked`; hết hạn mức thì chờ reset rồi chạy tiếp.

## Xem trạng thái
- Panel AI_coordinator (localhost:4401) hoặc `python3 tools/agent-board.py`.
- Bảng tổng kết: coord-run in ra khi xong; file `state/schedule.json` trong AI_coordinator.
- Log: `.superpowers/workers/coord-run.out`.

## Đặt `skipped` / `blocked`
- Bỏ qua một việc (việc sau vẫn đi tiếp): thêm dòng `Trạng thái: skipped` (kèm lý do ở dòng dưới) ngay dưới `## Mục: Q<id>` trong file plan rồi commit. `bin/coord mark exam-prep-web <file-wip> skipped` chỉ đặt cho cả file.
- Chặn việc sau cho tới khi bạn xử lý: dùng `Phụ thuộc cứng:` thay cho `Phụ thuộc:`.
- Thêm việc mới: thêm mục `## Mục: Q<id>` (có `- [ ]` cuối mục) vào file plan; coord-run đọc lại ở vòng kế tiếp.

## Chưa xếp hàng
- `2026-11-18-road-daily-step`: chờ owner chốt mockup v4.
- `2026-11-19-integrate-release`: thay bằng Q12.
- `2026-11-06-release-process` (app Expo), `s1-part2` mobile: sau khi xong web.
