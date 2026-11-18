# F11 — Đường học (kiểu bản đồ màn chơi)

Thuộc: [Sprint 5](index.md). Route: `/ielts/plan` (thay nội dung cũ của F6). Owner 2026-11-15: chỉ quan tâm tab Lộ trình; bấm nút và đi theo đường. Mockup: [demo](design/demo/index.html) · [screens.md](design/screens.md).

## Mục tiêu

- Đường = chuỗi **Bước**, không gắn ngày. 1 Bước = nhiều mục (như bài trong 1 unit Duolingo). Owner 2026-11-18.
- Xong **hết** mục của Bước hiện tại mới mở Bước sau. Trong 1 Bước làm mục nào trước cũng được.
- Mục tiêu ngày: xong **1 mục** bất kỳ = đạt hôm nay (chuỗi ngày +1). Không phạt ngày không học, không có "bỏ lỡ".
- Nội dung mục lấy từ mẫu ngày của F6 (1 Bước = 1 ngày học của F6); tiến độ theo số mục đã xong, không theo lịch.

## Vào app

- `/`, sau đăng nhập, sau F1 "Lộ trình đã sẵn sàng" → `/ielts/plan`.
- Menu: "Lộ trình" là mục đầu tiên; thanh tab dưới (< 1024): tab đầu tiên.
- Dạng danh sách ở `/ielts/plan/week`, link "Xem dạng danh sách" ở cuối đường; đầu trang: "‹ Lộ trình".

## Bố cục (từ trên xuống)

1. **Thanh trên (dính):** band dự đoán → mục tiêu · Mốc m · Chặng c/tổng + thanh % · chuỗi ngày (lửa) · "Hôm nay: 1 mục là đạt" / "✓ Đạt hôm nay".
2. **Chặng đã qua:** 1 dòng gộp "Chặng 1–2 · 14 bước đã xong", bấm mở ra (mỗi chặng 1 nút ✓).
3. **Chặng hiện tại:** nhãn "Chặng c · tầng", rồi 7 nút Bước (6 bước học + "Kiểm tra chặng" nút to màu `amber`), nối bằng đường cong lượn (SVG). Tên nút: "Bước N"; dưới: "x/y mục" (hiện tại), "Đã xong", "y mục · phút" (khoá).
4. **Thẻ "Hôm nay đạt rồi"** (khi đã đạt và Bước hiện tại chưa xong): chuỗi ngày · số mục hôm nay · "Còn k mục để xong Bước N và mở bước sau" · nút "Làm tiếp" (mở thẻ bước).
5. **Chặng sau tới hết mốc hiện tại:** mỗi chặng 1 nút tròn khoá "Chặng N · tầng".
6. **Mốc:** cúp "Mốc m · Band x · Kiểm tra mốc sau chặng N". Sau đó 1 dòng "Còn K chặng · Mốc 2 → 4".
7. Link "Xem dạng danh sách".

- Mở trang → tự cuộn tới Bước hiện tại.
- 1 Chặng = 7 Bước (tương ứng 1 tuần F6). Mốc tính theo chặng (Mốc 1 = sau chặng 17).
- Người mới chưa làm F2: Bước 1 có thêm mục "Kiểm tra đầu vào" (gợi ý đầu tiên) + nút "Bỏ qua kiểm tra đầu vào".
- Vòng chia đoạn quanh nút: mỗi đoạn = 1 mục, đoạn xong màu `amber`. Không dùng emoji: lửa, cúp là icon.

## Trạng thái nút Bước

| Trạng thái | Khi nào | Hiển thị | Bấm |
| --- | --- | --- | --- |
| Đã xong | xong hết mục | màu `primary`, ✓ | mở thẻ bước (làm lại được) |
| Hiện tại | bước đầu tiên chưa xong hết | to hơn, vòng nhấp nháy, nhãn "Bắt đầu" (đã làm ≥ 1 mục: "Tiếp tục"), vòng đoạn x/y | mở thẻ bước |
| Khoá | sau bước hiện tại | xám, ổ khoá | rung + toast "Xong Bước N để mở · còn k mục" |
| Chặng sau | sau chặng hiện tại | nút 48 xám, "Chặng N · tầng" | rung + "Xong chặng N−1 để mở" |
| Cúp mốc | cuối mốc | nút 80 | toast "Kiểm tra mốc 1 mở sau chặng 17" |

## Thẻ bước (bấm nút Bước)

- Điện thoại: tấm dưới đáy; ≥ 768: hộp giữa màn rộng 440. Đóng: ✕, bấm nền, Esc (focus về nút).
- Đầu: "Chặng c · tầng" · "Bước N" (hoặc "Kiểm tra chặng").
- Thanh đoạn x/y + "x/y mục · xong hết để mở Bước N+1" (đã xong: "✓ Đã xong y/y mục").
- Bước hiện tại thêm dòng mục tiêu ngày: "Xong 1 mục bất kỳ là đạt hôm nay" / "✓ Hôm nay đã đạt · n ngày liên tiếp".
- Danh sách mục: icon kỹ năng · tên · phút · dạng đề/chi tiết · nút. Mục chưa xong đầu tiên: nhãn "Gợi ý" + nút chính "Bắt đầu"; mục chưa xong khác: "Bắt đầu" viền; mục xong: ✓ + "Làm lại".
- "Bắt đầu" → link sâu (bảng dưới) kèm `?from=road`.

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

- Mọi màn làm bài nhận `from=road`: nút thoát thành "‹ Lộ trình" (hiện chữ cả trên điện thoại), nút cuối "Về Lộ trình", cùng trỏ `/ielts/plan`. Thoát giữa chừng: không tính xong.
- Màn kết quả thêm: "Bước N · x/y mục" (xong bước: cúp + "Xong Bước N · mở Bước N+1"); mục đầu tiên trong ngày: "Đạt mục tiêu hôm nay · n ngày liên tiếp".
- Về tới đường: vòng đoạn của bước nảy lên. Toast: xong bước → "Xong Bước N · Đã mở Bước N+1" (nút mới phóng ra sau 1,1 giây); mục đầu trong ngày → "Đạt mục tiêu hôm nay"; khác → "Xong: {mục} · Bước N · x/y mục". `prefers-reduced-motion` → không hiệu ứng, vẫn có toast.

## API

- `GET /api/v1/ielts/road` → `{ header{ band, target, milestone, unit, units, streak, todayDone }, pastUnits, unit{ index, tier, steps[{ no, check, state, items[{ id, kind, skill, title, minutes, questionType, done, href }] }] }, futureUnits[{ index, tier }], milestones[{ m, band, unit, current }] }`.
- Bước hiện tại = bước đầu tiên chưa xong hết, tính từ `plan_items.status = done`; không dùng ngày. `todayDone` = số mục xong trong ngày (giờ VN) → chuỗi ngày.
- Bỏ cột `stars` và API skip (không cần nữa).

## Giao diện

- Đường rộng tối đa 480px, giữa màn. Máy tính ≥ 1024: cột phải 300 (sticky): thẻ Mốc (chặng c/tổng · còn n chặng · thanh · 4 mốc) · thẻ Band dự đoán (4 kỹ năng) · dòng "Chặng c · x/7 bước · lửa n". < 1024 không có cột phải. 390/768/1440 × sáng/tối, không cuộn ngang.
- Nhãn dưới nút: "Bước N" + "x/y mục"; nền `background` để không lẫn vào đường.
- Nút ≥ 60px (bước hiện tại 76px), vùng bấm ≥ 44px. Màu theo token `skill-*`, `primary`, `muted` ([design-system](../design-system.md)).
- Mỗi nút có `aria-label` "Bước 17: 5 mục · bước hiện tại, 2/5 mục, bấm để chọn mục".
- Chữ ở `lib/i18n-s5/plan.ts` (VI + EN).

## Không làm

- Mở bước sau khi chưa xong bước hiện tại (vẫn học tự do được qua các tab khác), sao, nhân vật/hoạt hình phức tạp, âm thanh.
