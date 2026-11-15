# Bỏ file trạng thái worker khỏi git

Nhánh: .

## Input
Owner (2026-11-15): file `.superpowers/workers/*.json`, `*.log`, `*.gate.log` (trạng thái worker lúc chạy) không theo dõi trong git nhưng làm thư mục chính "bẩn" → `bin/merge` của AI_coordinator bị chặn. Thêm vào `.gitignore`. `registry.tsv` vẫn theo dõi như cũ.

## Plan
- [x] Thêm vào `.gitignore`: `.superpowers/workers/*.json`, `.superpowers/workers/*.log` (gồm `*.gate.log`); không ignore `registry.tsv`
- [x] Nếu có file `.superpowers/workers/*.json|*.log` đang được theo dõi (tracked) thì `git rm --cached` (giữ file trên đĩa); kiểm tra `tools/claude-worker.sh` / `tools/agent-board.py` không cần chúng trong git
- [x] `git status --porcelain` sạch (ngoài file owner đang sửa)
- [x] Commit chỉ `.gitignore` (+ file rm --cached nếu có) + wip này (không push: runner làm)

## Kết quả
- Thêm 2 dòng ignore vào `.gitignore` (`*.json`, `*.log` trong `.superpowers/workers/`; `registry.tsv` vẫn theo dõi).
- `git rm --cached` các `*.json`/`*.log` đang tracked (file vẫn còn trên đĩa). Không đụng `*.out`, `*-prompt.md`, `plan.tsv` (ngoài phạm vi plan).
- Không push theo quy tắc worker; runner sẽ merge.
