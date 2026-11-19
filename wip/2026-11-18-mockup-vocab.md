# Mockup Từ vựng mới: giải thích nghĩa + học theo nhóm

Nhánh: mockup/full
Phụ thuộc: 2026-11-18-mockup-foundation.md, 2026-11-18-vocab-reel-research.md

## Input
Owner 2026-11-18: "màn từ vựng chưa được. tôi muốn bạn giải thích nghĩa của từ, học theo nhóm từ để dễ nhớ chứ không chỉ học 1 từ." Ý tưởng: `docs/specs/sprint-3/research/vocab-reel.md`. Spec: [F9](../docs/specs/sprint-3/F9-word-groups.md), quyết định 2026-11-15.

Owner 2026-11-18 bổ sung (ảnh [root-pend-example.png](../docs/specs/sprint-3/research/root-pend-example.png)): "ảnh vd cho việc học từ theo nhóm. bạn có thể tham khảo. giải thích ý nghĩa để hiểu từ thay vì chỉ cho nghĩa của từ".
- Ảnh: gốc **-pend-/-pens-** (treo, cân, trả) ở giữa, bảng 14 từ cùng gốc (pending, pendant, pendulum, suspend, suspension, depend, expend, expense, expenditure, expensive, pensive, compensate, compensation, dispense); phần gốc tô cam, tiền tố/hậu tố tô xanh.
- Áp dụng: kiểu nhóm **gốc từ** là kiểu chính, làm nhóm mẫu đầu tiên = -pend-/-pens-. Mỗi từ tách màu gốc / tiền tố / hậu tố, giải thích **vì sao** ra nghĩa đó từ các phần ghép (vd. sus- "dưới" + pend "treo" → suspend = treo lơ lửng → tạm hoãn; ex- "ra" + pend "cân (tiền)" → expend = chi ra; pend "cân nhắc" → pensive = trầm ngâm), rồi mới tới nghĩa EN/VI và ví dụ. Có màn tổng quan gốc (gốc to ở giữa + lưới từ) và tab/bộ lọc "Gốc từ" để xem các gốc. Nghĩa gốc do Claude tự viết, ghi rõ khi nguồn gốc chỉ là mẹo nhớ (không chắc từ nguyên).

## Plan
- [x] Đọc F9 (đã bổ sung từ nghiên cứu video), F1–F3 S3, demo Từ vựng cũ sprint-3; dữ liệu mẫu: lô thử 10 nhóm trong `.worktrees/vocab-groups` (`content/`), chỉ đọc
  - Kết quả: đã đọc F1–F3, F9, vocab-reel.md, ảnh -pend-, README demo chung, app.js/ui.js/base.css, road.js. Tinh chỉnh: (1) `docs/specs/design/screens/` chưa có → tạo thư mục khi viết `s3-vocab.md`; (2) Đường học gọi `/ielts/vocab/review?kind=new|review&from=road&node=…` và road tự bắt `q.node` sau module này → module Từ vựng trả màn của mình trước khi `from=road`, nút Xong/Thoát dùng `data-act="r:finish|r:exit"` (act của road) nên không cần sửa road.js; (3) nhãn nút "Học nhóm từ" trên Đường học nằm trong road.js (không phải file của worker này) → ghi vào Kết quả cho người điều phối; (4) dùng 6 nhóm chơi được (gốc -pend- 2 nhóm, chủ đề, họ từ, collocation, đồng nghĩa) + vài nhóm "chưa có trong demo" để bản đồ nhóm trông đủ.
- [x] Chỉ sửa `js/screens/s3-vocab.js` + `css/s3-vocab.css` + `docs/specs/design/screens/s3-vocab.md`
  - Kết quả: đúng 3 file này (+ F9 và ảnh theo bước cuối). `tools/check-tokens.sh` OK; không sửa app.js, base.css, data.js, ui.js, road.js.
- [x] Trang Từ vựng: Nhóm từ (bản đồ nhóm theo cấp/chủ đề, tiến độ), Ôn tập, Từ của tôi, Thư viện
  - Kết quả: `#/ielts/vocab` có dải Hôm nay + 4 tab; Nhóm từ lọc loại + cấp, thẻ Gốc từ, nhóm theo cấp; Từ của tôi có Thêm/Sửa/Xoá; Thư viện tìm ngay + Xem thêm; mục từ đầy đủ `/word/<từ>`; trạng thái tải/lỗi/rỗng. Màn tổng quan gốc `/root/pend` (gốc to + bảng 14 từ 2 cột).
- [x] Phiên học nhóm: đọc đoạn văn ngữ cảnh → thẻ mục từ (giải thích nghĩa EN đơn giản + tiếng Việt, mẫu câu, ví dụ, collocation, họ từ, gốc/tiền tố, mẹo nhớ, lỗi hay gặp) → bảng phân biệt → 5 kiểu luyện → viết câu → xong nhóm
  - Kết quả: `/group/<id>?step=…` dùng khung màn làm bài; thêm bước Mở đầu (câu hỏi + sơ đồ nhóm) và Câu hỏi đầu; thẻ từ có khối "Cấu tạo và vì sao ra nghĩa này" (mảnh gốc cam, tiền tố/hậu tố xanh) trước nghĩa EN/VI; 5 kiểu luyện (nối, điền, chọn câu đúng, đổi dạng/đoán nghĩa từ cấu tạo, nghe-gõ); viết câu chấm giả lập.
- [x] Các kiểu nhóm (chủ đề, họ từ, gốc/tiền tố, collocation, đồng nghĩa) — mỗi kiểu ≥ 1 nhóm mẫu với cách trình bày riêng (sơ đồ nhóm) theo ý tưởng từ video
  - Kết quả: 6 nhóm chơi được (gốc -pend- 2 nhóm 14 từ, chủ đề rác thải, họ từ pollute, collocation make/take/pay, đồng nghĩa "tăng"); mỗi kiểu một sơ đồ ở màn mở đầu. Bấm thử cả phiên (hook → đoạn văn → thẻ → luyện → viết câu → xong) bằng playwright: không lỗi console.
- [x] Ôn bằng câu ngữ cảnh (Nhận diện, Vận dụng) + mục từ thu gọn sau mỗi câu; mục từ đầy đủ trong Thư viện
  - Kết quả: `/review?kind=review`: 6 thẻ (3 Nhận diện, 3 Vận dụng), mục từ thu gọn sau mỗi câu, màn kết quả.
- [x] Nối: nút "Học nhóm từ" trên Đường học vào phiên nhóm, xong quay về
  - Kết quả: `…/review?kind=new&from=road&node=…` chuyển sang phiên nhóm; "Về Lộ trình" / "‹ Lộ trình" gọi `r:finish` / `r:exit` của road nên quay về `/ielts/plan?s=…` (đã thử). Nhãn nút trên đường ("Học 10 từ mới") nằm trong `road.js`, không thuộc worker này → để người điều phối đổi.
- [x] screens.md + ảnh 3 cỡ × sáng/tối; sửa F9 nếu mockup lộ ra chi tiết mới; commit
  - Kết quả: [s3-vocab.md](../docs/specs/design/screens/s3-vocab.md); 156 ảnh `s3-vocab-*` (26 màn × 3 cỡ × sáng/tối) trong `docs/specs/design/screenshots/`, `mockup-shots.mjs`: OK (không tràn ngang, không lỗi console); F9 thêm `parts`/`why_vi`/`memo`, `word_roots`, sơ đồ nhóm, bước mở đầu.

## Kết quả

**Đã làm:** viết lại màn Từ vựng trong demo chung (`#/ielts/vocab`): học theo nhóm, giải thích vì sao có nghĩa, gốc -pend-/-pens- làm mẫu đầu. Tài liệu: [s3-vocab.md](../docs/specs/design/screens/s3-vocab.md). Code: `s3-vocab.js` (≈ 910 dòng), `s3-vocab.css`. Kiểm tra: `check-tokens.sh` OK; `mockup-shots.mjs` OK (26 màn × 3 cỡ × sáng/tối, không tràn ngang, không lỗi console); bấm thử bằng playwright cả phiên nhóm, ôn, thêm/xoá từ, tìm Thư viện, nối từ Đường học.

**Quyết định tự đưa ra:**
- 4 tab: Nhóm từ (mặc định) · Ôn tập · Từ của tôi · Thư viện (theo plan). Tab Bộ từ / Collocations / Phrasal verbs / Ý tưởng của F1 chưa có chỗ trong 4 tab này → ghi trong F9 để owner chốt.
- 14 từ -pend-/-pens- chia 2 nhóm theo nghĩa: "treo" (6 từ) và "cân, trả" (8 từ), vì F9 giới hạn 6–8 từ/nhóm; màn tổng quan gốc vẫn hiện đủ 14 từ như ảnh mẫu.
- Màu: gốc = `warning` (cam), tiền tố/hậu tố = `skill-l` (xanh dương) — dùng token có sẵn, không thêm token mới. Class "chưa có trong demo" đặt `na` (không dùng `soon` vì trùng class của trang "Sắp có" ở base.css).
- Nội dung 38 mục từ do Claude tự viết; nghĩa gốc ghi rõ "mẹo nhớ" ở `pendulum` (-ulum) và `expenditure` (-iture).
- Từ Đường học: màn này bắt `…/review?kind=new|review&from=road` trước road; nút Xong/Thoát dùng act `r:finish` / `r:exit` của road (không sửa road.js).
- Commit chỉ có dòng tiêu đề (theo lệnh của người điều phối), không có dòng Co-Authored-By.
- Ảnh 156 file ≈ 12 MB trong `docs/specs/design/screenshots/`.

**Còn lại / cần người điều phối:**
- Nhãn nút trên Đường học "Học 10 từ mới" (road.js, `K.vocab_new`) → đổi thành "Học nhóm từ" khi ghép.
- Chưa vẽ lại trong demo chung: Bộ từ, Collocations, Phrasal verbs, Ý tưởng, Thêm từ (danh sách, tải file), Thẻ lật / Gõ từ / Đặt câu của phiên ôn (vẫn ở demo cũ `docs/specs/sprint-3/design/demo`).
- Chưa thêm bản EN của chữ trên màn vào `DATA.EN`.
- `s3-grammar.*`, `s4-write-speak.js`, `s5-plan-stats.js` và `wip/2026-11-18-mockup-modules.md` có sửa chưa commit từ worker khác: không đụng.
