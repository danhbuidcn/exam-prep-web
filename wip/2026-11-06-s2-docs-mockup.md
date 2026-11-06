# S2: chốt docs + mockup bấm được

Trạng thái:  ✅ xong 10/10 (chờ bạn xem) · Tạo: 2026-11-06 14:00

## Plan

### Input
- Owner: "docs + mockup luôn" cho S2 (Đọc + Nghe + đề thi thử), làm song song S1, không đụng code S1.

### Output
- Docs S2 rà xong: [sprint-2](../docs/specs/sprint-2/index.md) F1–F8 khớp nhau, có file `design/screens.md`.
- Mockup bấm được `docs/specs/sprint-2/design/demo/` (cùng kiểu mockup S1: `index.html` + `css` + `js`, chọn thiết bị, Sáng/Tối, link `#/...`).
- Ảnh chụp mỗi màn × 3 thiết bị × sáng/tối.

### Context
- Dùng lại CSS/khung của [mockup S1](../docs/specs/sprint-1/design/demo/) và [design-system.md](../docs/specs/design-system.md).
- Chỉ mockup, không viết code app. Không chép đề thi có bản quyền: dùng đề mẫu tự viết.
- S2 làm sau S3 (xem [bảng sprint](../docs/specs/index.md)); mockup làm trước không đổi thứ tự.

### Plan
- [x] 1. Đọc F2–F8; ghi lỗi/mâu thuẫn/thiếu (route, dữ liệu, câu chữ) vào mục Kết quả. Hỏi bạn nếu có chỗ ảnh hưởng requirement
- [x] 2. Sửa docs S2 theo bước 1 (sau khi bạn duyệt danh sách sửa)
- [x] 3. Viết `sprint-2/design/screens.md`: danh sách màn (Danh sách đề, Lịch sử, Làm Listening, Làm Reading, Kết quả + xem lại, Chế độ thi, Nhật ký lỗi, Máy tính band) + trạng thái từng màn
- [x] 4. Dựng khung mockup S2: copy khung S1, thêm dữ liệu mẫu (đề L/R, đáp án, lịch sử, lỗi)
- [x] 5. Màn F1: Danh sách đề (tab, đang làm dở, hộp phạm vi, hộp làm lại) + Lịch sử
- [x] 6. Màn F2 + F3: làm Listening (phát audio mẫu, đếm ngược) và Reading (2 cột đoạn văn / câu hỏi)
- [x] 7. Màn F5 + F6: Kết quả (band, xem lại, "Vì sao") và Chế độ thi L → R
- [x] 8. Màn F7 + F8: Nhật ký lỗi (đổi lý do) và Máy tính band
- [x] 9. Chụp ảnh mọi màn × 3 thiết bị × sáng/tối; kiểm responsive, không chữ kỹ thuật
- [x] 10. Cập nhật `sprint-2/index.md` (link design), `wip/index.md`; báo bạn xem

## Kết quả
### Bước 1 (2026-11-06 14:10): rà F1–F8
Số liệu band, CEFR, route, luồng khớp nhau. Lệch / thiếu:
1. **Giờ Listening:** F1 hộp phạm vi + thẻ đề ghi "30 phút"; F2 đếm ngược **32:00** (30' nghe + 2' kiểm tra); F6 ghi **30'**. → cần chọn 1 số. *Cần owner quyết (ảnh hưởng behavior).*
2. **Thoát giữa chừng:** F2/F3 hỏi lại "Rời khỏi bài thi này?"; F6 (Chế độ thi) thoát không hỏi, đồng hồ vẫn chạy. Có thể cố ý (thi thật), nhưng F6 chưa nói rõ lý do. → đề xuất thêm 1 dòng giải thích vào F6.
3. **F7 nhãn lý do:** bảng ghi "Không nhận ra paraphrase", DoD ghi "Paraphrase"; dòng 3 và 5 cùng nhãn "Dính bẫy" (dòng 5 là mặc định). → đề xuất thống nhất tên: Hết giờ · Không biết từ · Dính bẫy · Không nhận ra paraphrase.
4. **Thiếu file màn hình:** `sprint-2/design/screens.md` chưa có; `sprint-2/index.md` chưa link design (S1 có). Làm ở bước 3 + 10.
5. **F1 "Đề ngẫu nhiên":** chưa nói chọn theo kỹ năng đang mở tab hay theo Academic/General. → đề xuất: theo tab + công tắc đang chọn.
6. **F2 tra từ** dùng bảng `words` của S3: S3 làm trước nên ổn, không cần sửa.

### Bước 2 (2026-11-06 14:20): sửa docs (owner: "theo đề xuất")
- Listening cả đề = 32 phút: sửa [F1](../docs/specs/sprint-2/F1-mock-test-hub.md) (2 chỗ), [F6](../docs/specs/sprint-2/F6-exam-mode.md) (L 32', L+R ~92 phút).
- F6: thêm lý do thoát không hỏi. F7: dòng 5 ghi "mặc định". [index](../docs/specs/sprint-2/index.md) DoD: tên lý do "Không nhận ra paraphrase".
- F1: "Đề ngẫu nhiên" theo tab + công tắc Academic/General.

### Bước 3–8 (2026-11-06 15:10): screens.md + mockup
- [screens.md](../docs/specs/sprint-2/design/screens.md): 22 màn.
- Mockup [demo/](../docs/specs/sprint-2/design/demo/index.html): copy khung S1, thêm `js/s2data.js` (đề mẫu tự viết L + R 40 câu, 5 lượt làm), `js/s2.js` (22 màn), `css/s2.css`. Menu "Nhật ký lỗi" đổi slug `mistakes` → `error-log` cho khớp F7.
- Kiểm: `node /tmp/s2smoke.js` (jsdom) 45/45 PASS (bấm phạm vi, nộp, kết quả, lọc, đổi lý do, máy tính band: 30→7.0, 9→≤3.5, 41→lỗi, 6.5/6.5/5.5/6.5→6.25→6.5, W 6,7→6.5). `tools/check-tokens.sh` OK.
- Chụp thử desktop/mobile/dark: bố cục ổn; đã sửa header điện thoại, tắt animation khi chụp (`shot=1`).
- Thêm token màu vào `app.css`: skill-l/r/w/s, hl-yellow/green, exam. **Cần ghi giá trị vào [design-system.md](../docs/specs/design-system.md)** (bước 10).

### Bước 9–10 (2026-11-06 15:40): ảnh chụp + cập nhật docs
- 144 ảnh (24 màn × 3 thiết bị × sáng/tối) ở `docs/specs/sprint-2/design/screenshots/`. Chụp bằng Chrome headless, cắt phần trắng cuối. Đã xem lại bằng mắt: desktop, điện thoại, tối; hộp thoại, header chế độ thi.
- [sprint-2/index.md](../docs/specs/sprint-2/index.md): thêm link Màn hình + mockup. [design-system.md](../docs/specs/design-system.md): thêm giá trị màu skill / hl / exam.
- Đã sửa docs theo bước 2 (Listening 32 phút, tên lý do F7, thoát F6, đề ngẫu nhiên F1).
- Còn lại cho bạn: xem mockup, góp ý. Chưa commit.

## Vòng 2 (2026-11-06): bảng số câu cho đề 120 câu + nút cờ (owner: "ok")

Gốc: owner thấy 40 ô số ok, nhưng 120 câu thì tràn; nút cờ chưa rõ để làm gì.

- [x] 1. F2: ghi rule bảng số câu theo phần (hiện câu của phần đang mở, chip các phần khác, "Xem tất cả") + rule nút cờ (bấm → tô cam + toast; nút "Đã đánh dấu N" nhảy tới câu đánh dấu kế tiếp; hộp nộp bài nhắc số câu đánh dấu; không ảnh hưởng điểm). F3 dẫn link.
- [x] 2. Mockup: thanh đáy theo phần + chip + bảng "Xem tất cả"; nút cờ có chữ gợi ý, toast, nút "Đã đánh dấu N"
- [x] 3. Màn mẫu 120 câu (`?big=1`) chỉ để xem bố cục; thêm vào `D.SCREENS`
- [x] 5. Chạy `/tmp/s2smoke.js`, chụp lại ảnh màn làm bài, cập nhật screens.md
- [x] 4b. (owner, giữa chừng) 5 nút góc phải màn Đề thi thử thành tab cố định: Đề thi thử · Chế độ thi · Theo chủ đề · Theo dạng đề · Lịch sử. Bấm tab nào thì sang trang đó, dãy tab không đổi. Ghi vào F1 + screens.md.

**Kết quả vòng 2 (2026-11-06):** F2 + F3 + F1 sửa; mockup: thanh số câu theo phần + Xem tất cả + cờ (toast, viền cam, nút "Đã đánh dấu N"), 5 tab cố định, huy hiệu "9–10" hết tràn. `s2smoke.js` ALL OK. Chụp lại ảnh các màn Đề thi thử/Chế độ thi/Làm bài + 2 màn mới (`listening-big*`). Chưa commit.

**Vòng 3 (2026-11-06):** bỏ dòng chú thích trong bảng "Xem tất cả". Footer điện thoại gọn còn 2 hàng (trước 3): hàng 1 `‹ Part · số câu ›` + cờ (chỉ icon + số) + "Tất cả"; hàng 2 các ô số, ô câu chưa làm đầu tiên có viền đậm để biết làm tiếp ở đâu. Ẩn hàng chip các phần khác trên điện thoại (đổi phần bằng ‹ ›, hoặc "Tất cả"). Máy tính/tablet giữ nguyên. `s2smoke.js` ALL OK; ảnh `listening*`, `reading*` đã chụp lại.

## Review PM + bấm thử (2026-11-06)

- Đã sửa: phân trang mọi danh sách, bản đồ paraphrase tràn phải, thẻ đề lệch, padding `.s2page` -10px, chip lọc nguồn đề, bỏ chữ thừa (mô tả F7, chủ đề, dạng đề, đề ngẫu nhiên, "Cách tính" + hỏi đáp ở Máy tính band).
- Bấm thử bản máy tính (24 màn): không lỗi JS, không tràn ngang. Nút "chết" thật: không có.
- Lỗi còn lại: mở demo bằng link có `?d=desktop` rồi bấm **Nộp bài** / **Thoát** → hộp hỏi không hiện (đường dẫn thành `?ask=submit?d=desktop`). Chỉ ở demo; dùng ô chọn thiết bị thì đúng.
- Chưa bấm thử: bản tablet, điện thoại.

## Vòng 4: phân trang + thẳng hàng (todo, chờ ok)

- [x] 1. `paged()` trong `js/s2.js`: đổi thanh phân trang thành dãy số trang (‹ 1 2 3 ›), trang hiện tại tô màu; thêm `data-act="s2:pg"` với số trang tuyệt đối (sửa handler trong `app.js`).
- [x] 2. `.s2map2` trong `css/s2.css`: cột nút rộng cố định (vd 170px) để hàng "Đã lưu" thẳng hàng với hàng "Lưu vào ôn từ vựng"; thêm CSS `.s2pager`.
- [x] 3. Chạy `/tmp/s2smoke.js`, chụp lại ảnh màn Nhật ký lỗi. → Smoke ALL OK (đã sửa 2 phép thử cũ dò chữ "Trang 1/"). Chưa chụp lại ảnh.

## Vòng 5: cỡ trang 20/50/100 (todo, chờ ok)

- [x] 1. `paged()` trong `js/s2.js`: bỏ tham số `size` cố định; dùng `u.pgSize` (mặc định 20). Thanh dưới có ô chọn "20 / 50 / 100 mục mỗi trang" + dãy số trang + "tổng N mục". Đổi cỡ → về trang 1.
- [x] 2. `app.js`/`s2.js` handler: thêm `s2:pgsize`. CSS `.s2pager` cho ô chọn.
- [x] 3. Sửa phép thử smoke (chỉ có 1 trang khi ≤20 mục → thanh số có thể ẩn). Chạy `/tmp/s2smoke.js`.
- [x] 4. Ghi vào F7 + screens.md: mặc định 20, chọn 20/50/100.

**Kết quả:** mặc định 20, chọn 20/50/100 (ô chọn ở thanh dưới); thanh phân trang dính đáy khung cuộn (sticky); ẩn khi ≤20 mục. Smoke ALL OK. Đã ghi vào F7 (screens.md không nhắc phân trang nên giữ nguyên). Chưa chụp ảnh.

**Vòng 6 (2026-11-06):** ô chọn cỡ trang vẽ lại (mũi tên riêng, viền, hover/focus); thanh phân trang luôn hiện ở mọi màn danh sách (chỉ ẩn khi rỗng) để các màn giống nhau. Smoke ALL OK. Chưa chụp ảnh.

## Vòng 7: component phân trang dùng chung (todo, chờ ok)

- [x] 1. Tạo `docs/specs/sprint-2/design/components.md` (tiếng Việt): mục "Phân trang" — bố cục (tổng mục · ‹ 1 2 3 › · ô chọn cỡ), mặc định 20, chọn 20/50/100, dính đáy, ẩn khi rỗng, trạng thái (đang chọn, tắt, hover), điện thoại (ẩn tổng, dồn giữa), danh sách màn dùng.
- [x] 2. F7 và các spec có danh sách: thay câu mô tả phân trang bằng link tới mục này (1 thông tin 1 chỗ).
- [x] 3. Thêm 1 dòng vào `docs/specs/sprint-2/index.md` trỏ tới `components.md`.
