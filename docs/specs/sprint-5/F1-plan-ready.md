# F1 — Lộ trình đã sẵn sàng

Thuộc: [Sprint 5](index.md). Route: `/ielts/onboarding/ready`.

## Mục tiêu

- Ngay sau khảo sát S1: cho người học thấy hành trình tới band mục tiêu.

## Logic

- Hiện 1 lần sau bước 10 của [khảo sát S1](../sprint-1/F7-onboarding-survey.md). Sau đó `/onboarding` chuyển tới đây.
- Vào màn → tạo sẵn tuần 1 (`ensurePlan()`, [F6](F6-weekly-plan.md)).
- Nhãn khả thi = giờ có / giờ cần tối thiểu (S1 F7 bước 9):

| Tỉ lệ | Nhãn |
| --- | --- |
| ≥ 1 | Khả thi |
| 0.5 – < 1 | Tham vọng |
| < 0.5 | Rất tham vọng |

- Không có ngày thi → tính tới cuối tuần 65.

## Luồng

```mermaid
flowchart TD
  A(["Xong khảo sát"]) --> B["Màn Lộ trình sẵn sàng"] --> C{"Chọn"}
  C -->|Tìm band khởi đầu · ~10 phút| D["F2"]
  C -->|Bỏ qua| E["Dashboard"]
```

## Mô tả

- Tiêu đề: "Lộ trình lên Band {mục tiêu} của {tên} đã sẵn sàng!"
- **Hành trình:** đường cong từ "Hiện tại" tới band mục tiêu, 4 chấm mốc, nhãn khả thi. "Cần ~A–B giờ · có C giờ với X phút/ngày". Chú thích: "Đây là hành trình, không phải dự đoán. Band cập nhật theo bài được chấm."
- **Các tuần của bạn:** 8 thẻ tuần đầu + "+N tuần" (tầng + kỹ năng trọng tâm). "Mỗi ngày: Ôn từ · Nói · …".
