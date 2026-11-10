# F2 — Từ của tôi

Thuộc: [Sprint 3](index.md). Route: `/{program}/vocab?tab=mine`.

## Mục tiêu

- Gom mọi từ đã lưu; thêm 1 từ, 1 danh sách hoặc nhập file Anki/Quizlet.

## Logic

- Hàm dùng chung `saveWord({ text, kind, contentRef?, source, sourceRef?, context? })`: màn khác (S2, S4, S6) gọi khi lưu từ. Đã có → không tạo mới, chỉ thêm câu ngữ cảnh.
- Từ tự thêm không có trong thư viện → vẫn lưu và học được khi có nghĩa. Chưa có nghĩa → lưu, gắn nhãn "Thiếu nghĩa", không vào phiên học tới khi thêm nghĩa.
- **Sửa nghĩa:** sửa nghĩa VI của từ đã lưu (từ thư viện: nghĩa riêng của mình, không đổi thư viện).
- **Xoá:** hỏi lại "Xoá <từ> khỏi Từ của tôi? Tiến độ ôn của từ này sẽ mất." → xoá từ và 2 thẻ ôn.
- Danh sách từ: hiện 30 từ, nút "Xem thêm 30" cuối danh sách ([Xem thêm](../sprint-2/design/components.md#xem-thêm)).
- **Nhập file (.txt, .csv):**
  - Cột tách bằng tab, `,` hoặc `;` (đoán theo dòng đầu). Cột 1 = từ, cột 2 = nghĩa.
  - Bỏ dòng trống, dòng bắt đầu `#`, thẻ HTML.
  - Tối đa 500 dòng, file ≤ 1 MB. Quá → "Tối đa 500 từ mỗi lần".
- **Tra bằng AI:** job `vocab_lookup`, chờ tối đa 10 giây. Không có AI → ẩn nút, hiện "AI chưa sẵn sàng — nhập nghĩa tay".

## Luồng

```mermaid
flowchart TD
  A(["+ Thêm từ"]) --> B{"Cách thêm"}
  B -->|Một từ| C["Nhập từ → Tra"]
  C --> D{"Có trong thư viện?"}
  D -->|Có| E["Chọn lưu kèm collocation"]
  D -->|Không| F["Nhập nghĩa tay / Tra bằng AI"]
  E --> S["(Lưu vào Từ của tôi)"]
  F --> S
  B -->|Danh sách / Tải file| G["Kiểm tra"] --> H["Xem trước 3 nhóm"] --> S
  G -.->|Quá 500 dòng| X["Báo lỗi"]
```

## Mô tả

- Đầu tab: "Từ của tôi · N" + "+ Thêm từ".
- Lọc nguồn: Tất cả · Thư viện · Bộ từ · Đọc · Nghe · Viết · Nói · Chính tả · Tự thêm. Lọc loại: Từ · Collocation · Phrasal verb.
- Thẻ nhóm (theo nguồn, vd "Đọc · Test 1"): "N từ đã lưu", "x đến hạn · x mới · x tổng", "Xem từ", "Học N" (hết từ mới → "✓ Đã xong").
- Dòng từ: từ, nghĩa (hoặc nhãn "Thiếu nghĩa"), lần ôn tới, nút Sửa · Xoá.
- Hộp Thêm từ (3 tab):
  - **Một từ:** ô từ + Tra; ô "Bạn gặp nó ở đâu"; mẹo "nên lưu cả collocation".
  - **Một danh sách:** mỗi dòng `từ` hoặc `từ - nghĩa`. Xem trước chia 3 nhóm: Có trong thư viện · Không có · Đã lưu (bỏ qua).
  - **Tải file:** chọn `.txt` / `.csv` → xem trước 3 nhóm như trên → Lưu.
