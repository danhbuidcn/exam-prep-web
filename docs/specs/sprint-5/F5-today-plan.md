# F5 — Kế hoạch hôm nay

Thuộc: [Sprint 5](index.md). Khối dùng chung ở Dashboard và `/ielts/plan`.

## Mục tiêu

- Hôm nay luôn có việc, vừa đủ số phút người học đặt.

## Logic

- **Ngân sách:** B = `minutes_per_day`. Lấy việc theo thứ tự ưu tiên ([F6](F6-weekly-plan.md)) tới khi đủ B; thừa → tuỳ chọn. Thiếu → thêm việc 20 phút của kỹ năng trọng tâm tới khi đủ B ± 10.
- **Luôn có việc:** không có bài cho 1 việc → thay lần lượt: cùng kỹ năng dạng khác → Ôn từ / Học 10 từ mới → Chính tả 15' → Shadowing 15'.
- **Tự đánh dấu xong:** xong 1 hoạt động → `completePlanItems(userId, kind, ref)` đánh dấu việc khớp hôm nay. Bấm thẻ không đổi trạng thái.
- **Bỏ lỡ:** việc bắt buộc của ngày trước trong tuần → "Làm bù" hôm nay, không phạt, không tính vào x/y; hết tuần → bỏ.
- **Chốt bài khi đến ngày:** ngày tới chỉ có loại việc + phút; lần mở đầu của ngày mới chọn bài cụ thể.
- **Tạm dừng:** `paused_until ≥ hôm nay` → "Đang tạm dừng tới {ngày}" + "Học lại"; không sinh việc, không nhắc.
- Xong mọi việc bắt buộc → thông báo "Xong kế hoạch hôm nay!" ([F9](F9-notifications.md)).

## Luồng

```mermaid
flowchart TD
  A(["Mở Dashboard"]) --> B["BẮT ĐẦU TỪ ĐÂY"] --> C["Bắt đầu"] --> D["Làm bài"] --> E["Việc tự xong"] --> F["Việc tiếp theo"]
```

## Mô tả

- Đầu khối: "TUẦN n · KẾ HOẠCH HẰNG NGÀY" · "Kế hoạch hôm nay" · vòng "x/y xong" · "+N tuỳ chọn". Ở `/ielts/plan` thêm "Trọng tâm {kỹ năng}".
- Việc chưa xong đầu tiên: nhóm **"BẮT ĐẦU TỪ ĐÂY"**, nút "Bắt đầu →".
- Thẻ việc (gọn): icon kỹ năng + tên bài · số phút · "≈Band x" · nút. Bấm "Chi tiết ▾" mới hiện: dạng đề, mastery "○○ Lần đầu trong 2 ở Band X" (W/S), "Dùng các cụm này:" 2–3 chip, "Tiếp theo: {việc sau}".
- Việc khác: "Ôn từ vựng — N từ đến hạn" · "Tìm lỗ hổng ngữ pháp" (Bắt đầu / Để sau — hiện lại sau 3 ngày) · "Nhật ký lỗi — ôn N câu sai" (khi ≥ 5 lỗi chưa ôn trong 7 ngày).
- **Khởi động trước** (2–5 phút, trước việc W/S): khi đã lưu ≥ 5 cụm từ cùng dạng đề.
- **Phần còn lại trong ngày (N):** việc tuỳ chọn + Làm bù, thu gọn được.
- Xong hết: vòng xanh "Xong kế hoạch hôm nay".
