# S3: chốt docs + mockup bấm được (Từ vựng, Ngữ pháp, Chính tả)

Trạng thái: ✅ xong 10/10 (chờ bạn xem) · Tạo: 2026-11-10

## Plan

### Input
- Owner: "tiếp". S1 web xong, S2 docs + mockup xong (chờ owner xem). Sprint kế theo [bảng sprint](../docs/specs/index.md) là S3.

### Output
- Docs [sprint-3](../docs/specs/sprint-3/index.md) F1–F8 khớp nhau; có `design/screens.md`.
- Mockup bấm được `docs/specs/sprint-3/design/demo/` (cùng kiểu S2: chọn thiết bị, Sáng/Tối, link `#/...`), dùng lại component phân trang của [S2](../docs/specs/sprint-2/design/components.md).
- Ảnh chụp mỗi màn × 3 thiết bị × sáng/tối.

### Context
- Làm giống [S2 docs + mockup](2026-11-06-s2-docs-mockup.md). Chỉ docs + mockup, không code app.
- Dữ liệu mẫu tự viết (từ, câu ngữ pháp, câu chính tả), không chép nội dung có bản quyền.

### Plan
- [x] 1. Đọc F1–F8; ghi lỗi / mâu thuẫn / thiếu vào Kết quả. Chỗ ảnh hưởng requirement → hỏi owner
- [x] 2. Sửa docs S3 theo bước 1 (sau khi owner duyệt)
- [x] 3. Viết `sprint-3/design/screens.md`: danh sách màn + trạng thái (rỗng, đang tải, lỗi, TOEIC rỗng)
- [x] 4. Dựng khung mockup: copy khung S2, thêm dữ liệu mẫu (từ, thẻ ôn, bài ngữ pháp, bài chính tả)
- [x] 5. Màn F1 + F2: Từ vựng 6 tab, Từ của tôi (lọc, phân trang, nhập CSV)
- [x] 6. Màn F3: phiên học / ôn (Nhận diện, Vận dụng, gợi ý, Nhớ / Quên, tổng kết)
- [x] 7. Màn F4 + F5 + F6: Ngữ pháp (bản đồ, bài học, 27 câu), Tìm lỗ hổng, Lỗi sai
- [x] 8. Màn F7: Chính tả (nghe, gõ, gợi ý, chấm, tổng kết)
- [x] 9. Smoke test (bấm thử tự động) + chụp ảnh mọi màn × 3 thiết bị × sáng/tối; kiểm responsive, không chữ kỹ thuật
- [x] 10. Cập nhật `sprint-3/index.md` (link design), `wip/index.md`; báo owner xem

## Kết quả
### Bước 1 (2026-11-10): rà F1–F8
Cần owner quyết (ảnh hưởng behavior):
1. **Band tầng ngữ pháp hở** ([F4](../docs/specs/sprint-3/F4-grammar.md)): A1–A2 < 4.0, Nền tảng 5–6 → band 4.0–4.5 không thuộc tầng nào. Đề xuất: Nền tảng 4.0–6.0.
2. **Từ của tôi thiếu Sửa / Xoá** ([F2](../docs/specs/sprint-3/F2-my-words.md)): không có cách sửa nghĩa hay bỏ từ đã lưu. Đề xuất: mỗi thẻ có Sửa nghĩa + Xoá (hỏi lại trước khi xoá; xoá cả thẻ ôn).
3. **Từ tự thêm không có nghĩa**: F2 cho lưu "từ" không nghĩa, F1 nói từ thiếu nghĩa không vào phiên học. Đề xuất: lưu được, gắn nhãn "Thiếu nghĩa", không vào phiên học tới khi thêm nghĩa.
4. **Thư viện "tải thêm 30 thẻ/lần"** lệch với [phân trang dùng chung S2](../docs/specs/sprint-2/design/components.md) (mọi danh sách). Đề xuất: dùng phân trang chung cho Thư viện, Từ của tôi, Lỗi sai, Chính tả.
5. **Ý tưởng "Viết lại theo ý tôi"** (F1) chưa nói làm gì. Đề xuất: mở ô viết sẵn luận điểm để sửa, Lưu vào Kho ý của tôi; không dùng AI.

Sửa nhỏ (tự làm nếu owner ok):
6. F3 "Học từ mới": các bước theo loại bài tập đang bật (Nhận diện → không có Gõ từ). "Đặt câu: chỉ thẻ ôn ổn định" → dùng đúng định nghĩa "Thuộc" của F1 (hẹn ≥ 21 ngày).
7. F3 Trắc nghiệm Vận dụng cần câu ví dụ; từ tự thêm không có ví dụ → đổi sang "thấy nghĩa, chọn từ".
8. F1 "Ngẫu nhiên 10": ghi rõ = lưu 10 từ ngẫu nhiên chưa lưu trong bộ lọc rồi học.
9. F2 luồng có "Tải file" nhưng phần Mô tả hộp Thêm từ chỉ có 2 tab → thêm tab Tải file. Bỏ chữ "(không bắt buộc)" theo quyết định 2026-11-05.
10. F4 màn luyện ghi "n/27" → "n/N" (bài A1–A2 có 20 câu).
11. F5 "~0,3 phút/câu" → "~20 giây/câu". Tìm lỗ hổng chỉ hỏi bài đã có (Phát triển, Nâng cao mới có 1 bài mẫu mỗi tầng).
12. F7 phím Ctrl+Space hay bị bộ gõ tiếng Việt (Unikey, ibus) chiếm → đề xuất đổi phát/dừng sang Alt+K; vẫn có nút bấm.

### Bước 2 (2026-11-10): sửa docs (owner: "ok" cả 12 mục)
- F1: Thư viện dùng phân trang chung, "Ngẫu nhiên 10", "Viết lại theo ý tôi". F2: Sửa nghĩa, Xoá, "Thiếu nghĩa", tab Tải file, phân trang, bỏ "(không bắt buộc)". F3: bước học theo bài tập đang bật, Đặt câu = Thuộc, Trắc nghiệm không ví dụ. F4: Nền tảng 4.0–6.0, n/N. F5: 20 giây/câu, chỉ hỏi bài đã có. F6, F7: phân trang; F7 Alt+K.
- [db-personal.md](../docs/specs/architecture/db-personal.md): `custom_meaning_vi` dùng cho Sửa nghĩa; xoá từ → xoá thẻ.

### Bước 3–8 (2026-11-10): screens.md + mockup
- [screens.md](../docs/specs/sprint-3/design/screens.md): 36 màn (Từ vựng 20, Ngữ pháp 10, Chính tả 5, TOEIC rỗng 1).
- Mockup [demo/](../docs/specs/sprint-3/design/demo/index.html): copy khung S2 (`app.js`, `app.css`, `s2.css` cho phân trang), thêm `js/s3data.js` (36 từ mẫu, 14 từ đã lưu, bài ngữ pháp 20 câu, 30 bài chính tả), `js/s3.js`, `css/s3.css`. Chính tả phát câu bằng giọng trình duyệt.
- Bấm thử tự động: `node /tmp/s3test/s3smoke.js` (jsdom, qua server `python3 -m http.server 4513`) **ALL OK 158**: 42 màn không lỗi JS; tìm theo biến thể; phân trang 20; Thiếu nghĩa → Sửa nghĩa; Xoá; 501 dòng → lỗi; Anki/Quizlet xem trước 3 nhóm; tắt hết bài tập → lỗi; sai → quay lại 1 lần; gợi ý → 1 ngày; sai chính tả 1 ký tự; ’ = ', don't = do not; Câu đã đúng; Tìm lỗ hổng 80% mở / 70% dừng; Chính tả "ten" = "10", 1 gợi ý = 9 XP; TOEIC rỗng.
- Lỗi tìm được khi test và đã sửa: phiên ôn vỡ khi từ trong hàng đợi đã bị xoá → lọc bỏ từ đã xoá / thiếu nghĩa.

### Bước 9–10 (2026-11-10): kiểm tra giao diện + cập nhật docs
- Xem ảnh bằng mắt (máy tính, điện thoại, tối) và sửa: nút "Tra" rớt dòng; nút "?" bị đẩy mất trên điện thoại; ô nhập nhiều dòng sai phông; danh sách bài học đảo thứ tự trên điện thoại; dấu câu dính chữ ở Chính tả; bỏ icon con mắt ở ô tìm.
- Theo [design-system.md](../docs/specs/design-system.md): bỏ `<select>` gốc (chủ đề → chip, tốc độ → nút chọn); vùng bấm điện thoại ≥ 44px. Kiểm `check=1` bằng Chrome: 42/42 màn điện thoại không cuộn ngang, 0 nút nhỏ. Phân trang vẫn dùng ô chọn của component S2 (giữ giống S2).
- `node /tmp/s3test/s3smoke.js` ALL OK 158 · `tools/check-tokens.sh` OK.
- Docs: [sprint-3/index.md](../docs/specs/sprint-3/index.md) thêm link Màn hình, mockup, phân trang; [components.md](../docs/specs/sprint-2/design/components.md) thêm danh sách màn S3 dùng phân trang.
- Ảnh: 252 ảnh (42 màn × 3 thiết bị × sáng/tối) ở `docs/specs/sprint-3/design/screenshots/` (`python3 /tmp/s3test/shots.py`). Sửa thêm dãy nút tốc độ Chính tả trên điện thoại. Chưa commit.

## Vòng 2: Chính tả — phím nghe lại, ô chọn tốc độ, tự phát lại

Owner: "ctrl để nghe lại. tốc độ cho chọn dạng dropdown và khi chọn sẽ mặc định set cho cả danh sách đó. sang danh sách mới thì tốc độ về 1, xử lý ở FE."

- [x] 1. [F7](../docs/specs/sprint-3/F7-dictation.md): phím nghe lại = bấm rồi thả Ctrl (không kèm phím khác; Ctrl+C, Ctrl+Space… không tính), bỏ Shift+Enter. Tốc độ: nút "1× ▾" cạnh trình phát, mở danh sách 14 mức (theo ảnh mẫu owner gửi): 0.25 · 0.5 · 0.6 · 0.7 · 0.8 · 0.9 · 1 · 1.1 · 1.2 · 1.3 · 1.4 · 1.5 · 1.75 · 2×; mức đang chọn tô màu; áp dụng cho mọi câu của bài đang làm; mở bài khác → về 1×; chỉ lưu ở giao diện, không lưu DB.
- [x] 2. Mockup `js/s3.js` + `css/s3.css`: thay dãy nút tốc độ bằng ô chọn tự vẽ theo [design-system](../docs/specs/design-system.md) (máy tính/tablet: danh sách thả xuống; điện thoại: hộp thoại giữa màn); tốc độ giữ khi sang câu sau, về 1× khi đổi bài; phím Ctrl nghe lại; dòng gợi ý phím cập nhật.
- [x] 3. Thêm phép thử vào smoke (giữ tốc độ qua câu, về 1× khi đổi bài, Ctrl nghe lại), chạy lại smoke + kiểm 44px + chụp lại ảnh màn Chính tả; ghi kết quả.
- [x] 4. (owner: "có setting autoreplay như dailydictation") Nút ⚙ Cài đặt ở màn làm Chính tả → hộp thoại 2 dòng: **Tự phát lại** (Không · 1 lần · 2 lần · 3 lần · Liên tục, mặc định Không) và **Nghỉ giữa các lần** (0.5 · 1 · 2 · 3 giây, mặc định 0.5; mờ khi Tự phát lại = Không). Phát xong câu → tự phát lại theo cài đặt; gõ phím hoặc bấm Dừng thì ngừng. Lưu ở trình duyệt (localStorage), không lưu DB. Ghi vào F7 + mockup + phép thử.
- [x] 5. (owner: "Gợi ý · còn ~85% XP => Gợi ý; hiển thị càng ít thông tin càng tốt") Nút gợi ý chỉ ghi "Gợi ý", bỏ "còn ~85% XP" ở F7 + mockup.

Owner "ok" cả 5 bước (2026-11-10). Bước 4: gõ phím thì ngừng tự phát lại (owner không đổi đề xuất).
- [x] 6. (owner giữa chừng) Ô chọn tốc độ dùng component ô chọn chung của S1 (`.pick` / `.plist`), không CSS riêng. Bỏ toast khi phát (UK/US, Thử lại); UK/US đọc đúng giọng Anh/Mỹ.

**Kết quả vòng 2 (2026-11-10):** [F7](../docs/specs/sprint-3/F7-dictation.md) + mockup: Ctrl (thả ra, không kèm phím khác) nghe lại; ô chọn tốc độ 14 mức dùng component ô chọn S1, giữ trong bài, đổi bài → 1×; ⚙ Tự phát lại + Nghỉ giữa các lần (lưu ở trình duyệt), gõ vào ô → ngừng; nút "Gợi ý"; bỏ toast khi phát. Thêm 2 màn mẫu (`&dd=speed`, `&set=1`) vào [screens.md](../docs/specs/sprint-3/design/screens.md). Smoke **ALL OK 180** (thêm: 14 mức, giữ tốc độ qua câu và đổi chế độ, đổi bài về 1×, tự phát lại đúng 2 lần, Ctrl nghe lại, Ctrl+C không, gõ thì ngừng). 44 màn điện thoại không cuộn ngang, 0 nút < 44px. Chụp lại ảnh Chính tả. Chưa commit.

## Vòng 3: bỏ phân trang S3 (owner: "ok" đề xuất)
- [x] 1. Spec F1/F2/F6/F7 + [components.md](../docs/specs/sprint-2/design/components.md): Collocations, Phrasal verbs, Bộ từ, Chính tả → hiện hết, không phân trang. Thư viện, Từ của tôi, Lỗi sai → hiện 30, nút "Xem thêm 30" cuối danh sách, bỏ ô "20 / trang".
- [x] 2. Mockup `s3.js`/`s3.css`: thay `paged()` bằng "Xem thêm 30"; đổi phép thử smoke; chạy lại smoke + kiểm 44px + chụp lại ảnh các màn có danh sách.

**Kết quả vòng 3 (2026-11-10):** bỏ thanh phân trang ở S3. Bộ từ, Collocations, Phrasal verbs, Chính tả hiện hết. Thư viện, Từ của tôi, Lỗi sai hiện 30 + nút "Xem thêm N" (mục "Xem thêm" mới trong [components.md](../docs/specs/sprint-2/design/components.md#xem-thêm); S2 giữ phân trang). Smoke **ALL OK 185** (thêm: Xem thêm 6, hiện đủ thì ẩn nút, đổi bộ lọc về 30, danh sách ngắn không có nút). 44 màn điện thoại: 0 lỗi. Chụp lại ảnh Từ vựng, Lỗi sai, Chính tả. Chưa commit.
