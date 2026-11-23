# F1 — Khảo sát TOEIC + bài đánh giá

Thuộc: [Sprint 7](index.md). Route: `/toeic/onboarding`, `/toeic/placement`.

## Mục tiêu

- Lần đầu sang TOEIC: đặt mục tiêu, lịch học, đo điểm khởi đầu.

## Logic

- Hiện khi `toeic_profiles.onboarded_at` null. Khảo sát IELTS (S1) không đổi.
- Chọn xong không tự sang bước; "Tiếp tục" mờ tới khi chọn.

| Bước | Nội dung | Mặc định |
| --- | --- | --- |
| 1 | Mục đích: Xin việc · Chuẩn đầu ra · Thăng chức · Du học · Tự nâng trình | — |
| 2 | Phạm vi: Nghe & Đọc · Nói & Viết · Cả hai | Nghe & Đọc |
| 3 | Trình độ: Mới bắt đầu (< 400) · Trung bình (400–700) · Khá–Giỏi (> 700) · Không chắc; ô "Điểm TOEIC gần đây" (10–990) | — |
| 4 | Mục tiêu: 450+ · 600+ · 750+ · 900+ hoặc nhập 450–990 | 600+ |
| 5 | Ngày thi (hiện "Còn N ngày") · "Chưa đăng ký thi" (lộ trình khối 8 tuần) | hôm nay + 30 ngày |
| 6 | Nhịp học: hiện sẵn phút/ngày, ngày/tuần đang dùng chung IELTS + TOEIC (`user_settings`, hỏi ở khảo sát S1, 15–240 phút · 3–7 ngày); bấm để đổi. "Trả lời N câu là đạt mục tiêu ngày" | giá trị trong Cài đặt |
| 7 | Tóm tắt: số tuần, chặng, cảnh báo khả thi ([F3](F3-plan.md)) | — |
| 8 | Làm bài 15 phút · Làm đề full · Bỏ qua, vào trang chủ | — |

- Lưu vào `toeic_profiles`, đặt `onboarded_at`. Đổi nhịp học ở bước 6 → ghi vào `user_settings` (đổi luôn cho IELTS).
- Lỗi: "Ngày thi phải ở tương lai" · "Điểm mục tiêu từ 450 đến 990".
- Cài đặt → Mục tiêu (khi đang ở TOEIC): sửa các trường trên + "Làm lại bài đánh giá". Lưu → lộ trình tính lại.

**Bài đánh giá:** 25 câu, gợi ý 15 phút, đồng hồ đếm lên, không hiện đúng/sai, nghe lại tuỳ ý.

| Phần | Câu |
| --- | --- |
| Nghe 12 | P1 2 · P2 4 · P3 3 · P4 3 |
| Đọc 13 | P5 6 · P6 4 · P7 3 |

- Điểm: Nghe = `toeicSectionScore(đúng, 12)`, Đọc = `toeicSectionScore(đúng, 13)` ([scoring.md](../design/toeic-scoring.md)).
- Lưu lượt `diagnostic`. Bỏ giữa chừng → không lưu, lần sau làm lại.

## Luồng

```mermaid
flowchart TD
  A(["Sang TOEIC lần đầu"]) --> B["8 bước"] --> C["Làm bài 15 phút"] --> D["Kết quả"] --> E["Cập nhật lộ trình"] --> F["Dashboard"]
```

## Mô tả

- Thanh tiến độ trên cùng, "Tiếp tục" ở đáy, ← quay lại.
- Kết quả: Nghe, Đọc, tổng ("ước lượng"), % đúng theo Part, **Cập nhật lộ trình**.
