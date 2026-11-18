# Sprint 3 — Từ vựng, Ngữ pháp, Chính tả

Thuộc: [Spec tổng](../index.md) · S3.

## Mục tiêu

- Học và ôn từ vựng mỗi ngày bằng SRS (ôn ngắt quãng, thuật toán FSRS), 2 hướng: **Nhận diện** (thấy từ → nhớ nghĩa), **Vận dụng** (thấy nghĩa → viết ra từ).
- Ngữ pháp 4 tầng: bài học, 27 câu luyện, Tìm lỗ hổng, Lỗi sai.
- Chính tả: nghe từng câu, chép cả câu hoặc điền từ khoá.
- Nạp nội dung thật A1–B1 để học được ngay.
- Không giới hạn lượt học, trừ trần AI chung.

## Phạm vi

| Mã | Chức năng | Route | Chi tiết |
| --- | --- | --- | --- |
| F1 | Trang Từ vựng (3 tab) | `/{program}/vocab` | [F1](F1-vocab-page.md) |
| F2 | Từ của tôi | `/{program}/vocab?tab=mine` | [F2](F2-my-words.md) |
| F3 | Phiên học / ôn | `/{program}/vocab/review` | [F3](F3-srs-session.md) |
| F4 | Ngữ pháp | `/{program}/grammar` | [F4](F4-grammar.md) |
| F5 | Tìm lỗ hổng ngữ pháp | `/{program}/grammar/check` | [F5](F5-grammar-check.md) |
| F6 | Lỗi sai ngữ pháp | `/{program}/grammar/mistakes` | [F6](F6-grammar-mistakes.md) |
| F7 | Chính tả | `/{program}/dictation` | [F7](F7-dictation.md) |
| F8 | Nội dung thật A1–B1 | `content/` | [F8](F8-content-a1-b1.md) |
| F9 | Nhóm từ + mục từ kiểu từ điển | `/ielts/vocab/group/[slug]` | [F9](F9-word-groups.md) |

- Màn dùng chung IELTS và TOEIC. Nội dung TOEIC nạp ở S7; trước đó TOEIC hiện "Nội dung TOEIC sẽ có ở bản sau".

**Không làm ở S3:** từ B2–C2, audio thật (S8) · nội dung TOEIC (S7) · bài ngữ pháp Phát triển/Nâng cao đầy đủ (S8) · nút lưu từ ở màn Đọc/Nghe/Viết/Nói (sprint của màn đó) · giới hạn từ mới theo ngày.

## Luồng tổng

### Từ vựng

```mermaid
flowchart TD
  A["Thư viện / Bộ từ / bài đọc-nghe"] --> B["Lưu"] --> C[("Từ của tôi")]
  C --> D["Học từ mới"] --> E["Tạo thẻ ôn"] --> F["Thẻ đến hạn → Bắt đầu ôn"] --> G["FSRS hẹn lần sau · +25 XP"]
```

### Ngữ pháp

```mermaid
flowchart TD
  A["Tìm lỗ hổng"] --> B["Bản đồ"] --> C["Bài học"] --> D["27 câu"]
  D -->|"Câu sai"| E[("Lỗi sai")] --> F["Luyện lại"]
```

### Chính tả

```mermaid
flowchart TD
  A["Chọn bài"] --> B["Nghe câu"] --> C["Gõ"] --> D["Chấm"] --> E{"Còn câu?"}
  E -->|"Còn"| B
  E -->|"Hết"| F["Tổng kết"]
```


## Thiết kế

- Màn hình: [design/screens.md](design/screens.md) · mockup bấm được [demo chung](../design/demo/index.html) ([mục lục màn](../design/screens.md); demo cũ `design/demo` thay bởi `docs/specs/design/demo`, chưa xoá)
- Danh sách dài: [Xem thêm](../sprint-2/design/components.md#xem-thêm)
- DB: [Cá nhân](../architecture/db-personal.md) · [Nội dung](../architecture/db-content.md)

## Bạn chuẩn bị

1. `GEMINI_API_KEY` (sinh nghĩa VI, Đặt câu, Tra bằng AI). Không có → nút AI ẩn.
2. Duyệt mẫu 100 nghĩa VI trước khi nạp.
3. (Tuỳ chọn) Kokoro TTS cho audio chính tả.

## Xong khi (DoD)

- [x] SRS: thẻ mới + Nhớ → hẹn ≥ 1 ngày; Quên → `lapses + 1`; dùng gợi ý → hẹn đúng 1 ngày, không tăng bậc; sai trong phiên → quay lại đúng 1 lần.
- [x] Chấm ngữ pháp: "Do not" = "don't"; bỏ qua hoa/thường, dấu chấm cuối; sai 1 ký tự → báo sai chính tả.
- [x] Chính tả: "Ten" = "10"; 1 gợi ý + đúng hết → 9 XP; 7 gợi ý → 0 XP.
- [x] Tìm lỗ hổng: 82% → mở tầng sau; 79% → không.
- [x] Nhập CSV Anki (tab) và Quizlet (dấu phẩy) đúng; 501 dòng → lỗi.
- [x] User A không đọc từ, thẻ, tiến độ của B; user không ghi được `words`.
- [x] Nạp: 5.021 từ, ≥ 95% có nghĩa VI; chạy 2 lần không trùng; 22 chủ đề có bài; 30 bài chính tả. → cloud: 5.021 từ, 5.013 có nghĩa VI (99,8%), 58 bộ, 55 bài + 11 bộ luyện, 30 chính tả.
- [x] Bấm thử đủ luồng Từ vựng, Ngữ pháp, Chính tả; trang TOEIC hiện trạng thái rỗng. → e2e-s3 139 bước xanh; TOEIC ngoài phạm vi ([decisions](../../decisions.md) 2026-11-11).
- [x] `npm run build` thành công. (build chạy trên Vercel khi deploy 2026-11-11: Ready)

- [ ] Release cuối sprint: làm theo [release.md](../../release.md) (`scripts/release.sh <version> <versionCode>`).
