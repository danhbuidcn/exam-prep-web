# Màn hình — Sprint 5 · Đường học (F11)

Thuộc: [Sprint 5](../index.md). Mockup bấm được: `demo/index.html` (chọn thiết bị, sáng/tối, màn ở thanh trên cùng). Khung app copy từ demo S4; màn đường ở `demo/js/road.js`, `demo/css/road.css`.

Link mở thẳng 1 màn: `demo/index.html#/<route>?d=desktop|tablet|mobile`. Thêm `&t=dark` để xem màu tối.

Vòng bấm đủ: nút sáng → thẻ việc → Bắt đầu → màn làm bài rút gọn → Nộp bài → Về Lộ trình → đường chạy hiệu ứng vừa xong (màn 7). Việc đã bấm (xong, bỏ qua) lưu trên máy theo kịch bản; "Đặt lại dữ liệu mẫu" xoá.

Ảnh: `screenshots/road-<tên>-<mobile|tablet|desktop>-<light|dark>.png` (15 tên × 3 cỡ × 2 màu = 90 ảnh). Chụp lại: `node tools/demo-shots.mjs docs/specs/sprint-5/design/demo docs/specs/sprint-5/design/screenshots road- <tên>=<link> …`.

| # | Màn | Link trong demo | Có gì | Ảnh | Chức năng |
| --- | --- | --- | --- | --- | --- |
| 1 | Người mới | `#/ielts/plan?s=new` | Tuần 1, chưa có band ("— → 7.0"); nút sáng đầu tiên = Kiểm tra đầu vào (10 phút) + link "Bỏ qua"; mọi việc sau khoá; "Hôm nay 0/6" | `road-new-*` | [F11](../F11-road.md) |
| 2 | Giữa ngày | `#/ielts/plan?s=mid` | Thanh trên dính: band 5.0 → 7.0 · Mốc 1 · Tuần 3/17 + thanh · lửa 6 · Hôm nay 2/5. Hôm nay: 2 nút xong (✓ + sao), nút sáng Nghe (to, vòng nhấp nháy, "BẮT ĐẦU"), còn lại khoá; ngày mai khoá | `road-mid-*` | [F11](../F11-road.md) |
| 3 | Xong hết hôm nay | `#/ielts/plan?s=done` | Thẻ "Hôm nay xong rồi": sao hôm nay · chuỗi ngày · "T5 19/11: 5 bài · 90 phút" · nút "Học thêm" (→ danh sách); thanh trên "✓ Hôm nay 5/5"; ngày mai vẫn khoá | `road-done-*` | [F11](../F11-road.md) |
| 4 | Có ngày bỏ lỡ | `#/ielts/plan?s=missed&focus=missed` | T3 "2/5" màu cam; 2 nút viền đứt cam, nhãn "Bù", "Bù · 30 phút"; 1 nút bỏ qua (xám, dấu –, chữ gạch); nút sáng hôm nay không bị chặn | `road-missed-*` | [F11](../F11-road.md) |
| 5 | Thẻ việc · nút sáng | `#/ielts/plan?s=mid&sheet=lit` | "Bài 3/5 hôm nay" · Nghe · Section 3 · chip Nghe / 30 phút / Dạng đề: Matching · Bắt đầu · Bỏ qua bài này. Điện thoại: tấm dưới đáy; ≥ 768: hộp giữa 440 | `road-sheet-*` | [F11](../F11-road.md) |
| 5b | Thẻ việc · nút Bù | `#/ielts/plan?s=missed&sheet=d1n2` | "T3 17/11 · bài 3/5" · dòng cam "Việc của T3 17/11 — làm bù lúc nào cũng được, không bị phạt." · chỉ có Bắt đầu | `road-sheet-missed-*` | [F11](../F11-road.md) |
| 6 | Bấm nút khoá | `#/ielts/plan?s=mid&tap=locked` | Nút rung nhẹ + toast "Xong bài trước để mở" (nút ngày tới: "Mở vào T5 19/11"; nút tuần sau: "Mở vào Tuần N") | `road-locked-*` | [F11](../F11-road.md) |
| 7 | Vừa xong | `#/ielts/plan?s=mid&just=d2n2` | Nút vừa xong nảy lên + ✓, 3 sao hiện lần lượt, "+2 ★" bay lên; nút sáng mới (Ngữ pháp) phóng ra sau 1,1 giây; toast "Xong: Nghe · Section 3 · 2 sao · tiếp theo: Ngữ pháp" | `road-just-*` | [F11](../F11-road.md) |
| 7b | Vừa xong · giảm chuyển động | `#/ielts/plan?s=mid&just=d2n2&rm=1` | Như 7 nhưng không hiệu ứng (giả lập `prefers-reduced-motion`; máy bật giảm chuyển động cũng ra như vậy); vẫn có toast | `road-just-rm-*` | [F11](../F11-road.md) |
| 8 | Máy tính 1440 · cột phải | `#/ielts/plan?s=mid&d=desktop` | Đường giữa (≤ 480) + cột phải dính 300: thẻ Mốc 1 (Tuần 3/17 · còn 14 tuần · thanh · Kiểm tra mốc CN 28/02/2027 · 4 mốc) · thẻ Band dự đoán (4 kỹ năng màu kỹ năng) · dòng "Tuần 3 · 12/27 bài · ★ 35". < 1024: không có cột phải | `road-mid-desktop-*` | [F11](../F11-road.md) |
| 9 | Tuần đã qua · gộp / mở | `#/ielts/plan?s=mid` · `&past=open` | Dòng gộp "Tuần 1–2 · 52/55 bài · ★ 148" ▾; mở ra: mỗi tuần 1 nút xong (✓, ★ tổng, "25/27 bài") trên đường | `road-past-open-*` | [F11](../F11-road.md) |
| 9b | Tuần sau + cúp mốc | `#/ielts/plan?s=mid&focus=future` | CN: Kiểm tra tuần (nút to màu amber); T7 "Nghỉ"; Tuần 4…16 nút khoá "Tuần N · tầng"; cúp "Mốc 1 · Band 5.0 · Tuần 17 · CN 28/02/2027"; 3 cúp nhỏ Mốc 2–4 + "Còn 48 tuần · Mốc 2 → 4"; nút "Xem dạng danh sách" | `road-future-*` | [F11](../F11-road.md) |
| — | Cả bản đồ | `#/ielts/plan?s=mid&full=1&shot=1` | Ảnh cả trang từ trên xuống dưới (để nhìn tổng thể) | `road-map-full-*` | [F11](../F11-road.md) |
| 10 | Dạng danh sách | `#/ielts/plan/week?s=mid` | "‹ Lộ trình" về đường · banner "63 tuần để đạt Band 7.0" · Tuần này 7 ô (chấm màu việc) · Kế hoạch hôm nay (việc xong có sao, nút Bắt đầu / Mở) · 65 tuần của bạn (4 tầng, 4 mốc + ngày) | `road-week-*` | [F6](../F6-weekly-plan.md), [F11](../F11-road.md) |
| 11 | Màn làm bài từ đường | `#/ielts/listening/cam15-t3?parts=3&from=road&node=d2n2&s=mid` | Thanh trên: "‹ Lộ trình" (hiện chữ cả trên điện thoại) · Nghe · Câu 4/10 · 24:13 · Nộp bài; thanh tiến độ | `road-take-*` | [F11](../F11-road.md) |
| 11b | Kết quả → về đường | `…&step=result` | Sao theo % đúng (70% → 2 sao) · "Đúng 7/10 · 70%" · nút chính "Về Lộ trình" (→ màn 7) | `road-take-result-*` | [F11](../F11-road.md) |

## Tham số demo

| Tham số | Ý nghĩa |
| --- | --- |
| `s=new\|mid\|done\|missed` | Kịch bản dữ liệu (mặc định `mid`) |
| `sheet=lit\|<id nút>` | Mở thẻ việc |
| `tap=locked` | Tự bấm nút khoá đầu tiên |
| `just=<id nút>` | Vừa xong nút đó (như quay về từ màn làm bài) |
| `rm=1` | Giả lập giảm chuyển động |
| `past=open` | Mở các tuần đã qua |
| `focus=top\|future\|missed` | Chỗ cuộn tới khi mở (mặc định: nút sáng, không có thì thẻ "xong rồi") |
