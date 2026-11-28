# Đo token worker (chạy thử)

Nhánh: .

## Input
Owner (2026-11-28): chạy thử 1 worker nhỏ để đo token sau khi tắt skill/plugin. Chỉ sửa file wip này, không đụng code.

## Context
Việc đo, không có thay đổi sản phẩm. Không cần đọc decisions.

## Plan
- [x] Chạy `npm test --workspace packages/core 2>&1 | tail -15`, ghi số test pass/fail vào `## Kết quả`
- [x] Chạy `git log --oneline | head -3` và ghi vào `## Kết quả`
## Kết quả

- Test `packages/core`: 44 file pass, 411 test pass, 0 fail (10.8s).
- `git log`: 17026c1 wip: token measure plan · cec5af2 docs(wip): vocab-full-cov-3 done · 72ac213 feat(vocab): cov-3-12 entries and groups
- Không đổi code. Không còn việc.
