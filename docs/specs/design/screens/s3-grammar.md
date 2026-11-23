# Màn hình — S3 · Ngữ pháp + Chính tả

Thuộc: [README mockup chung](../README.md). Code: [s3-grammar.js](../demo/js/screens/s3-grammar.js) · [s3-grammar.css](../demo/css/s3-grammar.css) (class `s3g-…`, data-act `s3g:`). Spec: [F4](../../sprint-3/F4-grammar.md), [F5](../../sprint-3/F5-grammar-check.md), [F6](../../sprint-3/F6-grammar-mistakes.md), [F7](../../sprint-3/F7-dictation.md). Từ vựng ở file riêng: [s3-vocab.md](s3-vocab.md).

Mở demo: `docs/specs/design/demo/index.html#/ielts/grammar`. Thêm `?d=mobile|tablet|desktop&t=light|dark`. Ảnh: [screenshots](../screenshots/), tên `s3-grammar-<số>-<tên>-<máy>-<màu>.png` (3 máy × sáng/tối; số trong bảng dưới). Trong repo chỉ giữ 14 màn tiêu biểu (84 ảnh); chụp lại đủ 31 màn bằng `node tools/mockup-shots.mjs --module s3-grammar`.

## Route

| Route | Màn |
| --- | --- |
| `/ielts/grammar` | Trang Ngữ pháp |
| `/ielts/grammar/<chủ đề>` · `/<chủ đề>/<bài>` · `/<chủ đề>/<bài>/practice` | Chủ đề · Bài học · Luyện (toàn màn) |
| `/ielts/grammar/check` · `/check/run` · `/check/result` | Tìm lỗ hổng: giới thiệu · làm (toàn màn) · bản đồ |
| `/ielts/grammar/mistakes` · `/mistakes/practice` | Lỗi sai · luyện lại (toàn màn) |
| `/ielts/dictation` · `/ielts/dictation/<id>` | Chính tả: danh sách · làm (toàn màn) |

`?node=…` (vào từ Đường học) → màn này trả `null`, Đường học tự vẽ màn làm bài rút gọn rồi quay về. Tab "Bài học" cạnh "Ngữ pháp" và tab Shadowing, Phát âm cạnh "Chính tả" là link sang S6, không vẽ ở đây.

Tham số xem trước: `s=new` (người mới) · `state=loading|error` · `at=<câu>` · `r=ok|bad|typo` · `done=1` · `tierdone=1` · `empty=1` · `many=1` · `mode=full|blanks` · `g=ok|bad` · `audio=err` · `dd=speed|replay` · `lv=A1|A2|B1`.

## Màn

| # | Màn | Link | Có gì |
| --- | --- | --- | --- |
| 1 | Ngữ pháp: trang chính | `#/ielts/grammar` | Thẻ **Tiếp theo** (bài kế của chủ đề đang học), "Lỗi sai của tôi · N", "Tìm lỗ hổng", Lọc (Task 1 · Task 2 · Speaking). 4 tầng gập được (A1–A2, Nền tảng, Phát triển, Nâng cao); mở sẵn tầng đang học. Thẻ chủ đề: tên EN + nghĩa VI, thanh tiến độ, "✓ Đã nắm"; chủ đề chưa có nội dung = "Sắp có". Ô Luyện tập tổng hợp (Bộ 1… khoá đến khi xong bài nguồn) |
| 1b | Người mới | `…/grammar?s=new` | Thẻ Tiếp theo = **Tìm lỗ hổng**, mọi chủ đề 0 bài |
| 1c–1d | Đang tải · Lỗi tải | `?state=loading` · `?state=error` | Dùng chung `A.ui.loading` / `A.ui.error` (nút Thử lại) |
| 2 | Chủ đề | `#/ielts/grammar/present-simple` | Danh sách bài: số, tên EN + VI, nhãn Xong / Đang học · Câu 7/20 / Sắp có. Chủ đề không có → màn rỗng + "Về Ngữ pháp" |
| 3 | Bài học | `…/present-simple/2` | Chọn Tiếng Việt / English; ô **Trọng tâm**; mục A, B, C: ví dụ, bảng chia, "Không nói ✗ / Nói ✓", "Vì sao", mẹo Writing/Speaking. Khối **Luyện bài này · 20 câu** (Bắt đầu / Tiếp tục · Câu 7/20 + Bắt đầu lại); ô "Câu của bạn" + **Chấm bằng AI** (nhận xét mẫu) |
| 4 | Luyện: Nhận diện | `…/practice?at=1` | Toàn màn, 20 câu = 4 dạng × 5; thanh số câu; chọn A–D (bấm hoặc phím A–D); Kiểm tra → Enter |
| 4b | Trả lời sai | `…&r=bad` | Đỏ + đáp án đúng + giải thích |
| 5–5c | Điền từ · đúng +10 XP · sai 1 ký tự | `?at=6` · `&r=ok` · `&r=typo` | Ô gõ; sai chính tả 1 ký tự → "Ngữ pháp đã đúng, có 1 từ sai chính tả", cho sửa 1 lần; lần đầu đúng = +10 XP |
| 6 | Sửa lỗi | `?at=11` | Câu có lỗi → gõ lại cả câu; câu đã đúng thì bấm "Câu đã đúng" |
| 7 | Biến đổi câu | `?at=16` | Đề bài trong ngoặc (→ phủ định, → câu hỏi) |
| 8 | Tổng kết | `?done=1&review=1` | Số câu đúng/20, Xem lại đáp án (mở danh sách từng câu), **Bài tiếp** |
| 9 | Tìm lỗ hổng: giới thiệu | `#/ielts/grammar/check` | Mỗi bài 1 câu, không hiện đáp án; bắt đầu từ tầng nào; đúng từ 80% thì mở tầng sau; ~20 giây/câu, thoát giữa chừng làm tiếp được; không cộng XP. Bắt đầu · Xem bản đồ lần trước |
| 10 | Làm bài | `…/check/run` | Toàn màn, 1 câu 4 phương án (phím A–D) + **Tôi không biết**; chip tên bài đang kiểm tra |
| 10b | Xong tầng | `…/run?tierdone=1` | ≥ 80%: "Đủ 80% để mở tầng Nền tảng" + Tiếp tục tầng Nền tảng / Dừng, xem bản đồ. Dưới 80%: dừng ở tầng này + Xem bản đồ |
| 11 | Bản đồ | `…/check/result` | Cấp độ, đúng 17/22, bài cần sửa, chủ đề đã nắm; **Bắt đầu tại đây** (Học bài này); bảng chủ đề × chấm đúng/sai/chưa kiểm tra; Làm lại |
| 12 | Lỗi sai | `#/ielts/grammar/mistakes` | Thẻ "N câu vẫn còn sai" + **Luyện các câu này**; nhóm theo chủ đề › bài, mỗi nhóm có "Luyện N câu"; thẻ câu: dạng, "sai N lần", Bạn trả lời (gạch đỏ), Đáp án đúng, giải thích |
| 12b–12c | Nhiều · Rỗng | `?many=1` · `?empty=1` | 30 câu đầu + "Xem thêm"; rỗng = "Chưa có lỗi sai nào" + Về Ngữ pháp |
| 12d | Luyện lại | `…/mistakes/practice` | Cùng khung Luyện, chỉ các câu đã sai; câu làm đúng được đánh dấu đã sửa; xong → Về Lỗi sai |
| 13 | Chính tả: danh sách | `#/ielts/dictation` | Lọc cấp A1/A2/B1 + chủ đề; thẻ bài: số câu, thời lượng, 2 chế độ, tiến độ, "lần trước 92%"; Bắt đầu / Tiếp tục |
| 13b | Lỗi tải | `?state=error` | Thử lại |
| 14 | Chép câu | `#/ielts/dictation/d1?mode=full` | Toàn màn; Phát · Nghe lại · Tự phát lại · Tốc độ; mỗi từ 1 ô (độ dài ô theo độ dài từ); "Đã điền 0/6 từ", Gợi ý, Chấm; bấm Ctrl phát lại câu |
| 14b | Đã chấm | `…&at=3&g=bad` | Ô đúng xanh, ô sai đỏ + từ đúng; "Câu tiếp" |
| 15 | Điền từ | `…?mode=blanks` | Chỉ ô cho các từ khoá, phần còn lại in sẵn |
| 16 | Lỗi âm thanh | `…&audio=err` | "Không phát được âm thanh" + Thử lại · **Xem câu** (hiện chữ, câu này không tính XP) |
| 17–18 | Tốc độ · Tự phát lại | `…&dd=speed` · `&dd=replay` | Ô chọn: điện thoại = sheet dưới, máy lớn = menu nổi; bấm ra ngoài đóng |
| 19 | Tổng kết | `…&done=1` | Độ chính xác, gợi ý đã dùng, XP; Lưu từ sai vào Từ của tôi · Làm lại · Bài tiếp |

## Đã tự chốt

1. Luyện chỉ có 1 bộ mẫu 20 câu (Present Simple) dùng cho mọi bài; spec không bắt nội dung thật ở bước mockup.
2. Tìm lỗ hổng chỉ 10 câu mẫu tầng A1–A2; tầng khác dùng cùng cách vẽ.
3. Sai chính tả 1 ký tự ở Điền từ không bị chấm sai ngay: báo "ngữ pháp đã đúng" và cho sửa 1 lần, để không phạt lỗi gõ.
4. Lỗi âm thanh không chặn người học: có nút "Xem câu" để vẫn làm được (câu đó không tính XP).
5. "Luyện tập tổng hợp" hiện 🔒 cho mọi bộ vì chưa xong hết bài nguồn; chưa vẽ nội dung bộ.
6. Chấm bằng AI trên trang bài học là ô câu tự đặt, trả nhận xét mẫu; trạng thái hết lượt AI không vẽ ở đây.
7. Bản EN chỉ thêm 3 nhãn (`Chép câu`, `Điền từ`, `Danh sách`) vào `DATA.EN`; còn lại tiếng Việt.

## Còn lại

- Nội dung bài thật (55 bài) và 3 cấp × 10 bài chính tả: để bước code/nội dung F8.
- Tab "Bài học" (S6) và Shadowing, Phát âm (S6) chỉ là link; không vẽ ở đây.

## Bản chạy thật (đợt mockup-real, 2026-11-23)

Ngữ pháp chạy trên `demo/data/grammar.js` (4 tầng, 55 bài có nội dung; tầng Phát triển và Nâng cao mới có 1 + 1 bài, còn lại "Sắp có"). Chính tả (`/ielts/dictation`) và Lỗi sai vẫn là bản mẫu cũ.

| Route | Việc |
| --- | --- |
| `#/ielts/grammar` | Bài kế tiếp · 4 tầng, thẻ chủ điểm có tiến độ thật |
| `#/ielts/grammar/<tầng>/<chủ điểm>` | Danh sách bài + điểm đã làm |
| `#/ielts/grammar/<tầng>/<chủ điểm>/<bài>` | Bài học (nội dung, ví dụ band cao) → "Luyện bài này" |
| `…/practice` | 20–27 câu (nhận diện, điền từ, sửa lỗi, biến đổi), chấm ngay, giải thích VI sau mỗi câu, tổng kết |
| `#/ielts/grammar/next` | Chuyển tới bài chưa làm đầu tiên (Đường học dùng) |
| `#/ielts/grammar/check`, `/check/run`, `/check/result` | Tìm lỗ hổng: 1 câu mỗi chủ điểm của tầng, bản đồ chủ điểm vững / cần học |

- Chấm câu tự nhập: bỏ hoa thường, dấu cuối câu, rút gọn (don't = do not); sai đúng 1 ký tự báo "gần đúng".
- Xong bài: `progress.done('grammar_lesson')`, XP = điểm% ÷ 4 (tối thiểu 5); làm lại không cộng lần 2. Xong Tìm lỗ hổng: +15 XP (`grammar_check`).
- Luồng kiểm: [demo-flow-grammar.mjs](../../../../tools/demo-flow-grammar.mjs) trả lời đúng cả 20 câu bằng đáp án trong dữ liệu; ảnh `screenshots/flow-grammar-*`.

## Chính tả chạy thật (mockup-real, phần của kế hoạch Luyện tập)

- `/ielts/dictation` đọc 30 bài thật từ `data/dictation.js` (A1/A2/B1 × 10 chủ đề, mỗi bài 8 câu, có mp3 trong `data/audio/dictation`). Nạp lười khi mở; mp3 lỗi thì đọc bằng giọng trình duyệt.
- Chấm theo từng từ (đúng / sai), tính % và XP (10 × tỉ lệ đúng, trừ 15% mỗi gợi ý); xong bài → `progress.done('dictation')`.
- Từ gõ sai ghi vào store dùng chung `real-errors` (hiện ở Nhật ký lỗi Viết & Nói); làm lại bài và gõ đúng thì lỗi thành "Đã sửa".
- Kiểm: `node tools/demo-flow-dictation.mjs`.

<!-- screens:begin (generated by tools/mockup-screens-doc.mjs) -->

## Danh sách route (khớp `EP.screens`)

| Route | Mô tả | Module |
| --- | --- | --- |
| `#/ielts/grammar` | 1 · Ngữ pháp: 4 tầng, chủ điểm thật | s3-grammar |
| `#/ielts/grammar?state=loading` | 1c · Ngữ pháp: đang tải | s3-grammar |
| `#/ielts/grammar?state=error` | 1d · Ngữ pháp: lỗi tải | s3-grammar |
| `#/ielts/grammar/a1a2/present-simple` | 2 · Chủ điểm: danh sách bài | s3-grammar |
| `#/ielts/grammar/a1a2/present-simple/1` | 3 · Bài học | s3-grammar |
| `#/ielts/grammar/a1a2/present-simple/1/practice` | 4 · Luyện: câu đầu | s3-grammar |
| `#/ielts/grammar/check` | 9 · Tìm lỗ hổng: giới thiệu | s3-grammar |
| `#/ielts/grammar/check/run` | 10 · Tìm lỗ hổng: làm bài | s3-grammar |
| `#/ielts/grammar/mistakes` | 12 · Lỗi sai | s3-grammar |
| `#/ielts/grammar/mistakes?many=1` | 12b · Lỗi sai: nhiều (Xem thêm) | s3-grammar |
| `#/ielts/grammar/mistakes?empty=1` | 12c · Lỗi sai: rỗng | s3-grammar |
| `#/ielts/grammar/mistakes/practice` | 12d · Lỗi sai: luyện lại | s3-grammar |
| `#/ielts/dictation` | 13 · Chính tả: danh sách | s3-grammar |
| `#/ielts/dictation?state=error` | 13b · Chính tả: lỗi tải | s3-grammar |
| `#/ielts/dictation/d1?mode=full` | 14 · Chính tả: Chép câu | s3-grammar |
| `#/ielts/dictation/d1?mode=full&at=3&g=bad` | 14b · Chính tả: đã chấm có ô sai | s3-grammar |
| `#/ielts/dictation/d1?mode=blanks` | 15 · Chính tả: Điền từ | s3-grammar |
| `#/ielts/dictation/d1?mode=full&audio=err` | 16 · Chính tả: lỗi âm thanh | s3-grammar |
| `#/ielts/dictation/d1?mode=full&dd=speed` | 17 · Chính tả: chọn tốc độ | s3-grammar |
| `#/ielts/dictation/d1?mode=full&dd=replay` | 18 · Chính tả: tự phát lại | s3-grammar |
| `#/ielts/dictation/d1?mode=full&done=1` | 19 · Chính tả: tổng kết | s3-grammar |

<!-- screens:end -->
