# Chủ đề "Hằng ngày" v3 — mỗi chủ đề 2–3 bài nhỏ (phương án C)

Mục tiêu: mỗi chủ đề đủ 40–60 phút, chia thành 2–3 bài nhỏ, mỗi bài 15–20 phút. Mỗi bài có 1 đoạn văn hoặc hội thoại, luyện Nghe → Nhắc lại → Nói từng câu, 5–6 câu trắc nghiệm, 6–8 từ chính. Lý do: khách chê "nội dung ngắn, quá ít câu từ" (2026-12-23), rồi chê tiếp mẫu 142–165 từ "vẫn ngắn quá"; chọn phương án C (chia bài nhỏ) thay vì một bài dài 400–700 từ vì học xong từng bài, có mốc tiến độ.

Mẫu đầy đủ (tên file giữ từ v2, nội dung đã viết lại theo v3):

| Chủ đề | Bài | Số từ mỗi bài | Tổng |
| --- | --- | --- | --- |
| [01-morning-routine](../../content/seed/daily-topics-v2-samples/01-morning-routine.json) (A2) | đoạn văn · hội thoại · đoạn văn | 205 · 166 · 202 | 573 từ, 18 câu hỏi |
| [06-ordering-coffee](../../content/seed/daily-topics-v2-samples/06-ordering-coffee.json) (A2) | hội thoại · đoạn văn · hội thoại | 169 · 207 · 188 | 564 từ, 18 câu hỏi |
| [18-at-the-office](../../content/seed/daily-topics-v2-samples/18-at-the-office.json) (B1) | tình huống · đoạn văn · tình huống | 180 · 211 · 162 | 553 từ, 18 câu hỏi |

## Cấu trúc JSON

Chủ đề: `title`, `title_vi`, `topic`, `cefr` (`A1`/`A2`/`B1`), `lessons[]` (2–3 phần tử), `sentences[]`.

- `sentences[]` ở cấp chủ đề = ghép `sentences` của các bài theo thứ tự. Chỉ để app cũ chạy (app cũ đọc `sentences`). Nguồn thật là `lessons[]`; file này do script sinh, không sửa tay.
- Mỗi bài trong `lessons[]` giống 1 chủ đề v2:

| Trường | Ý nghĩa |
| --- | --- |
| `title`, `title_vi` | Tên bài. |
| `kind` | `passage` (đoạn văn), `dialogue` (hội thoại 2 người), `scenario` (tình huống công việc). Các bài liền nhau khác kiểu nhau. |
| `speakers` | Khi `dialogue`/`scenario`: đúng 2 tên. |
| `est_minutes` | Số phút (công thức dưới). |
| `sentences[]` | `{text, vi, speaker?}`. |
| `questions[]` | `{type:"mcq", skill, q, options[4], answer, evidence, explain_vi}`. `skill` ∈ `detail`, `vocab`, `inference`; mỗi bài có cả 3. `answer` = vị trí đáp án đúng (từ 0). `evidence` = vị trí câu trong `sentences` **của bài đó** (từ 0). |
| `vocab[]` | `{word, vi}`, đều có trong bài. |
| `speak` | Chỉ ở bài cuối: phần "Nói về bạn". `{q, q_vi, sample, sample_vi}`. |

Mp3 giữ quy tắc cũ, tính trên `sentences` cấp chủ đề: `daily-topics-audio/<slug>/<index>-<sha1 10 ký tự của text>.mp3` (index đếm xuyên các bài).

## "Nói về bạn" (bài cuối)

Hỏi 3 câu mở về chính người học (vd "What time do you wake up?"). Người học tự nói 3–5 câu, không chấm đúng/sai; app hiện `sample` để so sánh và tính là xong khi người học đã nói/ghi âm ít nhất 1 lần. Giả định hoàn tác được: nếu DEV chưa làm ghi âm, bấm "Tôi đã nói xong".

## Giới hạn mỗi bài (checker sẽ kiểm)

| Mục | Giá trị |
| --- | --- |
| Số từ | đoạn văn 200–250; hội thoại/tình huống 160–250 (mỗi lượt nói ngắn nên thấp hơn) |
| Số câu | 15–20 |
| Từ mỗi câu | ≤ 20 |
| Câu trắc nghiệm | 5–6; 4 đáp án; `answer` và `evidence` hợp lệ; đủ 3 `skill` |
| Từ vựng | 6–8 |
| `est_minutes` | ≥ 15 |

Giới hạn mỗi chủ đề: 2–3 bài, tổng 500–700 từ, 12–18 câu trắc nghiệm. Chủ đề chỉ có 2 bài thì mỗi bài phải đạt gần 250 từ; mẫu dùng 3 bài vì mỗi bài ~200 từ.

Công thức phút (giữ từ v2): `ceil(2 × số_từ / 110 + 0.5 × số_câu + 1 × số_câu_hỏi + 0.2 × số_từ_vựng)`. Nghĩa: nghe cả bài 2 lần (110 từ/phút), 30 giây mỗi câu cho nghe–nhắc–nói, 1 phút mỗi câu hỏi, 12 giây mỗi từ vựng.

## Tiến độ

- Tính theo bài, vd "Bài 2/3". Một bài xong = nghe/nói đủ câu + làm hết trắc nghiệm của bài. Bài cuối còn cần "Nói về bạn".
- Chủ đề xong khi cả các bài xong. "Tiếp tục hôm nay" mở đúng bài đang dở.
- Khoá/mở bài: chưa chốt (mặc định đề xuất: mở hết, người học tự chọn; BA/Designer có thể đổi).

## Giả định (hoàn tác được)

- Giữ 54 chủ đề, đánh số cũ. Sai ý thì chỉ đổi số liệu bảng giới hạn.
- Trắc nghiệm 1 đáp án đúng, không giới hạn thời gian, không trừ điểm; làm lại được.
- "Nghe cả bài" nối các mp3 câu theo thứ tự trong bài (không cần mp3 riêng).
- Dữ liệu cũ (6 câu, 1 bài) vẫn chạy: không có `lessons[]` thì coi như 1 bài.
