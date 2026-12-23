# Chủ đề "Hằng ngày" v2 — định dạng nội dung

Mục tiêu: mỗi chủ đề đủ cho 1 buổi học 15–20 phút: 1 đoạn văn hoặc hội thoại, luyện Nghe → Nhắc lại → Nói từng câu, 7 câu trắc nghiệm, 8–10 từ chính. Lý do: khách chê "nội dung ngắn, quá ít câu từ" (2026-12-23).

Mẫu đầy đủ: [01-morning-routine](../../content/seed/daily-topics-v2-samples/01-morning-routine.json) (đoạn văn, A2), [06-ordering-coffee](../../content/seed/daily-topics-v2-samples/06-ordering-coffee.json) (hội thoại, A2), [18-at-the-office](../../content/seed/daily-topics-v2-samples/18-at-the-office.json) (tình huống công việc, B1).

## Trường JSON

| Trường | Bắt buộc | Ý nghĩa |
| --- | --- | --- |
| `title`, `title_vi`, `topic` | có | Như bản cũ. |
| `cefr` | có | `A1`, `A2` hoặc `B1` (cũ: chỉ A1–A2). |
| `kind` | mới | `passage` (đoạn văn), `dialogue` (hội thoại 2 người), `scenario` (tình huống: công việc, du lịch). |
| `speakers` | khi `dialogue`/`scenario` có lời thoại | Tên người nói, đúng 2 tên. |
| `est_minutes` | mới | Số phút ước tính (công thức dưới). |
| `sentences[]` | có (giữ tương thích cũ) | `{text, vi, speaker?}`. Ghép các `text` theo thứ tự = cả đoạn/hội thoại. Một nguồn duy nhất: màn "Nghe cả bài" và luyện từng câu đều dùng mảng này. |
| `questions[]` | mới | Trắc nghiệm, xem dưới. |
| `vocab[]` | mới | `{word, vi}`, 8–10 từ/cụm từ, đều có trong bài. |

`questions[]`: `{type:"mcq", skill, q, options[4], answer, evidence, explain_vi}`
- `skill`: `detail` (chi tiết), `vocab` (nghĩa từ trong bài), `inference` (suy ra). Mỗi chủ đề có cả 3.
- `answer`: vị trí đáp án đúng trong `options` (từ 0).
- `evidence`: vị trí câu trong `sentences` chứa bằng chứng (từ 0); app tô câu này khi giải thích.
- `explain_vi`: giải thích đáp án, nêu số câu.

Tương thích: app cũ chỉ đọc `sentences`, vẫn chạy. Mp3 giữ quy tắc cũ: `daily-topics-audio/<slug>/<index>-<sha1 10 ký tự của text>.mp3`.

## Giới hạn (checker v2 sẽ kiểm)

| Mục | Giá trị |
| --- | --- |
| Số từ cả bài | 120–180 |
| Số câu | 12–16 |
| Từ mỗi câu | ≤ 20 |
| Câu trắc nghiệm | 6–8; 4 đáp án; `answer` và `evidence` hợp lệ |
| Từ vựng | 8–10 |
| `est_minutes` | ≥ 15 |

Công thức phút: `ceil(2 × số_từ / 110 + 0.5 × số_câu + 1 × số_câu_hỏi + 0.2 × số_từ_vựng)`. Nghĩa: nghe cả bài 2 lần (110 từ/phút), 30 giây mỗi câu cho nghe–nhắc–nói, 1 phút mỗi câu hỏi, 12 giây mỗi từ vựng.

## Giả định (hoàn tác được)

- Giữ 54 chủ đề, đánh số cũ. Sai ý thì chỉ đổi số liệu bảng trên.
- Trắc nghiệm chỉ 1 đáp án đúng, không giới hạn thời gian, không trừ điểm; làm lại được.
- Mp3 vẫn tạo từng câu; "Nghe cả bài" nối các mp3 câu theo thứ tự (không cần mp3 riêng). DEV có thể đổi.
- Tiến độ chủ đề = nghe/nói đủ câu + làm hết trắc nghiệm (mockup tính x/6 như v2).
