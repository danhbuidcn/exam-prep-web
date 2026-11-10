# F1 — Chọn đề Viết/Nói

Thuộc: [Sprint 4](index.md). Dùng khung Đề thi thử của S2.

## Mục tiêu

- Chọn đề Viết/Nói theo dạng, chủ đề hoặc ngẫu nhiên.

## Logic

- Đề ngẫu nhiên: ưu tiên đề chưa làm.
- Cả đề → tính band. Tick từng Task / Part → bài luyện, không tính band.
- Hết lượt AI hôm nay → vẫn cho làm, báo "Hết lượt AI hôm nay — bài sẽ được chấm vào ngày mai".
- **Dạng Viết (12; 13 khi bật General):** Task 1: Line · Bar · Pie · Table · Map · Process · Mixed. Task 2: Opinion · Discussion · Problem–solution · Two-part · Advantages–disadvantages. Dạng **Thư** (Formal · Semi-formal · Informal) chỉ hiện khi bật General.
- **Nói:**
  - P1, 11 chủ đề: Bản thân & nơi ở · Học tập & công việc · Truyền thông & công nghệ · Thời gian rảnh · Mua sắm & tiền · Con người & dịp lễ · Thiên nhiên & thời tiết · Du lịch · Ăn uống · Thể thao & sức khoẻ · Đời sống hằng ngày.
  - P2, 5 loại cue card: Sự kiện · Đồ vật · Địa điểm · Người · Hoạt động.
  - P3, 8 dạng câu: Quan điểm · Nguyên nhân · Tác động · Ưu–nhược · So sánh · Thay đổi · Dự đoán · Giải pháp. Chọn dạng → hiện khung trả lời gợi ý (vd So sánh: "Back then… whereas nowadays…").

## Luồng

```mermaid
flowchart TD
  A(["Tab Writing / Speaking"]) --> B{"Cách chọn"}
  B -->|Chủ đề| C["Đề"]
  B -->|Dạng| C
  B -->|Ngẫu nhiên| C
  C --> D["Hộp phạm vi"] --> E["Bắt đầu"]
```

## Mô tả

- Tab: công tắc Academic / General; thẻ Đề ngẫu nhiên; thẻ đề: tên, "2 task · 60 phút" hoặc "3 part · ~14 phút", nhãn "Mới".
- Hộp phạm vi Viết: "Đề đầy đủ — 2 task · 60 phút · tính vào band" hoặc tick Task 1 (≥ 150 từ, 20 phút) / Task 2 (≥ 250 từ, 40 phút) → "Luyện 1 phần", "Lưu dưới dạng bài luyện (không tính band)".
- Hộp phạm vi Nói: "Đề đầy đủ — 3 part · ~14 phút" hoặc tick Part 1 (4–5') / Part 2 (3–4') / Part 3 (4–5').
- Theo dạng Viết: mỗi dạng 1 dòng mô tả, "đã làm x / tổng", "Luyện một đề mới".
- Rỗng: "Chưa có đề cho bộ lọc này".
