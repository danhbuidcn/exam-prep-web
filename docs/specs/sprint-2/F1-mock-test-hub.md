# F1 — Danh sách đề + lịch sử

Thuộc: [Sprint 2](index.md).

## Mục tiêu

- Chọn đề nhanh: theo kỹ năng, chủ đề, dạng câu; làm tiếp bài dở; xem lịch sử.

## Logic

- **Đề ngẫu nhiên:** chọn trong tab kỹ năng đang mở (Reading: theo công tắc Academic / General đang chọn); ưu tiên đề chưa nộp lần nào; hết thì chọn đề nộp lâu nhất.
- **Đang làm dở:** lượt mới nhất có `status = 'in_progress'`.
- **Làm lại từ đầu:** xoá lượt dở + đáp án.
- **Theo chủ đề:** 13 chủ đề: Xã hội & Văn hoá · Kinh doanh & Công việc · Giáo dục · Nghệ thuật · Khoa học & Công nghệ · Môi trường · Sức khoẻ · Lịch sử · Du lịch & Giao thông · Động vật & Thiên nhiên · Thành phố & Kiến trúc · Tâm lý & Hành vi · Đời sống hằng ngày. Mỗi lần luyện = 1 Part (~8 phút) hoặc 1 Passage (20 phút).
- **Theo dạng câu:** tỉ trọng = trung bình (số câu dạng đó / số câu của phần), làm tròn %.
  - Listening (10): Note/Form completion · Multiple choice · Matching features · Table completion · Sentence completion · Diagram/Map labelling · Flow-chart completion · Summary completion · Matching information · Short answer.
  - Reading (14): Multiple choice · True/False/Not Given · Yes/No/Not Given · Summary completion · Note completion · Table completion · Sentence completion · Flow-chart completion · Diagram labelling · Short answer · Matching information · Matching features · Matching headings · Matching sentence endings.

## Luồng

```mermaid
flowchart TD
  A(["Chọn tab kỹ năng"]) --> B["Chọn đề"] --> C{"Hộp phạm vi"}
  C -->|Cả đề · chọn sẵn| D["Bắt đầu đề đầy đủ"]
  C -->|Tick ≥ 1 phần| E{"Cách kiểm tra"}
  E -->|Kiểm tra khi làm| F["Luyện k phần · N câu"]
  E -->|Làm hết rồi kiểm tra| F
```

## Mô tả

**Màn `/ielts/mock-tests`** (trên → dưới):

- Dòng tiêu đề: tên trang + nút **Chế độ thi** (mở `/ielts/exam`; trang đó có nút "← Đề thi thử").
- Hàng điều khiển (1 hàng): tab kỹ năng Reading · Listening · Writing · Speaking (W/S: "Sắp có" tới S4) bên trái; **Xem theo** bên phải: Tất cả · Theo chủ đề · Theo dạng đề · Lịch sử. 3 view sau chỉ có hàng "Xem theo", không có tab kỹ năng.
- Reading: dòng nhỏ "Academic · Đổi sang General" (mặc định theo hồ sơ), không còn công tắc to.
- Nút **Đề ngẫu nhiên** (cùng hàng với dòng Academic): mở thẳng đề, không còn thẻ riêng.
- Thẻ **Đang làm dở** chỉ hiện khi có lượt dở: tên đề, "đã làm x/40 câu", **Tiếp tục** / **Làm lại**.
- Lọc nguồn đề, có đếm.
- Thẻ đề: tên bộ, Test N, "40 câu · 32 phút" (L) / "40 câu · 60 phút" (R), nhãn "Mới" / "Đang làm dở" / "Đã luyện k/4 phần" (L) hoặc "k/3 phần" (R).

**Hộp phạm vi:**

- Cả đề: "40 câu · 32 phút · tính vào band" (L: 30 phút nghe + 2 phút kiểm tra; R: 60 phút).
- Luyện phần: L Part 1–4 (Q1–10, 11–20, 21–30, 31–40); R Passage 1–3. Phần đã luyện có "✓ Đã luyện".
- Ghi chú: "Lưu là bài luyện, không tính band".

**Hộp làm lại:** "Làm lại đề này từ đầu? Bài làm dở sẽ bị xoá, không hoàn tác." → **Giữ bài làm** / **Xoá & làm lại**.

**Lịch sử `?view=history`:**

- Lọc: Tất cả · Chế độ thi · Đề đầy đủ · Luyện phần · Đầu vào (S5).
- Thẻ: ngày, kỹ năng, chế độ, tên đề, điểm, band hoặc x/N, thời gian, **Xem lại →**.
- Rỗng: "Chưa có bài nào. Làm một đề để bắt đầu."
