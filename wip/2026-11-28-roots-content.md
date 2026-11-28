# Viết nốt 214 gốc từ còn lại (bỏ khối "Sắp có · N gốc")

Nhánh: main.
Phụ thuộc: việc trước trong docs/queue.md

### Input
Trang Gốc từ cuối danh sách còn "Sắp có · 214 gốc": mới viết ~120 gốc.

### Output
- 214 gốc còn lại có đủ mục từ, nghĩa Việt, ví dụ, bài luyện; `validate.mjs` + `check-plan.mjs` xanh; coverage-gap 0 từ chưa viết.
- Khối "Sắp có" biến mất (không còn gốc `planned`); seed local khớp.

### Context
- Làm như `roots-1..4` và `cov-*` (xem wip `2026-11-23-vocab-full-roots-*.md`, `plan-batch.mjs`, `compact-gen.mjs`); lô ≤ 50 từ, validate rồi commit ngay.
- Tiết kiệm token như các wip trước. Chưa seed PROD ở đây (Q25 làm).

### Plan
- [ ] Liệt kê 214 gốc còn `planned`, chia lô
- [ ] Viết từng lô, `validate.mjs` xanh, commit ngay
- [ ] Đọc lại ngẫu nhiên 10%; `coverage-gap.mjs` + seed local + demo data
- [ ] Cập nhật `groups-tab` để không còn nhánh "Sắp có" cho gốc; push
## Kết quả
