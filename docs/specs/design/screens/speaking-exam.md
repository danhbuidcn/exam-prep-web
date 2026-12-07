# Phòng thi Nói với AI (Q38)

Mockup: `docs/specs/design/demo/js/screens/speaking-exam.js` · `css/speaking-exam.css` (tiền tố `sxm-`). Mở `#/ielts/speaking/exam?mode=quick`.
API: `GET /ielts/speaking/exam/start`, `POST …/exam/answer`, `POST …/exam/finish` (xem `wip/2026-12-03-ai-speaking.md`).

## Màn
| Hash | Trạng thái |
| --- | --- |
| `#/ielts/speaking/exam?mode=quick` | Luyện nhanh 3 câu (P1, P1, P3), sẵn sàng |
| `…&st=rec` | Đang nói: sóng âm + nút "Dừng và nộp câu này" |
| `…&st=grading` | "Giám khảo đang nghe và chấm…" (~10 giây) |
| `…&st=fb` | Kết quả một câu: 4 band, 1 câu nhận xét, "Nói lại thế này", từ đọc sai + IPA |
| `?mode=full&st=prep` | Part 2: 1 phút chuẩn bị, máy không tự ghi |
| `…&st=short` | Câu quá ngắn: nói lại, không tốn lượt chấm |
| `…&st=quota` / `noai` / `failed` | Hết lượt / chưa bật AI / lỗi tạm: câu dễ hiểu, không mã kỹ thuật |
| `#/ielts/speaking/exam/result` | Kết quả cả bài: band chung, 4 tiêu chí, việc nên làm trước, từ đọc sai, từng câu |

## Quy tắc
- Hai cột ≥ 721px (giám khảo | ghi âm), một cột ở điện thoại.
- Người học không bao giờ thấy mã lỗi: mỗi trạng thái AI = một câu dễ hiểu + một nút làm tiếp.
- Giọng đọc câu hỏi = TTS trình duyệt (như màn Nói hiện có); lỗi TTS thì vẫn có chữ.
- Chấm bằng bản chữ đã phiên âm nên phát âm chỉ là ước lượng.
