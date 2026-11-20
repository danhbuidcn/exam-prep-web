# Sprint 6 — Shadowing, Phát âm, Gia sư AI, Bài học, Công cụ

Thuộc: [Spec tổng](../index.md) · S6.

## Mục tiêu

- Shadowing (nghe rồi nói theo từng câu): bài VOA, chữ tô theo lời đọc, ghi âm chấm từng từ tại máy.
- Luyện 42 âm: video, mẹo khẩu hình, cặp từ dễ nhầm, đọc 10 từ có chấm.
- Gia sư AI: chat ở mọi trang, biết hồ sơ và lỗi của người học.
- Bài học dạng chat: dạy từng phần, bài tập chấm ngay.
- Công cụ chấm / sinh bài mẫu; thư viện bài mẫu band 9.

## Phạm vi

| Mã | Chức năng | Route | Chi tiết |
| --- | --- | --- | --- |
| F1 | Thư viện Shadowing | `/ielts/shadowing` | [F1](F1-shadowing-library.md) |
| F2 | Trình phát Shadowing | `/ielts/shadowing/[id]` | [F2](F2-shadowing-player.md) |
| F3 | Bảng 44 âm | `/ielts/pronunciation/sounds` | [F3](F3-pronunciation.md) |
| F4 | Gia sư AI | `/ielts/tutor` + panel nổi | [F4](F4-tutor.md) |
| F5 | Bài học dạng chat | `/ielts/lessons` | [F5](F5-lessons.md) |
| F6 | Công cụ chấm / sinh mẫu | `/ielts/tools` | [F6](F6-tools.md) |
| F7 | Thư viện bài mẫu | `/ielts/samples` | [F7](F7-samples.md) |
| F8 | Lộ trình phát âm (IPA → âm trong câu) | `/ielts/pronunciation` | [F8](F8-pronunciation-path.md) |

- TOEIC dùng chung module (`/toeic/…`).
- Việc gọi Gemini tính vào trần AI chung (80/ngày) + mỗi người (8/ngày). Shadowing, Phát âm chấm bằng whisper tại máy, không tốn lượt AI.

**Không làm ở S6:** nói chuyện giọng nói thời gian thực · thêm bài shadowing từ link YouTube · chấm từng âm vị chi tiết · nạp đủ nội dung (S8) · dữ liệu TOEIC riêng (S7).

## Luồng tổng

### Shadowing

```mermaid
flowchart TD
  A["Thư viện"] --> B["Bài"] --> C["Nghe từng câu"] --> D["Chạm từ để tra / lưu"] --> E["Ghi âm"] --> F["So từng từ · % khớp · +10 XP"]
```

### Phát âm

```mermaid
flowchart TD
  A["42 âm"] --> B["Video"] --> C["Luyện 10 từ"] --> D["Ghi ≤ 10 giây"] --> E["Đạt / không + %"]
```

### Gia sư

```mermaid
flowchart TD
  A["Nút nổi / trang Gia sư"] --> B["Hỏi"] --> C["Trả lời chạy dần + thẻ hành động + 2 gợi ý"]
```

### Bài học

```mermaid
flowchart TD
  A["Chọn bài"] --> B["Chat từng phần"] --> C["Bài tập"] --> D["Xong bài · +30 XP"]
```

### Công cụ

```mermaid
flowchart TD
  A["Dán đề + bài / ghi âm"] --> B["AI chấm"] --> C["Kết quả như S4"] --> D["Lịch sử"]
```

### Bài mẫu

```mermaid
flowchart TD
  A["Tìm"] --> B["Bài band 9"] --> C["Vì sao band 9 · cụm từ"] --> D["Chấm bài của bạn"]
```


## Thiết kế

- Mockup bấm được: [demo chung](../design/demo/index.html) ([mục lục màn](../design/screens.md), tài liệu màn [s6-practice](../design/screens/s6-practice.md))
- DB: [Cá nhân](../architecture/db-personal.md) · [Nội dung](../architecture/db-content.md)

## Bạn chuẩn bị

1. whisper.cpp chạy (`base` + `small`).
2. `GEMINI_API_KEY` (gia sư, bài tập mở, công cụ). Không có → báo "Chưa cấu hình AI".
3. Micro trên Chrome.
4. Nạp ~20 bài VOA mẫu (đủ 5 loại, A2–B2).

## Xong khi (DoD)

- [ ] Trình phát: lặp ×3 → phát 3 lần rồi sang câu; "Chờ 5s" dừng 5 giây; "Tay" không tự sang.
- [ ] Chấm shadowing: "The cat sat on the mat." vs "the cat sat on mat" → 83%; `5` = `five`; rỗng → 0%.
- [ ] Tự dừng: câu 4 giây → 7 giây; câu 25 giây → 30 giây.
- [ ] Phát âm: `sea` đạt với `see`; `ship` không đạt với `sheep`; độ tin 0.87 → 87.
- [ ] Gia sư: khối gợi ý hỏng → vẫn hiện câu trả lời; hết lượt → tin lưu "chờ lượt", không gọi AI.
- [ ] Bài học: "  Paraphrase!" khớp "paraphrase"; sai 2 lần → hiện đáp án.
- [ ] User A không đọc lượt shadowing, chat, bài tải lên của B; ai cũng đọc thư viện chung.
- [ ] Bấm thử đủ F1–F7; `/toeic/shadowing`, `/toeic/pronunciation`, `/toeic/tutor` mở được.
- [ ] `npm test`, `npm run build` xanh.

- [ ] Release cuối sprint: làm theo [release.md](../../release.md) (`scripts/release.sh <version> <versionCode>`).
