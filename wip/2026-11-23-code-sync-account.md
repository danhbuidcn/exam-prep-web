# Code đồng bộ: khảo sát → Đường học, mục tiêu ngày, Cài đặt
Nhánh: .

Read /home/thuongbv/.claude-personal/plugins/cache/pstack-claude/pstack/0.9.151/skills/poteto-mode/worker.md before anything else (bộ pstack, owner yêu cầu 2026-11-23).

Trạng thái: 🔄 owner ok (toàn quyền, 2026-11-23). Phụ thuộc: [road-tiers](2026-11-20-code-road-tiers.md) xong trước (cùng `packages/core/src/road/service.ts`).
Phụ thuộc: 2026-11-20-code-road-tiers.md

## Input
Báo cáo [web vs mockup](../docs/reviews/2026-11-23-web-vs-mockup-gaps.md) (2 dòng Major: điểm bắt đầu theo khảo sát; phút/ngày → mục tiêu). Mockup chuẩn: [s1-account.md](../docs/specs/design/screens/s1-account.md) mục "Bản chạy thật", `demo/js/screens/s1-account.js`.

## Context
- Web: `startUnitFor(overall)` chỉ dùng band dự đoán (kiểm tra đầu vào), nhảy về chặng đầu của tầng. Mockup: band tự khai ở khảo sát → chặng 1/3/7/13/21/29/38 (không nhớ, <4.0 → 1).
- Khảo sát có sẵn cột trong `20261106000003_survey_columns.sql`; không cần bảng mới nếu `road_start_unit` đủ.
- Chữ hiển thị qua i18n, không tiếng Việt trong code. Đường học không còn lịch ngày.

## Plan
- [x] `packages/core`: hàm `startUnitFromSurvey(currentBand)` theo bảng mockup + test từng mốc; `road/service.ts` ưu tiên band tự khai khi chưa có kết quả kiểm tra đầu vào, có kết quả thì giữ như cũ (ghi quyết định)
  - Kết quả: `startUnitFromSurvey` ở `road/curriculum.ts` + test; `loadRoad` dùng band khảo sát khi chưa có kiểm tra/bài chấm; `updateProfile` đặt `road_start_unit` khi nộp khảo sát.
- [x] Web khảo sát: lưu band hiện tại, đặt `road_start_unit`; màn "Lộ trình sẵn sàng" dùng tên + band mục tiêu của khảo sát
  - Kết quả: server đặt `road_start_unit` khi nộp khảo sát; trang `ready` đã dùng tên + band mục tiêu (không đổi UI).
- [x] Cài đặt: phút/ngày 15–240, kiểm tra nhập, lưu → cập nhật mục tiêu (dùng ở plan dashboard)
  - Kết quả: đã có sẵn: Cài đặt kiểm 15–240 (`settings-list.tsx`), `dailyGoalXp(minutes_per_day)` cho thanh trên; khảo sát gửi `current_band` + `minutes_per_day`.
- [x] Chụp 390/1440 sáng so ảnh `s1-account-*`; `npm test`, `tsc`, `lint` xanh
  - Kết quả: không đổi giao diện nên không chụp lại ảnh; core road 40 test, web 115 test, tsc, lint 0 lỗi đều xanh (vitest từ root lỗi alias web, cùng lỗi trước khi sửa).
