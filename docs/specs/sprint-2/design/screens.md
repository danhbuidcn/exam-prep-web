# Màn hình — Sprint 2

> **Mockup hiện hành:** [demo chung](../../design/demo/index.html) (cả project IELTS) · mục lục mọi màn: [design/screens.md](../../design/screens.md) · tài liệu màn của phân hệ: [design/screens/s2-tests.md](../../design/screens/s2-tests.md).
> Thư mục `demo/` và `screenshots/` cũ của sprint này **thay bởi `docs/specs/design/demo`**; giữ làm tham khảo, chưa xoá (chờ owner duyệt).

Thuộc: [Sprint 2](../index.md). Mockup bấm được: [demo/index.html](demo/index.html) (chọn thiết bị, sáng/tối, màn ở thanh trên cùng).

Link mở thẳng 1 màn: `demo/index.html#/<route>?d=desktop|tablet|mobile`. Thêm `&t=dark` để xem màu tối.

| # | Màn | Link trong demo | Có gì | Chức năng |
| --- | --- | --- | --- | --- |
| 1 | Danh sách đề · Reading | `#/ielts/mock-tests` | nút Chế độ thi, 1 hàng (tab kỹ năng + Xem theo: Tất cả · Theo chủ đề · Theo dạng đề · Lịch sử), dòng "Academic · Đổi sang General", nút Đề ngẫu nhiên, thẻ Đang làm dở (chỉ khi có), lọc nguồn, thẻ đề | [F1](../F1-mock-test-hub.md) |
| 2 | Danh sách đề · Listening | `#/ielts/mock-tests?tab=listening` | Như trên, thẻ đề "40 câu · 32 phút" | [F1](../F1-mock-test-hub.md) |
| 3 | Hộp phạm vi | `#/ielts/mock-tests?tab=listening&scope=m1t1` | Cả đề · luyện từng Part · "✓ Đã luyện" · cách kiểm tra | [F1](../F1-mock-test-hub.md) |
| 4 | Hộp làm lại | `#/ielts/mock-tests?redo=1` | "Giữ bài làm" / "Xoá & làm lại" | [F1](../F1-mock-test-hub.md) |
| 5 | Theo chủ đề / Theo dạng đề | `#/ielts/mock-tests?view=topic` · `?view=type` | 13 chủ đề · dạng câu kèm tỉ trọng % | [F1](../F1-mock-test-hub.md) |
| 6 | Lịch sử | `#/ielts/mock-tests?view=history` | Lọc, thẻ lượt làm, trạng thái rỗng | [F1](../F1-mock-test-hub.md) |
| 7 | Làm Listening | `#/ielts/listening/m1t1` | Audio, lời thoại, câu hỏi, bảng số câu, đồng hồ 32:00 | [F2](../F2-listening.md) |
| 8 | Luyện 1 Part (kiểm tra ngay) | `#/ielts/listening/m1t1?parts=1&feedback=instant` | Đồng hồ đếm lên, Kiểm tra → ✓ ✗ + Vì sao | [F2](../F2-listening.md) |
| 9 | Hộp nộp thiếu câu / thoát | nút **Nộp bài** · **← Thoát** | Hỏi lại như F2; nộp có cờ thì nhắc số câu đánh dấu | [F2](../F2-listening.md) |
| 9b | Thanh số câu đề 120 câu | `#/ielts/listening/m1t1?big=1` · `&grid=1` | Thanh đáy theo phần, chip các phần khác, **Đã đánh dấu N**, **Xem tất cả** (chỉ mẫu bố cục) | [F2](../F2-listening.md) |
| 10 | Làm Reading | `#/ielts/reading/m1t1` | 2 cột (điện thoại: 2 tab), tô sáng, Giải thích, 14 dạng câu mẫu | [F3](../F3-reading.md) |
| 11 | Kết quả cả đề | `#/ielts/listening/m1t1/result?attempt=a1` | Thẻ band, CEFR, +XP, dạng yếu, xem lại, "Vì sao" | [F5](../F5-result.md) |
| 12 | Kết quả luyện phần | `#/ielts/reading/m1t1/result?attempt=a2` | x/N, không band, nhanh / chậm hơn mục tiêu | [F5](../F5-result.md) |
| 13 | Đã xem đáp án trước | `#/ielts/listening/m1t1/result?attempt=a3` | Chỉ điểm thô, báo không tính band | [F4](../F4-scoring.md) |
| 14 | Chế độ thi · chọn | `#/ielts/exam` | Bộ đề, 4 tổ hợp, tóm tắt, Bắt đầu thi | [F6](../F6-exam-mode.md) |
| 15 | Chế độ thi · làm bài | `#/ielts/exam/run/e1` | Header tím, không menu, đồng hồ, Nộp phần thi | [F6](../F6-exam-mode.md) |
| 16 | Chế độ thi · màn chờ | `#/ielts/exam/run/e1?wait=1` | "Xong Listening, tiếp Reading 60 phút" | [F6](../F6-exam-mode.md) |
| 17 | Chế độ thi · kết quả | `#/ielts/exam/run/e1/review` | Band tổng hoặc "—", Việc nên làm tiếp, thẻ kỹ năng | [F6](../F6-exam-mode.md) |
| 18 | Nhật ký lỗi · Câu sai | `#/ielts/error-log` | Điểm mất ở đâu, lọc, thẻ lỗi, Đổi lý do | [F7](../F7-error-log.md) |
| 19 | Nhật ký lỗi · Bản đồ paraphrase | `#/ielts/error-log?tab=map` | Cặp cụm từ, Lưu vào ôn từ vựng | [F7](../F7-error-log.md) |
| 20 | Nhật ký lỗi · Viết & Nói | `#/ielts/error-log?tab=ws` | "Sắp có" | [F7](../F7-error-log.md) |
| 21 | Nhật ký lỗi · rỗng | `#/ielts/error-log?empty=1` | "Chưa có lỗi nào trong 30 ngày…" | [F7](../F7-error-log.md) |
| 22 | Máy tính band | `#/ielts/tools` | 5 thẻ, kết quả hiện ngay, Đặt lại, Cách tính, hỏi đáp | [F8](../F8-band-calculator.md) |

- Khung app (menu, header, thanh tab dưới, Cài đặt, Tài khoản) dùng lại của [S1](../../sprint-1/design/screens.md).
- Đề trong mockup là đề mẫu tự viết, ngắn hơn đề thật; không chép đề có bản quyền.
- Màu kỹ năng (Nghe sky · Đọc violet · Viết amber · Nói rose) và màu tô sáng lấy từ [design-system.md](../../design-system.md).
- Giao diện chỉ hiện chữ cho người học: không tên biến, file, lệnh, model AI, bảng DB, số sprint.
