# Bỏ file trạng thái worker khỏi git

Nhánh: .

## Input
Owner (2026-11-15): file `.superpowers/workers/*.json`, `*.log`, `*.gate.log` (trạng thái worker lúc chạy) không theo dõi trong git nhưng làm thư mục chính "bẩn" → `bin/merge` của AI_coordinator bị chặn. Thêm vào `.gitignore`. `registry.tsv` vẫn theo dõi như cũ.

## Plan
- [ ] Thêm vào `.gitignore`: `.superpowers/workers/*.json`, `.superpowers/workers/*.log` (gồm `*.gate.log`); không ignore `registry.tsv`
- [ ] Nếu có file `.superpowers/workers/*.json|*.log` đang được theo dõi (tracked) thì `git rm --cached` (giữ file trên đĩa); kiểm tra `tools/claude-worker.sh` / `tools/agent-board.py` không cần chúng trong git
- [ ] `git status --porcelain` sạch (ngoài file owner đang sửa)
- [ ] Commit chỉ `.gitignore` (+ file rm --cached nếu có) + wip này, push

## Kết quả
