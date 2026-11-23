# Màn hình — S5 · Đường học (F11)

Code: [road.js](../demo/js/screens/road.js) · [road.css](../demo/css/road.css). Spec: [F11](../../sprint-5/F11-road.md). Mở: `docs/specs/design/demo/index.html#/ielts/plan`. Ảnh: `screenshots/road-*` (các kịch bản) và `screenshots/flow-road-*` (luồng thật).

## Hai chế độ

| Chế độ | URL | Dữ liệu |
| --- | --- | --- |
| **live** (mặc định) | `#/ielts/plan` | Chặng bắt đầu từ khảo sát; mục xong = `A.engine.progress.isDone('road', <id>)`; chuỗi, "đạt hôm nay" từ engine |
| Kịch bản | `?s=new\|mid\|done\|stepdone\|f9\|ms\|msf\|rev\|m2\|fmt` | Trạng thái dựng sẵn để chụp ảnh; không ghi vào engine |

## Vòng học thật (live)

1. Bấm nút sáng → thẻ Bước → "Bắt đầu" ở 1 mục → vào bài (`?from=road&node=<id>`).
2. Bài xong bấm "Về Lộ trình" (`r:finish`): ghi `progress.done('road', id)`, về đường với `just=<id>` (toast, tick).
3. Xong hết mục của Bước → Bước sau sáng; xong 1 mục bất kỳ → "Đạt hôm nay", chuỗi +1.
4. Nút "Sang ngày mai" (thanh công cụ): vòng hôm nay về 0; từ tới hạn ôn xuất hiện ở Từ vựng.

Mục nào có bài thật thì mở bài thật: `vocab_new`, `vocab_review` (Từ vựng) · `grammar`, `grammar_check` (Ngữ pháp), đăng ký qua `EP.real[<kind>]`. Mục còn lại dùng màn làm bài rút gọn; XP của mục = phút ÷ 2 (tối thiểu 5), mục có bài thật không cộng thêm (bài tự cộng).

Luồng kiểm: [demo-flow-road.mjs](../../../../tools/demo-flow-road.mjs).
