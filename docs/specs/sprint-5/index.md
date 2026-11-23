# Sprint 5 — Đầu vào, Dashboard, Lộ trình, Thống kê

Thuộc: [Spec tổng](../index.md) · S5.

## Mục tiêu

- Có band khởi đầu: kiểm tra Đọc + Nghe tự đổi độ khó (~10 phút), Viết + Nói chấm AI.
- Mở web là biết hôm nay học gì: Kế hoạch hôm nay luôn có việc, vừa đủ phút/ngày.
- Lộ trình tuần và 4 mốc trong 15 tháng, sinh bằng luật (không AI).
- Mastery Viết/Nói, nhắc học, Thống kê.

## Phạm vi

| Mã | Chức năng | Route | Chi tiết |
| --- | --- | --- | --- |
| F1 | Lộ trình đã sẵn sàng | `/ielts/onboarding/ready` | [F1](F1-plan-ready.md) |
| F2 | Kiểm tra đầu vào Đọc + Nghe | `/ielts/diagnostic` | [F2](F2-diagnostic-rl.md) |
| F3 | Kiểm tra đầu vào Viết + Nói | `/ielts/diagnostic/sw` | [F3](F3-diagnostic-sw.md) |
| F4 | Band dự đoán | `lib/plan/band.ts` | [F4](F4-predicted-band.md) |
| F5 | Kế hoạch hôm nay | Dashboard + Lộ trình | [F5](F5-today-plan.md) |
| F6 | Lộ trình tuần + mốc | `/ielts/plan/week` | [F6](F6-weekly-plan.md) |
| F7 | Mastery | Thống kê | [F7](F7-mastery.md) |
| F8 | Dashboard | `/ielts/dashboard` | [F8](F8-dashboard.md) |
| F9 | Thông báo + nhắc học | chuông header, `/notifications` | [F9](F9-notifications.md) |
| F10 | Thống kê | `/ielts/stats` | [F10](F10-stats.md) |
| F11 | Đường học (bản đồ màn chơi) | `/ielts/plan` | [F11](F11-road.md) |

- Logic ở `lib/plan/` (`band`, `tier`, `milestones`, `weekTemplate`, `generateWeek`, `pickContent`, `mastery`, `adaptive`), mỗi hàm có test.

**Không làm ở S5:** TOEIC (S7) · bảng xếp hạng, chia sẻ, email, Google Calendar, máy chủ đẩy thông báo · AI chọn việc.

## Luồng tổng

### Sau khảo sát

```mermaid
flowchart TD
  A(["Xong khảo sát S1"]) --> B["Lộ trình đã sẵn sàng"] --> C{"Chọn"}
  C -->|"Tìm band khởi đầu"| D["Đọc 3 phần → Nghe 3 phần"] --> E["Kết quả"] --> F["Cập nhật lộ trình"] --> G["Dashboard"]
  C -->|"Bỏ qua"| H["Band = band tự khai hoặc 3.0"] --> G
```

### Hoàn thiện 4 kỹ năng

```mermaid
flowchart TD
  A["Viết Task 2"] --> B["Nói P1–3"] --> C["Kết quả"]
```

### Mỗi ngày

```mermaid
flowchart TD
  A["Dashboard"] --> B["Kế hoạch hôm nay"] --> C["Bắt đầu → làm bài"] --> D["Việc tự đánh dấu xong"]
```

### Cuối mốc (Chủ nhật)

```mermaid
flowchart TD
  A["Đề đủ 4 kỹ năng"] --> B{"Kết quả"}
  B -->|"Đạt"| C["Mốc sau"]
  B -->|"Chưa đạt"| D["+4 tuần"]
```


## Thiết kế

- Mockup: [demo chung](../design/demo/index.html) (mở bằng trình duyệt) · [mục lục màn](../design/screens.md) · tài liệu màn [s5-plan-stats](../design/screens/s5-plan-stats.md)
- DB: [Cá nhân](../architecture/db-personal.md) · [Nội dung](../architecture/db-content.md)

## Bạn chuẩn bị

1. Chrome cho phép thông báo cho web.
2. Đã nạp dữ liệu S2 (đề R/L), S3 (từ vựng, ngữ pháp).

## Xong khi (DoD)

- [ ] Thích ứng: bắt đầu Vừa; đúng 70% → lên; 40% → xuống; R 6.5 + L 5.0 → tổng 6.0.
- [ ] Band dự đoán: không dữ liệu → 3.0; bài đầu vào không vào trung bình 5 bài.
- [ ] Tầng: 3.0 → Tiền IELTS · 3.5 → Nền tảng · 4.5 → Định dạng · 6.0 → Chính xác.
- [ ] Mốc: không ngày thi → tuần cuối 17/39/52/65; kéo dài mốc 1 → 21/43/56/69; ngày thi sau 30 tuần → chia 4:5:3:3.
- [ ] Sinh tuần: 120 phút → việc bắt buộc T2–T7 96–120 phút; 60 phút → thừa sang tuỳ chọn; 5 ngày/tuần → T7, T5 trống; ngày nào cũng có việc kể cả kho đề rỗng.
- [ ] Chọn bài: dạng 40% đúng trước dạng 80%; dạng < 5 câu bỏ qua; bài làm trong 30 ngày không chọn lại.
- [ ] Mastery: W 5.0 → vòng 5.5; 2 bài Opinion 5.5 → thành thạo.
- [ ] Việc hôm qua chưa xong → "Làm bù" hôm nay; sang tuần mới → bỏ.
- [ ] Bấm thử đủ F1–F10; nhắc học hiện thông báo trình duyệt, không lặp trong ngày.
- [ ] `npm test`, `npm run build` xanh.

- [ ] Release cuối sprint: làm theo [release.md](../../release.md) (`scripts/release.sh <version> <versionCode>`).
