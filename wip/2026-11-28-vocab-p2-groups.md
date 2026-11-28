# Từ vựng: viết 157 nhóm Đợt 2 của plan-v2 (p2-a2, p2-b1, p2-b2)

Nhánh: .
Phụ thuộc: 2026-11-23-vocab-full-verify.md

## Input
Q4 (kiểm tra) phát hiện 157 nhóm Đợt 2 của [plan-v2](../content/vocab/batches/plan-v2.md) chưa có mục từ (1.213 từ, 177 từ AWL, 177 từ trong đề thật), vì Q1–Q3 chỉ làm plan-v3. Cần viết để phủ 100% phạm vi. Xem [review](../docs/reviews/2026-11-23-vocab-full-review.md).

## Context
- Phần: `p2-a2` 20 nhóm, `p2-b1` 59, `p2-b2` 78 trong `plan-v2.md` (mục `## Đợt 2`). Lô `p2-<cấp>-NN` ≤ 50 từ; làm như `cov-5` (xem [cov-5](2026-11-23-vocab-full-cov-5.md)): `plan-batch.mjs` → viết → `validate.mjs` → commit.
- Thêm 1 từ: `skilful:adjective` (plan-v3 `c1-general-root-art-all` bị bỏ khi viết roots-1-01): thêm vào 1 nhóm hợp lý hoặc nhóm nhỏ.
- Tiết kiệm token như các wip cov. Xong thì chạy lại `coverage-gap.mjs` (mục tiêu: 0 từ `planned`), seed local, `node tools/build-demo-data.mjs vocab`, `tools/demo-data-check.mjs`, `tools/demo-flow-vocab.mjs`.

## Plan
- [ ] `p2-a2` (20 nhóm)
- [ ] `p2-b1` (59 nhóm)
- [ ] `p2-b2` (78 nhóm)
- [ ] `skilful`
- [ ] Đọc lại ngẫu nhiên 10% phần mình viết + 3% phần các phần cũ nếu còn thời gian; `validate.mjs` + `check-plan.mjs` xanh
- [ ] `coverage-gap.mjs` 0 từ chưa viết; seed local; dựng lại demo data; ghi số liệu vào review
## Kết quả
