# F3 — Bảng 44 âm

> 2026-11-20: thành trang tham khảo của [F8 Lộ trình phát âm](F8-pronunciation-path.md); route chuyển sang `/ielts/pronunciation/sounds`. 44 âm = 12 nguyên âm đơn · 8 nguyên âm đôi · 24 phụ âm.

Thuộc: [Sprint 6](index.md). Route: `/ielts/pronunciation/sounds[?family=vowel|diph|cons]`, `/sounds/[id]`, `/sounds/[id]/practice` (id: phụ âm 1–24, nguyên âm đơn 25–36, nguyên âm đôi 37–44). Code: `lib/pronunciation/`.

## Mục tiêu

- Học từng âm qua video, luyện đọc 10 từ có chấm.

## Logic

- 44 âm: 24 phụ âm · 12 nguyên âm đơn · 8 nguyên âm đôi.
- Ghi ≤ 10 giây, tự dừng khi lặng ≥ 1,5 giây sau khi đã nói. Im lặng hết → "Không nghe được giọng nói", không tính.
- **Đạt** khi máy nghe ra đúng từ, hoặc từ cùng cách đọc (vd `sea` = `see`).
- Điểm từ = đạt ? độ tin × 100 : 0. Tính tại máy, không gọi AI.
- Mỗi từ lấy lần tốt nhất trong phiên. Điểm phiên = trung bình 10 từ (bỏ qua = 0).
- **Đã luyện** = số âm có ≥ 1 phiên. **Trung bình** = trung bình điểm tốt nhất các âm đã luyện.
- **Âm cần luyện:** âm điểm thấp nhất và < 70 → không có thì âm chưa luyện đầu tiên (mặc định /p/) → đủ 44 âm ≥ 70 thì âm thấp nhất.
- Audio mẫu: file có sẵn, không có → giọng trình duyệt.

## Luồng

```mermaid
flowchart TD
  A(["Danh sách"]) --> B["Chọn âm"] --> C["Video + mẹo"] --> D["Luyện 10 từ"]
  D --> E["Nghe mẫu"] --> F["Ghi"] --> G["✓ / ✗ + %"] --> H{"Còn từ?"}
  H -->|Còn| E
  H -->|Hết| I["Màn tổng"]
```

## Mô tả

- **Bảng 44 âm:** "‹ Lộ trình phát âm"; "Đã luyện x/44" · "Trung bình y%"; thẻ "Âm cần luyện"; tab Tất cả 44 · Nguyên âm đơn 12 · Nguyên âm đôi 8 · Phụ âm 24; mỗi nhóm 1 bảng: Âm · Ví dụ (+ ghi chú giọng Mỹ) · Cách viết hay gặp (vd /iː/: ee, ea, e, ie, ey) · Điểm tốt nhất; < 768 mỗi âm 2 dòng.
- **Trang âm:** ← Bảng 44 âm · cách viết hay gặp · video YouTube nhúng (không có → ẩn) · IPA lớn · mẹo khẩu hình (1–3 câu) · "Luyện âm này — ghi âm và chấm từng từ".
- **Trang luyện** (toàn màn):
  1. Quay lại · âm · "Từ n/10" · điểm từ.
  2. "Cách phát âm /x/": mẹo, Nghe âm, 4 cặp từ dễ nhầm (vd ship / sheep).
  3. "Đọc từ này": từ + IPA + Nghe mẫu.
  4. Mic tròn: "Bấm để ghi — tối đa 10 giây".
  5. Bỏ qua.
- Sau mỗi từ: ✓/✗, %, "Máy nghe thành: <lời nói>", Thử lại · Từ sau.
- Màn tổng: điểm phiên, từ sai + nghe mẫu, Luyện lại · Âm khác.
