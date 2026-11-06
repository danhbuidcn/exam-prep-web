# F6 — Chế độ thi

Thuộc: [Sprint 2](index.md). Route: `/ielts/exam`, `/ielts/exam/run/[id]`, `/ielts/exam/run/[id]/review`.

## Mục tiêu

- Thi như thật: làm liền các phần L → R → W → S, không trợ giúp.

## Logic

- Chọn bộ đề → lấy Test số nhỏ nhất chưa thi ở chế độ này; thi hết → Test 1.
- 4 tổ hợp: **Đề đầy đủ** (L+R+W+S) · **Bài thi viết** (L+R+W) · **Speaking** · **Nghe + Đọc** (L+R). Thứ tự luôn L → R → W → S. Trước S4: W, S bị khoá.
- Thời gian: L 32' (30' nghe + 2' kiểm tra) · R 60' · W 60' · S 14'.
- Listening: audio phát 1 lần, Part 1 → 4 liền, không tua. Không lời thoại, ghi chú, tra từ.
- Reading: không ghi chú, tra từ, giải thích; có cờ, tô sáng.
- Đồng hồ phần sau chỉ chạy khi bấm bắt đầu. Hết giờ → tự nộp phần đó.
- Thoát → về danh sách đề không hỏi; đồng hồ phần đang làm vẫn chạy (khác F2/F3: thi thật không có "dừng giờ", nên không có hộp hỏi).
- Band tổng chỉ có khi làm đủ 4 phần.

## Luồng

```mermaid
flowchart TD
  A(["/ielts/exam"]) --> B["Chọn bộ đề + tổ hợp"] --> C["Bắt đầu thi"] --> D["Phần 1"] --> E["Nộp"]
  E --> F["Màn chờ: Xong Listening, tiếp Reading 60 phút"] --> G["Phần 2"] --> H["…"] --> I(["Kết quả"])
```

## Mô tả

**Màn chọn:**

- Có lượt dở: "Tiếp tục bài thi đang làm dở — <tổ hợp> · Phần k/n".
- Danh sách bộ đề: tên, "Chưa làm / Đã làm k lần".
- Tóm tắt: bộ · Academic/General · tổ hợp · số câu + phút (L+R: 80 câu · ~92 phút) · **Bắt đầu thi**. Thiếu đề → "Bộ này chưa có đề Reading".
- Ghi chú: "Chỉ có band tổng khi làm đủ 4 phần trong 1 lượt." · "Listening & Reading chấm ngay, không dùng lượt AI."

**Màn thi:** header tím đậm, không menu trái: × Thoát · "Phần k/n" · **CHẾ ĐỘ THI** · đồng hồ · **Nộp phần thi**.

**Kết quả:**

- Tổ hợp + "MỘT PHẦN" nếu thiếu kỹ năng · bộ · Test · ngày.
- Band tổng, hoặc "—" + "Band tổng chỉ có khi làm đủ 4 phần trong 1 lượt."
- **Việc nên làm tiếp:** kỹ năng thấp nhất, "thấp hơn mục tiêu là X" → **Luyện <kỹ năng>** · **Xem lại đáp án** · **Thi đề khác**.
- Mỗi kỹ năng 1 thẻ: "Đúng x/40", band, thanh 0–9; thấp nhất có nhãn **TẬP TRUNG**.
