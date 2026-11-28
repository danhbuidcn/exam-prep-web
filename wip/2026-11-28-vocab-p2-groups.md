# Từ vựng: viết 157 nhóm Đợt 2 của plan-v2 (p2-a2, p2-b1, p2-b2)

Nhánh: .
Phụ thuộc: 2026-11-23-vocab-full-verify.md

## Handoff
- Tiến độ: `p2-a2` xong 20 nhóm (lô 01–04). `p2-b1` xong 59 nhóm. `p2-b2` p2-b2 xong (13 lô), `skilful` xong, coverage 0 từ planned. Tiếp: đọc lại 10% → seed local + demo data + review + queue done, … (làm theo thứ tự trong `plan-v2.md`, ~6 nhóm/lô ≤ 50 từ).
- Máy: `content/scripts/word-groups/pick-p2.sh <part> <từ> <đến> <lô>` (brief + IPA UK) → viết file text DSL (scratchpad) → `node content/scripts/word-groups/compact-text-gen.mjs <lô> <file>` → `validate.mjs <lô>` → commit → `git pull --rebase --autostash && git push`.
- DSL (mỗi dòng 1 việc, ngăn trường bằng `|`): `E:lemma|pos|ipa_uk|ipa_us|definition_en|meaning_vi|pattern|ex1_en|ex1_vi|ex2_en|ex2_vi|coll;coll|family w:pos;w:pos|syn w=note;..|ant;ant|wrong>right|note_vi|ielts_tip|register|extraJSON` (tính từ bỏ trống pattern → `be <từ>`; `extraJSON` cho `parts`/`why_vi` ở nhóm root). Nhóm: `@slug|hook_vi|link_vi`, `t:title_en|title_vi`, `b:nhãn=w,w;nhãn=w` (topic) hoặc `d:<json diagram>` (root null, family/collocation/synonym), `p:` passage (viết hoa đầu câu `[[Word]]` tự thành `[[Word|word]]`), `v:` bản dịch, `c:tiêu đề|label>note>ví dụ|…`, `fill:q|o1|o2|o3|ans|why`, `coll:o1|o2|o3|ans|why`, `form:kind|q|o1|o2|o3|ans|why`, `listen:say|hint|answer`, `recall:q|o1|o2|o3|ans|why`, `write:prompt`.
- Generator tự thêm tiền tố "Lưu ý:/IELTS:" khi ghi chú thiếu tiếng Việt; động từ bất quy tắc: thêm `||{"forms":[…]}` cuối dòng E (nếu dòng đã kết thúc bằng `|` thì dùng `|{…}`); validator chưa nhận dạng `-es` của động từ tận cùng `e` (deserves) → dùng dạng khác.
- Nhóm gốc từ (type root): thêm dòng `r:<rootid>|<part>` (vd `r:pos|1/2`), `d:null`; mỗi entry thêm field cuối `P:<spec>;;<why_vi>` với spec = `text=gloss+text*=gloss+…` (dấu `*` đánh dấu phần gốc; ghép lại phải bằng lemma, e cuối được bỏ). Family/synonym: `dfam:base;suffix>word>pos>gloss;…` / `dscale:word=level=gloss;…`. Marks: dạng biến cách trùng với lemma khác (manufacturing/complicated) phải viết `[[x|x]]`.
- Lỗi hay gặp: IPA đuôi `-i` phải viết `ɪ` (`ˈenɪweɪ`), `ɡ` (không `g`); collocation phải chứa từ; mỗi từ trong `[[ ]]`.
- `git pull --rebase` cần `--autostash` (registry.tsv của worker hay bị sửa).

## Input
Q4 (kiểm tra) phát hiện 157 nhóm Đợt 2 của [plan-v2](../content/vocab/batches/plan-v2.md) chưa có mục từ (1.213 từ, 177 từ AWL, 177 từ trong đề thật), vì Q1–Q3 chỉ làm plan-v3. Cần viết để phủ 100% phạm vi. Xem [review](../docs/reviews/2026-11-23-vocab-full-review.md).

## Context
- Phần: `p2-a2` 20 nhóm, `p2-b1` 59, `p2-b2` 78 trong `plan-v2.md` (mục `## Đợt 2`). Lô `p2-<cấp>-NN` ≤ 50 từ; làm như `cov-5` (xem [cov-5](2026-11-23-vocab-full-cov-5.md)): `plan-batch.mjs` → viết → `validate.mjs` → commit.
- Thêm 1 từ: `skilful:adjective` (plan-v3 `c1-general-root-art-all` bị bỏ khi viết roots-1-01): thêm vào 1 nhóm hợp lý hoặc nhóm nhỏ.
- Tiết kiệm token như các wip cov. Xong thì chạy lại `coverage-gap.mjs` (mục tiêu: 0 từ `planned`), seed local, `node tools/build-demo-data.mjs vocab`, `tools/demo-data-check.mjs`, `tools/demo-flow-vocab.mjs`.

## Plan
- [x] `p2-a2` (20 nhóm) → lô `p2-a2-01…04`, 160 từ, validate 0 lỗi
- [x] `p2-b1` (59 nhóm) → lô `p2-b1-01…10`, validate 0 lỗi
- [x] `p2-b2` (78 nhóm) → lô `p2-b2-01…13`, validate 0 lỗi
- [x] `skilful` → thêm làm từ thứ 8 của nhóm `b2-work-skill-and-experience` (entry `p2-skilful.jsonl`), validate 0 lỗi
- [x] Đọc lại ngẫu nhiên 10% (121 mục, sửa 78 mistakes_vi điền chỗ); `validate.mjs` + `check-plan.mjs` xanh (phần cũ 3%: bỏ qua, ghi trong review)
- [x] `coverage-gap.mjs` 0 từ chưa viết; seed local (7589 từ, 1032 nhóm); demo data dựng lại; `demo-flow-vocab` OK; số liệu trong review
## Kết quả
- Q4b xong (2026-11-28): 157 nhóm Đợt 2 (13 lô `p2-b2-*`, `p2-a2-01…04`, `p2-b1-01…10`) + `skilful`. validate 0 lỗi; coverage 7.559/7.559; seed local 7.589 từ · 1.032 nhóm · 332 gốc; demo-flow-vocab OK. Chi tiết: [review](../docs/reviews/2026-11-23-vocab-full-review.md).
