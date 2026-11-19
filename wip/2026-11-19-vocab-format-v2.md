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
- [ ] validate.mjs + test: kiểm tra trường v2 (đáp án nằm trong lựa chọn, câu fill có `___`, từ nhóm có trong đoạn văn, gốc tô màu khớp parts…); seed.mjs nạp trường v2
- [ ] Thêm từ B2: lấy từ CEFR-J Wordlist (kiểm tra giấy phép, ghi nguồn + ghi công trong `content/vocab/README.md`); không dùng được → tự chọn danh sách B2 chủ đề IELTS, ghi rõ
- [ ] Viết lại 10 nhóm lô thử theo v2 (để worker giao diện có dữ liệu thật)
- [ ] `content/vocab/batches/plan-v2.md`: danh sách ~400 nhóm (slug, loại, cấp, chủ đề, 6–8 từ `lemma:pos`), không trùng từ, trộn đủ 5 loại, có ~15 gốc từ hay gặp trong IELTS. Đánh dấu **đợt 1** (~200 nhóm, ra sản phẩm trước) chia 4 phần: `a2` 50 · `b1a` 50 · `b1b` 50 · `b2` 50; còn lại = **đợt 2**
- [ ] `node content/scripts/word-groups/validate.mjs` xanh, test xanh; commit

## Kết quả
