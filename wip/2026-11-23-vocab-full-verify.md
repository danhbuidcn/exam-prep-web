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
- [ ] `validate.mjs` + `check-plan.mjs` toàn bộ xanh; không từ trùng giữa các nhóm; mọi từ nhóm gốc có `parts` + `why_vi`
- [ ] Đo độ phủ: % bảng từ + AWL + từ trong đề thật (đề Đọc/Nghe, Viết, Nói trong `content/seed`) nằm trong ≥1 nhóm; mục tiêu 100% phạm vi đã chốt ở [scope](2026-11-23-vocab-full-scope.md); thiếu → liệt kê, bổ sung nhóm nhỏ
- [ ] Đọc ngẫu nhiên 3% mục từ mỗi phần (nghĩa Việt, IPA, ví dụ, đáp án bài luyện, từ nguyên không bịa); lỗi hệ thống → sửa
- [ ] Chạy `content/scripts/word-groups/seed.mjs` vào DB local (chạy được trên cấu hình DB hiện hành); đếm bảng khớp số file
- [ ] `node tools/build-demo-data.mjs vocab` → `docs/specs/design/demo/data/vocab.js` (≤ 3 MB, nếu quá: tách theo cấp, nạp lười); `tools/demo-data-check.mjs` + `tools/demo-flow-s3-vocab.mjs` xanh
- [ ] Ghi `docs/reviews/2026-11-23-vocab-full-review.md` (số liệu phủ, lỗi, đã sửa), 1 dòng vào `docs/decisions.md`; commit
## Kết quả
