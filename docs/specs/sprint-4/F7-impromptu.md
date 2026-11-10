# F7 — Impromptu

Thuộc: [Sprint 4](index.md). Route: `/ielts/impromptu`, `/ielts/impromptu/history`.

## Mục tiêu

- Luyện phản xạ nói: quay chủ đề ngẫu nhiên, nói ngay, có khung gợi ý.

## Logic

- Quay ~1 giây → chủ đề ngẫu nhiên, không lặp 5 chủ đề gần nhất.
- Danh mục P1, P3: Ngẫu nhiên · Đời sống hằng ngày · Con người · Du lịch & địa điểm · Công việc & tiền bạc · Công nghệ & truyền thông · Học tập.
- Danh mục P2: Ngẫu nhiên · Một người · Một địa điểm · Một đồ vật · Một sự kiện · Một hoạt động.

| Part | Nội dung | Khung | Ghi tối đa |
| --- | --- | --- | --- |
| 1 | 4 câu, không chuẩn bị | ARE: Trả lời → Lý do → Ví dụ | 30 giây / câu |
| 2 | Cue card + ~6 cụm từ, ~4 từ nối | PPF: Quá khứ → Hiện tại → Tương lai | 2:00 |
| 3 | 3 câu thảo luận | PEEL: Ý chính → Giải thích → Ví dụ → Liên kết | 60 giây / câu |

- Ghi âm và chặn im lặng / < 5 từ: như [F4](F4-speaking.md), [F5](F5-speaking-result.md). Câu cuối xong → 1 job chấm cả lượt.
- Thoát giữa chừng: giữ câu đã ghi, không chấm.
- XP: nộp Impromptu +20 XP như Nói thường; tự sửa +20 như [F6](F6-rewrite.md).
- Cài đặt (lưu trên máy, không lưu DB, khác Cài đặt S1): Âm thanh khi quay (bật) · Chuẩn bị P2: Tắt / 30 giây / 1 phút (mặc định 1 phút) · Nhận xét tiếng Việt (bật) · Hiện gợi ý ngay (tắt).

## Luồng

```mermaid
flowchart TD
  A(["Chọn Part + danh mục"]) --> B["Quay"] --> C{"Chọn"}
  C -->|Bắt đầu| D["Nói từng câu"] --> E["Chấm"] --> F["Kết quả · F5"]
  C -->|Quay chủ đề khác| B
```

## Mô tả

- Toàn màn hình, không menu trái. Header: ← Thoát (lần 1 về Sẵn sàng, lần 2 về Dashboard) · Lịch sử · sáng/tối · Cài đặt.
- Sẵn sàng: "Nhấn Quay để nhận chủ đề" + **Quay**.
- Mỗi câu mặc định chỉ có: chủ đề / câu hỏi, đồng hồ, nút ghi, "Câu n/4". **Gợi ý** (nút bật/tắt, mặc định ẩn; Cài đặt "Hiện gợi ý ngay" bật thì hiện sẵn) mở ra: gợi ý độ dài, khung (ARE / PPF / PEEL), 3 chip "Thử dùng" (bấm → chèn vào ô ghi chú), ô ghi chú; P2 thêm ~6 cụm từ; P1 thêm link "Xem một hướng mở đầu" (2 câu mẫu + "Đừng học thuộc — nói theo cách của bạn").
- Lịch sử: ngày, part, chủ đề, band hoặc trạng thái. Rỗng: "Chưa có lượt nào. Quay một chủ đề và ghi âm để bắt đầu."
