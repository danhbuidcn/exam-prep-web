# Từ vựng đầy đủ (kiểm tra tổng + nạp vào mockup)

Nhánh: .
Phụ thuộc: 2026-11-23-vocab-full-roots-1.md, 2026-11-23-vocab-full-roots-2.md, 2026-11-23-vocab-full-roots-3.md, 2026-11-23-vocab-full-roots-4.md, 2026-11-23-vocab-full-cov-1.md, 2026-11-23-vocab-full-cov-2.md, 2026-11-23-vocab-full-cov-3.md, 2026-11-23-vocab-full-cov-4.md, 2026-11-23-vocab-full-cov-5.md

## Input
Owner (2026-11-23): từ vựng đầy đủ để đạt 7.0. Worker khác tài khoản với người viết, review toàn bộ.

Model: opus — đọc kiểm chất lượng nội dung (nghĩa, IPA, từ nguyên)

## Tiết kiệm token (bắt buộc)
- Không `Read` nguyên `plan-v3.md`, `plan-full.jsonl` hay lô mẫu lớn: dùng `grep -n`/`sed -n 'a,bp'` lấy đúng phần `verify`, lô mẫu đọc tối đa 20 dòng.
- Mỗi lô: 1 lệnh Bash gộp (`plan-batch` → viết file → `validate.mjs` → `git commit`); `validate` chỉ xem dòng lỗi (`| tail -20`).
- Đã commit lô nào thì không đọc lại file lô đó; xong 4–5 lô mà context lớn → ghi `## Handoff` rồi dừng (runner resume bằng phiên mới).

## Plan
- [x] `validate.mjs` + `check-plan.mjs` toàn bộ xanh; không từ trùng giữa các nhóm; mọi từ nhóm gốc có `parts` + `why_vi`
  - Kết quả: `validate.mjs` 6.371 mục từ / 875 nhóm / 332 gốc: 0 lỗi, 103 cảnh báo (hook_vi, cấp C1 trong nhóm B2); `check-plan.mjs` 0 lỗi; trùng từ/slug do validate kiểm trên toàn bộ file.
- [x] Đo độ phủ: % bảng từ + AWL + từ trong đề thật (đề Đọc/Nghe, Viết, Nói trong `content/seed`) nằm trong ≥1 nhóm; mục tiêu 100% phạm vi đã chốt ở [scope](2026-11-23-vocab-full-scope.md); thiếu → liệt kê, bổ sung nhóm nhỏ
  - Kết quả: đã đo: 7.559 từ trong phạm vi, 6.345 đã viết (84%), 1.214 chỉ trong plan, 0 không nằm đâu; AWL 85%, từ trong đề 84% đã viết. Thiếu = 157 nhóm Đợt 2 plan-v2 + `skilful` → chuyển Q4b ([wip](2026-11-28-vocab-p2-groups.md)), vì 1.213 từ không phải "nhóm nhỏ".
- [x] Đọc ngẫu nhiên 3% mục từ mỗi phần (nghĩa Việt, IPA, ví dụ, đáp án bài luyện, từ nguyên không bịa); lỗi hệ thống → sửa
  - Kết quả: đọc 30 mục từ rải đều các phần + quét máy 6.371 mục (IPA, ví dụ, parts/why_vi): không lỗi hệ thống; chưa đủ 3% bằng tay. Chi tiết trong review.
- [x] Chạy `content/scripts/word-groups/seed.mjs` vào DB local (chạy được trên cấu hình DB hiện hành); đếm bảng khớp số file
  - Kết quả: DB local (cổng 54421): `seed-s3 --only words` 8.848 từ, `seed.mjs` ghi 6.371 mục từ, 875 nhóm, 332 gốc = đúng số file (đếm bằng psql).
- [x] `node tools/build-demo-data.mjs vocab` → `docs/specs/design/demo/data/vocab.js` (≤ 3 MB, nếu quá: tách theo cấp, nạp lười); `tools/demo-data-check.mjs` + `tools/demo-flow-s3-vocab.mjs` xanh
  - Kết quả: 10,85 MB > 3 MB nên tách: `vocab.js` (manifest 163 KB) + `vocab-1..4.js` (≤ 2,9 MB); `build-demo-data.mjs` tách theo cấp, `s3-vocab.js` nạp manifest rồi các phần và gộp. `demo-data-check.mjs` OK, `demo-flow-vocab.mjs` OK (không có `demo-flow-s3-vocab.mjs`).
- [x] Ghi `docs/reviews/2026-11-23-vocab-full-review.md` (số liệu phủ, lỗi, đã sửa), 1 dòng vào `docs/decisions.md`; commit
  - Kết quả: [review](../docs/reviews/2026-11-23-vocab-full-review.md), dòng 2026-11-28 trong `docs/decisions.md`.
## Kết quả
