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
| F3 | Phát âm 42 âm | `/ielts/pronunciation` | [F3](F3-pronunciation.md) |
| F4 | Gia sư AI | `/ielts/tutor` + panel nổi | [F4](F4-tutor.md) |
| F5 | Bài học dạng chat | `/ielts/lessons` | [F5](F5-lessons.md) |
| F6 | Công cụ chấm / sinh mẫu | `/ielts/tools` | [F6](F6-tools.md) |
| F7 | Thư viện bài mẫu | `/ielts/samples` | [F7](F7-samples.md) |

- TOEIC dùng chung module (`/toeic/…`).
- Việc gọi Gemini tính vào trần AI chung (80/ngày) + mỗi người (8/ngày). Shadowing, Phát âm chấm bằng whisper tại máy, không tốn lượt AI.

**Không làm ở S6:** nói chuyện giọng nói thời gian thực · thêm bài shadowing từ link YouTube · chấm từng âm vị chi tiết · nạp đủ nội dung (S8) · dữ liệu TOEIC riêng (S7).

## Luồng tổng

```text
Shadowing: thư viện → bài → nghe từng câu → chạm từ để tra/lưu → ghi âm → so từng từ → % khớp (+10 XP)
Phát âm: 42 âm → video → luyện 10 từ → ghi ≤ 10 giây → đạt/không + %
Gia sư: nút nổi / trang Gia sư → hỏi → trả lời chạy dần + thẻ hành động + 2 gợi ý
Bài học: chọn bài → chat từng phần → bài tập → xong bài (+30 XP)
Công cụ: dán đề + bài / ghi âm → AI chấm → kết quả như S4 → Lịch sử
Bài mẫu: tìm → bài band 9 → Vì sao band 9 · cụm từ → Chấm bài của bạn
```

## Thiết kế

- [DB](design/db.md)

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
