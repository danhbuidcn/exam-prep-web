# Từ vựng F9: định dạng nội dung v2 theo mockup + danh sách ~400 nhóm

## Input
Owner (2026-11-19): mockup ok; "tự bổ sung đầy đủ dữ liệu full và tự lên lịch cho worker chạy, muốn sớm có sản phẩm nhất".

## Context
- Đã có trên main (merge từ `worker/ep-auto-vocab-groups`): migration `supabase-content/.../20261115200001_word_groups.sql`, định dạng [word-groups-format.md](../content/seed/vocab/word-groups-format.md), script `content/scripts/word-groups/` (plan-batch, validate, seed, print-group), lô thử 10 nhóm `pilot-a2`, `pilot-b1`.
- Mockup đã chốt (khác định dạng cũ): [demo](../docs/specs/design/demo/index.html) màn S3 Từ vựng, code mẫu `docs/specs/design/demo/js/screens/s3-vocab.js` (biến `W`, `G`, `ROOTS`, `PEND_TABLE`, `AFFIX`, `REVIEW`), tài liệu [s3-vocab.md](../docs/specs/design/screens/s3-vocab.md), spec [F9](../docs/specs/sprint-3/F9-word-groups.md).
- Nhóm có 5 loại: root (gốc từ), topic, family (họ từ), collocation, synonym. Mỗi nhóm có: câu hỏi mở đầu (hook), sơ đồ (dữ liệu khác nhau theo loại), 1 câu lý do gom (link), đoạn văn, bảng phân biệt (contrast), 5 bài luyện (fill, coll, form, listen, recall) + viết câu. Mục từ có `parts` (tách gốc/tiền tố/hậu tố, nghĩa từng phần), `why` (vì sao ra nghĩa), `memo`.
- Bảng words hiện chỉ A1–B1 (`content/vocab/a1-b1.jsonl`); cần thêm B2.
- Nội dung do Claude tự viết kiểu learner's dictionary, không chép Oxford/Cambridge/Longman/Collins/Merriam-Webster.
- 4 worker nội dung chạy song song SAU việc này, mỗi worker chỉ đọc danh sách của mình → danh sách phải chia sẵn, không trùng từ.

## Plan
- [x] Đọc định dạng cũ, script, lô thử, dữ liệu mẫu trong `s3-vocab.js`
  - Kết quả: migration cũ nằm ở `supabase-content/supabase/migrations/`. CEFR-J 1.5 trong `content/vocab/raw/` đã có sẵn 2.778 dòng B2 (cùng giấy phép, chỉ cần ghi nguồn) → không cần tải thêm. Mockup còn dùng từ C1 / họ từ không có trong CEFR-J → thêm `content/vocab/extra.jsonl` (từ bổ sung, ghi rõ nguồn). Nhóm collocation: `words` = danh từ chính trong bảng từ, cụm nằm ở `diagram`; dấu `[[cụm|lemma]]` cho phép cụm chứa dạng của lemma. Chốt: nhóm có `type` = v2 (kiểm đủ trường), không có `type` = nhóm cũ (kiểm như trước). Thêm kiểm tra danh sách `plan-v2.md` (`check-plan.mjs`) để 4 worker nội dung không trùng từ.
- [x] Định dạng v2 (`word-groups-format.md`): thêm `type`, `hook_vi`, `link_vi`, `diagram` (theo loại), `exercises` (fill, coll, form, listen, recall; mỗi câu có đáp án + `why_vi`), entry thêm `parts`, `why_vi`, `memo_vi`; file `roots/*.jsonl` cho gốc từ (form, alt, nghĩa, bảng từ, tiền tố/hậu tố). Giữ tương thích: trường cũ vẫn dùng
- [x] Migration content mới (timestamp mới, không sửa migration cũ) cho trường v2 + bảng roots; cập nhật `docs/specs/architecture/db-content.md`
- [x] validate.mjs + test: kiểm tra trường v2 (đáp án nằm trong lựa chọn, câu fill có `___`, từ nhóm có trong đoạn văn, gốc tô màu khớp parts…); seed.mjs nạp trường v2
- [x] Thêm từ B2: lấy từ CEFR-J Wordlist (kiểm tra giấy phép, ghi nguồn + ghi công trong `content/vocab/README.md`); không dùng được → tự chọn danh sách B2 chủ đề IELTS, ghi rõ
- [x] Viết lại 10 nhóm lô thử theo v2 (để worker giao diện có dữ liệu thật)
- [x] `content/vocab/batches/plan-v2.md`: danh sách ~400 nhóm (slug, loại, cấp, chủ đề, 6–8 từ `lemma:pos`), không trùng từ, trộn đủ 5 loại, có ~15 gốc từ hay gặp trong IELTS. Đánh dấu **đợt 1** (~200 nhóm, ra sản phẩm trước) chia 4 phần: `a2` 50 · `b1a` 50 · `b1b` 50 · `b2` 50; còn lại = **đợt 2**
- [x] `node content/scripts/word-groups/validate.mjs` xanh, test xanh; commit
  - Kết quả: validate 111 mục từ · 15 nhóm · 29 gốc: 0 lỗi; check-plan 357 nhóm: 0 lỗi; 27 test xanh (`node --test content/scripts/word-groups/*.test.mjs`).

## Kết quả

### Đã làm
- **Định dạng v2** ([word-groups-format.md](../content/seed/vocab/word-groups-format.md)): nhóm có `type` (root · topic · family · collocation · synonym), `hook_vi`, `link_vi`, `minutes`, `diagram` (theo loại: buckets · family · verbs · scale; root = null), `contrast` dạng `{title_vi, rows}`, `exercises` (fill, coll, form, listen, recall, write; đáp án là chỉ số + `why_vi`); mục từ thêm `parts`, `why_vi`, `memo_vi`, `core`, `idea_vi`, `scene_vi`, `take_vi`; dòng gốc từ `roots/*.jsonl`. Nhóm không có `type` = nhóm cũ, kiểm như trước.
- **Migration** `supabase-content/supabase/migrations/20261119100001_word_groups_v2.sql`: thêm cột vào `word_groups` + bảng `word_roots` (RLS đọc công khai); cập nhật [db-content.md](../docs/specs/architecture/db-content.md). Chưa chạy thử trên DB (máy dùng chung, không bật Docker).
- **Kiểm tra + nạp**: `validate.mjs` kiểm trường v2 (đáp án trong lựa chọn, `___`, từ nhóm trong lời giải, `parts` ghép đúng từ, phần gốc nằm trong `forms` của gốc, sơ đồ phủ đủ từ…), `seed.mjs` nạp cột v2 + `word_roots` + `is_ready`, `print-group.mjs` in được v2. Thêm `check-plan.mjs` kiểm `plan-v2.md`.
- **Từ B2**: `content/vocab/b2.jsonl` = 2.778 dòng CEFR-J B2 (cùng file CSV và giấy phép như A1–B1, đã ghi trong [content/vocab/README.md](../content/vocab/README.md)); `extra.jsonl` = 8 từ bổ sung (C1/B2, nguồn "curated") cho gốc `pend`. Bảng từ = a1-b1 + b2 + extra (cả `lib.mjs` và `seed-s3.mjs`).
- **Lô thử v2** (`pilot-a2`, `pilot-b1` viết lại + lô mới `pilot-v2` 33 từ): 15 nhóm đủ 5 loại (2 nhóm gốc `-pend-`, họ từ succeed, collocation make/take/pay, đồng nghĩa "tăng") + gốc `pend` ở `roots/pilot-v2.jsonl`.
- **Danh sách nhóm** [plan-v2.md](../content/vocab/batches/plan-v2.md): **357 nhóm, 2.757 từ, không trùng**. Đợt 1 = 200 nhóm chia `a2` 50 · `b1a` 50 · `b1b` 50 · `b2` 50 (mỗi phần đủ loại, b1b/b2 có nhóm gốc từ); đợt 2 = 157 nhóm (`p2-a2` 20 · `p2-b1` 59 · `p2-b2` 78). Loại: topic 287 · root 39 · synonym 15 · family 8 · collocation 8. Gốc từ: 28 gốc (+`pend` ở lô thử), dòng gốc đầy đủ ở [roots/plan-v2.jsonl](../content/seed/vocab/roots/plan-v2.jsonl).

### Quyết định tự đưa ra
- Danh sách ~400 → **357** (tôi dừng khi phần từ còn lại là từ hiếm/lẻ, chưa gom được nhóm mạch lạc; chưa duyệt hết bảng B2, còn dư địa gom thêm). Có thể bổ sung sau từ C1 (Octanove, CC BY-SA 4.0).
- `topic: general` thêm vào danh sách chủ đề cho nhóm gốc từ / họ từ / collocation / đồng nghĩa. Slug nhóm gốc từ: `<cefr>-general-root-<id>-<tên>`.
- Nhóm collocation: `words` = danh từ chính trong bảng từ; cụm động từ + danh từ nằm ở `diagram`, đoạn văn đánh dấu cụm `[[make a decision|decision]]`.
- Đáp án lưu bằng chỉ số, giao diện tự xáo lựa chọn (mockup luôn để đáp án đầu).
- Nhóm gốc `pend` gồm từ C1 nên nhóm cấp B2 có cảnh báo "từ cao hơn cấp nhóm" (chỉ là cảnh báo).
- Không chép từ điển: mục từ lô thử `pilot-v2` do tôi tự viết; phần "vì sao ra nghĩa" lấy từ mockup (đã là nội dung của chính dự án).

### Còn lại
- 4 worker nội dung viết đợt 1 theo `plan-v2.md` (mỗi phần 50 nhóm ≈ 8 lô ≤ 50 từ); đợt 2 sau. Worker viết cả `entries` và `groups`; dòng gốc từ đã sẵn.
- Chạy migration `20261119100001` trên Supabase local/cloud rồi `seed-s3.mjs --only words` (nạp B2 + extra) và `word-groups/seed.mjs`.
- Worker giao diện F9 đọc dữ liệu thật ở `pilot-a2/b1/v2` + `roots/pilot-v2.jsonl`; kiểu dữ liệu TypeScript (`packages/shared`) chưa thêm, để F9 làm.
- `plan-v2.md` sinh bằng script tạm (không lưu trong repo); đổi danh sách thì sửa trực tiếp file rồi chạy `check-plan.mjs`.
