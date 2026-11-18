# Màn hình — Sprint 5 · Đường học (F11)

Thuộc: [Sprint 5](../index.md). Mockup bấm được: `demo/index.html` (chọn thiết bị, sáng/tối, màn ở thanh trên cùng). Khung app copy từ demo S4; màn đường ở `demo/js/road.js`, `demo/css/road.css`.

Link mở thẳng 1 màn: `demo/index.html#/<route>?d=desktop|tablet|mobile`. Thêm `&t=dark` để xem màu tối.

Mô hình (owner 2026-11-18): đường = chuỗi Bước không gắn ngày; 1 Bước = nhiều mục; xong hết mục mới mở Bước sau; mỗi ngày xong 1 mục là đạt (chuỗi ngày). 7 Bước = 1 Chặng.

Vòng bấm đủ: nút Bước hiện tại → thẻ bước → Bắt đầu 1 mục → màn làm bài rút gọn → Nộp bài → Về Lộ trình → toast + hiệu ứng. Mục đã xong lưu trên máy theo kịch bản; "Đặt lại dữ liệu mẫu" xoá.

Ảnh: `screenshots/road-<tên>-<mobile|tablet|desktop>-<light|dark>.png` (17 tên × 3 cỡ × 2 màu = 102 ảnh). Chụp lại: `node tools/demo-shots.mjs docs/specs/sprint-5/design/demo docs/specs/sprint-5/design/screenshots road- <tên>=<link> …`.

| # | Màn | Link trong demo | Có gì | Ảnh |
| --- | --- | --- | --- | --- |
| 1 | Người mới | `#/ielts/plan?s=new` | Chặng 1; Bước 1 hiện tại (0/6 mục, có Kiểm tra đầu vào); Bước 2–7 khoá | `road-new-*` |
| 2 | Giữa chặng | `#/ielts/plan?s=mid` | Bước 15–16 xong; Bước 17 hiện tại "Tiếp tục" 2/5 mục (vòng 2 đoạn vàng); sau đó khoá; "Hôm nay: 1 mục là đạt" | `road-mid-*` |
| 3 | Đạt hôm nay | `#/ielts/plan?s=done` | Bước 17 3/5; thẻ "Hôm nay đạt rồi" · 7 ngày liên tiếp · "Còn 2 mục để xong Bước 17" · Làm tiếp; thanh trên "✓ Đạt hôm nay" | `road-done-*` |
| 4 | Vừa xong bước | `#/ielts/plan?s=stepdone&just=b17m4` | Bước 17 ✓ nảy lên; Bước 18 mở, phóng ra; toast "Xong Bước 17 · Đã mở Bước 18" | `road-stepdone-*` |
| 5 | Thẻ bước | `#/ielts/plan?s=mid&sheet=cur` | "Chặng 3 · Bước 17" · thanh 2/5 "xong hết để mở Bước 18" · "Xong 1 mục bất kỳ là đạt hôm nay" · 5 mục (2 ✓ Làm lại, Nghe "Gợi ý" Bắt đầu, 2 Bắt đầu) | `road-sheet-*` |
| 5b | Thẻ bước · đã đạt | `#/ielts/plan?s=done&sheet=cur` | Dòng "✓ Hôm nay đã đạt · 7 ngày liên tiếp" | `road-sheet-done-*` |
| 5c | Thẻ bước · người mới | `#/ielts/plan?s=new&sheet=cur` | Kiểm tra đầu vào "Gợi ý" + nút "Bỏ qua kiểm tra đầu vào" | `road-sheet-new-*` |
| 5d | Thẻ bước đã xong | `#/ielts/plan?s=mid&sheet=b16` | "✓ Đã xong 5/5 mục", mọi mục "Làm lại" | `road-sheet-past-*` |
| 6 | Bấm nút khoá | `#/ielts/plan?s=mid&tap=locked` | Rung + toast "Xong Bước 17 để mở · Còn 3 mục" | `road-locked-*` |
| 7 | Vừa xong 1 mục | `#/ielts/plan?s=mid&just=b17m2` | Vòng Bước 17 nảy lên (3/5); thẻ "Hôm nay đạt rồi" bật ra; toast "Đạt mục tiêu hôm nay" | `road-just-*` |
| 7b | Như 7 · giảm chuyển động | `…&rm=1` | Không hiệu ứng, vẫn có toast | `road-just-rm-*` |
| 8 | Chặng đã qua mở | `#/ielts/plan?s=mid&past=open` | Chặng 1, 2: nút ✓ "7/7 bước" | `road-past-open-*` |
| 9 | Chặng sau + cúp mốc | `#/ielts/plan?s=mid&focus=future` | Chặng 4…16 khoá; cúp "Mốc 1 · Band 5.0 · Kiểm tra mốc sau chặng 17"; Mốc 2–4 | `road-future-*` |
| — | Cả bản đồ | `#/ielts/plan?s=mid&full=1&shot=1` | Ảnh cả trang | `road-map-full-*` |
| 10 | Dạng danh sách | `#/ielts/plan/week?s=mid` | 7 ô bước của chặng (số bước, x/y, chấm màu mục) · Bước hiện tại + danh sách mục · 65 chặng, 4 tầng, 4 mốc | `road-week-*` |
| 11 | Màn làm bài từ đường | `#/ielts/listening/cam15-t3?parts=3&from=road&node=b17m2&s=mid` | "‹ Lộ trình" · Nghe · Câu 4/10 · Nộp bài | `road-take-*` |
| 11b | Kết quả → về đường | `…&step=result` | "Đúng 7/10 · 70%" · "Bước 17 · 3/5 mục" · "Đạt mục tiêu hôm nay · 7 ngày liên tiếp" · Về Lộ trình | `road-take-result-*` |

Máy tính ≥ 1024: cột phải dính 300 (thẻ Mốc 1 · Band dự đoán · "Chặng 3 · 2/7 bước · lửa"). Xem ảnh `*-desktop-*`.

## Tham số demo

| Tham số | Ý nghĩa |
| --- | --- |
| `s=new\|mid\|done\|stepdone` | Kịch bản (mặc định `mid`) |
| `sheet=cur\|b<số bước>` | Mở thẻ bước |
| `tap=locked` | Tự bấm nút khoá đầu tiên |
| `just=<id mục>` | Vừa xong mục đó (như quay về từ màn làm bài) |
| `rm=1` | Giả lập giảm chuyển động |
| `past=open` | Mở các chặng đã qua |
| `focus=top\|future` | Chỗ cuộn tới khi mở (mặc định: bước hiện tại) |
