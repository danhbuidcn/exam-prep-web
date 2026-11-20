# Sprint 4 — Viết + Nói + chấm AI + Impromptu

Thuộc: [Spec tổng](../index.md) · S4.

## Mục tiêu

- Viết IELTS Task 1 (biểu đồ, thư GT) và Task 2: đồng hồ, đếm từ, tự lưu.
- Ghi âm Nói Part 1–3, nhận giọng bằng whisper; không chấm khi im lặng hoặc < 5 từ.
- AI chấm theo 4 tiêu chí IELTS; người học tự sửa từng câu.
- Impromptu: quay chủ đề ngẫu nhiên, nói ngay.
- Trang Nhận xét: mọi bài đã chấm; lỗi lặp gom lại.

## Phạm vi

| Mã | Chức năng | Route | Chi tiết |
| --- | --- | --- | --- |
| F1 | Chọn đề Viết/Nói | `/ielts/mock-tests` (tab Writing, Speaking) | [F1](F1-pick-prompt.md) |
| F2 | Màn Viết | `/ielts/writing/[id]?task=1\|2` | [F2](F2-writing.md) |
| F3 | Chấm Viết + kết quả | `/ielts/feedback/writing/[id]` | [F3](F3-writing-result.md) |
| F4 | Màn Nói | `/ielts/speaking/[id]?parts=1,2,3` | [F4](F4-speaking.md) |
| F5 | Nhận giọng + chấm Nói + kết quả | `/ielts/feedback/speaking/[id]` | [F5](F5-speaking-result.md) |
| F6 | Nâng cấp cách diễn đạt | Cuối trang kết quả | [F6](F6-rewrite.md) |
| F7 | Impromptu | `/ielts/impromptu` | [F7](F7-impromptu.md) |
| F8 | Danh sách Nhận xét + lỗi lặp | `/ielts/feedback` | [F8](F8-feedback-list.md) |
| F9 | Viết ngắn: Viết câu, Viết đoạn + AI nhận xét từng câu (tầng Nền tảng) | `/ielts/writing/short?mode=sentence\|paragraph` | [F9](F9-short-writing.md) |

- Màn Viết và Nói dùng lại trong Chế độ thi (S2) và kiểm tra đầu vào (S5).

**Không làm ở S4:** Gia sư AI, bài học, công cụ chấm bài dán vào, bài mẫu (S6) · TOEIC Nói & Viết (S7) · chấm 42 âm (S6) · nói chuyện thời gian thực · nội dung lớn (S8).

## Luồng tổng

### Chọn đề

```mermaid
flowchart TD
  A(["Đề thi thử"]) --> B["Tab Writing / Speaking"] --> C["Chọn đề"] --> D["Chọn phạm vi"]
  D -->|"Viết"| E["Luồng Viết"]
  D -->|"Nói"| F["Luồng Nói"]
```

### Viết

```mermaid
flowchart TD
  A["Soạn · tự lưu"] --> B["Nộp"] --> C{"Đủ từ?"}
  C -->|"Đủ"| D["AI chấm"] --> E["Nhận xét"]
  C -->|"Thiếu"| F["Báo thiếu từ"] --> A
```

### Nói

```mermaid
flowchart TD
  A["Ghi từng câu"] --> B{"Im lặng hoặc < 5 từ?"}
  B -->|"Không"| C["Số đo"] --> D{"Hết câu?"}
  D -->|"Chưa"| A
  D -->|"Rồi"| E["AI chấm cả lượt"] --> F["Nhận xét"]
```

### Sau nhận xét

```mermaid
flowchart TD
  A["Nhận xét"] --> B["Tự sửa câu"] --> C["AI kiểm tra"] --> D["+XP · cập nhật lỗi lặp"]
```


## Thiết kế

- DB: [Cá nhân](../architecture/db-personal.md) · [Nội dung](../architecture/db-content.md)
- [JSON kết quả chấm](design/ai-result.md)
- Màn hình: [design/screens.md](design/screens.md) · mockup bấm được [demo chung](../design/demo/index.html) ([mục lục màn](../design/screens.md); demo cũ `design/demo` thay bởi `docs/specs/design/demo`, chưa xoá) · ảnh chụp [design/screenshots/](design/screenshots/) (64 màn × 3 thiết bị × sáng/tối)

## Xong khi (DoD)

- [ ] Đếm từ: "It's a well-known fact." = 4; "25% rose." = 2; rỗng = 0.
- [ ] Band: 7.25 → 7.5, 7.75 → 8; đề Viết (T1 6, T2 7) → 6.5; model trả overall 9 với 4 tiêu chí 6 → lưu 6.
- [ ] Task 2 dưới 125 từ → không tạo job; 130 từ → có job.
- [ ] Số đo: 10 từ trong 5 giây → 120 từ/phút; lặng 0,7 giây tính 1 lần, 0,5 giây không tính.
- [ ] Im lặng → không gọi whisper; "yes I do" → quá ngắn; tắt whisper → bài vẫn lưu.
- [ ] Tắt gửi audio → chấm Phát âm "ước lượng từ transcript".
- [ ] Nộp Viết / Nói → +20 XP. Tự sửa đúng hết → +10 (gõ) / +20 (nói), chỉ 1 lần.
- [ ] Dạng Thư chỉ hiện khi bật General; tắt → ẩn.
- [ ] 2 bài cùng 1 loại lỗi → đếm 2; 1 bài có 3 lỗi cùng loại → đếm 1.
- [ ] User A không đọc bài, kết quả, audio của B.
- [ ] Bấm thử đủ F1–F8: biểu đồ đúng, tải lại giữ chữ, Nói 3 part giọng thật, hết lượt AI vẫn lưu bài, "Chấm lại" chạy.
- [ ] `npm test`, `npm run build` xanh.

- [ ] Release cuối sprint: làm theo [release.md](../../release.md) (`scripts/release.sh <version> <versionCode>`).
