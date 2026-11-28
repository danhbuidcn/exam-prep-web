# Lộ trình 0 → 7.0: giao diện tối giản trong mockup

Nhánh: .
Phụ thuộc: 2026-11-23-road-7-curriculum.md, 2026-11-23-vocab-full-verify.md

## Input
Owner (2026-11-23): "giao diện tối giản, dễ thao tác". Tự làm, không hỏi lại.

## Context
- Mockup duy nhất ở `docs/specs/design/demo` (nhánh `mockup/real` và `content/vocab-full` đã merge vào `main` trước khi plan này chạy; branch riêng `road/seven`). Dữ liệu = `content/road/curriculum.json` (do [curriculum](2026-11-23-road-7-curriculum.md) tạo) nạp qua `A.loadData('road')` (thêm `tools/build-demo-data.mjs road`).
- Nguyên tắc tối giản (đề xuất Claude): mở app vào **một màn "Hôm nay"** duy nhất: tiêu đề "Ngày 37 · <tên bài>", danh sách ≤ 3 mục (tên + số phút), **một nút lớn "Bắt đầu"** cho mục kế tiếp; xong hết → "Hôm nay đã xong" + chuỗi ngày, không thêm lựa chọn. Bên dưới, 1 dải nhỏ "Tuần này" (7 chấm: xong/hôm nay/sắp tới). **Lộ trình** là màn thứ hai: chỉ danh sách theo tuần, cuộn dọc; bấm tuần mở các ngày; ngày đã xong đánh dấu; ngày sau khoá mờ, không có menu lọc/tab phụ. Bỏ mọi thẻ/số liệu không giúp trả lời "hôm nay làm gì" khỏi màn này (XP, huy hiệu chuyển sang Thống kê).
- Giữ đúng khung trang/token/3 cỡ × sáng-tối đã thống nhất; chạm ≥ 44px; mọi nút làm theo engine (`progress.done`), từ màn làm bài quay về "Hôm nay" và mục tự tick. Ngày kế tiếp mở khi "Sang ngày mai" (dev) hoặc khi xong mục bắt buộc (không mở trước ngày).
- Màn khảo sát đầu vào quyết định ngày bắt đầu (người đã vững bỏ tầng Tiền IELTS/Nền tảng): hiển thị rõ "Bắt đầu từ ngày X vì…" 1 dòng.

## Plan
- [x] `tools/build-demo-data.mjs road` → `data/road.js`; engine đọc ngày hiện tại từ `progress` + `DATA.TODAY`
- [x] Màn "Hôm nay" (route `/ielts/plan`) + màn "Lộ trình" (`/ielts/plan/week` hoặc route hiện có) theo Context; thay màn Đường học bản đồ cũ nếu mâu thuẫn (ghi quyết định vào Kết quả); mọi trạng thái: ngày đầu, đang làm dở, xong, ngày nghỉ/ôn, hoàn thành toàn bộ, chưa khảo sát
- [x] `tools/demo-flow-road7.mjs`: vào app → Hôm nay → làm 1 mục (từ vựng) → quay về → tick → xong hết → Sang ngày mai → Ngày 2; không lỗi console; ảnh 3 cỡ × sáng/tối; `mockup-shots`, `check-shell.mjs`, `check-tokens.sh` xanh
- [x] Cập nhật `docs/specs/design/screens/road.md` + spec F11 (1–2 dòng); commit chỉ tiêu đề
## Kết quả
- Dữ liệu: `data/road.js` (211 KB) từ `node tools/build-demo-data.mjs road`; ngày hiện tại suy ra từ `progress` (id `d<ngày>.<mục>`) + `DATA.TODAY`; ngày chỉ qua khi xong mục bắt buộc và đã sang ngày mới.
- Quyết định: `/ielts/plan` = Hôm nay, `/ielts/plan/road` = Lộ trình (module mới `road7.js`, nạp trước `road.js`); bản đồ cũ chỉ còn qua `?s=live` / `?s=<kịch bản>`; menu "Lộ trình" đổi thành "Hôm nay". Các flow cũ (road, day, account, grammar, vocab) đổi sang `?s=live`.
- Kiểm: `demo-flow-road7` OK (ngày 1 → làm mục → tick → xong hết → Lộ trình → Sang ngày mai → Ngày 2 → khảo sát band 5.5 bắt đầu ngày 202); `check-shell` 489 màn OK; `check-tokens` OK; `mockup-shots --module road7` OK; `check-doc-links` OK; flow road/day/account/grammar/vocab OK.
- Ảnh: `screenshots/flow-road7-*` (3 cỡ × sáng/tối), `screenshots/road7-*`.
