# Từ vựng đầy đủ (phủ từ còn thiếu, phần 2/5)

Nhánh: .
Phụ thuộc: 2026-11-23-vocab-full-scope.md

## Handoff (đã xong, không còn việc)
- Đã xong: lô 01–16. Còn lại: đọc lại 10% + validate toàn bộ; sau đó tự đọc lại 10% và validate toàn bộ.
- Bước kế: đọc lại 10% (ngẫu nhiên) + validate (đã đọc batch cuối `content/vocab/batches/cov-2-16.md`, mục "Fixed groups").
- Công cụ: [compact-gen.mjs](../content/scripts/word-groups/compact-gen.mjs) — `node content/scripts/word-groups/compact-gen.mjs <batch> <module.mjs>`; module xuất `E` (mục từ dạng mảng: lemma,pos,uk,us,def_en,vi,pattern,[en,vi]×2,colls,family "w:pos",syn "w|ghi chú",ant,[sai,đúng,ghi chú],tip,register?) và `G` (nhóm: slug,topic,title_en,title_vi,words,hook,link,buckets,passage,passage_vi,contrast,fill,coll,form,listen,recall,write). Xem lô 03 trong git (nội dung JSONL) để lấy mẫu.
- Lỗi validator hay gặp: IPA cần ː cho nguyên âm dài (riː, ɑː, ɔː…); `why_vi`/`title_vi` phải có chữ tiếng Việt có dấu; mỗi từ nhóm phải có `[[surface|lemma]]` trong đoạn văn; mỗi collocation phải chứa từ đó; đáp án đúng của `form` phải chứa từ nhóm; định nghĩa không được chứa chính từ.

## Input
Owner (2026-11-23): "dữ liệu đầy đủ để đạt 7.0". Plan này viết nội dung cho **phần `cov-2`** trong `content/vocab/batches/plan-v3.md` (do worker scope tạo): các nhóm còn thiếu để mọi từ cần cho band 7.0 đều có mục từ đầy đủ.

## Phạm vi đã chốt (từ worker scope)
- Có **5 phần** `cov-1`…`cov-5`. Phần này: **111 nhóm · 777 từ** (loại `topic`). Ước lượng ≈ 16 lô × 50 từ.
- Nhóm xếp theo cấp rồi theo chữ cái, nên tên nhóm dạng `<cấp>-general-<từ đầu>-to-<từ cuối>`: mỗi nhóm là các từ liền kề, nhiều nhóm sẽ không có chủ đề chung. Cho phép **gom lại trong phạm vi phần này** (đổi nhóm giữa các nhóm của chính phần này, mỗi từ vẫn đúng 1 nhóm, 6–8 từ/nhóm, không từ nào ra ngoài hay thêm vào, đổi tên slug theo chủ đề mới) để nhóm có chủ đề/họ từ thật; ghi các thay đổi vào Kết quả. Từ cùng lemma khác từ loại nằm ở nhóm khác nhau.

## Context
- Định dạng v2: [word-groups-format.md](../content/seed/vocab/word-groups-format.md); mẫu chất lượng: lô thử `content/seed/vocab/*/pilot-*.jsonl` + đợt 1. Giải thích kiểu learner's dictionary (nghĩa, cách dùng, ví dụ, vì sao ra nghĩa), học theo nhóm 6–8 từ có đoạn ngữ cảnh, ôn bằng câu ngữ cảnh.
- Chỉ viết đúng các nhóm của phần `cov-2`: không thêm, bớt, đổi từ; cần đổi → ghi Kết quả. File: `content/seed/vocab/{entries,groups}/cov-2-NN.jsonl`, `content/vocab/batches/cov-2-*.md`.
- Tự viết, không chép/diễn lại sát từ điển có bản quyền. Ví dụ ở mức người học IELTS 6.0–7.5, tự nhiên.

## Tiết kiệm token (bắt buộc)
- Không `Read` nguyên `plan-v3.md`, `plan-full.jsonl` hay lô mẫu lớn: dùng `grep -n`/`sed -n 'a,bp'` lấy đúng phần `cov-2`, lô mẫu đọc tối đa 20 dòng.
- Mỗi lô: 1 lệnh Bash gộp (`plan-batch` → viết file → `validate.mjs` → `git commit`); `validate` chỉ xem dòng lỗi (`| tail -20`).
- Đã commit lô nào thì không đọc lại file lô đó; xong 4–5 lô mà context lớn → ghi `## Handoff` rồi dừng (runner resume bằng phiên mới).

## Plan
- [x] Đọc định dạng, phần `cov-2` của plan-v3, lô mẫu → 777 từ, đều B1; validator không so với plan-v3 nên gom lại nhóm được tự do trong phần này.
- [x] Gom lại 777 từ thành nhóm có chủ đề thật (6–8 từ, cùng lemma khác từ loại ở nhóm khác), chia 16 lô `cov-2-01…16` ≤ 50 từ; kiểm bằng script (đủ 777, không trùng, slug mới) → 109 nhóm (thay 111), bảng [cov-2-groups.tsv](../content/vocab/batches/cov-2-groups.tsv); brief mỗi lô `content/vocab/batches/cov-2-NN.md` có mục "Fixed groups".
- [x] Viết theo lô ≤ 50 từ (`plan-batch.mjs --batch cov-2-01 --words …`), mỗi lô `validate.mjs` xanh rồi commit ngay
  - Xong (validate xanh, đã commit): 01–16
- [x] Tự đọc lại ngẫu nhiên 10%; sửa (78/777 mục, seed 20261128; sửa 3 chỗ gượng: `film`, `holy`, `near`)
- [x] `validate.mjs` toàn bộ xanh; ghi số nhóm/từ vào Kết quả (cov-2: 0 lỗi; 4 lỗi còn lại ở cov-4-16, cov-5-08 thuộc Q2/Q3)
## Kết quả
- 2026-11-28 · Hoàn tất cov-2: 777 mục từ · 109 nhóm (16 lô, `content/seed/vocab/{entries,groups}/cov-2-01…16.jsonl`), khớp bảng cov-2-groups.tsv. `validate.mjs cov-2-*` = 0 lỗi (còn cảnh báo `hook_vi` chưa nêu từ nhóm, không chặn). Đọc lại 78 mục ngẫu nhiên, sửa 3 mục. Công cụ `compact-gen.mjs` nay chuẩn hoá `register` rỗng thành null.
