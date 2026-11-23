# Web thật so với mockup đã gộp (nhánh `mockup/real`)

Ngày 2026-11-23 · worker `ep-mockup-real-gap-analysis` · plan [gap-analysis](../../wip/2026-11-23-mockup-real-gap-analysis.md).

## Cách làm và giới hạn

- **Đọc code, không chụp ảnh.** Máy dùng chung, web thật cần Docker + Supabase local (6 container) nên không dựng; so bằng cách đối chiếu `docs/specs/design/demo` (bộ máy `engine.js`, 51 route, spec `screens/*.md`) với `apps/web`, `packages/core`, `packages/shared`. Chênh về giao diện thuần (khoảng cách, màu) **chưa kiểm**; cần chụp 390/1440 khi từng plan code chạy.
- Mức: Critical = người học không dùng được / sai điểm; Major = thiếu cả màn hoặc hành vi chính; Minor = lệch nhỏ.
- "Đã có plan" = thuộc [road-tiers](../../wip/2026-11-20-code-road-tiers.md), [pronunciation F8](../../wip/2026-11-20-code-pronunciation-f8.md), [release](../../wip/2026-11-19-integrate-release.md).

## Bảng chênh

| Phân hệ | Chênh (mockup → web thật) | Mức | Plan |
| --- | --- | --- | --- |
| Đường học | Tầng, chặng Ôn luyện, Kiểm tra mốc 3 điều kiện, Viết câu/đoạn (`/ielts/writing/short`), kiểm tra tuần `/ielts/plan/check`, `/ielts/plan/week` theo tầng; web: `ROAD_ENABLED_KINDS` chưa có Viết/Nói | Major | đã có: road-tiers |
| Đường học | Dạng đề `qtype/lesson` (luật True/False/NG), Đọc/Nghe theo cấp `graded/*` từ đường | Major | đã có: road-tiers (Link sâu F11) — **kiểm lại khi plan xong** |
| Phát âm | `/ielts/pronunciation` (lộ trình 8 chặng, Bảng 44 âm): web mới là thẻ chuyển tab, chưa có màn | Major | đã có: pronunciation F8 |
| Đường học · Khảo sát | Điểm bắt đầu: mockup lấy band **tự khai** ở khảo sát (không nhớ/<4.0→chặng 1 · 4.0→3 · 4.5→7 · 5.0→13 · 5.5→21 · 6.0→29 · ≥6.5→38); web (`startUnitFor`, `road/service.ts`) chỉ lấy theo band dự đoán từ kiểm tra đầu vào, nhảy tới chặng đầu của tầng (1/3/13/29) | Major | **chưa** → code-sync-account |
| Tài khoản/Cài đặt | Phút/ngày (15–240) → mục tiêu hôm nay = phút ÷ 3 XP (min 5); màn "Lộ trình sẵn sàng" dùng tên + band mục tiêu khảo sát; web chưa có nối này | Major | **chưa** → code-sync-account |
| Tổng quan | Vòng "mục tiêu hôm nay" ở thanh trên, đạt khi xong 1 mục bất kỳ; web có XP/chuỗi (`progress/xp.ts`, `streak.ts`) nhưng không thấy vòng mục tiêu theo phút | Major | **chưa** → code-sync-dashboard |
| Tổng quan | Trang Thông báo `/ielts/dashboard/notifications` + chuông + trạng thái trình duyệt chặn (F9 S5): không có route/component trong web | Major | **chưa** → code-sync-dashboard |
| Thống kê | Khối lỗi, 3 khoảng Tuần/Tháng/6 tháng, trạng thái chưa có bài (mockup đã chốt); web `ielts/stats` có trang nhưng chưa đối chiếu từng khối | Minor | **chưa** → code-sync-dashboard (kiểm khi làm) |
| Đọc/Nghe/Đề thi thử | Bảng đổi band: mockup đủ 0–40 (Listening 40→0); web dừng ở hàng thấp nhất rồi "≤ band" (sàn 3.5 / 3.0) — chủ ý, hiển thị khác | Minor | **chưa** → code-sync-progress |
| Viết/Nói | Band Viết: mockup = trung bình 4 tiêu chí làm tròn 0.5; web `writingBand = (Task1 + 2·Task2)/3` (đúng chuẩn IELTS) — chủ ý, không đổi web; sửa lại mockup/spec cho khớp | Minor | **chưa** → code-sync-progress (ghi nhận) |
| Tiến độ/XP | XP mockup theo từng mục (`progress.done(kind,id,{xp})`, làm lại không cộng); web XP cố định theo loại (`XP` map), có `award_xp` DB | Minor | **chưa** → code-sync-progress (kiểm không cộng trùng) |
| Từ vựng | Mockup ôn bằng Leitner 5 hộp (0/1/3/7/16 ngày); web dùng FSRS 90% (đúng hơn). Giữ FSRS; ngôn ngữ trên màn ("hộp", ngày ôn kế) cần xem khi so | Minor | không sửa (đơn giản hoá có chủ ý của mockup) |
| Từ vựng/Ngữ pháp/Chính tả | Màn nhóm từ, từ gốc, mục từ, ngữ pháp 55 bài, chính tả 30 thẻ đã có route tương ứng trong web (`vocab/group`, `vocab/root`, `vocab/word`, `grammar/*`, `dictation`) | — | đã có (F9, S3) |
| Luyện tập | `/ielts/shadowing`, `/ielts/lessons`, `/ielts/tutor`, kho mẫu `samples`, `tools` mockup có màn; web rơi vào `ComingSoon` (`[program]/[[...slug]]`) cho shadowing, lessons, tutor, samples | Major | **chưa** → code-sync-practice |
| Luyện tập | Impromptu, Viết/Nói hub, phản hồi Viết/Nói: có route cả hai bên; chưa đối chiếu hành vi chấm (chấm giả lập 1.5 s trong mockup) | Minor | **chưa** → code-sync-practice (kiểm khi làm) |
| Menu | Mockup 8 mục, tab gom `Nghe & Nói` = Chính tả · Shadowing · Phát âm; web `MENU_DEFS` khớp; 2 tab sau là ComingSoon (xem dòng Luyện tập) | Minor | cùng code-sync-practice |
| Chung | Web không có chặn Critical nào được phát hiện qua đọc code; chưa chạy web nên chưa loại trừ lệch giao diện | — | cần chụp khi từng plan chạy |

## Critical

Không thấy (qua đọc code). Không có chênh nào làm sai điểm cho người học; các lệch về band Viết là web đúng hơn mockup.

## Plan code mới (chờ owner `ok`, 4 plan, không chung file)

| Plan | Phạm vi file | Ghi chú phụ thuộc |
| --- | --- | --- |
| [code-sync-account](../../wip/2026-11-23-code-sync-account.md) | `apps/web` onboarding + settings, `packages/core/src/profile` + `road/service.ts` (hàm điểm bắt đầu) | chạy **sau** road-tiers (cùng `road/service.ts`) |
| [code-sync-dashboard](../../wip/2026-11-23-code-sync-dashboard.md) | `apps/web` dashboard + stats + shell (vòng mục tiêu, chuông), `packages/core/src/plan` | độc lập |
| [code-sync-practice](../../wip/2026-11-23-code-sync-practice.md) | route mới shadowing/lessons/tutor/samples, `shared/nav.ts`, `apps/api/src/s6-*` | độc lập; tutor/samples cần owner chốt phạm vi |
| [code-sync-progress](../../wip/2026-11-23-code-sync-progress.md) | `packages/core/src/scoring`, `progress/xp.ts`, spec/mockup ghi chú | độc lập |
