# Học vượt + chọn tốc độ + thi vượt chặng

Trạng thái: ✅ xong (2026-12-03) · chưa deploy PROD (chờ Q41)

### Input
- Học xong bước hôm nay thì học tiếp bước sau ngay (bỏ luật "1 ngày thật = 1 ngày học", bỏ nút "Sang ngày mai").
- Lộ trình 1 năm nhưng có thể xong trong 6 tháng. Owner chọn A + C.

### Output
- **A. Mở tự do:** xong mục bắt buộc của bước → bước sau mở ngay, có hiệu ứng mở khoá. Kiểm tra chặng < 70% → gợi ý ôn (không khoá).
- **Chọn tốc độ** (khảo sát + Tài khoản): 12 tháng (1 bước/ngày) · 9 tháng · 6 tháng. "Hôm nay" hiện mục tiêu theo tốc độ: vd "Hôm nay: Bước 23 → 24 (2 bước)". Chế độ 6 tháng tăng dần như lịch owner: tuần đầu 1 bước/ngày, từ ngày 31 đủ ~2 bước/ngày.
- Thanh trên bản đồ: "Đúng tiến độ / Đi trước 3 ngày / Chậm 2 ngày" + ngày dự kiến xong.
- **C. Thi vượt chặng:** nút "Thi vượt" ở dải chặng; bài trộn 15–20 câu ~10 phút; đạt ≥ 80% → cả chặng thành ✓ (màu khác "đã học"), mở chặng sau.
- Chuỗi ngày: ngày đạt = xong ít nhất mục tiêu tối thiểu của tốc độ đã chọn.

### Context
- Sprint "Học vượt + cuốn hút": kế hoạch chung [sprint-learn-ahead](2026-12-03-sprint-learn-ahead.md). Lịch học của owner: [six-month-plan](2026-12-03-six-month-plan.md).
- Owner chỉ quan tâm cái người học **thấy**: đẹp, vui, dễ hiểu, nhanh, không lỗi giao diện. Owner cho toàn quyền, tự quyết rồi làm.
- Quy trình bắt buộc (decisions 2026-11-15): plan → mockup bấm được (`docs/specs/design/demo/`) + spec + ảnh → code theo mockup. UI dùng skill `ui-ux-pro-max`.
- Chữ hiển thị chỉ nằm trong i18n (decisions 2026-11-04). Chỉ dùng gói free (Gemini free, đã có `GEMINI_API_KEY` trong `apps/web/.env.local`).
- Kiểm ở 390 / 768 / 1440 px × sáng / tối; không tràn chữ, không vỡ khung, không lỗi console.

### Plan
- [x] Mockup bấm được các trạng thái: mở bước sau ngay, chọn tốc độ, thanh tiến độ, thi vượt (đạt/không đạt) + ảnh 4 cỡ × sáng/tối.
- [x] Cập nhật spec (`docs/specs/design/screens/road.md`, F11) + `docs/decisions.md` (bỏ luật khoá ngày).
- [x] Code theo mockup + test + e2e.
- [x] Ghi Kết quả.

### Kết quả

- **Mockup** ([road7.js](../docs/specs/design/demo/js/screens/road7.js), khối "Q35"): 14 màn mới/đổi (#19, #27–#39): Hôm nay có thẻ mục tiêu theo tốc độ, chip "Đúng tiến độ / Đi trước N ngày / Chậm N ngày" ở thanh trên bản đồ, màn chọn tốc độ (khảo sát / Tài khoản / Hôm nay), nút "Thi vượt chặng", thi vượt (giới thiệu, câu hỏi, đạt, chưa đạt), chặng đã thi vượt màu riêng. Ảnh 4 cỡ × sáng/tối ở `docs/specs/design/screenshots/road7-*`; `node tools/demo-flow-road7.mjs` xanh.
- **Spec + quyết định**: [road.md](../docs/specs/design/screens/road.md) (mục "Học vượt…"), [decisions.md](../docs/decisions.md) 2026-12-03 (bỏ luật khoá ngày).
- **Core** (`packages/core/src/road/`): `pace.ts` (nhịp 12/9/6 tháng: tuần đầu 1 bước/ngày, tăng dần tới ngày 30, rồi r = 346/(D−18); trạng thái so với lịch; ngày giữ chuỗi), `days.ts` (`currentDay` không còn tham số ngày: xong mục bắt buộc là mở ngay), `day-map.ts`, `days-service.ts` (đọc pace, chặng thi vượt, `readPaceChoices`), `unit-exam.ts` + `unit-exam-service.ts` (20 câu trộn nghĩa từ + ngữ pháp của chặng, ≥ 80% đạt, câu đổi mỗi lần). Migration [20261203100001_learn_ahead.sql](../supabase/migrations/20261203100001_learn_ahead.sql): `ielts_profiles.road_pace` + bảng `road_unit_exams`.
- **API**: `GET /ielts/road/pace`, `POST /ielts/road/exam`, `POST /ielts/road/exam/:id/finish`; `PATCH /me` nhận `road_pace`; khảo sát nhận `road_pace`.
- **Web**: thẻ mục tiêu + chip (`pace-card.tsx`), trang `/ielts/plan/pace` (+ dòng ở Cài đặt, ô chọn ở bước 8 khảo sát), trang thi vượt `/ielts/plan/exam` (khung toàn màn hình), nút "Thi vượt chặng" + màu riêng ở bản đồ, FAQ cập nhật.
- **Kiểm**: core 472 test xanh (gồm `pace.test.ts`, `unit-exam.test.ts`); api 93 test xanh (có DB thật: mở ngày sau ngay, đổi pace, thi vượt trượt → thi lại → đạt); web: test component `road/` xanh, lint xanh; e2e thật [e2e-learn-ahead.mjs](../apps/web/scripts/e2e-learn-ahead.mjs) 36 kiểm xanh ở 390/768/1440 × sáng/tối, ảnh ở `docs/specs/design/screenshots/e2e-q35/`.
- **Quyết định tự đặt**: (1) Chỉ thi vượt được chặng đang học (không nhảy chặng xa). (2) Nhịp tối thiểu giữ chuỗi = max(1, ⌊nhịp⌋) của ngày học thứ n (6 tháng: 2 bước/ngày từ ngày học 28). (3) Thi vượt đạt → mọi mục của chặng tính xong vào ngày thi (tính vào "đi trước"). (4) "Chậm" chỉ báo + gợi ý, không phạt; kiểm chặng < 70% chỉ gợi ý ôn (đang không khoá sẵn, giữ nguyên). (5) Mục "Thêm" của ngày đã qua không còn nút Bắt đầu trên bản đồ (ngày qua ngay khi xong mục bắt buộc).
- **Còn lại**: deploy PROD + `db push` migration `20261203100001` (Q41, theo `docs/release.md`); mục "Thêm" của ngày đã qua chưa có đường vào; `npm test -w apps/web` đầy đủ chạy chậm khi máy bận (2 test settings/xoá tài khoản quá giờ khi chạy cả bộ, chạy riêng thì xanh).
