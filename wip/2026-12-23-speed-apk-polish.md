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
- [ ] Đo Lighthouse + INP trên PROD 4 màn + Hôm nay, ghi bảng trước
- [ ] Sửa 2–3 điểm nặng nhất (bundle, ảnh, render thừa)
- [ ] Đo lại ở máy (build production), ghi bảng sau

### Handoff
Trạng thái 2026-12-23 09:30: **chờ env**, chưa đo, chưa sửa code (không bước nào tick).
- Mọi màn cần đo (Hôm nay, Từ vựng, Ngữ pháp, Cài đặt, Hướng dẫn) chuyển về `/login` khi chưa đăng nhập (curl PROD: 307) → Lighthouse/INP không đo được nếu không có người dùng thử.
- `tools/prod-speed.mjs` cần `SUPABASE_ACCESS_TOKEN` (PROD) hoặc `--local` + `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` + Supabase local (docker). Máy này: không có `apps/web/.env.local`, không có `node_modules`, không có image Supabase.
- Tối ưu khi chưa có số đo là việc playbook cấm (vai Performance) nên không sửa mù.
- Bước tiếp theo (cần owner): đặt `apps/web/.env.local` + `SUPABASE_ACCESS_TOKEN`, rồi chạy `node tools/prod-speed.mjs --runs 3 --lighthouse --only today,vocab,grammar,settings,guide --json out.json`; sửa màn thấp nhất trước (gợi ý từ [speed-8](2026-12-03-speed-8.md): tách từ điển i18n theo màn, hoãn hydrate bộ lọc Từ vựng).

### Kết quả
- Chưa đạt: không có số đo nên chưa sửa. Lý do và cách chạy tiếp ở `### Handoff`.
- Sổ lời khách: `grep` không có dòng khớp Performance/exam-prep-web.
- Kinh nghiệm: kế hoạch đo hiệu năng trên màn có đăng nhập phải ghi sẵn nguồn khoá/env trong Input, nếu không worker không đo được.
- Đã dọn: không chạy tiến trình nào.

## Mục: Giao diện APK
Vai: dev
Phụ thuộc: Tốc độ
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
- [x] Lighthouse lại 5 màn, khớp bảng sau — (bỏ: chờ env; không có bảng "sau" vì mục Tốc độ chưa đo)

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
- Mục Tốc độ: chưa đo, chưa sửa (chờ env).

Impact
- Chỉ vỏ APK. Web và API không đổi.

Note
- Chưa test trên máy: không có `node_modules`/env/emulator. Chỉ đọc code. Cần chạy `npx tsc -p apps/mobile` và mở APK chế độ tối trước khi release.
