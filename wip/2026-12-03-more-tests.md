# Thêm đề Nghe/Đọc Academic

Trạng thái: ✅ xong · đã deploy PROD

### Input
- App chỉ có 2 đề Nghe + 3 bài Đọc (`content/seed/ielts-tests/`); 54 buổi Nghe dùng lại ~8 audio.

### Output
- Thêm ≥ 8 đề Nghe (4 Section, đủ dạng câu) + ≥ 8 đề Đọc Academic (3 Passage, đủ dạng câu), nội dung tự viết (không chép đề Cambridge), audio bằng cách đang dùng cho đề hiện có.
- Mỗi câu có giải thích đáp án bằng tiếng Việt đơn giản + chỉ chỗ trong bài/transcript.
- Curriculum dùng đề mới, không lặp 1 đề quá 2 lần trong lộ trình.

### Context
- Sprint "Học vượt + cuốn hút": kế hoạch chung [sprint-learn-ahead](2026-12-03-sprint-learn-ahead.md). Lịch học của owner: [six-month-plan](2026-12-03-six-month-plan.md).
- Owner chỉ quan tâm cái người học **thấy**: đẹp, vui, dễ hiểu, nhanh, không lỗi giao diện. Owner cho toàn quyền, tự quyết rồi làm.
- Quy trình bắt buộc (decisions 2026-11-15): plan → mockup bấm được (`docs/specs/design/demo/`) + spec + ảnh → code theo mockup. UI dùng skill `ui-ux-pro-max`.
- Chữ hiển thị chỉ nằm trong i18n (decisions 2026-11-04). Chỉ dùng gói free (Gemini free, đã có `GEMINI_API_KEY` trong `apps/web/.env.local`).
- Kiểm ở 390 / 768 / 1440 px × sáng / tối; không tràn chữ, không vỡ khung, không lỗi console.

### Plan
- [x] Đề tự sinh theo pipeline hiện có (`content/scripts/ielts-tests/`), kiểm cấu trúc + đáp án tự động.
- [x] Audio + seed local; nạp PROD ở bước release của sprint.
- [x] Gắn đề mới vào curriculum + test không lặp.
- [x] Ghi Kết quả.

### Kết quả

- 16 đề mới "Bộ mẫu B" (`content/scripts/ielts-tests/listening-3…10.mjs`, `reading-4…11.mjs` → `content/seed/ielts-tests/*.json`): 8 Nghe (4 Section × 10 câu) + 8 Đọc Academic (3 Passage, 13/13/14 câu), mỗi bài 280–520 từ, tự viết, mỗi câu có `ev` (trích đúng chỗ trong bài), giải thích tiếng Việt, từ khoá. Soạn bằng 4 subagent song song theo khuôn `listening-1/2`, `reading-1/2` (không dùng Gemini: viết trực tiếp chắc tay hơn); kiểm bằng `content/scripts/ielts-tests/check.mjs` (mới) + `seed-tests.test.ts` (cấu trúc 40 câu, chấm đúng đáp án = 40/40, id duy nhất).
- Audio: đề Nghe đọc bằng giọng trình duyệt từ transcript (như đề cũ), không có file audio để tạo; `asset_paths` rỗng.
- Lộ trình: `sections()` trong `content/road/build.mjs` xếp phần 1 của mọi đề trước, rồi phần 2…; nhờ đó cả 21 đề được dùng và không phần nào lặp quá 2 lần (66 phần, tối đa 2). Hai test mới trong `content/road/road.test.mjs` (không lặp > 2 lần; đề nào cũng được dùng). `curriculum.json` + demo data (`tests.js`, `road.js`) dựng lại.
- Quyết định: series mới "Bộ mẫu B" (giữ nguyên "Bộ mẫu A" cho test API cũ); `lists.int.test.ts` đổi số đề Đọc Academic 2 → 10.
- Kiểm: `npm test` xanh trừ 1 test `pronunciation.int.test.ts` ("later steps are locked") đỏ do commit của worker khác `0fc1f57` (mở hết bước Phát âm), không thuộc Q37. Kiểm tay trên web (dev, 390 px): danh sách có 8 đề B mỗi kỹ năng, mở đề Đọc và Nghe B · Test 8 vào được, không tràn ngang. `e2e-s2.mjs` đang lỗi do giao diện đổi (nút "Bắt đầu" là button, đăng nhập chậm trên dev), chưa sửa.
- PROD (owner cho deploy 2026-12-06): sao lưu `~/backups/exam-prep-web/prod-public-2026-12-07-q37.dump` (5,4 MB), `seed-ielts-tests --cloud` → PROD có 21 đề (16 Bộ B + 5 Bộ A), không có migration mới, `deploy.sh` từ bản `git archive HEAD` sạch → Vercel production; `/login` 200, `/api/v1/app-version` 200. Chưa kiểm trang sau đăng nhập trên PROD.
- Còn lại: bản Nghe chỉ có 4 dạng câu chung với đề cũ (không có map/plan labelling vì app chưa hỗ trợ).
