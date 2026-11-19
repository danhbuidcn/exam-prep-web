# Màn hình — Sprint 3

> **Mockup hiện hành:** [demo chung](../../design/demo/index.html) (cả project IELTS) · mục lục mọi màn: [design/screens.md](../../design/screens.md) · tài liệu màn của phân hệ: [design/screens/s3-grammar.md](../../design/screens/s3-grammar.md) · [design/screens/s3-vocab.md](../../design/screens/s3-vocab.md).
> Thư mục `demo/` và `screenshots/` cũ của sprint này **thay bởi `docs/specs/design/demo`**; giữ làm tham khảo, chưa xoá (chờ owner duyệt).

Thuộc: [Sprint 3](../index.md). Mockup bấm được: [demo/index.html](demo/index.html) (chọn thiết bị, sáng/tối, màn ở thanh trên cùng).

Link mở thẳng 1 màn: `demo/index.html#/<route>?d=desktop|tablet|mobile`. Thêm `&t=dark` để xem màu tối.

## Từ vựng

| # | Màn | Link trong demo | Có gì | Chức năng |
| --- | --- | --- | --- | --- |
| 1 | Thư viện | `#/ielts/vocab` | Dải Hôm nay (1 nút Bắt đầu ôn N, ⚙, ?), 3 tab + công tắc Từ · Bộ từ, ô tìm, nút Lọc (cấp có số từ, cấp chưa có mờ "Sắp có"; chủ đề), menu ⋯ (Học 10 · Ngẫu nhiên 10), lưới thẻ từ (30 thẻ, nút "Xem thêm") | [F1](../F1-vocab-page.md) |
| 2 | Thư viện · không tìm thấy | `#/ielts/vocab?q=zzz` | "Không có từ nào khớp" + Xoá bộ lọc | [F1](../F1-vocab-page.md) |
| 3 | Bộ từ | `#/ielts/vocab?tab=decks` | Gợi ý "Bắt đầu với…", lọc cấp, thẻ bộ (tiến độ thuộc · đang học · mới), Xem từ, Học 10 | [F1](../F1-vocab-page.md) |
| 4 | Collocations | `#/ielts/vocab?tab=colloc` · `&topic=env` | Thẻ chủ đề (3 từ khoá, số cụm, tiến độ) → thẻ cụm (nghĩa VI, ví dụ, lưu) | [F1](../F1-vocab-page.md) |
| 5 | Phrasal verbs | `#/ielts/vocab?tab=phrasal` | 3 loại, xem theo tiểu từ / chủ đề, lọc Dùng trong, nhãn xanh "Dùng được trong Task 2" / vàng "Chỉ dùng khi nói" | [F1](../F1-vocab-page.md) |
| 6 | Ý tưởng | `#/ielts/vocab?tab=ideas` | Lọc Task 2 / Speaking P3, nhóm Ủng hộ / Phản đối, thẻ ý, Kho ý của tôi (600 ký tự) | [F1](../F1-vocab-page.md) |
| 7 | Hộp Viết lại theo ý tôi | `#/ielts/vocab?tab=ideas&rewrite=i1` | Ô có sẵn luận điểm → Lưu vào Kho ý | [F1](../F1-vocab-page.md) |
| 8 | Từ của tôi | `#/ielts/vocab?tab=mine` | Lọc nguồn, lọc loại, thẻ nhóm theo nguồn, danh sách từ (nhãn "Thiếu nghĩa", Sửa · Xoá, "Xem thêm" khi quá 30) | [F2](../F2-my-words.md) |
| 9 | Từ của tôi · rỗng | `#/ielts/vocab?tab=mine&empty=1` | "Chưa lưu từ nào" + nút Thư viện | [F2](../F2-my-words.md) |
| 10 | Hộp Thêm từ · Một từ | `#/ielts/vocab?tab=mine&add=one` | Ô từ + Tra → có trong thư viện (chọn collocation) / không có (nhập nghĩa, Tra bằng AI) | [F2](../F2-my-words.md) |
| 11 | Hộp Thêm từ · Danh sách | `#/ielts/vocab?tab=mine&add=list` | Ô nhiều dòng → xem trước 3 nhóm | [F2](../F2-my-words.md) |
| 12 | Hộp Thêm từ · Tải file | `#/ielts/vocab?tab=mine&add=file` | Chọn file mẫu (Anki, Quizlet, 501 dòng → lỗi) → xem trước | [F2](../F2-my-words.md) |
| 13 | Hộp Sửa nghĩa / Xoá từ | `#/ielts/vocab?tab=mine&edit=w4` · `&del=w4` | Sửa nghĩa VI; xoá hỏi lại, báo mất tiến độ ôn | [F2](../F2-my-words.md) |
| 14 | Cài đặt ôn tập · giải thích (?) | `#/ielts/vocab?srs=set` · `?srs=help` | Chế độ, số mục mỗi lượt, loại bài tập; tắt hết → báo lỗi. Mở từ ⚙ ở dải Hôm nay (phiên ôn không có ⚙; chế độ đổi bằng nút chọn ở header). Hộp (?) giải thích Nhận diện / Vận dụng / Thuộc | [F3](../F3-srs-session.md) |
| 15 | Phiên ôn · Thẻ lật | `#/ielts/vocab/review?ex=flip` | Mặt trước → Lật → Quên · Khó · Nhớ · Dễ | [F3](../F3-srs-session.md) |
| 16 | Phiên ôn · Trắc nghiệm | `#/ielts/vocab/review?ex=mc` | 4 nghĩa VI, phím 1–4, xanh "Chính xác" / đỏ "Chưa đúng" | [F3](../F3-srs-session.md) |
| 17 | Phiên ôn · Gõ từ | `#/ielts/vocab/review?ex=type` | Định nghĩa + nghĩa VI + "noun · 8 chữ cái", Xem gợi ý, Mình không biết | [F3](../F3-srs-session.md) |
| 18 | Phiên ôn · Đặt câu | `#/ielts/vocab/review?ex=sentence` | "Viết 1 câu dùng <từ>" → AI chấm (mô phỏng) | [F3](../F3-srs-session.md) |
| 19 | Phiên ôn · Hoàn thành | `#/ielts/vocab/review?done=1` | +25 XP, Mục mới · Đã ôn · Độ chính xác | [F3](../F3-srs-session.md) |
| 20 | Phiên ôn · rỗng | `#/ielts/vocab/review?empty=1` | "Hôm nay đã xong…" | [F3](../F3-srs-session.md) |

## Ngữ pháp

| # | Màn | Link trong demo | Có gì | Chức năng |
| --- | --- | --- | --- | --- |
| 21 | Trang Ngữ pháp | `#/ielts/grammar` | "x/N bài đã xong", 1 thẻ Tiếp theo, dòng "Lỗi sai của tôi · N", nút Lọc kỹ năng, 4 tầng (chỉ tầng hiện tại mở), thẻ chủ đề, Luyện tập tổng hợp | [F4](../F4-grammar.md) |
| 22 | Trang chủ đề | `#/ielts/grammar/present-simple` | Danh sách bài, bài chưa có mờ "Sắp có" | [F4](../F4-grammar.md) |
| 23 | Bài học | `#/ielts/grammar/present-simple/1` | Trọng tâm, công tắc Tiếng Việt / English, mục A/B/C, Ví dụ band cao, Luyện bài này, Viết câu của bạn | [F4](../F4-grammar.md) |
| 24 | Màn luyện | `#/ielts/grammar/present-simple/1/practice` | 4 dạng câu, Kiểm tra, đúng +10 XP, sai + giải thích, báo sai chính tả 1 ký tự | [F4](../F4-grammar.md) |
| 25 | Tổng kết bài luyện | `#/ielts/grammar/present-simple/1/practice?done=1` | x/N đúng, Xem lại đáp án, Bài tiếp | [F4](../F4-grammar.md) |
| 26 | Tìm lỗ hổng · giới thiệu | `#/ielts/grammar/check` | Cách làm, ~20 giây/câu, Bắt đầu | [F5](../F5-grammar-check.md) |
| 27 | Tìm lỗ hổng · làm bài | `#/ielts/grammar/check/run` · `?tierdone=1` | Dải 4 tầng, câu A–D, "Tôi không biết", Tiếp; xong tầng ≥ 80% → hỏi Tiếp tục / Dừng | [F5](../F5-grammar-check.md) |
| 28 | Tìm lỗ hổng · bản đồ | `#/ielts/grammar/check/result?id=c1` | 4 ô số liệu, Bắt đầu tại đây, dãy chấm theo chủ đề, Xem câu trả lời | [F5](../F5-grammar-check.md) |
| 29 | Lỗi sai | `#/ielts/grammar/mistakes` | "N câu vẫn còn sai", nhóm chủ đề › bài, thẻ lỗi, "Xem thêm" khi quá 30 | [F6](../F6-grammar-mistakes.md) |
| 30 | Lỗi sai · rỗng | `#/ielts/grammar/mistakes?empty=1` | "Chưa có lỗi sai nào" | [F6](../F6-grammar-mistakes.md) |

## Chính tả

| # | Màn | Link trong demo | Có gì | Chức năng |
| --- | --- | --- | --- | --- |
| 31 | Danh sách bài | `#/ielts/dictation` | Lọc cấp, chủ đề; thẻ bài (tiến độ, điểm lần trước, Bắt đầu / Tiếp tục); hiện hết 30 bài | [F7](../F7-dictation.md) |
| 32 | Làm · Chép câu | `#/ielts/dictation/d1?mode=full` | Trình phát (Phát, Nghe lại, tốc độ), mỗi từ 1 ô, Gợi ý, Chấm, ô xanh / đỏ + đáp án, dịch; Ctrl = nghe lại | [F7](../F7-dictation.md) |
| 33 | Làm · Điền từ | `#/ielts/dictation/d1?mode=blanks` | Câu hiện sẵn, trống 2–5 từ khoá | [F7](../F7-dictation.md) |
| 34 | Làm · lỗi âm thanh | `#/ielts/dictation/d1?mode=full&audio=err` | "Không phát được âm thanh" + Thử lại, vẫn xem được câu | [F7](../F7-dictation.md) |
| 34b | Làm · chọn tốc độ | `#/ielts/dictation/d1?mode=full&dd=speed` | Nút "1× ▾" → 5 mức 0.5–1.5× (ô chọn chung; điện thoại: hộp thoại giữa màn). Giữ trong bài, đổi bài → 1× | [F7](../F7-dictation.md) |
| 34c | Làm · Tự phát lại | `#/ielts/dictation/d1?mode=full&dd=replay` | Nút "🔁 Không ▾" → ô chọn chung: Không · 1 · 2 · 3 lần · Liên tục, dưới danh sách là "Nghỉ giữa các lần". Điện thoại: hộp thoại giữa màn. Không có nút ⚙ | [F7](../F7-dictation.md) |
| 35 | Tổng kết | `#/ielts/dictation/d1?done=1` | Độ chính xác, số gợi ý, XP, từ sai + Lưu vào Từ của tôi, Làm lại, Bài tiếp | [F7](../F7-dictation.md) |

## TOEIC

| # | Màn | Link trong demo | Có gì | Chức năng |
| --- | --- | --- | --- | --- |
| 36 | TOEIC · Từ vựng / Ngữ pháp / Chính tả | `#/toeic/vocab` · `#/toeic/grammar` · `#/toeic/dictation` | "Nội dung TOEIC sẽ có ở bản sau" | [index](../index.md) |

- Khung app (menu, header, thanh tab dưới, Cài đặt, Tài khoản) dùng lại của [S1](../../sprint-1/design/screens.md). Danh sách dài dùng [Xem thêm](../../sprint-2/design/components.md#xem-thêm); danh sách ngắn hiện hết.
- Từ, câu ngữ pháp, câu chính tả trong mockup là mẫu tự viết; không chép nội dung có bản quyền.
- Giao diện chỉ hiện chữ cho người học: không tên biến, file, lệnh, model AI, bảng DB, số sprint.
