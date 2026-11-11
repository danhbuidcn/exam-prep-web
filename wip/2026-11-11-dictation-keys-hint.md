# Dictation: dòng phím tắt dễ nhìn (demo)

## Input
Dòng "Space: ô sau · Alt+K: phát/dừng · Enter: chấm · Ctrl: nghe lại" khó nhìn. Demo: `docs/specs/sprint-4/design/demo`.

## Plan
- [x] `js/s3.js:606`: tách mỗi phím thành 1 mục (`<span><kbd>Space</kbd> ô sau</span>`), bỏ dấu `·`.
- [x] `css/s3.css:178`: `.s3keys` dùng flex, wrap, gap 6px 16px, `kbd` có viền nhẹ.

## Kết quả
Đã làm: mỗi phím một mục có khung, cách nhau 18px (js/s3.js, css/s3.css).

## Việc 2: chuyển câu (chờ ok)
Input: cần thấy danh sách câu, đang ở câu mấy; đi tới, lùi, hoặc nhảy tới câu bất kỳ.
- [ ] `js/s3.js:588`: thay "Câu x/8" bằng thanh số câu 1–8 (câu hiện tại nổi bật, câu đã xong có dấu) + nút ‹ ›.
- [ ] `js/s3.js:847`: thêm action `dgo` (đích = số câu): dừng phát, xoá ô đã gõ, lưu vị trí. Dùng cho ‹ ›, số câu, và "Câu kế".
- [ ] `css/s3.css`: style thanh số câu (cuộn ngang trên điện thoại, ô ≥44px).

## Việc 3: tự phát lại 1–9 lần (chờ ok)
- [ ] `js/s3.js:622`: `REPLAYS` = Không, 1 lần … 9 lần, Liên tục (dropdown đã cuộn được).
- [ ] Kiểm tra `c.replay` đọc đúng giá trị 4–9 (đang dùng `+c.replay`, không cần sửa logic).

## Kết quả (2026-11-11)
- [x] Việc 2: thanh chuyển câu `sentNav` + action `dgo` (js/s3.js, css/s3.css). Chuyển câu làm mất bài chưa chấm.
- [x] Việc 3: `REPLAYS` có 1–9 lần.
- [x] Dòng phím tắt: căn trái, mỗi phím một dòng.
- Mới kiểm cú pháp (`node --check`), chưa xem trên trình duyệt.

## Việc 4: chuyển tốc độ vào popover cài đặt (chờ ok)
- [x] `js/s3.js:593`: bỏ `speedPicker()` khỏi thanh player.
- [x] `js/s3.js` `setPop()`: thêm hàng "Tốc độ" (dropdown, dùng lại `SPEEDS`) lên đầu popover.
- [x] `css/s3.css`: bỏ `.s3spd` không còn dùng.

## Việc 5: thêm tốc độ (chờ ok)
- [x] `js/s3.js:621`: `SPEEDS` thêm 1.75, 2, 2.25, 2.5, 2.75, 3.

## Việc 6: bỏ nút "Nghe lại" (chờ ok)
- [x] `js/s3.js:593`: bỏ nút `s3:dreplay` khỏi player.
- [x] `js/s3.js` `sentNav`-cạnh `.s3keys`: bỏ dòng `Ctrl nghe lại`.
- [x] `js/s3.js:~870` + case `dreplay`: bỏ phím Ctrl nghe lại và code không còn dùng.
