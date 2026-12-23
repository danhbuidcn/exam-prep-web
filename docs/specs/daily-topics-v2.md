# Chủ đề "Hằng ngày" v4 — học để nói thật (mẫu câu, hội thoại, nhập vai)

(Tên file giữ từ v2 để link cũ không gãy; nội dung là v4.)

Mục đích: người học mang được câu đã học ra giao tiếp thật (chào hỏi, sức khoẻ, đi chợ…), không học thuật. Lý do (khách, 2026-12-23): bài v3 là đoạn văn kể chuyện, trắc nghiệm hỏi chi tiết đọc hiểu ("What time does the writer wake up?") → không dùng được ngoài đời. Giữ phương án C (2–3 bài nhỏ mỗi chủ đề, ~15–25 phút/bài).

Danh sách 54 chủ đề (9 nhóm, giữ/đổi/mới): [daily-topics-list.md](daily-topics-list.md).

## Mỗi chủ đề

- Đầu chủ đề hiện **"Sau chủ đề này bạn nói được: …"** (`goals[]`, 3–4 việc, bắt đầu bằng động từ: Hỏi, Nói, Xin, Nghe và xác nhận…).
- 3 bài, theo thứ tự:

| Bài | `kind` | Nội dung |
| --- | --- | --- |
| 1 | `phrases` | Mẫu câu (`phrases[]`: khoảng 10 câu hỏi – đáp, nghĩa, khi nào dùng, lịch sự/thân mật) + hội thoại ngắn dùng các mẫu đó |
| 2 | `dialogue` | Hội thoại tình huống thật có sự cố: hết hàng, nghe không rõ, hỏi lại, mặc cả |
| 3 | `roleplay` | Nhập vai: app đọc vai A (`partner`), người học nói vai B (`you`), có nút gợi ý; cuối bài "Nói về bạn" (`speak`) |

- Ngữ cảnh gần người Việt (chợ, xe ôm/Grab, tiền đồng) xen ngữ cảnh nước ngoài (sân bay, khách sạn).

Mẫu đầy đủ (`content/seed/daily-topics-v4-samples/`, đếm = từ của `sentences` + `phrases`):

| Chủ đề | Số từ mỗi bài (mẫu câu · hội thoại · nhập vai) | Tổng | Câu hỏi |
| --- | --- | --- | --- |
| [asking-how-someone-is](../../content/seed/daily-topics-v4-samples/asking-how-someone-is.json) (A2) | 172 · 179 · 182 | 533 | 18 |
| [at-the-market](../../content/seed/daily-topics-v4-samples/at-the-market.json) (A2) | 164 · 165 · 165 | 494 | 18 |
| [at-the-doctor](../../content/seed/daily-topics-v4-samples/at-the-doctor.json) (A2) | 167 · 180 · 166 | 513 | 18 |

## Cấu trúc JSON

Chủ đề: `title`, `title_vi`, `group` (nhóm trong danh sách), `topic`, `cefr`, `goals[]`, `lessons[]` (3 phần tử), `sentences[]`.

- `sentences[]` cấp chủ đề = `phrases[].text` của bài 1, rồi `sentences` của từng bài, theo thứ tự. Chỉ để app cũ chạy và để đánh số mp3. Nguồn thật là `lessons[]`.
- Mỗi bài:

| Trường | Ý nghĩa |
| --- | --- |
| `title`, `title_vi` | Tên bài. |
| `kind` | `phrases` · `dialogue` · `roleplay`. |
| `speakers` | 2 tên (vai trong hội thoại). |
| `est_minutes` | Số phút (công thức dưới). |
| `phrases[]` | Chỉ bài `phrases`. `{text, vi, use_vi, register}`; `use_vi` = khi nào dùng; `register` ∈ `polite` (lịch sự), `casual` (thân mật), `neutral`. |
| `sentences[]` | `{text, vi, speaker?}` — hội thoại. |
| `roleplay` | Chỉ bài `roleplay`. `{partner, you, hints[]}`; `hints[]` = `{line, hint, hint_vi}`; `line` = vị trí câu (từ 0) của vai `you` trong `sentences`; `hint_vi` kèm mẫu câu gợi ý. App đọc câu của `partner`, đến `line` thì chờ người học nói. |
| `questions[]` | `{type:"mcq", skill, q, options[4], answer, evidence, explain_vi}`. `skill` ∈ `say` (nên nói gì), `understand` (người kia nói gì / muốn gì), `polite` (câu nào lịch sự/tự nhiên hơn). `answer` = vị trí đáp án đúng (từ 0). `evidence` = đoạn câu tiếng Anh có trong bài. `explain_vi` giải thích vì sao đáp án đúng tự nhiên/lịch sự hơn. |
| `vocab[]` | `{word, vi}`, 6–8 từ, đều có trong bài. |
| `speak` | Chỉ bài cuối: "Nói về bạn". `{q, q_vi, sample, sample_vi}`. |

Mp3 giữ quy tắc cũ, tính trên `sentences` cấp chủ đề: `daily-topics-audio/<slug>/<index>-<sha1 10 ký tự của text>.mp3`.

## Trắc nghiệm kiểu tình huống

Không hỏi chi tiết đọc hiểu. Đặt người học vào cảnh rồi hỏi nên nói gì. Ví dụ (từ `at-the-market`): người bán nói "It's sixty thousand a kilo." Bạn thấy đắt, nói gì?
- ✔ "That's too expensive for me. Can you give me a discount?" (nói giá cao so với mình, không chê hàng, rồi xin bớt)
- 3 đáp án sai: chê hàng ("This is bad fruit."), lạc đề, đùa vô nghĩa.

Mỗi bài 6 câu, có đủ 3 `skill`.

## "Nói về bạn" và nhập vai

- Nhập vai: người học nói thành tiếng ở mỗi `line`; không chấm đúng/sai; nút gợi ý hiện `hint_vi`. Xong khi đi hết các lượt.
- "Nói về bạn": hỏi 1 câu mở về chính người học; app hiện `sample` để so sánh; xong khi nói/ghi âm ít nhất 1 lần. Nếu chưa có ghi âm: nút "Tôi đã nói xong".

## Giới hạn mỗi bài (checker kiểm)

| Mục | Giá trị |
| --- | --- |
| Số từ (phrases + hội thoại) | 160–250 |
| Số câu | 15–25 |
| Từ mỗi câu | ≤ 20 |
| Câu trắc nghiệm | 6; 4 đáp án; `answer` hợp lệ; `evidence` có trong bài; đủ 3 `skill` |
| Từ vựng | 6–8 |
| `est_minutes` | ≥ 20 |

Mỗi chủ đề: 3 bài, tổng 480–750 từ, 18 câu trắc nghiệm.

Công thức phút (giữ từ v2): `ceil(2 × số_từ / 110 + 0.5 × số_câu + 1 × số_câu_hỏi + 0.2 × số_từ_vựng)`.

## Tiến độ

- Tính theo bài, vd "Bài 2/3". Xong bài = nghe/nói đủ câu + làm hết trắc nghiệm; bài nhập vai còn cần "Nói về bạn". "Tiếp tục hôm nay" mở đúng bài đang dở.
- Khoá/mở bài: mở hết, người học tự chọn (đề xuất; Designer/BA đổi được).

## Giả định (hoàn tác được)

- Danh sách chủ đề lọc theo `group`; một chủ đề thuộc đúng 1 nhóm.
- Trắc nghiệm 1 đáp án đúng, không giới hạn thời gian, không trừ điểm; làm lại được.
- Dữ liệu cũ (không có `lessons[]`) vẫn chạy như 1 bài; `kind` cũ (`passage`, `scenario`) và `skill` cũ (`detail`…) còn đọc được.
- Chỉ 3 chủ đề mẫu đã viết; 51 chủ đề còn lại viết sau khi owner duyệt mockup.
