# Review từ vựng đầy đủ (Q4)

Ngày 2026-11-28. Người kiểm: worker Q4 (khác người viết).

## Số liệu
| Mục | Kết quả |
| --- | --- |
| Đã viết | 6.371 mục từ · 875 nhóm · 332 gốc/tiền tố/hậu tố |
| `validate.mjs` | 0 lỗi, 103 cảnh báo (hook_vi không nêu từ của nhóm; từ C1 trong nhóm B2 ở `pilot-v2`) |
| `check-plan.mjs` | 0 lỗi (357 nhóm plan-v2, 2.757 từ) |
| Từ trong phạm vi (bảng 8.848 − 1.289 ngoài phạm vi) | 7.559; đã có mục từ 6.345 (**84%**), có trong plan nhưng chưa viết 1.214 (16%), không nằm đâu: 0 |
| AWL (1.199 từ trong phạm vi) | đã viết 1.022 (85%), chưa viết 177 |
| Từ trong đề thật (1.135 từ trong phạm vi) | đã viết 958 (84%), chưa viết 177 |
| DB local | 8.848 từ · 6.371 mục từ · 875 nhóm · 332 gốc = đúng số file |
| Demo data | `vocab.js` cũ 10,85 MB → manifest 163 KB + `vocab-1..4.js` (≤ 2,9 MB) |

## Thiếu độ phủ
- **157 nhóm Đợt 2 của plan-v2 chưa được viết**: `p2-a2` 20, `p2-b1` 59, `p2-b2` 78 (1.213 từ). Không có việc nào trong hàng đợi viết chúng (Q1–Q3 chỉ làm plan-v3). Chuyển sang Q4b ([wip](../../wip/2026-11-28-vocab-p2-groups.md)).
- 1 từ: `skilful:adjective` có trong plan-v3 `c1-general-root-art-all` nhưng nhóm đã viết (roots-1-01) bỏ nó (thay bằng `art:noun`). Cũng vào Q4b.

## Đọc mẫu
- 30 mục từ ngẫu nhiên, 2 mục mỗi phần (a2, b1a, b1b, b2, cov-1..5, pilot, roots-1..4): nghĩa Việt, IPA, ví dụ, từ nguyên không bịa. Nhỏ: `arbitrary` "ngẫu hứng" hơi lệch (nên "tuỳ tiện, không có căn cứ"); `aboriginal` là tính từ nhưng nghĩa Việt viết như danh từ. Chưa sửa vì không có lỗi hệ thống.
- Quét máy 6.371 mục: IPA đúng dạng `/…/` 100%; ví dụ chứa từ (trừ 39 dạng chia bất quy tắc/cụm động từ như ran out, fries); mọi mục từ nhóm gốc có `parts` + `why_vi`.
- Chưa đạt 3% mỗi phần bằng tay (≈ 190 mục); cần thêm thì nhờ Q4b đọc lại khi viết xong p2.

## Đã sửa
- `tools/build-demo-data.mjs`, `s3-vocab.js`: tách dữ liệu từ vựng thành các phần, nạp lười rồi gộp.

## Cập nhật Q4b (2026-11-28): viết xong Đợt 2
| Mục | Kết quả |
| --- | --- |
| Đã viết | 7.589 mục từ · 1.032 nhóm · 332 gốc/tiền tố/hậu tố (thêm 157 nhóm Đợt 2 + `skilful`) |
| `validate.mjs` | 0 lỗi, 91 cảnh báo (C1 trong nhóm B2, hook_vi không nêu từ) |
| `check-plan.mjs` | 0 lỗi (357 nhóm, 2.757 từ; p2-a2 20, p2-b1 59, p2-b2 78) |
| `coverage-gap.mjs` | 7.559 từ trong phạm vi: đã viết 7.559 (**100%**), chưa viết 0 |
| DB local | 8.848 từ · 7.589 mục từ · 1.032 nhóm · 332 gốc = đúng số file |
| Demo data | `vocab.js` 172 KB + `vocab-1..5.js` (≤ 2,9 MB); `demo-data-check.mjs` OK |
| `demo-flow-vocab.mjs` | OK (thư viện + trang chủ từ vựng, mobile/tablet/desktop, sáng/tối, không tràn ngang) |
- Đọc lại: quét 10% (121/1.218 mục từ p2, seed 7) và sửa 78 mục có `mistakes_vi` mang tính điền chỗ ("X of → X") bằng lỗi thật (sai từ loại, thừa giới từ, sai chính tả). 0 lỗi nội dung khác trong mẫu. Chưa đọc lại 3% phần cũ.
- `skilful` (C1) được thêm làm từ thứ 8 của nhóm `b2-work-skill-and-experience` (cảnh báo C1 trong nhóm B2).
