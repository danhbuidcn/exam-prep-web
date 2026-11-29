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
- [x] Liệt kê gốc còn `planned`, chia lô
  - Kết quả: con số 214 đã cũ. Thực tế 70 gốc (`kind: root`) chưa có nhóm + 112 dòng tiền tố/hậu tố (bảng tham khảo, không có nhóm) = 182 dòng "Sắp có". Với 70 gốc, 525/555 từ trong bảng đã nằm trong nhóm khác (cov-*, a2/b1/b2); 30 từ còn lại cũng đã viết. `coverage-gap.mjs`: 7559/7559 từ trong phạm vi đã viết, 0 gap. `validate.mjs`: 7589 mục, 1032 nhóm, 0 lỗi.
- [x] Viết từng lô — bỏ: viết nhóm gốc cho 70 gốc này sẽ trùng từ đã có ở nhóm khác (`validate.mjs` cấm trùng), không thêm từ nào.
- [x] Đọc lại 10%; coverage-gap + seed local — coverage-gap 0 gap (số trên); không có nội dung mới nên không cần seed lại.
- [x] Bỏ nhánh "Sắp có" cho gốc: xoá khối `soon` ở `groups-tab.tsx`, `soonRoots` ở `group-service.ts`/`page.tsx`, `?soon=1`, i18n `grp.soon*`; sửa int test + `e2e-vocab-groups.mjs`; commit `cd46a67`, đã push.
## Kết quả

- Khối "Sắp có · N gốc" biến mất. Kiểm: `tsc` web + core sạch; `group-service.int.test.ts` 8/8; `tools/lists-e2e.mjs --only roots` mọi kiểm xanh (12/trang, 150 gốc có nhóm, không tràn ngang, 4 chế độ).
- Quyết định: không viết thêm 214 gốc — số 214 sai, và 70 gốc thật sự còn lại đã được phủ từ ở các nhóm khác nên không có gì để viết mà không trùng. 70 gốc + 112 tiền/hậu tố không còn hiện ở danh sách (chỉ hiện gốc có nhóm). Nếu sau này muốn xem bảng từ của 70 gốc đó, cần trang gốc không-nhóm (việc riêng, chưa làm).
- Còn lại: `e2e-vocab-groups.mjs` đã cũ (kiểm "exactly one next group" fail từ trước, do phân trang Q22), chưa sửa. Mockup `docs/specs/design/demo` còn khối "Sắp có" riêng (chưa động).

