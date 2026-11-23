# Sprint 7 — TOEIC

Thuộc: [Spec tổng](../index.md) · S7.

## Mục tiêu

- Đủ khu TOEIC: khảo sát, bài đánh giá đầu vào, dashboard, lộ trình, thống kê.
- Luyện Nghe & Đọc theo Part 1–7; thi thử 2 chế độ (Thi thật / Luyện tập); điểm /990 "ước lượng".
- Luyện và thi Nói & Viết (19 câu), AI chấm, điểm 0–200 "ước lượng".
- Khoá học; ngữ pháp, từ vựng, chính tả, shadowing, phát âm, gia sư dùng lại phần lõi S2–S6.
- Nội dung tự viết. Không dùng đề của ETS.

## Phạm vi

| Mã | Chức năng | Route | Chi tiết |
| --- | --- | --- | --- |
| F1 | Khảo sát + bài đánh giá | `/toeic/onboarding`, `/toeic/placement` | [F1](F1-onboarding.md) |
| F2 | Dashboard + Thống kê | `/toeic/dashboard`, `/toeic/progress` | [F2](F2-dashboard.md) |
| F3 | Lộ trình + kế hoạch hôm nay | `/toeic/plan` | [F3](F3-plan.md) |
| F4 | Danh sách đề + lịch sử | `/toeic/mock-tests` | [F4](F4-mock-tests.md) |
| F5 | Luyện Part 1–7 | `/toeic/parts` | [F5](F5-part-practice.md) |
| F6 | Chế độ thi Nghe & Đọc | `/toeic/mock-tests/exam`, `/toeic/exam/<id>` | [F6](F6-exam.md) |
| F7 | Kết quả /990 + xem lại | `/toeic/exam/<id>/result` | [F7](F7-result.md) |
| F8 | Viết (Q1–8) | `/toeic/writing` | [F8](F8-writing.md) |
| F9 | Nói (Q1–11) | `/toeic/speaking` | [F9](F9-speaking.md) |
| F10 | Khoá học | `/toeic/courses` | [F10](F10-courses.md) |
| F11 | Phần dùng chung S2–S6 | `/toeic/grammar`, `/vocab`, `/dictation`, `/shadowing`, `/pronunciation`, `/tutor` | [F11](F11-shared-modules.md) |

**Không làm ở S7:** thanh toán, cộng đồng, chia sẻ · đề ETS hay đề có bản quyền · bảng quy đổi điểm chính thức · JLPT, HSK · nạp đủ đề thật (S8).

## Luồng tổng

### Vào TOEIC

```mermaid
flowchart TD
  A(["Header: IELTS ⇄ TOEIC"]) --> B{"Đã khảo sát TOEIC?"}
  B -->|"Chưa"| C["Khảo sát 8 bước"] --> D["Bài đánh giá 25 câu · bỏ qua được"] --> E["Dashboard"]
  B -->|"Rồi"| E
```

### Mỗi ngày

```mermaid
flowchart TD
  A["Dashboard"] --> B["Kế hoạch hôm nay"] --> C["Luyện Part / thi thử / chính tả / ôn từ"]
```

### Thi thử Nghe & Đọc

```mermaid
flowchart TD
  A["Thi thật hoặc Luyện tập"] --> B["Kết quả /990"] --> C["Xem lại"]
  B --> D["Chính tả Part sai"]
  B --> E["Ôn từ câu sai"]
```

### Viết & Nói

```mermaid
flowchart TD
  A["Luyện dạng câu hoặc thi cả bài"] --> B["AI chấm"] --> C["Điểm từng câu + 0–200"]
```


## Thiết kế

- [Quy đổi điểm](../design/toeic-scoring.md)
- DB: [Cá nhân](../architecture/db-personal.md) · [Nội dung](../architecture/db-content.md)

## Xong khi (DoD)

- [ ] Quy đổi: 0/100 → 5 · 3/100 → 20 · 50/100 → 250 · 100/100 → 495; 250 + 300 = 550; Viết 14/28 → 100.
- [ ] Lộ trình: 2026-10-31 → thi 2026-11-30 = 6 tuần, → 2027-01-29 = 14 tuần, không ngày thi = 8; 449 → Nền tảng, 450 → Vững, 650 → Nâng cao, 800 → Đỉnh; mục tiêu 750 từ 10 → cần 740–1110 giờ.
- [ ] Điểm dự đoán = trung bình 3 lượt thi gần nhất; lượt ôn lại không tính.
- [ ] User A không đọc `toeic_profiles` của B; `user_settings.minutes_per_day` = 5 → lỗi; bài nộp có cả 2 khoá đề → lỗi.
- [ ] Bấm thử: khảo sát → bài đánh giá → dashboard có điểm; luyện Part 3; thi thật Nghe → tự sang Đọc khi hết giờ, tải lại không mất giờ; thi chỉ Nghe → không có tổng /990.
- [ ] Viết: AI trả 4 cho câu thang 3 → lưu 3. Nói: im lặng → không tạo job.
- [ ] Mọi trang `/toeic/…` mở được với dữ liệu TOEIC.
- [ ] `npm test`, `npm run build` xanh.

- [ ] Release cuối sprint: làm theo [release.md](../../release.md) (`scripts/release.sh <version> <versionCode>`).
