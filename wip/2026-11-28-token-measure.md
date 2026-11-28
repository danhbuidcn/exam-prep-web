# Đo token worker (chạy thử)

Nhánh: .

## Input
Owner (2026-11-28): chạy thử 1 worker nhỏ để đo token sau khi tắt skill/plugin. Chỉ sửa file wip này, không đụng code.

## Context
Việc đo, không có thay đổi sản phẩm. Không cần đọc decisions.

## Plan
- [ ] Chạy `npm test --workspace packages/core 2>&1 | tail -15`, ghi số test pass/fail vào `## Kết quả`
- [ ] Chạy `git log --oneline | head -3` và ghi vào `## Kết quả`
## Kết quả
