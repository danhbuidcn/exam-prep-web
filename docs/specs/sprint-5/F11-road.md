# F11 — Đường học (kiểu bản đồ màn chơi)

Thuộc: [Sprint 5](index.md). Route: `/ielts/plan` (thay nội dung cũ của F6). Owner 2026-11-15: chỉ quan tâm tab Lộ trình; bấm nút và đi theo đường.

## Mục tiêu

- Người học không phải chọn bài: 1 nút sáng = việc tiếp theo, bấm → vào thẳng bài cụ thể → xong tự quay về đường.
- Dữ liệu lấy từ lộ trình F6 (`plans`, `plan_items`); không đổi luật sinh tuần.

## Vào app

- `/`, sau đăng nhập, sau F1 "Lộ trình đã sẵn sàng" → `/ielts/plan`.
- Menu: "Lộ trình" là mục đầu tiên. Các tab khác giữ nguyên.
- Nội dung cũ của F6 (banner, 4 tầng, 4 mốc, thẻ tuần) chuyển sang `/ielts/plan/week`, link "Xem dạng danh sách" ở cuối đường.

## Bố cục (từ trên xuống)

1. **Thanh trên (dính):** band dự đoán → mục tiêu · Mốc m: tuần w/tổng + thanh % · chuỗi ngày 🔥 · hôm nay x/y.
2. **Các tuần đã qua:** 1 dòng gộp "Tuần 1–3 · x/y bài · ⭐ n", bấm mở ra.
3. **Tuần này:** mỗi ngày 1 nhãn trạm ("T2 16/11", hôm nay: "Hôm nay"), dưới nhãn là các nút việc bắt buộc của ngày, nối bằng đường cong lượn trái–giữa–phải (SVG). Việc tự chọn (optional) không lên đường.
4. **Các tuần sau tới hết mốc hiện tại:** mỗi tuần 1 nút tròn khoá "Tuần N · tầng".
5. **Mốc:** nút cúp "Mốc m · Band x" ở tuần cuối mốc. Sau mốc hiện tại: 1 dòng "Còn K tuần · Mốc m+1 … m 4" + cúp nhỏ.
6. Link "Xem dạng danh sách".

- Mở trang → tự cuộn tới nút sáng.
- Người mới chưa làm F2: nút đầu tiên của Tuần 1 = "Kiểm tra đầu vào" (`/ielts/diagnostic`), có "Bỏ qua".

## Trạng thái nút

| Trạng thái | Khi nào | Hiển thị | Bấm |
| --- | --- | --- | --- |
| Đã xong | `status = done` | màu kỹ năng, dấu ✓, 1–3 sao | mở lại bài (làm thêm) |
| Nút sáng | việc bắt buộc đầu tiên chưa xong của hôm nay | to hơn, vòng nhấp nháy, nhãn "Bắt đầu" | mở thẻ việc |
| Khoá | việc sau nút sáng trong hôm nay, ngày tới | xám, ổ khoá | rung nhẹ + "Xong bài trước để mở" |
| Bỏ lỡ | ngày đã qua còn `pending` | viền đứt, nhãn "Bù" | mở thẻ việc (không chặn nút sáng) |
| Bỏ qua | `status = skipped` | xám, dấu – | mở thẻ việc |

- Hôm nay xong hết → hiện "Hôm nay xong rồi 🎉"; nút đầu của ngày mai vẫn khoá (không học trước).
- Ngày nghỉ → nhãn trạm "Nghỉ", không có nút.

**Sao:** Đọc/Nghe/Kiểm tra tuần theo % đúng của bài làm ngày đó: < 60% = 1, 60–79% = 2, ≥ 80% = 3. Việc khác xong = 3 sao. Lưu khi đánh dấu xong (thêm cột `plan_items.stars smallint`).

## Thẻ việc (bấm nút sáng / bỏ lỡ / bỏ qua)

- Tên việc · kỹ năng · số phút · dạng đề (nếu có).
- Nút chính "Bắt đầu" → link sâu (bảng dưới) kèm `?from=road`.
- Nút phụ "Bỏ qua bài này" (chỉ nút sáng): `status = skipped`, nút sáng sang việc sau. Dùng khi bài lỗi/không muốn làm.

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

- Mọi màn làm bài nhận `from=road`: nút thoát "‹" và nút cuối "Xong / Về danh sách" trỏ về `/ielts/plan`.
- Về tới đường: việc vừa xong (so với tập "đã xong" lưu ở trình duyệt lần trước) chạy hiệu ứng ✓ + sao, nút sáng trượt sang nút kế. `prefers-reduced-motion` → không hiệu ứng.

## API

- `GET /api/v1/ielts/road` → `{ header, pastWeeks, days[{ date, label, isToday, rest, nodes[{ id, kind, skill, title, minutes, questionType, state, stars, href }] }], futureWeeks[{ index, tier }], milestones[{ m, band, week, current }] }`. Gọi `ensurePlan()` + đánh dấu xong như F5 trước khi trả.
- `POST /api/v1/ielts/road/items/:id/skip` → 204.

## Giao diện

- Đường rộng tối đa 480px, giữa màn. Máy tính 1440: cột phải (sticky) có thẻ mốc + band. 390/768/1440 × sáng/tối, không cuộn ngang.
- Nút ≥ 56px (nút sáng 72px), vùng bấm ≥ 44px. Màu theo token `skill-*`, `primary`, `muted` ([design-system](../design-system.md)).
- Mỗi nút là link/button có `aria-label` "Bài 3/6 hôm nay: Đọc · Passage 2 · đã xong · 2 sao".
- Chữ ở `lib/i18n-s5/plan.ts` (VI + EN).

## Không làm

- Học trước ngày mai, chọn tuỳ ý thứ tự (vẫn làm được qua các tab khác), nhân vật/hoạt hình phức tạp, âm thanh.
