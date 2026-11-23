# Sprint 2 — Đọc + Nghe + đề thi thử

Thuộc: [Spec tổng](../index.md) · S2. Làm sau S3, trước S5.

## Mục tiêu

- Làm đề IELTS Listening (40 câu, 4 Part) và Reading Academic / General (40 câu, 3 Passage): làm cả đề để có band, hoặc luyện từng phần.
- Chấm tự động, đổi ra band, xem lại từng câu có "Vì sao".
- Chế độ thi: L → R → W → S như thi thật.
- Nhật ký lỗi: gom câu sai, tự gán lý do.
- Máy tính band dùng chung cho các sprint sau.

## Quy tắc chung

- Mọi màn dạng danh sách dùng chung một thanh phân trang: xem [components.md](../design/components.md#phân-trang).
- Không chèn chữ giải thích thừa trên màn; hướng dẫn sử dụng làm sau khi xong mọi chức năng.

## Phạm vi

| Mã | Chức năng | Route | Chi tiết |
| --- | --- | --- | --- |
| F1 | Danh sách đề + lịch sử | `/ielts/mock-tests` | [F1](F1-mock-test-hub.md) |
| F2 | Làm bài Listening | `/ielts/listening/[id]` | [F2](F2-listening.md) |
| F3 | Làm bài Reading | `/ielts/reading/[id]` | [F3](F3-reading.md) |
| F4 | Chấm + đổi band | `lib/scoring` | [F4](F4-scoring.md) |
| F5 | Kết quả + xem lại | `/ielts/{skill}/[id]/result` | [F5](F5-result.md) |
| F6 | Chế độ thi | `/ielts/exam` | [F6](F6-exam-mode.md) |
| F7 | Nhật ký lỗi | `/ielts/error-log` | [F7](F7-error-log.md) |
| F8 | Máy tính band | `/ielts/tools` | [F8](F8-band-calculator.md) |

**Không làm ở S2:** Viết, Nói (S4) · kiểm tra đầu vào, kế hoạch "Để mai" (S5) · Gia sư AI (S6) · TOEIC (S7) · đề thật số lượng lớn (S8) · chia sẻ kết quả, bảng xếp hạng.

## Luồng tổng

### Làm đề

```mermaid
flowchart TD
  A(["Chọn đề"]) --> B{"Phạm vi"}
  B -->|"Cả đề"| C["Đếm ngược → Nộp"] --> D["Band + XP"] --> E["Xem lại"]
  B -->|"Luyện phần"| F["Đếm lên → Nộp"] --> G["x/N · không tính band"]
```

### Thoát giữa chừng

```mermaid
flowchart TD
  A(["Thoát giữa chừng"]) --> B["Đang làm dở"] --> C{"Chọn"}
  C --> D["Tiếp tục"]
  C --> E["Làm lại"]
```

### Sau khi nộp

```mermaid
flowchart TD
  A(["Câu sai"]) --> B["Nhật ký lỗi"] --> C["Đổi lý do"]
  B --> D["Lưu cặp từ vào ôn tập"]
```


## Thiết kế

- [Màn hình](design/screens.md) · [Thành phần dùng chung](../design/components.md) · mockup bấm được [demo chung](../design/demo/index.html) ([mục lục màn](../design/screens.md); demo cũ `design/demo` thay bởi `docs/specs/design/demo`, chưa xoá) · ảnh chụp trong `design/screenshots/`
- DB: [Cá nhân](../architecture/db-personal.md) · [Nội dung](../architecture/db-content.md)

## Xong khi (DoD)

- [ ] Bảng band ([F4](F4-scoring.md)): L 9 → 3.5 (sàn), 30 → 7.0, 40 → 9.0; R Academic 7 → 3.0 (sàn), 30 → 7.0; R General 30 → 6.0, 40 → 9.0; -1 và 41 → lỗi.
- [ ] Làm tròn: 6.25 → 6.5, 6.125 → 6.0, 6.875 → 7.0; Writing (6, 7) → 6.5; thiếu 1 kỹ năng → không có band tổng.
- [ ] Chấm câu: " Three " khớp "three"; quá giới hạn từ → sai; chọn 2 {B, D} = {D, B} → 2 điểm; trống → sai.
- [ ] CEFR: 7.0 → C1 "Tốt"; 4.5 → B1 "Hạn chế".
- [ ] Lý do tự gán: trống → Hết giờ; từ khoá chưa thuộc → Không biết từ; có cặp paraphrase → Không nhận ra paraphrase.
- [ ] Đã xem đáp án trong 24 giờ rồi làm cả đề → không có band, không có XP.
- [ ] User A không đọc `attempts` của B; user không ghi được `tests`; 2 lượt dở cùng đề cùng chế độ → lỗi.
- [ ] Bấm thử Listening, Reading, Kết quả, Chế độ thi L+R, Nhật ký lỗi, Máy tính band đúng như F1–F8.
- [ ] `npm test`, `npm run build` xanh.

- [ ] Release cuối sprint: làm theo [release.md](../../release.md) (`scripts/release.sh <version> <versionCode>`).
