# F3 — Phiên học / ôn

Thuộc: [Sprint 3](index.md). Route: `/{program}/vocab/review`.

## Mục tiêu

- Học từ mới và ôn từ đến hạn. Thuật toán FSRS (`ts-fsrs`) hẹn ngày ôn tiếp theo.

## Logic

### Cài đặt

Lưu ở `user_settings`. Số mục mỗi lượt và loại bài tập chỉ chỉnh ở ⚙ của dải Hôm nay (trang Từ vựng). Chế độ còn đổi được giữa phiên bằng nút chọn ở header; áp dụng từ thẻ sau và lưu ngay.

| Cài đặt | Giá trị | Mặc định |
| --- | --- | --- |
| Chế độ | Nhận diện · Vận dụng · Kết hợp | Kết hợp |
| Số mục mỗi lượt | 20 · 40 · 50 · Tất cả | 40 |
| Bài tập | Thẻ lật · Trắc nghiệm · Gõ từ · Đặt câu (AI) | 3 cái đầu |

- Nhận diện chỉ có Thẻ lật + Trắc nghiệm. Tắt hết → "Bật ít nhất 1 loại bài tập".

### Thẻ và hàng đợi

- Mỗi mục có 2 thẻ: Nhận diện, Vận dụng. FSRS: nhớ 90%, hẹn tối đa 365 ngày.
- **Học từ mới:** mục chưa có thẻ, lưu trước học trước. Các bước: thẻ giới thiệu → các loại bài tập đang bật, theo thứ tự Trắc nghiệm → Gõ từ (Nhận diện không có Gõ từ).
- **Bắt đầu ôn:** thẻ đến hạn, hạn sớm trước.
- Sai trong phiên → mục quay lại cuối hàng 1 lần.

### Bài tập

| Loại | Màn | Chấm |
| --- | --- | --- |
| Thẻ lật | Mặt trước → Lật → Quên · Khó · Nhớ · Dễ | Theo nút bấm |
| Trắc nghiệm | Nhận diện: chọn nghĩa đúng (4 nghĩa VI). Vận dụng: chọn từ hợp chỗ trống (từ không có câu ví dụ → thấy nghĩa, chọn từ). Phím 1–4 | Đúng → Nhớ · Sai → Quên |
| Gõ từ | Định nghĩa + nghĩa VI + "noun · 8 chữ cái"; Xem gợi ý; Mình không biết | Đúng → Nhớ · Sai → Quên |
| Đặt câu | Chỉ mục đã **Thuộc** ([F1](F1-vocab-page.md)). "Viết 1 câu dùng <từ>" → AI chấm | Đúng hết → Nhớ · lỗi ngữ pháp → Khó · không dùng từ → Quên |

- Phương án nhiễu: cùng loại từ, CEFR gần nhất, nghĩa khác.
- Gõ từ: không phân biệt hoa/thường, nhận biến thể.
- **Dùng gợi ý:** hẹn lại sau 1 ngày, không tăng bậc. Hiện "Chính xác — có dùng gợi ý · lần này không tăng bậc".
- Đặt câu: không có AI → bỏ qua loại này. AI chờ quá 10 giây → "Sẽ chấm sau".

## Luồng

```mermaid
flowchart TD
  A(["Học từ mới / Bắt đầu ôn"]) --> B["Hiện câu hỏi"]
  B --> C["Trả lời"]
  C --> D{"Đúng?"}
  D -->|Đúng| E["Chính xác"]
  D -->|Sai| F["Chưa đúng + đáp án"] -.->|quay lại cuối hàng 1 lần| B
  E --> G["Tiếp · Enter"]
  F --> G
  G --> H{"Còn mục?"}
  H -->|Còn| B
  H -->|Hết| I(["Hoàn thành · +25 XP"])
  A -.->|Không có mục| R["Hôm nay đã xong"]
```

## Mô tả

- Header: ✕ (thoát, lưu phần đã làm) · nút chọn chế độ "Kết hợp ▾" (Nhận diện · Vận dụng · Kết hợp; điện thoại: hộp giữa màn) · "x/N". Không có ⚙.
- Sau mỗi câu: xanh "Chính xác" / đỏ "Chưa đúng" + đáp án, nghĩa VI, ví dụ, "Lần ôn tới: sau N ngày".
- **Hoàn thành:** "Bạn đã ôn N mục và học N mục mới", **+25 XP** (nếu trả lời ≥ 1 câu), Mục mới · Đã ôn · Độ chính xác (lần đầu), "Về trang từ vựng" / "Ôn lại".
- Huy hiệu thẻ 100 / 500 / 1000: đếm mục đã ôn ≥ 1 lần.
- Rỗng: "Hôm nay đã xong. Lưu thêm từ ở Thư viện hoặc Bộ từ."

## Ghi chú mockup chung (2026-11-19)

Demo chung chỉ vẽ kiểu ôn **bằng câu ngữ cảnh** (nhận diện, vận dụng). 3 kiểu **Thẻ lật · Gõ từ · Đặt câu (AI)** chưa vẽ lại trong demo chung, làm ở bước code theo spec này (mockup sprint cũ đã xoá, xem lịch sử git).
