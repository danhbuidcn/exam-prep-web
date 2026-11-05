# F2 — Kiểm tra đầu vào Đọc + Nghe

Thuộc: [Sprint 5](index.md). Route: `/ielts/diagnostic`, `/ielts/diagnostic/run`.

## Mục tiêu

- Tìm band khởi đầu Đọc, Nghe trong ~10 phút, câu hỏi tự đổi độ khó.

## Logic

- Đọc 3 phần nhỏ (testlet) → Nghe 3 phần. 1 testlet = 1 nhóm câu (4–10 câu).
- Không đồng hồ, không hiện đúng/sai. Chỉ giữ trên trình duyệt: tải lại = làm lại.
- Phải trả lời ≥ 1 câu mới bấm Tiếp; câu trống = sai.

**Đổi độ khó** (`lib/plan/adaptive.ts`, không AI):

| Mức | Band testlet |
| --- | --- |
| Dễ | 2.5 + 2.0 × p |
| Vừa | 4.0 + 2.0 × p |
| Khó | 5.5 + 2.0 × p |

- `p` = tỉ lệ đúng (0–1). Testlet đầu: mức Vừa.
- `p ≥ 0.7` → lên 1 mức · `p ≤ 0.4` → xuống 1 mức · còn lại giữ.
- Chọn ngẫu nhiên trong kho cùng kỹ năng + mức, chưa dùng, ưu tiên chưa gặp lần trước.
- Band kỹ năng = trung bình testlet 2 và 3, làm tròn 0.5. Band tổng = (R + L) / 2, làm tròn kiểu IELTS.
- Ví dụ: Vừa 83% (5.7) → Khó 50% (6.5) → Khó 33% (6.2) → R = 6.5.
- Kho thiếu mức → lấy mức gần nhất. Kho rỗng cả kỹ năng → bỏ kỹ năng đó.
- Lưu 2 lượt (`mode = 'diagnostic'`). Không XP, không ghi Nhật ký lỗi.

## Luồng

```mermaid
flowchart TD
  A(["Giới thiệu"]) --> B["Bắt đầu"] --> C["3 testlet Đọc"] --> D["3 testlet Nghe"] --> E["Kết quả"] --> F["Cập nhật lộ trình"] --> G["/ielts/plan"]
```

## Mô tả

- **Giới thiệu:** "Tìm band khởi đầu · ~10 phút · tự đổi độ khó · cập nhật lộ trình ngay". Hộp vàng: "Làm một lần cho xong — tải lại trang là làm lại từ đầu". Nút: Bắt đầu · Tự khai band (→ Cài đặt) · Chỉ làm Viết & Nói →.
- **Làm bài:** "× Thoát" (không lưu) · "Đang xác định trình độ của bạn" · "{Kỹ năng} · Testlet n/3". Đọc: bài trái, câu phải. Nghe: trình phát trái (nghe lại không giới hạn). Dùng lại câu hỏi của S2.
- **Kết quả:** band tổng "Ước tính" + thẻ Đọc, Nghe. "Ước tính nhanh từ bài ngắn. Một đề thi thử được chấm luôn chính xác hơn." Thẻ "Hoàn thiện 4 kỹ năng". Nút Làm lại · Cập nhật lộ trình →.
- Audio lỗi → "Thử lại", vẫn trả lời được.
