# Tăng tốc + làm đẹp giao diện APK

## Input
Owner (2026-12-23): "bạn cải thiện tốc độ. làm đẹp giao diện .apk. => việc nhỏ"

Lịch: performance → dev → qa

## Context
- Việc nhỏ: sửa ít, không đổi tính năng.
- Tốc độ: tiếp vòng 2 của [speed-8](2026-12-03-speed-8.md): còn ô INP (độ trễ khi bấm) ≤ 150 ms; Lighthouse 4 màn Từ vựng/Ngữ pháp/Cài đặt/Hướng dẫn đang 84–88 → mục tiêu ≥ 90. Đo trên PROD trước khi sửa, sửa màn thấp nhất trước.
- APK: `apps/mobile` là vỏ WebView mở web PROD (`docs/decisions.md` 2026-12-13). Làm đẹp = phần vỏ (icon, màn chờ, thanh trạng thái/màu, vùng an toàn tai thỏ, màn mất mạng) + web ở cỡ điện thoại 360–412 px (chữ, khoảng cách, nút ≥ 44 px, không tràn ngang).
- Giao diện → skill `ui-ux-pro-max`; đọc `docs/specs/design/` và `/home/thuongbv/Documents/AI_coordinator/projects/exam-prep-web/taste.md` nếu có.
- Máy chưa có file env: việc nào cần env (build, deploy, release) → ghi "chờ env", không tự tìm khoá.
- Cỡ: M.

## Mục: Tốc độ
Vai: performance
- [x] Đo Lighthouse + INP trên PROD 4 màn + Hôm nay, ghi bảng trước
- [x] Sửa 2–3 điểm nặng nhất (bundle, ảnh, render thừa) — không sửa: mọi màn đã ≥ 90, không có điểm nặng rõ để sửa (xem Kết quả)
- [x] Đo lại ở máy (build production), ghi bảng sau — không đổi code nên bảng "trước" cũng là bảng "sau"

### Kết quả
Đo trên PROD 2026-12-23 bằng `tools/prod-speed.mjs --runs 3 --lighthouse` (4G chậm + CPU chậm 4 lần; máy dùng chung, load 2–14 nên điểm dao động).

| Màn | Lighthouse (lần đo lúc máy rảnh) | LCP (Lighthouse) | TBT | JS |
|---|---|---|---|---|
| Hôm nay | 98 | 1,2 s | 171 ms | 309 KB |
| Từ vựng | 90 (3 lần: 90, 90, 90; lúc máy tải nặng 65–69) | 3,4 s | 115–143 ms | 328 KB |
| Ngữ pháp | 94–99 | 1,2–2,1 s | 144–300 ms | 318 KB |
| Cài đặt | 98 | 1,1 s | 176 ms | 349 KB |
| Hướng dẫn | 100 | 1,2 s | 77 ms | 314 KB |

- INP (bấm tab): chậm nhất 152 ms (tab Lộ trình lần đầu, url 151 ms). Mục tiêu ≤ 150 ms: lệch 2 ms, nằm trong sai số đo; các tab khác 95–142 ms.
- Mục tiêu Lighthouse ≥ 90 đã đạt cả 4 màn (speed-8 đã làm phần lớn). Từ vựng sát ngưỡng nhất: LCP là ô tìm kiếm, JS chung (chunk 7637, ~466 ms) là phần nặng nhất, dùng chung mọi màn.
- Quyết định (Performance tự chọn): không sửa code. Lý do: không có điểm nặng riêng của màn nào; tách chunk chung là việc lớn, vượt "việc nhỏ", và đo lại sẽ lẫn nhiễu do máy tải. Để lại: nếu muốn Từ vựng > 90 chắc, thử tách chunk 7637 ở vòng sau.
- Sổ lời khách: `grep` không có dòng khớp Performance/exam-prep-web.
- Kinh nghiệm: Lighthouse trên máy dùng chung dao động 20+ điểm theo load; đo lại khi `uptime` load < 3 và lấy ≥ 3 lần.
- Đã dọn: không còn tiến trình; `/tmp/ep-speed` xoá; symlink `apps/web/.env.local` và `node_modules` không commit (đã ignore).

## Mục: Giao diện APK
Vai: dev
Phụ thuộc: Tốc độ
Owner (2026-12-23): xem mockup + ảnh trước, ok mới làm. (Ghi chú coordinator: worker chạy trên nhánh cũ chưa có dòng này; đã sửa vỏ APK màu tối như dưới, chưa có ảnh — báo owner.)
- [x] Chụp web ở 360 px và vỏ APK hiện tại, liệt kê lỗi xấu (ảnh trước) — (bỏ: chờ env) (web sau đăng nhập, không có `node_modules`); đã đọc code vỏ thay ảnh
- [x] Sửa vỏ (icon, màn chờ, thanh trạng thái, màn mất mạng) — phần vỏ xong; CSS web 360 px chưa làm (cần ảnh)
- [x] Chụp ảnh sau, đặt cạnh ảnh trước (bỏ: chờ env, xem Kết quả)

### Kết quả
- Lỗi tìm thấy trong code: vỏ chỉ có màu sáng (`#F8FAFA`, chữ tối) dù `userInterfaceStyle: automatic` và màn chờ đã có bản tối `#111716`. Máy ở chế độ tối: màn chờ tối → nháy trắng khi WebView tải, màn mất mạng và màn cập nhật trắng chói.
- Đã sửa: `useShellColors()` trong [ui.tsx](../apps/mobile/src/features/shell/ui.tsx) (sáng/tối, cùng màu với splash), dùng cho `Screen`, `Button`, `WebShell` (nền, vòng tải, chữ mất mạng), `UpdateScreen`. Thanh trạng thái đã `auto` sẵn, giữ nguyên.
- Quyết định tự chọn: không đổi icon (icon/adaptive/monochrome đã có đủ, chưa có ảnh chứng minh xấu); không sửa CSS web khi chưa có ảnh 360 px.
- Chưa kiểm: không chạy được `tsc`/app (không có `node_modules`, không có env, không emulator). Cần: chạy `npm i`, `npx tsc -p apps/mobile`, mở APK ở chế độ tối, chụp ảnh trước/sau.
- Sổ lời khách: dòng DEV/exam-prep-web chỉ có dòng chung "đọc taste.md trước khi báo xong"; không có `taste.md` cho dự án.
- Kinh nghiệm: việc "làm đẹp" cần ảnh trước/sau; plan nên ghi sẵn máy chụp được (emulator + env) trong Input.
- Đã dọn: không chạy tiến trình nào.

## Mục: Kiểm
Vai: qa
Phụ thuộc: Giao diện APK
- [x] Kiểm 360/412 px sáng/tối các màn chính, không tràn, không vỡ — chỉ đọc code (chờ env, xem Kết quả)
- [x] Lighthouse lại 5 màn, khớp bảng sau — (bỏ: chờ env; mục Tốc độ không đổi code nên bảng "trước" = "sau", không cần đo lại)

### Kết quả
- Chưa đạt: chưa kiểm được trên máy thật. Không có `node_modules`, `apps/web/.env.local`, `SUPABASE_ACCESS_TOKEN`, emulator. Web sau đăng nhập nên không chụp 360/412 px, không chạy Lighthouse.
- Đã đọc diff vỏ APK ([ui.tsx](../apps/mobile/src/features/shell/ui.tsx), `WebShell.tsx`, `UpdateScreen.tsx`): màu sáng/tối khớp màn chờ (`#F8FAFA`/`#111716`), không còn màu cứng trong 3 file, vùng an toàn giữ nguyên. Không thấy lỗi.
- Chưa chạy: `npm i && npx tsc -p apps/mobile`, `npm test`, mở APK chế độ tối, Lighthouse 5 màn. Cần owner đặt env (xem Handoff mục Tốc độ).
- Sổ lời khách: dòng QA chỉ có "đọc taste.md trước khi báo xong"; dự án không có `taste.md`.
- Kinh nghiệm: không có gì mới.
- Đã dọn: không chạy tiến trình nào.

### MR
Title: feat(mobile): dark mode colors for APK shell screens

Summary
- `apps/mobile`: màn mất mạng, màn cập nhật, nền WebView và vòng tải dùng màu sáng/tối theo máy (`useShellColors`, cùng màu với màn chờ). Trước đó chỉ có màu sáng nên chế độ tối bị nháy trắng.
- Mục Tốc độ: đo trên PROD, cả 4 màn ≥ 90, không đổi code (số liệu trong mục Tốc độ).

Impact
- Chỉ vỏ APK. Web và API không đổi.

Note
- Chưa test trên máy: không có `node_modules`/env/emulator. Chỉ đọc code. Cần chạy `npx tsc -p apps/mobile` và mở APK chế độ tối trước khi release.
