# Màn hình — Sprint 4

> **Mockup hiện hành:** [demo chung](../../design/demo/index.html) (cả project IELTS) · mục lục mọi màn: [design/screens.md](../../design/screens.md) · tài liệu màn của phân hệ: [design/screens/s4-write-speak.md](../../design/screens/s4-write-speak.md).
> Thư mục `demo/` và `screenshots/` cũ của sprint này **thay bởi `docs/specs/design/demo`**; giữ làm tham khảo, chưa xoá (chờ owner duyệt).

Thuộc: [Sprint 4](../index.md). Mockup bấm được: `demo/index.html` (chọn thiết bị, sáng/tối, màn ở thanh trên cùng; dựng ở bước 4–7).

Link mở thẳng 1 màn: `demo/index.html#/<route>?d=desktop|tablet|mobile`. Thêm `&t=dark` để xem màu tối.

AI chấm trong demo là kết quả mẫu cố định. Mic và whisper được mô phỏng.

## Chọn đề (F1)

| # | Màn | Link trong demo | Có gì | Chức năng |
| --- | --- | --- | --- | --- |
| 1 | Writing · danh sách | `#/ielts/mock-tests?tab=writing` | Công tắc Academic / General, thẻ Đề ngẫu nhiên, thẻ đề (nhãn "Mới"), theo chủ đề / theo dạng (12; 13 khi General, có Thư) | [F1](../F1-pick-prompt.md) |
| 2 | Writing · hộp phạm vi | `#/ielts/mock-tests?tab=writing&pick=w1` | Đề đầy đủ (tính band) hoặc tick Task 1 / Task 2 (bài luyện, không tính band) | [F1](../F1-pick-prompt.md) |
| 3 | Writing · theo dạng | `#/ielts/mock-tests?tab=writing&by=type` | Mỗi dạng 1 dòng mô tả, "đã làm x / tổng", Luyện một đề mới | [F1](../F1-pick-prompt.md) |
| 4 | Speaking · danh sách | `#/ielts/mock-tests?tab=speaking` | P1 11 chủ đề, P2 5 loại cue card, P3 8 dạng + khung gợi ý | [F1](../F1-pick-prompt.md) |
| 5 | Speaking · hộp phạm vi | `#/ielts/mock-tests?tab=speaking&pick=s1` | Đề đầy đủ hoặc tick Part 1 / 2 / 3 | [F1](../F1-pick-prompt.md) |
| 6 | Danh sách · rỗng | `#/ielts/mock-tests?tab=writing&empty=1` | "Chưa có đề cho bộ lọc này" | [F1](../F1-pick-prompt.md) |
| 7 | Danh sách · hết lượt AI | `#/ielts/mock-tests?tab=writing&quota=0` | Báo "Hết lượt AI hôm nay — bài sẽ được chấm vào ngày mai", vẫn bắt đầu được | [F1](../F1-pick-prompt.md) |

## Viết (F2)

| # | Màn | Link trong demo | Có gì | Chức năng |
| --- | --- | --- | --- | --- |
| 8 | Task 1 · biểu đồ | `#/ielts/writing/w1?task=1` | 2 cột kéo được; trái đề + biểu đồ vẽ từ JSON; phải ô soạn, "x / 150 words", "Đã tự lưu" | [F2](../F2-writing.md) |
| 9 | Task 1 · Map / Process | `#/ielts/writing/w2?task=1` | Đề dùng ảnh | [F2](../F2-writing.md) |
| 10 | Task 1 · Thư (General) | `#/ielts/writing/w3?task=1` | Tình huống thư thay biểu đồ | [F2](../F2-writing.md) |
| 11 | Task 2 | `#/ielts/writing/w1?task=2` | Đề + mẹo "5' · 30' · 5'", "x / 250 words" | [F2](../F2-writing.md) |
| 12 | Cả đề · 2 tab | `#/ielts/writing/w1` | Thanh trên 1 hàng: ‹ Danh sách · Viết · [Task 1 · Task 2] · đồng hồ 60:00 chung · Nộp bài; "Tối thiểu N từ · M phút" dưới tiêu đề đề | [F2](../F2-writing.md) |
| 13 | Còn 5 phút | `#/ielts/writing/w1?time=low` | Đồng hồ đổi màu | [F2](../F2-writing.md) |
| 14 | Luyện · hết giờ | `#/ielts/writing/w1?task=1&time=over` | "Hết giờ", đồng hồ đếm âm, viết tiếp được | [F2](../F2-writing.md) |
| 15 | Dưới số từ tối thiểu | `#/ielts/writing/w1?task=2&short=1` | Cảnh báo trừ điểm; dưới 125 từ: "Bài quá ngắn để chấm (cần ít nhất N từ)" | [F2](../F2-writing.md) |
| 16 | Nộp · task còn trống | `#/ielts/writing/w1?submit=1` | "Task 2 còn trống — vẫn nộp?" | [F2](../F2-writing.md) |
| 17 | Thoát · lưu nháp | `#/ielts/writing/w1?exit=1` | "Lưu nháp và thoát?" | [F2](../F2-writing.md) |
| 18 | Mất mạng | `#/ielts/writing/w1?offline=1` | "Chưa lưu — đang thử lại", giữ bản trên máy | [F2](../F2-writing.md) |

## Kết quả Viết (F3)

| # | Màn | Link trong demo | Có gì | Chức năng |
| --- | --- | --- | --- | --- |
| 19 | Kết quả · xong | `#/ielts/feedback/writing/f1` | Thẻ band + 4 ô, Mạnh nhất / Tập trung, 4 tiêu chí, Hướng tới Band X | [F3](../F3-writing-result.md) |
| 20 | Phản hồi chi tiết | `#/ielts/feedback/writing/f1?tab=grammar` | Tab 4 tiêu chí; trái 5 chế độ, phải lỗi gạch đỏ → sửa xanh; chip bài ngữ pháp; cụm lặp + 2 cách thay | [F3](../F3-writing-result.md) |
| 21 | Bài mẫu band 9 | `#/ielts/feedback/writing/f1?view=model` | "Đề này chưa có bài mẫu" | [F3](../F3-writing-result.md) |
| 22 | Đang chấm | `#/ielts/feedback/writing/f2` | "Đang chấm…" | [F3](../F3-writing-result.md) |
| 23 | Hết lượt / chưa có khoá | `#/ielts/feedback/writing/f3` · `/f4` | "Hết lượt AI hôm nay…" / "Chưa cấu hình AI"; xem được bài | [F3](../F3-writing-result.md) |
| 24 | Chấm lỗi | `#/ielts/feedback/writing/f5` | "Chấm lỗi: <lý do>" + Chấm lại | [F3](../F3-writing-result.md) |
| 25 | Quá ngắn | `#/ielts/feedback/writing/f6` | "Bài quá ngắn để chấm" | [F3](../F3-writing-result.md) |
| 26 | Cả đề · band chung | `#/ielts/feedback/writing/f7` | Band cả đề = (T1 + 2 × T2) / 3, band từng task | [F3](../F3-writing-result.md) |

## Nói (F4)

| # | Màn | Link trong demo | Có gì | Chức năng |
| --- | --- | --- | --- | --- |
| 27 | Xin quyền micro | `#/ielts/speaking/s1?mic=ask` | Lần đầu xin quyền | [F4](../F4-speaking.md) |
| 28 | Micro bị chặn | `#/ielts/speaking/s1?mic=denied` | Hướng dẫn mở quyền trong Chrome | [F4](../F4-speaking.md) |
| 29 | Part 1 | `#/ielts/speaking/s1?parts=1` | Thanh trên: ‹ Danh sách · Nói · [Part 1 · 2 · 3] · Hoàn thành; hàng 2 "Câu x/y" + dãy số câu (chỉ xem); lời giám khảo, câu hỏi, Nghe lại, đồng hồ, sóng âm, gợi ý độ dài | [F4](../F4-speaking.md) |
| 30 | Part 2 · chuẩn bị | `#/ielts/speaking/s1?parts=2` | Cue card 4 ý, đếm 1:00 | [F4](../F4-speaking.md) |
| 31 | Part 2 · đang nói | `#/ielts/speaking/s1?parts=2&rec=1` | "0:21 / 2:00", sóng âm | [F4](../F4-speaking.md) |
| 32 | Part 2 · đã ghi | `#/ielts/speaking/s1?parts=2&rec=done` | "Đã ghi 0:43" + Ghi lại → Phần tiếp theo | [F4](../F4-speaking.md) |
| 33 | Part 3 | `#/ielts/speaking/s1?parts=3` | Câu thảo luận, tối đa 60 giây | [F4](../F4-speaking.md) |
| 34 | Không nghe thấy giọng | `#/ielts/speaking/s1?parts=1&silent=1` | "Không nghe thấy giọng — Ghi lại?" trước khi sang câu sau | [F4](../F4-speaking.md) |
| 35 | Tải lên lỗi | `#/ielts/speaking/s1?parts=1&upload=err` | Giữ bản ghi, "Thử tải lại" | [F4](../F4-speaking.md) |
| 36 | Giọng giám khảo lỗi | `#/ielts/speaking/s1?parts=1&tts=err` | "Không phát được giọng giám khảo — đọc câu hỏi bên dưới" | [F4](../F4-speaking.md) |
| 37 | Thoát · Tiếp tục | `#/ielts/speaking/s1?exit=1` | Giữ câu đã ghi, có "Tiếp tục" | [F4](../F4-speaking.md) |

## Kết quả Nói (F5)

| # | Màn | Link trong demo | Có gì | Chức năng |
| --- | --- | --- | --- | --- |
| 38 | Kết quả · xong | `#/ielts/feedback/speaking/g1` | Thẻ band, "Đã chấm x/y part", nhãn "ước lượng từ transcript", 4 ô, Hướng tới Band X trỏ đúng câu | [F5](../F5-speaking-result.md) |
| 39 | Fluency | `#/ielts/feedback/speaking/g1?tab=fluency` | Thanh tốc độ 60–200, từ nối, ngập ngừng | [F5](../F5-speaking-result.md) |
| 40 | Pronunciation | `#/ielts/feedback/speaking/g1?tab=pron` | 4 loại lỗi, IPA / nhấn, câu độ tin < 0,6 tô vàng | [F5](../F5-speaking-result.md) |
| 41 | Grammar | `#/ielts/feedback/speaking/g1?tab=grammar` | Tab Lỗi / Đã sửa | [F5](../F5-speaking-result.md) |
| 42 | Grammar · không lỗi | `#/ielts/feedback/speaking/g1?tab=grammar&clean=1` | "Không có lỗi Grammar nào — làm tốt lắm." | [F5](../F5-speaking-result.md) |
| 43 | Câu không chấm | `#/ielts/feedback/speaking/g2` | Nhãn xám "Không chấm" (im lặng / quá ngắn / bỏ qua); P2 có Ghi lại | [F5](../F5-speaking-result.md) |
| 44 | Chờ nhận giọng | `#/ielts/feedback/speaking/g3` | "Chờ nhận giọng", "Chưa chạy whisper" + lệnh | [F5](../F5-speaking-result.md) |
| 45 | Không câu nào đủ chấm | `#/ielts/feedback/speaking/g4` | "Không có câu nào đủ để chấm" | [F5](../F5-speaking-result.md) |
| 46 | Đang chấm · hết lượt · lỗi | `#/ielts/feedback/speaking/g5` · `/g6` · `/g7` | Như Viết (màn 22–24) | [F5](../F5-speaking-result.md) |

## Nâng cấp diễn đạt (F6)

| # | Màn | Link trong demo | Có gì | Chức năng |
| --- | --- | --- | --- | --- |
| 47 | Thẻ lỗi câu | `#/ielts/feedback/writing/f1?card=1` | Câu gốc, "N lỗi trong câu này", ô viết lại, "Bắt đầu từ đây", 3 thẻ + Hiện hết | [F6](../F6-rewrite.md) |
| 48 | Kết quả kiểm tra | `#/ielts/feedback/writing/f1?card=1&checked=1` | "Đã sửa x/y", nhãn Đã sửa / Một phần / Chưa sửa, bản nâng cấp mẫu, Cụm nên giữ | [F6](../F6-rewrite.md) |
| 49 | Xem đáp án | `#/ielts/feedback/writing/f1?card=1&answer=1` | Câu mẫu + cách sửa, không XP | [F6](../F6-rewrite.md) |
| 50 | Nói lại cả câu | `#/ielts/feedback/speaking/g1?card=1&say=1` | Ghi ≤ 45 giây → điền vào ô | [F6](../F6-rewrite.md) |
| 51 | Thẻ từ vựng | `#/ielts/feedback/writing/f1?card=v1` | Bản nâng cấp, lưu cụm, "viết 1 câu dùng <cụm>" | [F6](../F6-rewrite.md) |
| 52 | Hết lượt AI | `#/ielts/feedback/writing/f1?card=1&quota=0` | Khoá Kiểm tra, Xem đáp án vẫn dùng được | [F6](../F6-rewrite.md) |

## Impromptu (F7)

| # | Màn | Link trong demo | Có gì | Chức năng |
| --- | --- | --- | --- | --- |
| 53 | Sẵn sàng | `#/ielts/impromptu` | Chọn Part + danh mục, "Nhấn Quay để nhận chủ đề", Quay | [F7](../F7-impromptu.md) |
| 54 | Đã quay | `#/ielts/impromptu?spin=done` | Chủ đề, Bắt đầu / Quay chủ đề khác | [F7](../F7-impromptu.md) |
| 55 | Part 1 | `#/ielts/impromptu/run?part=1` | Thanh trên: ‹ Danh sách · Impromptu · Lịch sử · icon thanh trượt (Cài đặt) (không có nút sáng/tối); "Câu n/4", đồng hồ, nút ghi; nút **Gợi ý** mở khung ARE, 3 chip "Thử dùng", ô ghi chú, "Xem một hướng mở đầu" | [F7](../F7-impromptu.md) |
| 56 | Part 2 | `#/ielts/impromptu/run?part=2` | Cue card, chuẩn bị 1 phút; nút **Gợi ý** mở ~6 cụm từ + khung PPF | [F7](../F7-impromptu.md) |
| 57 | Part 3 | `#/ielts/impromptu/run?part=3` | 3 câu; nút **Gợi ý** mở khung PEEL | [F7](../F7-impromptu.md) |
| 58 | Cài đặt | `#/ielts/impromptu?set=1` | Âm thanh khi quay, Chuẩn bị P2 (Tắt / 30 giây / 1 phút), Nhận xét tiếng Việt, Hiện gợi ý ngay; lưu trên máy | [F7](../F7-impromptu.md) |
| 59 | Lịch sử | `#/ielts/impromptu/history` | Ngày, part, chủ đề, band / trạng thái | [F7](../F7-impromptu.md) |
| 60 | Lịch sử · rỗng | `#/ielts/impromptu/history?empty=1` | "Chưa có lượt nào. Quay một chủ đề và ghi âm để bắt đầu." | [F7](../F7-impromptu.md) |

## Nhận xét (F8)

| # | Màn | Link trong demo | Có gì | Chức năng |
| --- | --- | --- | --- | --- |
| 61 | Danh sách | `#/ielts/feedback` | Lọc Tất cả · Viết · Nói; thẻ với band / trạng thái (Đang chấm · Chờ lượt AI · Chờ nhận giọng · Lỗi — Chấm lại); 20 thẻ/trang | [F8](../F8-feedback-list.md) |
| 62 | Rỗng · bài mẫu | `#/ielts/feedback?empty=1` | 2 bài mẫu (1 Viết, 1 Nói) nhãn "Mẫu", chỉ đọc, nút Làm một đề | [F8](../F8-feedback-list.md) |
| 63 | Nhật ký lỗi · Viết & Nói | `#/ielts/error-log?tab=ws` | "N lỗi lặp từ M chỗ sửa", thẻ lỗi, chip bài ngữ pháp, Luyện ngay | [F8](../F8-feedback-list.md) |
| 64 | Lỗi lặp · rỗng | `#/ielts/error-log?tab=ws&empty=1` | "Chưa có lỗi Viết/Nói nào được ghi" | [F8](../F8-feedback-list.md) |

## Trạng thái dùng chung

| Trạng thái | Nơi có |
| --- | --- |
| Rỗng | màn 6, 60, 62, 64 |
| Đang tải / đang chấm | màn 22, 46 |
| Lỗi | màn 18, 24, 28, 35, 36, 46 |
| Hết lượt AI | màn 7, 23, 46, 52 |
