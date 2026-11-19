# Màn hình — Sprint 5 · Đường học (F11)

> **Mockup hiện hành:** [demo chung](../../design/demo/index.html) (cả project IELTS) · mục lục mọi màn: [design/screens.md](../../design/screens.md) · tài liệu màn của phân hệ: [design/screens/s5-plan-stats.md](../../design/screens/s5-plan-stats.md).
> Thư mục `demo/` và `screenshots/` cũ của sprint này **thay bởi `docs/specs/design/demo`**; giữ làm tham khảo, chưa xoá (chờ owner duyệt).

Thuộc: [Sprint 5](../index.md). Mockup bấm được: `demo/index.html` (chọn thiết bị, sáng/tối, màn ở thanh trên cùng). Khung app copy từ demo S4; màn đường ở `demo/js/road.js`, `demo/css/road.css`.

Link mở thẳng 1 màn: `demo/index.html#/<route>?d=desktop|tablet|mobile`. Thêm `&t=dark` để xem màu tối.

Mô hình (owner 2026-11-18, tham khảo Duolingo trên tablet): dải chặng dính có ‹ › và danh sách chặng; chỉ hiện 10 bước của chặng đang chọn (mặc định chặng hiện tại); mỗi bước = việc 1 ngày; nút tròn 3D xếp lượn; < 1024 chi tiết bước hiện ngay dưới nút, ≥ 1024 ở cột phải. Bước không gắn ngày; 1 Bước = nhiều mục; xong hết mục mới mở Bước sau; mỗi ngày xong 1 mục là đạt (chuỗi ngày). 1 Chặng = 1 chủ đề = 10 Bước (8 bước học + Ôn tập chặng + Kiểm tra chặng), mỗi bước 3–4 mục — theo cấu trúc Duolingo (Mốc ≈ Section, Chặng ≈ Unit, Bước ≈ level, Mục ≈ lesson).

Vòng bấm đủ: nút Bước hiện tại → thẻ bước → Bắt đầu 1 mục → màn làm bài thật của phân hệ (S2 Đọc/Nghe, S3 Ngữ pháp/Chính tả/Từ vựng, S5 Kiểm tra đầu vào; thoát hoặc xong tự quay về đường) → Về Lộ trình → toast + hiệu ứng. Mục đã xong lưu trên máy theo kịch bản; "Đặt lại dữ liệu mẫu" xoá.

Ảnh: `screenshots/road-<tên>-<mobile|tablet|desktop>-<light|dark>.png` (18 tên × 3 cỡ × 2 màu = 108 ảnh). Chụp lại: `node tools/demo-shots.mjs docs/specs/sprint-5/design/demo docs/specs/sprint-5/design/screenshots road- <tên>=<link> …`.

| # | Màn | Link trong demo | Có gì | Ảnh |
| --- | --- | --- | --- | --- |
| 1 | Người mới | `#/ielts/plan?s=new` | Chặng 1 "Bản thân & gia đình"; Bước 1 hiện tại (0/5 mục, có Kiểm tra đầu vào); Bước 2–8, Ôn tập chặng, Kiểm tra chặng khoá | `road-new-*` |
| 2 | Giữa chặng | `#/ielts/plan?s=mid` | Chặng 3 "Giáo dục" (dải màu); Bước 21–23 xong; Bước 24 hiện tại "Tiếp tục" 2/4 mục; sau đó khoá; "Hôm nay: 1 mục là đạt" | `road-mid-*` |
| 3 | Đạt hôm nay | `#/ielts/plan?s=done` | Bước 24 3/4 "Tiếp tục"; thanh trên "✓ Đạt hôm nay" · 7 ngày; cột phải "Hôm nay đã đạt · 1 mục" | `road-done-*` |
| 4 | Vừa xong bước | `#/ielts/plan?s=stepdone&just=b24m3` | Bước 24 ✓; Bước 25 mở; toast "Xong Bước 24 · Đã mở Bước 25" | `road-stepdone-*` |
| 5 | Chi tiết bước | `#/ielts/plan?s=mid&sheet=cur` | "Chặng 3 · Giáo dục · Bước 24" · thanh 2/4 "xong hết để mở Bước 25" · "Xong 1 mục bất kỳ là đạt hôm nay" (chỉ ô dưới nút; máy tính đã có ở thẻ Hôm nay) · 4 mục (2 ✓ Làm lại, Nghe "Gợi ý" Bắt đầu, Ngữ pháp) | `road-sheet-*` |
| 5b | Chi tiết bước · đã đạt | `#/ielts/plan?s=done&sheet=cur` | Dòng "✓ Hôm nay đã đạt · 7 ngày liên tiếp" | `road-sheet-done-*` |
| 5c | Chi tiết bước · người mới | `#/ielts/plan?s=new&sheet=cur` | Kiểm tra đầu vào "Gợi ý" + nút "Bỏ qua kiểm tra đầu vào" | `road-sheet-new-*` |
| 5d | Chi tiết bước đã xong | `#/ielts/plan?s=mid&sheet=b23` | Bước 23: "✓ Đã xong 3/3 mục", mọi mục "Làm lại" | `road-sheet-past-*` |
| 6 | Bấm nút khoá | `#/ielts/plan?s=mid&tap=locked` | Rung + toast "Xong Bước 24 để mở · Còn 2 mục" | `road-locked-*` |
| 7 | Vừa xong 1 mục | `#/ielts/plan?s=mid&just=b24m2` | Vòng Bước 24 nảy lên (3/4); toast "Đạt mục tiêu hôm nay · 7 ngày liên tiếp · còn 1 mục để xong Bước 24" | `road-just-*` |
| 7b | Như 7 · giảm chuyển động | `…&rm=1` | Không hiệu ứng, vẫn có toast | `road-just-rm-*` |
| 8 | Danh sách chặng | `#/ielts/plan?s=mid&picker=1&focus=top` | Mở dưới dải: nhóm Mốc 1–4, mỗi chặng chủ đề · tầng · x/10; chặng đang chọn tô nền | `road-picker-*` |
| 8b | Chặng đã qua | `#/ielts/plan?s=mid&unit=2` | Chặng 2 "Thói quen hằng ngày" màu Tiền IELTS (xanh dương), 10 nút ✓ | `road-unit-past-*` |
| 9 | Xem trước chặng sau | `#/ielts/plan?s=mid&unit=4&focus=top` | Chặng 4 "Sức khoẻ", dải xám "Chưa mở", 10 nút khoá | `road-unit-future-*` |
| — | Cả bản đồ | `#/ielts/plan?s=mid&full=1&shot=1` | Ảnh cả trang | `road-map-full-*` |
| 10 | Dạng danh sách | `#/ielts/plan/week?s=mid` | 10 ô bước của chặng (số bước, x/y, chấm màu mục) · Bước hiện tại + danh sách mục · 46 chặng, 4 tầng, 4 mốc | `road-week-*` |
| 11 | Màn làm bài từ đường | `#/ielts/listening/cam15-t3?parts=3&from=road&node=b24m2&s=mid` | "‹ Lộ trình" · Nghe · Câu 4/10 · Nộp bài | `road-take-*` |
| 11b | Kết quả → về đường | `…&step=result` | "Đúng 7/10 · 70%" · "Bước 24 · 3/4 mục" · "Đạt hôm nay · 7 ngày liên tiếp" · Về Lộ trình | `road-take-result-*` |

Máy tính ≥ 1024: cột phải dính 360: Bước đang xem (thay pop-up) · Hôm nay (chuỗi ngày, 7 chấm) · Mục tiêu (band 2×2 + Mốc 1). Dải chặng rộng 90%. Xem ảnh `*-desktop-*`.

## Tham số demo

| Tham số | Ý nghĩa |
| --- | --- |
| `s=new\|mid\|done\|stepdone` | Kịch bản (mặc định `mid`) |
| `sheet=cur\|b<số bước>` | Mở chi tiết bước |
| `tap=locked` | Tự bấm nút khoá đầu tiên |
| `just=<id mục>` | Vừa xong mục đó (như quay về từ màn làm bài) |
| `rm=1` | Giả lập giảm chuyển động |
| `unit=<số>` | Chặng đang xem (mặc định: chặng hiện tại) |
| `picker=1` | Mở danh sách chặng |
| `focus=top\|future` | Chỗ cuộn tới khi mở (mặc định: bước hiện tại) |
