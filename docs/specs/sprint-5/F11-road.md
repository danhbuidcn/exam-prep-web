# F11 — Đường học (kiểu bản đồ màn chơi)

Thuộc: [Sprint 5](index.md). Route: `/ielts/plan` (thay nội dung cũ của F6). Owner 2026-11-15: chỉ quan tâm tab Lộ trình; bấm nút và đi theo đường. Mockup: [demo](design/demo/index.html) · [screens.md](design/screens.md).

## Mục tiêu

- Người học không phải chọn bài: 1 nút sáng = việc tiếp theo, bấm → vào thẳng bài cụ thể → xong tự quay về đường.
- Dữ liệu lấy từ lộ trình F6 (`plans`, `plan_items`); không đổi luật sinh tuần.

## Vào app

- `/`, sau đăng nhập, sau F1 "Lộ trình đã sẵn sàng" → `/ielts/plan`.
- Menu: "Lộ trình" là mục đầu tiên; thanh tab dưới (< 1024): tab đầu tiên. Các tab khác giữ nguyên.
- Nội dung cũ của F6 (banner, 4 tầng, 4 mốc, thẻ tuần) chuyển sang `/ielts/plan/week`, link "Xem dạng danh sách" ở cuối đường. Đầu trang danh sách: "‹ Lộ trình" về đường.

## Bố cục (từ trên xuống)

1. **Thanh trên (dính):** band dự đoán → mục tiêu (chưa có: "—") · Mốc m · Tuần w/tổng + thanh % · chuỗi ngày (icon lửa) · "Hôm nay x/y" (xong hết: ✓, chữ `success`). < 1024: 2 hàng (band · lửa · hôm nay / mốc + thanh); ≥ 1024: 1 hàng.
2. **Các tuần đã qua:** 1 dòng gộp "Tuần 1–3 · x/y bài · ⭐ n", bấm mở ra.
3. **Tuần này:** mỗi ngày 1 nhãn trạm ("T2 16/11", hôm nay: "Hôm nay" nền `primary`; ngày đã qua thêm "x/y": đủ → `success` + ✓, thiếu → `warning`), dưới nhãn là các nút việc bắt buộc của ngày, nối bằng đường cong lượn trái–giữa–phải (SVG). Việc tự chọn (optional) không lên đường. Ngày tới: nút chỉ có loại việc + phút (bài cụ thể chốt khi đến ngày).
4. **Các tuần sau tới hết mốc hiện tại:** mỗi tuần 1 nút tròn khoá "Tuần N · tầng".
5. **Mốc:** nút cúp "Mốc m · Band x" ở tuần cuối mốc. Sau mốc hiện tại: 1 dòng "Còn K tuần · Mốc m+1 … m 4" + cúp nhỏ.
6. Link "Xem dạng danh sách".

- Mở trang → tự cuộn tới nút sáng.
- Người mới chưa làm F2: nút đầu tiên của Tuần 1 = "Kiểm tra đầu vào" (`/ielts/diagnostic`, 10 phút, tính vào x/y hôm nay), có link "Bỏ qua" ngay dưới nút và nút "Bỏ qua kiểm tra" trong thẻ việc.
- Đường: rộng 14, nền `input`; đoạn từ đầu tới nút sáng màu `primary`; vạch đứt `background` ở giữa. Sau cúp mốc: đường chấm mờ.
- Màu nút: Ôn từ, Từ mới, Ngữ pháp = `primary`; Đọc = `skill-r`; Nghe, Chính tả = `skill-l`; Kiểm tra tuần = `amber` (nút 64). Cúp mốc: nền `amber` 18%, viền `amber`, icon `warning`. Không dùng emoji: lửa, sao, cúp, pháo giấy là icon.

## Trạng thái nút

| Trạng thái | Khi nào | Hiển thị | Bấm |
| --- | --- | --- | --- |
| Đã xong | `status = done` | màu kỹ năng, dấu ✓, 1–3 sao | mở lại bài (làm thêm) |
| Nút sáng | việc bắt buộc đầu tiên chưa xong của hôm nay | to hơn, vòng nhấp nháy, nhãn "Bắt đầu" | mở thẻ việc |
| Khoá | việc sau nút sáng trong hôm nay, ngày tới | xám, ổ khoá | rung nhẹ + toast "Xong bài trước để mở" (ngày tới: "Mở vào T5 19/11") |
| Bỏ lỡ | ngày đã qua còn `pending` | viền đứt, nhãn "Bù" | mở thẻ việc (không chặn nút sáng) |
| Bỏ qua | `status = skipped` | xám, dấu –, chữ gạch, "Đã bỏ qua" | mở thẻ việc |
| Tuần sau | tuần sau tuần này | nút 48 xám, ổ khoá, "Tuần N · tầng" | rung + "Mở vào Tuần N" |
| Cúp mốc | tuần cuối mốc | nút 80 | toast "Kiểm tra mốc 1 mở vào Chủ nhật tuần 17" |

- Bỏ qua tính như đã xử lý: nút sáng đi tiếp. x/y chỉ đếm `done`.
- Hôm nay hết nút sáng → thẻ "Hôm nay xong rồi" trên đường, sau nút cuối của ngày: sao hôm nay · chuỗi ngày · "T5 19/11: 5 bài · 90 phút" · nút "Học thêm" → `/ielts/plan/week` (việc tự chọn). Nút đầu của ngày mai vẫn khoá (không học trước).
- Ngày nghỉ → nhãn trạm "Nghỉ", không có nút.

**Sao:** Đọc/Nghe/Kiểm tra tuần theo % đúng của bài làm ngày đó: < 60% = 1, 60–79% = 2, ≥ 80% = 3. Việc khác xong = 3 sao. Lưu khi đánh dấu xong (thêm cột `plan_items.stars smallint`).

## Thẻ việc (bấm nút sáng / bỏ lỡ / bỏ qua)

- Điện thoại: tấm dưới đáy; ≥ 768: hộp giữa màn rộng 440. Đóng: ✕, bấm nền, Esc (focus về nút).
- "Bài 3/5 hôm nay" (ngày khác: "T3 17/11 · bài 3/5") · tên việc · chip kỹ năng · số phút · dạng đề (nếu có).
- Nút Bù: dòng `warning` "Việc của T3 17/11 — làm bù lúc nào cũng được, không bị phạt." Nút bỏ qua: "Đã bỏ qua. Vẫn làm được nếu muốn."
- Nút chính "Bắt đầu" → link sâu (bảng dưới) kèm `?from=road`.
- Nút phụ "Bỏ qua bài này" (chỉ nút sáng): `status = skipped`, nút sáng sang việc sau, toast "Đã bỏ qua bài này". Dùng khi bài lỗi/không muốn làm.

## Link sâu (`resolveRoadTarget`, ở core, chạy lúc trả `/road`)

| Việc | Đi tới |
| --- | --- |
| `vocab_new`, `collocation` | `/ielts/vocab/review?kind=new` |
| `vocab_review` | `/ielts/vocab/review?kind=review`; không có từ tới hạn → `?kind=new` |
| `grammar` | bài ngữ pháp đầu tiên chưa xong theo thứ tự cấp độ → `/ielts/grammar/[topic]/[lesson]/practice` |
| `grammar_check` | `/ielts/grammar/check/run` |
| `dictation` | bài chính tả đầu tiên chưa làm ở cấp độ người học → `/ielts/dictation/[id]` |
| `reading`, `listening`, `weekly_check` | bài đã chọn (`content_ref`, `content_parts`) như `taskHref` hiện tại |
| `milestone_check` | `/ielts/exam` |
| Diagnostic | `/ielts/diagnostic` |
| Việc chưa có màn (Viết, Nói, …) | đã được thay khi sinh tuần (F6); còn sót → như `vocab_new` |

- Hết bài phù hợp → link danh sách tương ứng (không để nút chết).

## Quay về đường

- Mọi màn làm bài nhận `from=road`: nút thoát đổi chữ thành "‹ Lộ trình" (hiện chữ cả trên điện thoại) và nút cuối thành "Về Lộ trình", cùng trỏ về `/ielts/plan`. Thoát giữa chừng: nút sáng giữ nguyên.
- Về tới đường: tự cuộn tới việc vừa xong (so với tập "đã xong" lưu ở trình duyệt lần trước). Hiệu ứng (~1,6 giây): nút nảy lên + ✓, sao hiện lần lượt, "+n ★" bay lên; sau 1,1 giây nút sáng mới phóng ra. Toast "Xong: {bài}" · "n sao · tiếp theo: {việc}". `prefers-reduced-motion` → không hiệu ứng, không rung, vẫn có toast.

## API

- `GET /api/v1/ielts/road` → `{ header, pastWeeks, days[{ date, label, isToday, rest, nodes[{ id, kind, skill, title, minutes, questionType, state, stars, href }] }], futureWeeks[{ index, tier }], milestones[{ m, band, week, current }] }`. Gọi `ensurePlan()` + đánh dấu xong như F5 trước khi trả.
- `POST /api/v1/ielts/road/items/:id/skip` → 204.

## Giao diện

- Đường rộng tối đa 480px, giữa màn. Máy tính ≥ 1024: cột phải 300 (sticky): thẻ Mốc (tuần w/tổng · còn n tuần · thanh · ngày kiểm tra mốc · 4 mốc) · thẻ Band dự đoán (4 kỹ năng, màu kỹ năng) · dòng "Tuần w · x/y bài · ★ n". < 1024 không có cột phải. 390/768/1440 × sáng/tối, không cuộn ngang.
- Nhãn dưới nút: tên ngắn ("Ôn từ", "10 từ mới") + phút; nền `background` để không lẫn vào đường. Sao: viên thuốc `card` đè mép dưới nút.
- Nút ≥ 56px (nút sáng 72px), vùng bấm ≥ 44px. Màu theo token `skill-*`, `primary`, `muted` ([design-system](../design-system.md)).
- Mỗi nút là link/button có `aria-label` "Bài 3/6 hôm nay: Đọc · Passage 2 · đã xong · 2 sao".
- Chữ ở `lib/i18n-s5/plan.ts` (VI + EN).

## Không làm

- Học trước ngày mai, chọn tuỳ ý thứ tự (vẫn làm được qua các tab khác), nhân vật/hoạt hình phức tạp, âm thanh.
