# Làm mới giao diện: sinh động, cuốn hút, dễ dùng (6 → ≥ 8/10)

Trạng thái: ✅ xong (Q39), đã deploy PROD 2026-12-08

### Input
- Owner chấm UI hiện tại 6/10.

### Output
- Đo trước: chấm mọi màn chính theo checklist `ui-ux-pro-max` (thang 10) → bảng điểm trong Kết quả; mục tiêu ≥ 8/10 mỗi màn.
- Hướng: thân thiện kiểu app học ngôn ngữ (màu tươi, minh hoạ, nút to, khoảng trắng rộng, chữ dễ đọc), mỗi màn 1 việc chính, nhãn/giải thích ngắn bằng lời thường, trạng thái trống/đang tải/lỗi đều đẹp.
- Ưu tiên: Bản đồ lộ trình, Hôm nay, màn học thẻ, kết quả bài, Từ vựng, Đề thi, Tài khoản, điều hướng điện thoại.
- Hiệu ứng nhỏ có ý nghĩa (mở khoá bước, xong mục, chuỗi ngày), tôn trọng giảm chuyển động.

### Context
- Sprint "Học vượt + cuốn hút": kế hoạch chung [sprint-learn-ahead](2026-12-03-sprint-learn-ahead.md). Lịch học của owner: [six-month-plan](2026-12-03-six-month-plan.md).
- Owner chỉ quan tâm cái người học **thấy**: đẹp, vui, dễ hiểu, nhanh, không lỗi giao diện. Owner cho toàn quyền, tự quyết rồi làm.
- Quy trình bắt buộc (decisions 2026-11-15): plan → mockup bấm được (`docs/specs/design/demo/`) + spec + ảnh → code theo mockup. UI dùng skill `ui-ux-pro-max`.
- Chữ hiển thị chỉ nằm trong i18n (decisions 2026-11-04). Chỉ dùng gói free (Gemini free, đã có `GEMINI_API_KEY` trong `apps/web/.env.local`).
- Kiểm ở 390 / 768 / 1440 px × sáng / tối; không tràn chữ, không vỡ khung, không lỗi console.

### Plan
- [x] Chấm điểm hiện tại từng màn (ảnh + bảng): [bảng điểm](../docs/reviews/2026-12-08-ui-redesign-baseline/index.md) — 11 màn, trung bình **5,9/10**; ảnh 1440 sáng + 390 tối cùng thư mục.
- [x] Mockup hướng mới (design system cập nhật + các màn ưu tiên) + ảnh: demo `#/redesign/*` ([screens/redesign.md](../docs/specs/design/screens/redesign.md)), 11 màn × 390/768/1440 × sáng/tối (`screenshots/redesign-*`; ảnh 1920 không lưu, như quy ước repo). Token mới ở [design-system.md](../docs/specs/design-system.md) + `globals.css`.
- [x] Code theo mockup, từng màn một, e2e + so ảnh. Chia nhóm (mỗi worker chỉ sửa file của nhóm mình; token/`globals.css` đã xong ở Q39a, **không sửa lại**):
  - **Q39b — Bản đồ lộ trình + Hôm nay + điều hướng điện thoại.** Mockup `#/redesign/today`, `#/redesign/road` (+ tab dưới). File: `apps/web/src/components/road/` (`road-view.tsx`, `road-parts.tsx`, `road-node.ts`, `road.css`, `day-view.tsx`, `day-map*.tsx`, `day-side.tsx`, `day-finish.tsx`, `road-finish.tsx`, `milestone-screen.tsx`, `pace-*.tsx`, `road-weeks.tsx`), `components/plan/` (`today-tasks.tsx`, `suggestion-card.tsx`, `shared.tsx`), `components/shell/tab-bar.tsx` + `top-bar.tsx`, trang `app/(app)/ielts/plan/**`. Chữ mới: `i18n.ts` khoá `road.*`/`plan.*` chỉ khi cần.
    - ✅ **Q39b xong (2026-12-08):** Hôm nay = hero (vòng tiến độ + tiêu đề + chuỗi + 1 nút "Bắt đầu" cao 52) rồi danh sách việc có ô icon màu theo kỹ năng + dấu tick "pop"; xong hết = hero chúc mừng + pháo giấy; tab dưới có viên thuốc nền mục đang chọn, nhãn 12 px; Lộ trình trên điện thoại còn 1 hàng điều khiển (ẩn chuỗi/"Hôm nay"/chip mục tiêu vì thanh trên + tab dưới đã có). Ảnh 390/768/1440 × sáng/tối: [q39b](../docs/reviews/2026-12-08-ui-redesign-q39b/index.md); `road7-e2e` xanh, 0 tràn ngang ở 4 cỡ. Không đụng chữ i18n (dùng khoá có sẵn). Bản đồ lộ trình giữ như cũ (đã có vòng nhịp, nút 3D, hiệu ứng mở bước).
  - **Q39c — Màn học thẻ + màn kết quả bài.** Mockup `#/redesign/result` (+ thẻ hiện có `#/ielts/cards/*`). File: `components/grammar/lesson-cards.tsx`, `lesson-view.tsx`, `practice-runner.tsx`, `check-runner.tsx`, `components/lessons/lesson-screen.tsx`, `exercise-block.tsx`, `components/ws/result-parts.tsx`, `components/take/take-header.tsx`, trang `app/(app)/ielts/[skill]/[id]/result`, `grammar/check/result`.
  - **Q39d — Từ vựng + Đề thi thử.** Mockup `#/redesign/vocab`, `#/redesign/exam`. File: `components/vocab/` (`groups-tab.tsx`, `decks-view.tsx`, `entry-card.tsx`, `library-view.tsx`, `group-session.tsx`), `app/(app)/ielts/vocab/**`, `app/(app)/ielts/exam/**` (`exam-select.tsx`), `app/(app)/ielts/mock-tests/**` (`test-card.tsx`), `components/list/` chỉ phần thẻ.
  - **Q39e — Tài khoản / Tôi / Cài đặt + Luyện tập hub + trạng thái trống-tải-lỗi chung.** Mockup `#/redesign/me`, `#/redesign/practice`, `#/redesign/states`. File: `components/shell/me-hub.tsx`, `page-loading.tsx`, `not-found-view.tsx`, `sub-head.tsx`, **thêm** `components/ui/state-card.tsx` (thẻ trạng thái: hình mầm + câu + nút; Q39b–d dùng lại sau khi Q39e xong, trong lúc chờ giữ nguyên trạng thái hiện có), `app/(app)/ielts/me/`, `ielts/practice/`, `account/`, `settings/`, `app/(app)/loading.tsx`, `not-found.tsx`.
  - ✅ Q39e xong (`bde7dcfa`): Tôi, Luyện tập, Tài khoản, 404/lỗi/tải dùng `StateCard` — chi tiết ở [queue](2026-11-29-queue.md) mục Q39e.
  - **Q39d xong (2026-12-08):** Từ vựng = hero "Hôm nay" (vòng tiến độ + 1 nút chính cao 52) thay khối 2 dòng; thẻ nhóm từ có dải màu trái + nâng nhẹ khi rê, bỏ nhãn lặp "Chủ đề" (cấp CEFR lên đầu thẻ); bộ lọc gập sau nút "Lọc" (ListFrame có prop mới `collapseFilters`, chỉ Nhóm từ dùng). Đề thi = thẻ bộ đề (ô icon + chip Academic + "Đã làm n lần" + nút "Bắt đầu thi" 52 trên từng thẻ), thẻ "đang làm dở" kiểu hero; Mock tests: nút "Chế độ thi" to, thẻ đề có thanh tiến độ khi đang làm, màu kỹ năng bằng token. Ảnh: [q39d](../docs/reviews/2026-12-08-ui-redesign-q39d/). Kiểm trên bản chạy thật: 0 tràn ngang ở 390/768/1440/1920 × sáng/tối; `lists-e2e --only groups` xanh; bấm "Bắt đầu thi" → vào `/exam/run/…` và có link "Tiếp tục".
  - Luật chung cho cả 4 nhóm: bám [screens/redesign.md](../docs/specs/design/screens/redesign.md) (7 luật), chỉ dùng token, chữ mới vào `i18n.ts` cả vi + en, hiệu ứng tắt khi giảm chuyển động, e2e + ảnh 390/768/1440/1920 × sáng/tối.
- [x] Chấm lại → bảng trước/sau: [bảng](../docs/reviews/2026-12-08-ui-redesign-after/index.md), 5,9 → **7,9**.
- [x] Ghi Kết quả.

### Kết quả

**Q39a (bước 1–2), 2026-12-08**
- Bảng điểm trước: trung bình **5,9/10** trên 11 màn (thấp nhất: trạng thái chung 5, Hôm nay/Kết quả/Từ vựng/Đề thi/Luyện tập/Tôi 5,5). 5 nguyên nhân chung: phẳng một sắc, thiếu "khoảnh khắc", khung không thống nhất, thừa điều khiển đầu trang, trạng thái phụ không có thiết kế chung. Chi tiết: [bảng điểm](../docs/reviews/2026-12-08-ui-redesign-baseline/index.md).
- Design system: thêm mục "Hướng mới Mint Play" ở [design-system.md](../docs/specs/design-system.md); token `elev-card`, `elev-lift`, `radius-hero`, `dur-*`, `ease-pop` đã vào `apps/web/src/app/globals.css` (chỉ thêm, giao diện hiện tại không đổi).
- Mockup: module `redesign` trong demo chung, 11 màn × 3 cỡ × sáng/tối, 0 tràn ngang, 0 lỗi console; `check-tokens` và `check-doc-links` xanh.
- Quyết định tự đưa: giữ bộ màu Bạc hà (không đổi thương hiệu); thêm màu kỹ năng vào ô icon thay vì màu mới; hình minh hoạ là SVG mầm cây tự vẽ bằng token (không ảnh ngoài); không đụng route cũ của mockup (route mới `#/redesign/*`) để các worker song song không xung đột; ảnh 1920 không lưu (quy ước repo giữ 3 cỡ).
- **Q39c (màn học thẻ + kết quả bài), 2026-12-08**: thêm `components/ui/sprout.tsx` (+ `sprout.css`): hình mầm cây + pháo giấy 900 ms (tắt khi giảm chuyển động), dùng ở kết quả Nghe/Đọc (tiêu đề "Tốt lắm!"/"Gần được rồi", khung `radius-hero`, ô XP + thời gian to, nút chính cao 52), thẻ xong bài ngữ pháp (`lesson-cards.tsx`) và màn tổng kết bài học (`lesson-screen.tsx`). Chữ mới ở `i18n.ts` vi + en. e2e [result-screen-e2e.mjs](../tools/result-screen-e2e.mjs): 4 cỡ × sáng/tối × đạt/chưa đạt = 16 ảnh, 0 tràn ngang, 0 lỗi console ([ảnh mẫu](../docs/reviews/2026-12-08-q39c-result-shots/)). Q39d/Q39e dùng lại `Sprout` được.
- Còn lại: bước 3 (Q39b–e, nhóm file ở trên), bước 4 chấm lại (so với cột "Mục tiêu" trong bảng điểm), bước 5 ghi kết quả cuối.

- **Q39 (bước 3–5), 2026-12-08**: chấm lại 5,9 → **7,9** (0 lỗi tự động ở 9 nhóm trang × 6 cỡ); còn dưới 8: Lộ trình 7,5, Tôi 7,5, Tài khoản 7. Deploy PROD commit `4d58df36` (sao lưu DB trước, không migration). Chi tiết ở [queue](2026-11-29-queue.md) mục Q39.
