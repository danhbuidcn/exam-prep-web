# Sửa lỗi review mockup + chốt

Nhánh: mockup/full
Phụ thuộc: 2026-11-18-mockup-review.md

## Plan
Gốc: `docs/specs/design/demo/` (mọi đường dẫn `js/…`, `css/…` bên dưới tính từ đó). Runner chỉ merge, worker này KHÔNG push (lệnh coordinator ghi đè dòng push cuối plan).
- [x] Sửa hết Critical + Major trong `docs/reviews/2026-11-18-full-mockup-review.md` (Minor: sửa nếu nhanh, còn lại ghi lại):
  - [x] C1 `s2-tests.js`: `from=road` → Thoát = `r:exit`, nộp bài → kết quả S2 có nút "Về Lộ trình" (`r:finish`); sửa màn 11b trong `road.js`
  - [x] C2 `s4-write-speak.js`: `sp-leave` thoát thật
  - [x] M1 `s3-grammar.js`: `from=road` vào màn thật (luyện, chính tả, ôn NP), kết quả có "Về Lộ trình"; bỏ dòng "Demo:" ở `road.js`
  - [x] M2 `app.js` logout → `/login`
  - [x] M3 chữ nội bộ (S3 vocab "Chưa có trong demo", road "Demo:", S4 "Mô phỏng: bị từ chối")
  - [x] M4 thanh tab kỹ năng Đề thi thử dùng chung 1 bộ nhãn (`ui.js` + S2 + S4)
  - [x] M5 vùng bấm ≥ 44px dưới 768 (`base.css`)
  - [x] M6 F1/F3 Từ vựng: ghi rõ trong spec là phần để bước code (owner chốt sau)
  - [x] M7 EN: ghi quyết định (mockup giữ VI, dịch đủ khi code)
  - [x] M8 `.ex-top` ở 768px (`base.css`)
  - [x] M9 S4 nút gia sư (Viết, kết quả Viết/Nói)
  - [x] Minor m1–m9
- [x] Chụp lại toàn bộ ảnh, không tràn ngang, không lỗi console; `tools/check-tokens.sh` sạch
- [x] `docs/specs/design/screens.md`: mục lục mọi màn + link; mỗi spec sprint trỏ demo mới; demo cũ ghi "thay bởi docs/specs/design/demo" (chưa xoá, chờ owner duyệt)
- [x] Đánh dấu trạng thái trong review (đã sửa / để lại), commit (không push)

## Kết quả

**Đã làm (2026-11-19)**
- Sửa 2 Critical + 9 Major + 9 Minor trong [review](../docs/reviews/2026-11-18-full-mockup-review.md); bảng trạng thái từng mục nằm ở đầu file review. Mọi commit nhỏ trên `mockup/full`, không push.
- Vòng Đường học → màn thật → "Về Lộ trình" chạy cho cả 9 loại mục (đã bấm thử bằng playwright: Nghe, Đọc, Kiểm tra chặng, Ngữ pháp, Chính tả, Ôn NP; Từ vựng và Kiểm tra đầu vào như trước). Thoát bài Nói chạy.
- Chụp lại toàn bộ: 413 màn × 3 cỡ × sáng/tối = 2478 ảnh, **0 tràn ngang, 0 lỗi console**; `tools/check-tokens.sh docs/specs/design/demo` OK. Ảnh đã commit (`docs/specs/design/screenshots`) được làm mới (659 ảnh đổi) + 12 ảnh toast mới; bộ đủ 2478 ảnh không commit (chụp lại bằng `node tools/mockup-shots.mjs`).
- Quét vùng bấm 390px: từ 161 màn có điều khiển < 36px xuống chỉ còn công tắc (đã mở rộng vùng bấm bằng `::after`), liên kết chữ trong dòng và ô từ Shadowing (40px + vùng bấm mở rộng).
- Mới: [docs/specs/design/screens.md](../docs/specs/design/screens.md) (mục lục 413 màn, link bấm được); mọi `sprint-*/index.md`, `design/screens.md` của sprint 1–5 và F11 trỏ demo chung; demo cũ ghi "thay bởi `docs/specs/design/demo`", **chưa xoá**.

**Quyết định tôi đã tự chốt (owner đổi được)**
- M7 (EN): giữ mockup tiếng Việt, dịch đủ khi code; không ẩn công tắc EN. Đổi sang ẩn công tắc nếu owner muốn.
- M6 (Từ vựng F1/F3): không vẽ thêm; ghi vào cuối F1, F3 là việc của bước code; 2 thẻ A2 đổi chữ thành "Sắp có".
- C1/M1: dùng màn thật của S2/S3 (không dùng màn rút gọn của road); màn rút gọn `take` trong `road.js` còn lại làm dự phòng, không còn loại mục nào dùng.
- Menu "Gia sư AI" (S6) không thêm (spec F1 ghi chỉ có nút nổi).
- `EP.tutorOpen` gọi nhầm tên hành động (`tutor-open` thay vì `tt-open`) nên nút "Hỏi Gia sư AI" của S2 cũng chưa từng mở panel: đã sửa.
- Không `git push` (lệnh của coordinator ghi đè dòng push trong plan).

**Còn lại / để lại**
- m5: khoảng đệm đầu thẻ (14/16/20/24px) chưa gom, chờ component thẻ chung ở bước code.
- Màn kết quả S2 mở từ Đường học còn hiện các nút "Làm ngay", "Nhật ký lỗi" dẫn ra ngoài đường (chấp nhận được cho demo).
- Đề màn 11b của road dùng kết quả mẫu Listening cả đề (band 7.0), chưa có kết quả riêng cho luyện 1 Part.
- Xoá demo cũ `docs/specs/sprint-*/design/demo` + ảnh cũ: chờ owner duyệt.
- Chưa chạy bước release cuối sprint (`docs/release.md`): đây là sửa mockup, không có bản phát hành.

