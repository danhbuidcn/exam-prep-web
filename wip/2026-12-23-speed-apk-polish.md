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

## Mục: Giao diện APK
Vai: dev
Phụ thuộc: Tốc độ
Owner (2026-12-23): xem mockup + ảnh trước, ok mới làm. Bước 1 chỉ làm ảnh trước + mockup đề xuất, rồi DỪNG chờ owner.
- [ ] Chụp web ở 360 px và vỏ APK hiện tại, liệt kê lỗi xấu (ảnh trước)
- [ ] (Chờ owner ok mockup) Sửa vỏ (icon, màn chờ, thanh trạng thái, màn mất mạng) + CSS cỡ điện thoại
- [ ] Chụp ảnh sau, đặt cạnh ảnh trước

## Mục: Kiểm
Vai: qa
Phụ thuộc: Giao diện APK
- [ ] Kiểm 360/412 px sáng/tối các màn chính, không tràn, không vỡ
- [ ] Lighthouse lại 5 màn, khớp bảng sau

## Kết quả
