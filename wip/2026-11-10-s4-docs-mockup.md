# S4: chốt docs + mockup bấm được (Viết, Nói, chấm AI, Impromptu)

Trạng thái: ✅ xong, chờ owner xem · Tạo: 2026-11-10

## Plan

### Input
- Owner: "tiếp S4". S3 docs + mockup xong (chờ owner xem).

### Output
- Docs [sprint-4](../docs/specs/sprint-4/index.md) F1–F8 khớp nhau; có `design/screens.md`.
- Mockup bấm được `docs/specs/sprint-4/design/demo/` (giống S3: chọn thiết bị, Sáng/Tối, link `#/...`).
- Ảnh chụp mỗi màn × 3 thiết bị × sáng/tối.

### Context
- Làm giống [S3 docs + mockup](2026-11-10-s3-docs-mockup.md). Chỉ docs + mockup, không code app.
- Dữ liệu mẫu tự viết; AI chấm là kết quả mẫu cố định.

### Plan
- [x] 1. Đọc F1–F8; ghi lỗi / mâu thuẫn / thiếu vào Kết quả. Chỗ ảnh hưởng requirement → hỏi owner
- [x] 2. Sửa docs S4 theo bước 1 (owner duyệt "ok" cả 9 mục, 2026-11-10): sửa F1, F2, F3, F4, F5, F7, F8, index (DoD)
- [x] 3. Viết `sprint-4/design/screens.md`: 64 màn, theo F1–F8, có bảng trạng thái dùng chung (2026-11-10)
- [x] 4. Dựng khung mockup: copy khung S3 → `sprint-4/design/demo/` (app.js đổi S3→S4, thêm s4.js/s4data.js/s4.css; 64 màn trong ô chọn; mở bằng Chrome không lỗi console) (2026-11-10)
- [x] 5. Màn Viết + Chấm Viết (F1–F3): màn 1–26 trong `js/s4.js`, `s4content.js`, `s4.css`. Đo 26 màn × 3 thiết bị: không tràn ngang, vùng bấm đủ lớn; luồng chọn đề → viết → nộp → kết quả bấm thử OK; check-tokens OK (2026-11-10). Còn thiếu: khối "Nâng cấp cách diễn đạt" trên trang kết quả (làm ở bước 7); đồng hồ đứng yên (không đếm)
- [x] 6. Màn Nói + Chấm Nói (F4–F5): màn 4–5, 27–46 trong `js/s4speak.js`. Đo 3 thiết bị không tràn ngang, vùng bấm đủ lớn; bấm thử Nói đủ 3 part (xin micro, im lặng < 2 giây → hỏi Ghi lại, P2 chuẩn bị/ghi/Ghi lại, bỏ qua câu, tự nộp) → kết quả OK; check-tokens OK (2026-11-10). Ghi âm là mô phỏng. Còn thiếu: khối "Nâng cấp cách diễn đạt" (bước 7)
- [x] 7. Màn Nâng cấp diễn đạt, Impromptu, Nhận xét (F6–F8): màn 47–64 trong `js/s4more.js`; khối F6 gắn vào trang kết quả Viết + Nói. Đo cả 64 màn × 3 thiết bị: không tràn ngang, vùng bấm đủ lớn; bấm thử: kiểm tra câu (Một phần → Đã sửa, +10 XP, Ctrl+Enter), xem đáp án, hiện hết, khoá khi hết lượt AI, Impromptu quay → nói → +20 XP, cài đặt lưu trên máy, đổi sáng/tối, lọc Nhận xét; check-tokens OK (2026-11-10)
- [x] 8. Bấm thử tự động + chụp ảnh: 384 ảnh (64 màn × 3 thiết bị × sáng/tối) ở `sprint-4/design/screenshots/`, tên theo route như S3; không lỗi console, không tràn ngang, không còn trang giữ chỗ. Giữa chừng docs F7 đổi (nút Gợi ý mặc định ẩn + cài đặt "Hiện gợi ý ngay") → đã sửa mockup Impromptu cho khớp rồi chụp lại (2026-11-10). Script chụp: `/tmp/s4shots.cjs` (không lưu trong repo)
- [x] 9. Cập nhật `sprint-4/index.md` (link màn hình, mockup, ảnh), `wip/index.md`; báo owner xem (2026-11-10)

## Kết quả
### Bước 1 (2026-11-10): rà F1–F8
Cần owner quyết (ảnh hưởng behavior):
1. **Thư General Training thiếu ở [F1](../docs/specs/sprint-4/F1-pick-prompt.md)**: danh sách "12 dạng Viết" không có Thư, nhưng [index](../docs/specs/sprint-4/index.md), [F2](../docs/specs/sprint-4/F2-writing.md), [db-content](../docs/specs/architecture/db-content.md) (2 đề thư GT) đều có. Đề xuất: thêm dạng "Thư" (Formal · Semi-formal · Informal) chỉ hiện khi bật General → 13 dạng.
2. **Bài mẫu band 9 ([F3](../docs/specs/sprint-4/F3-writing-result.md)) lệch với index** ("không làm: bài mẫu (S6)"). Đề xuất: giữ tab, S4 luôn hiện "Đề này chưa có bài mẫu"; S6 đổ nội dung.
3. **Map / Process: AI không thấy ảnh** (F2) → Task Achievement chấm thiếu. Đề xuất: mỗi đề Map/Process có thêm mô tả chữ (`chart_text`) gửi cho AI; người học vẫn thấy ảnh.
4. **"Ghi lại" cho Nói P1/P3 không có chỗ** ([F4](../docs/specs/sprint-4/F4-speaking.md) tải xong sang câu sau, [F5](../docs/specs/sprint-4/F5-speaking-result.md) báo "Ghi lại" khi câu im lặng / quá ngắn). Đề xuất: ngay sau khi dừng, kiểm im lặng tại máy; im lặng → hỏi "Ghi lại" trước khi sang câu sau. Câu quá ngắn (< 5 từ, biết sau whisper) → trang kết quả chỉ ghi "Không chấm" (P2 vẫn có Ghi lại).
5. **Impromptu không nói XP** ([F7](../docs/specs/sprint-4/F7-impromptu.md)). Đề xuất: nộp Impromptu = +20 XP như Nói thường; tự sửa +20 như F6.
6. **Cài đặt Impromptu "lưu trên máy"** lệch với Cài đặt lưu DB (S1). Đề xuất: giữ trên máy (đơn giản), ghi rõ trong F7.

Sửa nhỏ (tự làm nếu owner ok):
7. F5: ghi rõ "Ghi lại" ở trang kết quả chỉ cho P2; câu `waiting_whisper` hiện nhãn "Chờ nhận giọng".
8. F8: ghi rõ 2 bài mẫu gồm 1 Viết + 1 Nói; bấm mẫu mở trang kết quả F3 / F5 chỉ đọc.
9. index: thêm vào DoD "Thư GT hiện khi bật General".

### Tóm tắt (2026-11-10)
- Docs S4 F1–F8 sửa theo 9 mục owner duyệt; `design/screens.md` có 64 màn.
- Mockup: [demo](../docs/specs/sprint-4/design/demo/index.html) (`js/s4.js` Viết, `s4speak.js` Nói, `s4more.js` F6–F8). Ghi âm, nhận giọng, AI chấm là mô phỏng; đồng hồ màn Viết đứng yên.
- Ảnh: 384 ảnh ở `docs/specs/sprint-4/design/screenshots/`. Đã đo: không lỗi console, không tràn ngang, vùng bấm đủ lớn; check-tokens OK.
- Docs F7 được sửa ngoài phiên (nút Gợi ý mặc định ẩn); mockup đã khớp.
- Chưa commit. Cần owner xem demo và duyệt.

### Sửa theo góp ý owner (2026-11-10)
- Owner: mockup S4 phải copy y nguyên từ mockup S3 rồi cập nhật nội dung mới (S2 copy từ S1, S3 copy từ S2).
- Làm lại nền: `sprint-4/design/demo/` giờ có nguyên `app.js` (chỉ đổi khóa lưu + gọi S4 trước, S3 sau), `s3.js`, `s3data.js`, `s3.css` của S3. Màn S4 nằm thêm ở `s4*.js`. Ô chọn màn có cả màn S3 và 64 màn S4 (nhãn "S4 · …").
- Kiểm: 40 màn S3 trong demo S4 cho nội dung giống hệt demo S3 (so từng màn); 64 màn S4 và các luồng bấm thử vẫn chạy; check-tokens OK. Ảnh S4 giữ nguyên (khung không đổi).
