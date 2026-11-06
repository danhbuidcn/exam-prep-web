# Gỡ archify + i-have-adhd

## Input
- Bỏ 2 skill `archify`, `i-have-adhd` khỏi project.
- Hỏi: cài rtk (rtk-ai/rtk) có giảm token không → trả lời ở chat; chưa cài.

## Plan
- [x] Xoá symlink `.claude/skills/archify`, `.claude/skills/i-have-adhd`
- [x] Xoá thư mục `playbook/skills/archify`, `playbook/skills/i-have-adhd`
- [x] Xoá 2 dòng trong `playbook/skills/sources.txt` (dòng 10, 12)
- [x] `playbook/skills/index.md`: bỏ khỏi danh sách kích hoạt, bảng phase, mục chi tiết, ví dụ `ln -s`
- [x] `CLAUDE.md` dòng 43: bỏ "diagrams → `archify`" (cần bạn duyệt riêng, Rule 7)
- [x] `grep -r` kiểm tra không còn nhắc

## Kết quả
2026-11-06: đã xoá symlink + thư mục + sources.txt; sửa index.md và CLAUDE.md dòng 43. `grep` không còn nhắc archify/adhd (trừ wip/ và 1 từ trong cmudict.dict).
