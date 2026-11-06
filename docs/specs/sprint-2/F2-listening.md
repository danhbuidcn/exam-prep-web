# F2 — Làm bài Listening

Thuộc: [Sprint 2](index.md). Route: `/ielts/listening/[id]?parts=1,2&feedback=instant|end`.

## Mục tiêu

- Làm bài nghe giống thi thật; tải lại trang không mất bài, không mất giờ.

## Logic

- **Đồng hồ:** cả đề đếm ngược 32:00 (30' nghe + 2' kiểm tra); luyện phần đếm lên. Hết giờ → tự nộp. Giờ hết hạn lưu ở server (`deadline_at`).
- **Audio:** tự phát Part đang mở; đổi Part → phát Part đó; nghe lại được. Chưa có file audio (đề mẫu) → trình duyệt đọc lời thoại, mỗi người nói 1 giọng.
- **Lưu tự động:** mỗi đáp án lưu sau 1 giây. Mất mạng → giữ tạm, báo "Chưa lưu được, đang thử lại".
- **Kiểm tra khi làm** (chỉ luyện phần): bấm Kiểm tra → hiện ✗ / ✓ + **Vì sao**; câu bị khoá.
- **Cờ (đánh dấu xem lại):** bấm cờ cạnh câu → câu tô cam, toast "Đã đánh dấu câu N. Bấm \"Đã đánh dấu\" ở đáy để quay lại". Bấm lại → bỏ cờ. Cờ chỉ để nhắc mình, không ảnh hưởng điểm, lưu theo lượt làm.
- **Tô sáng, ghi chú:** lưu theo lượt làm, còn khi làm tiếp.
- **Tra từ:** chọn 1 từ → nghĩa từ bảng `words` (S3) + nút **Lưu** (thêm vào ôn tập). Không có → "Chưa có trong từ điển", vẫn Lưu được.

| Dạng câu | Cách nhập |
| --- | --- |
| Note / form / table / sentence / summary / flow-chart | Ô chữ trong dòng hoặc ô bảng |
| Multiple choice 1 đáp án | Chọn 1 trong A–C |
| Multiple choice chọn 2 | 1 thẻ cho 2 câu, chọn tối đa 2 |
| Matching | Kéo thả, hoặc chạm lựa chọn rồi chạm ô |
| Diagram / map | Ảnh + ô chữ theo số câu |
| Short answer | Ô chữ dưới câu |

## Luồng

```mermaid
flowchart TD
  A(["Vào bài"]) --> B["Audio Part 1"] --> C["Trả lời · bấm số câu để nhảy"] --> D["Nộp"]
  D --> E{"Còn câu trống?"}
  E -->|Có| F{"Hỏi lại"}
  F -->|Tiếp tục làm| C
  F -->|Vẫn nộp| G["Kết quả · F5"]
  E -->|Không| G
  C -.->|Thoát cả đề| H["Hỏi lại"]
  C -.->|Thoát luyện phần| I["Thoát, lưu dở"]
```

## Mô tả

- Bố cục: header · trái audio + lời thoại · phải câu hỏi · đáy bảng số câu.
- Header: ← Thoát · tên đề · tab Part 1–4 · đồng hồ · Tô sáng · Ghi chú · "x/40" · **Nộp bài** (luyện: "Hoàn thành").
- Lời thoại: nút Hiện/Ẩn; ẩn trong Chế độ thi.
- **Thanh số câu (đáy)** chỉ hiện câu của phần đang mở, để đề 120–200 câu vẫn gọn (tối đa ~40 ô cùng lúc):
  - Trái: `‹ Part 2 · 11–20 ›` đổi phần.
  - Giữa: các ô số của phần đang mở. Câu đã làm tô đặc, câu có cờ chấm cam.
  - Các phần khác thu thành chip `Part 1 · 8/10`; bấm để nhảy sang phần đó. Nhiều phần thì cuộn ngang.
  - Điện thoại: bỏ hàng chip; hàng trên = `‹ Part ›` + cờ (icon + số) + **Tất cả**; hàng dưới = ô số cuộn ngang, câu chưa làm đầu tiên có viền đậm.
  - Phải: nút **Đã đánh dấu N** (nhảy tới câu có cờ kế tiếp, qua mọi phần; N = 0 thì mờ) và **Xem tất cả** (bảng cuộn được, chia theo phần, đủ mọi câu; điện thoại mở dạng tờ trượt).
- Hộp nộp bài, nếu có cờ: thêm dòng "Bạn còn N câu đánh dấu xem lại: 5, 12".
- Hỏi khi nộp thiếu: "Nộp bài khi còn N câu chưa trả lời? Câu trống tính sai, không sửa được sau khi nộp."
- Hỏi khi thoát: "Rời khỏi bài thi này? Bài dở sẽ không được chấm, bạn có thể làm tiếp sau."
