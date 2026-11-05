# Mockup S1 bấm được (kiểu demo HRM_RENEW)

Trạng thái: ✅ xong (chờ owner bấm thử) · Tạo: 2026-11-05

## Plan

### Input

- Owner muốn mockup như [HRM-Hub-3.2-demo-v2.html](file:///home/thuongbv/Documents/Projects/HRM_RENEW/hrm-renew-docs/_bmad-output/planning-artifacts/hrm-hub-3.2/mockup-v2/HRM-Hub-3.2-demo-v2.html#/qt21): bấm được thật, có dữ liệu mẫu, đổi màn bằng link `#/...`.
- Có ô chọn thiết bị: Máy tính 1440 · Tablet 768 · Điện thoại 390.
- Gộp luôn góp ý vòng 2 ở [settings-mockup-redesign.md](2026-11-05-settings-mockup-redesign.md): tách màn Tài khoản, bỏ Sao lưu, bỏ mọi chữ kỹ thuật (code, DB, file, lệnh, model, sprint), xoá thông báo "Chưa cấu hình AI / GEMINI_API_KEY…".

### Output

- Thư mục `docs/specs/sprint-1/design/demo/`: `index.html` + `css/app.css` + `js/data.js` (dữ liệu mẫu) + `js/app.js` (chuyển màn, thao tác). Mở thẳng bằng trình duyệt, không cần build, không cần mạng (trừ font).
- Thanh công cụ trên cùng (ngoài app): chọn thiết bị · Sáng/Tối · chọn màn. Link chia sẻ được: `index.html#/settings?d=mobile`.
- Ảnh chụp mỗi màn × 3 thiết bị × sáng/tối.

### Context

- Tham khảo cách HRM làm: mỗi màn 1 `<template>`, chuyển màn bằng `hashchange`. Mình làm gọn hơn: không gộp file, không Playwright.
- Bố cục theo bề rộng khung (container query), nên đổi thiết bị là thấy đúng bản điện thoại / tablet / máy tính.
- Dữ liệu mẫu và thao tác lưu trong bộ nhớ trình duyệt (`localStorage`), có nút "Đặt lại dữ liệu mẫu".
- Màu, chữ, cỡ theo [design-system.md](../docs/specs/design-system.md).

### Màn có trong demo (S1)

| Màn | Link | Thao tác bấm được |
| --- | --- | --- |
| Đăng nhập / Đăng ký / Quên mật khẩu | `#/login` `#/signup` `#/forgot` | Báo lỗi dưới ô, đăng nhập → Tổng quan |
| Khảo sát đầu vào 4 bước | `#/onboarding` | Tên, band, ngày thi, nhịp tuần + cảnh báo, Tiếp/Quay lại |
| Khung IELTS / TOEIC | `#/ielts/...` `#/toeic/...` | Đổi IELTS↔TOEIC, menu bên, ☰ trên điện thoại |
| Trang "Sắp có" | mọi mục menu chưa làm | — |
| Cài đặt | `#/settings` | 5 thẻ: Mục tiêu, Học tập & nhắc nhở, Giao diện, AI (lượt hôm nay + công tắc audio), Làm lại kiểm tra đầu vào. Sửa → Lưu → "Đã lưu"; sai → lỗi dưới ô |
| Tài khoản (mới) | `#/account` | Email, đổi mật khẩu (lỗi khi < 8 ký tự / không khớp), Đăng xuất → Đăng nhập |
| Toast huy hiệu | nút trong thanh công cụ | Hiện "Huy hiệu mới: Chuỗi 3 ngày +XP", tự ẩn 4 giây |

### Plan

- [x] 1. Dựng khung demo: thanh công cụ (thiết bị, sáng/tối, chọn màn), chuyển màn bằng `#/`, dữ liệu mẫu.
- [x] 2. Làm các màn trong bảng trên, đủ thao tác.
- [x] 3. Xoá bản tĩnh cũ: `mockups.html`, thư mục `mockups/` (6 file settings vừa làm). Sửa link ở [screens.md](../docs/specs/sprint-1/design/screens.md), [design-system.md](../docs/specs/design-system.md), [sprint-1/index.md](../docs/specs/sprint-1/index.md) trỏ về demo.
- [x] 4. Sửa spec cho khớp: [F2-settings.md](../docs/specs/sprint-1/F2-settings.md) (bỏ Tài khoản, Sao lưu), thêm màn Tài khoản vào screens.md, [F4-ai-layer.md](../docs/specs/sprint-1/F4-ai-layer.md) dòng 24 (thiếu khoá → thẻ AI chỉ hiện lượt).
- [x] 5. Kiểm tra bằng Chrome headless: mọi màn × 3 thiết bị × sáng/tối không cuộn ngang, vùng bấm ≥ 44px trên điện thoại; chụp ảnh vào `demo/screenshots/`.
- [x] 6. Ghi kết quả, cập nhật [index.md](index.md); đánh dấu vòng 2 của file settings là "đã gộp vào file này".

### Cần owner duyệt

- ✅ Owner đồng ý (2026-11-05). Quyết định 2026-11-05 trong [decisions.md](../docs/decisions.md) ghi "mỗi mockup gồm 3 file, mỗi loại máy 1 file". Demo này thay bằng 1 file + ô chọn thiết bị (link `?d=mobile|tablet|desktop`). Đề xuất sửa câu đó thành: "Mỗi mockup xem được ở 3 loại máy qua ô chọn thiết bị trong demo; thiếu 1 loại → reviewer chặn."

## Kết quả

- 2026-11-05 · Bước 1–2: [demo/index.html](../docs/specs/sprint-1/design/demo/index.html) + `css/app.css`, `js/icons.js`, `js/data.js`, `js/app.js`. 12 màn, đủ thao tác trong bảng trên. Thêm màn "Kiểm tra email" và "Đặt mật khẩu mới" cho luồng đăng ký / quên mật khẩu. Thanh công cụ: thiết bị, màu, màn, "Nhận huy hiệu", nút mô phỏng bấm link trong email, tài khoản mẫu `an@example.com / matkhau123`, "Đặt lại dữ liệu mẫu".
- Bước 3: xoá `mockups.html` (git rm) và thư mục `mockups/`. Link mới ở screens.md, design-system.md, sprint-1/index.md.
- Bước 4: sửa [screens.md](../docs/specs/sprint-1/design/screens.md), [F2](../docs/specs/sprint-1/F2-settings.md), [F4](../docs/specs/sprint-1/F4-ai-layer.md), F3/F6/F7 (bỏ số mockup cũ), [decisions.md](../docs/decisions.md) (mockup = 1 demo có ô chọn 3 loại máy).
- Bước 5: Chrome headless đo 10 màn × 3 thiết bị × sáng/tối = 60 lần: 0 cuộn ngang, 0 vùng bấm nhỏ (điện thoại ≥ 44px). 60 ảnh ở `demo/screenshots/<màn>-<thiết bị>-<light|dark>.png`.
- Bấm thử bằng Playwright (kịch bản tạm ở `/tmp/demo-test/flow.js`, không đưa vào repo): 32/32 đạt — đăng nhập sai, đăng ký (trùng, ngắn, không khớp), khảo sát 10 bước, cảnh báo bước 9, lưu Cài đặt + tải lại, tạm dừng, EN, màu tối, đổi mật khẩu, đăng xuất, chặn khi chưa đăng nhập, TOEIC, menu ☰, toast, quên mật khẩu; 0 lỗi JS.
- Sửa thêm khi kiểm: cộng ngày lệch 1 ngày theo múi giờ → tính theo UTC.
- Chưa làm: code thật `web/src/app/(app)/settings/` và màn `/account` chưa sửa theo demo. Chữ "Chưa cấu hình AI" ở spec S4, S6 chưa đổi.

## Vòng 2 — góp ý owner (2026-11-05)

Trạng thái: ✅ xong

### Input

- Bỏ icon ⚙ Cài đặt ở mọi nơi (header, menu ☰). Cài đặt chỉ mở từ menu ảnh đại diện.
- Điện thoại + tablet: bỏ VI/EN và sáng/tối khỏi header; chỉnh trong Cài đặt (mở từ menu ảnh đại diện).
- Màn Tài khoản: bỏ thẻ Đăng xuất (đã có trong menu ảnh đại diện).
- Mục tiêu: tách riêng IELTS và TOEIC, không chung 1 thẻ.
- Máy tính: demo chiếm full cửa sổ trình duyệt, không còn khung 1440 thu nhỏ.

### Đề xuất

- Header máy tính: IELTS/TOEIC · chuỗi · XP · cấp · VI/EN · sáng/tối · ảnh đại diện. Tablet: IELTS/TOEIC · chuỗi · XP · cấp · ảnh đại diện. Điện thoại: ☰ · IELTS/TOEIC · ảnh đại diện.
- Menu ảnh đại diện: tên + email · Tài khoản · Cài đặt · Đăng xuất (giữ như ảnh owner gửi, chỉnh lại khoảng cách, vùng bấm).
- Cài đặt: thẻ **Mục tiêu IELTS** (band tổng, 4 kỹ năng, Academic/General, ngày thi, phút/ngày, ngày/tuần) và thẻ **Mục tiêu TOEIC** (điểm mục tiêu, ngày thi) — theo bảng `ielts_profiles` / `toeic_profiles` trong [db.md](../docs/specs/sprint-1/design/db.md). Thẻ của chương trình đang chọn đứng trước.
- Thiết bị "Máy tính": khung = cửa sổ trình duyệt (rộng, cao full, không bo góc). Tablet, điện thoại giữ khung 768 / 390.

### Plan

- [x] 1. Header + menu ☰: bỏ ⚙; ẩn VI/EN, sáng/tối dưới 1024px; menu ảnh đại diện làm lại cho gọn.
- [x] 2. Tài khoản: bỏ thẻ Đăng xuất.
- [x] 3. Cài đặt: tách 2 thẻ Mục tiêu IELTS / Mục tiêu TOEIC, mỗi thẻ có ngày thi riêng, lỗi riêng.
- [x] 4. Máy tính full cửa sổ.
- [x] 5. Sửa [screens.md](../docs/specs/sprint-1/design/screens.md), [F1](../docs/specs/sprint-1/F1-app-shell.md) (header), [F2](../docs/specs/sprint-1/F2-settings.md), [design-system.md](../docs/specs/design-system.md) (header).
- [x] 6. Chạy lại bấm thử + đo 3 thiết bị × sáng/tối, chụp lại ảnh, ghi kết quả.

### Kết quả vòng 2

- Header: bỏ ⚙ ở mọi nơi; VI/EN, sáng/tối chỉ hiện ≥ 1024px; menu ảnh đại diện có ảnh + tên + email, mục đang mở tô màu, Đăng xuất tách bằng vạch.
- Menu ☰: bỏ nhóm Tài khoản / Cài đặt. Màn Tài khoản: bỏ thẻ Đăng xuất.
- Cài đặt: thẻ Mục tiêu IELTS (band tổng → gợi ý lại 4 kỹ năng, Academic/General, ngày thi, phút/ngày, ngày/tuần) + thẻ Mục tiêu TOEIC (điểm, ngày thi), thẻ của chương trình đang chọn đứng trước. TOEIC không thêm phút/ngày (theo mặc định đã nêu).
- Máy tính: khung full cửa sổ. Sửa thêm: thanh cuộn trắng trong màu tối (`color-scheme:dark`).
- Docs: screens.md, F1, F2, design-system.md.
- Bấm thử Playwright 41/41 đạt (thêm 9 kiểm mới); đo 60/60 không cuộn ngang, vùng bấm đủ; chụp lại 60 ảnh.

## Vòng 3 — điện thoại theo Daynest, ô chọn đẹp, giờ nhắc tự nhập (2026-11-05)

Trạng thái: ✅ xong

### Input

- "UI điện thoại chưa đẹp, tham khảo Daynest" — ảnh menu ☰ điện thoại màu tối.
- "Giờ nhắc cho nhập thay vì chọn option."
- "Tất cả phần select option sửa lại CSS cho đẹp."

### Context — Daynest học được gì

Nguồn: `~/Documents/daynest/docs/specs/design-system.md`, ảnh `docs/screenshots/`. Chỉ mượn **bố cục**; màu, font giữ theo [design-system.md](../docs/specs/design-system.md) của exam-prep (teal, Be Vietnam Pro).

- Thanh tab dưới đáy (điện thoại): 4–5 tab, icon 24 + nhãn 12, tab đang chọn tô màu.
- Cài đặt dạng **danh sách nhóm**: nhãn nhóm chữ hoa nhỏ ở ngoài thẻ · thẻ bo 20 · mỗi dòng cao 56: ô icon vuông bo 10 nền nhạt + nhãn + giá trị/`›`/công tắc bên phải.
- Màn con: nút `‹` trái + tiêu đề giữa.
- Ô chọn: bấm mở **hộp chọn** (điện thoại: tấm trượt từ đáy; máy tính: danh sách thả xuống), mục đang chọn nền nhạt + ✓, bấm là chọn và đóng.
- Ô nhập, nút: cao 48, bo 16, nút chính rộng hết dòng. Toast: viên thuốc tối ở đáy.

### Đề xuất

- Điện thoại (< 768px):
  - Thanh tab dưới: Tổng quan · Lộ trình · Đề thi thử · Thống kê · Thêm (mở menu đủ mục). Bỏ ☰ trên header.
  - Header: tên màn ở giữa, ảnh đại diện bên phải. Màn Tài khoản, Cài đặt: `‹` quay lại.
  - Cài đặt, Tài khoản: dạng danh sách nhóm như Daynest. Dòng có giá trị (band, ngày thi, phút…) bấm → tấm trượt từ đáy để sửa → "Xong".
  - Menu "Thêm": tấm trượt từ đáy, lưới icon 3 cột, chia nhóm Học tập / Luyện tập / Tiện ích (thay ngăn kéo bên trái).
- Mọi ô chọn (band, múi giờ, band kỹ năng, khảo sát): thay `<select>` gốc bằng ô chọn tự vẽ — nút hiện giá trị + mũi tên; máy tính/tablet mở danh sách thả xuống, điện thoại mở tấm trượt; ✓ ở mục đang chọn; dùng được bằng bàn phím.
- Giờ nhắc (khảo sát bước 10 + Cài đặt): ô nhập `HH:MM` (bàn phím số, tự thêm dấu `:`), báo lỗi dưới ô khi sai giờ.
- Tablet, máy tính: giữ bố cục hiện tại, chỉ đổi ô chọn + giờ nhắc.

### Plan

- [x] 1. Ô chọn tự vẽ (thả xuống / tấm trượt) thay mọi `<select>` trong app.
- [x] 2. Giờ nhắc tự nhập `HH:MM` + kiểm lỗi, ở khảo sát và Cài đặt.
- [x] 3. Điện thoại: thanh tab dưới, menu "Thêm", header giữa, nút `‹`.
- [x] 4. Điện thoại: Cài đặt + Tài khoản dạng danh sách nhóm, sửa giá trị trong tấm trượt; toast viên thuốc.
- [x] 5. Sửa [screens.md](../docs/specs/sprint-1/design/screens.md), [F1](../docs/specs/sprint-1/F1-app-shell.md) (thanh tab dưới), [F7](../docs/specs/sprint-1/F7-onboarding-survey.md) (giờ nhắc nhập tay), [design-system.md](../docs/specs/design-system.md) (thanh tab, ô chọn, tấm trượt, danh sách cài đặt).
- [x] 6. Bấm thử Playwright + đo 3 thiết bị × sáng/tối, chụp lại ảnh, ghi kết quả.

### Kết quả vòng 3

- Owner duyệt `ok` không trả lời 2 câu hỏi → dùng mặc định: giữ giới hạn giờ nhắc 08:00–22:00; 4 tab Tổng quan · Lộ trình · Đề thi thử · Thống kê.
- Ô chọn tự vẽ thay toàn bộ `<select>` trong app (band, 4 kỹ năng, múi giờ, band gần nhất, chương trình); máy tính/tablet thả xuống, điện thoại tấm trượt; ↑↓, Esc. Ô chọn trên thanh công cụ demo cũng đổi kiểu.
- Giờ nhắc tự nhập `HH:MM` (tự thêm `:`), lỗi khi ngoài 08:00–22:00: khảo sát bước 10 + Cài đặt.
- Điện thoại: thanh tab dưới, menu "Thêm" dạng lưới, header (chọn chương trình / `‹` · tên màn · ảnh đại diện), Cài đặt + Tài khoản dạng danh sách nhóm, sửa trong tấm trượt, lưu ngay; toast viên thuốc.
- Docs: screens.md, F1, F7, design-system.md.
- Bấm thử Playwright 58/58 đạt (thêm 17 kiểm cho ô chọn, giờ nhắc, điện thoại); đo 60/60 không cuộn ngang, vùng bấm đủ; chụp lại 60 ảnh.

## Vòng 4 — bỏ VI/EN, sáng/tối khỏi header; nội dung full rộng; điện thoại dùng hộp thoại giữa màn (2026-11-05)

Trạng thái: ✅ xong

- [x] 1. Header máy tính: bỏ nút VI/EN và Hệ thống/Sáng/Tối; ngôn ngữ, màu nền chỉ đổi trong Cài đặt → Giao diện (cả 3 thiết bị).
- [x] 1b. Nội dung trang (Cài đặt, Tài khoản) rộng full vùng nội dung, bỏ giới hạn 672px; lề vẫn 32 / 24 / 16.
- [x] 1c. Điện thoại: tấm trượt từ đáy → hộp thoại giữa màn (rộng màn − 32, bo 24, nền mờ, hiện mờ dần) cho cả ô chọn, sửa giá trị, đổi mật khẩu, menu "Thêm"; hộp dài thì cuộn bên trong.
- [x] 2. Sửa F1, design-system.md (header), design-system.md "Nội dung `max-w-5xl`" → full rộng, screens.md dòng 7 ("chọn Tối ở header" → "Cài đặt").
- [x] 3. Chạy lại bấm thử + đo, chụp lại ảnh, ghi kết quả.

### Kết quả vòng 4

- Header: bỏ VI/EN và Hệ thống/Sáng/Tối; đổi trong Cài đặt → Giao diện. Nội dung Cài đặt, Tài khoản rộng hết vùng (bỏ 672px).
- Điện thoại: tấm trượt từ đáy → hộp thoại giữa màn (rộng màn − 32, bo 24); tablet/máy tính rộng 480. Áp dụng cho ô chọn, sửa giá trị, đổi mật khẩu, menu "Thêm".
- Docs: F1, design-system.md (bỏ `max-w-5xl`, đổi tên "Tấm trượt" → "Hộp thoại giữa màn"), screens.md.
- Bấm thử 58/58 đạt; đo 60/60 không cuộn ngang, vùng bấm đủ; chụp lại 60 ảnh.

## Vòng 5 — ô chọn trên tablet/máy tính giống điện thoại (2026-11-05)

Trạng thái: ✅ xong

### Input

- "Select option tablet và desktop chưa đẹp, xử lý CSS giống mobile."

### Đề xuất

- Hiện tablet/máy tính: ô chọn mở danh sách thả xuống nhỏ, mục cao 38px, chữ nhỏ, đè lên nội dung.
- ~~Đổi sang hộp thoại giữa màn cho cả 3 thiết bị~~ — owner sửa lại: **giữ danh sách thả xuống** ở tablet/máy tính, chỉ làm đẹp CSS, không mở popup. Điện thoại giữ hộp thoại giữa màn.
- CSS thả xuống: bo 16, bóng 2 lớp, mục cao 44, chữ 15, mục chọn nền nhạt + ✓ bên phải, tự cuộn tới mục đang chọn, cách ô 8px. Giữ ↑↓ chọn, Esc đóng.

### Plan

- [x] 1. (đổi) Giữ danh sách thả xuống ở tablet/máy tính.
- [x] 2. Làm đẹp CSS thả xuống theo kiểu danh sách điện thoại (chữ 15, ✓ phải, bo lớn).
- [x] 3. Sửa design-system.md (dòng "Ô chọn"), screens.md.
- [x] 4. Bấm thử + đo + chụp lại ảnh, ghi kết quả.

### Kết quả vòng 5

- Đã làm theo hướng hộp thoại trước, owner dừng và sửa lại → khôi phục thả xuống + CSS mới. Docs: design-system.md ("Ô chọn"), screens.md.
- Sửa lỗi nhỏ do chính mình gây: xoá thiếu 1 dòng CSS làm hỏng luật `.po` (bắt được nhờ kiểm tra tự động).
- Bấm thử 59/59 đạt; đo 60/60 không cuộn ngang, vùng bấm đủ; chụp lại 60 ảnh. Xem mở thả xuống: ảnh kiểm tra ở desktop/tablet đạt.
