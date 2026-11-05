# F2 — Trình phát Shadowing

Thuộc: [Sprint 6](index.md). Route: `/ielts/shadowing/[id]`. Code: `lib/shadowing/`.

## Mục tiêu

- Nghe từng câu, nói theo, biết mình nói khớp bao nhiêu %.

## Logic

### Tuỳ chọn (lưu trên máy, mọi bài)

| Mục | Giá trị | Mặc định |
| --- | --- | --- |
| Tốc độ | 0.5× · 0.75× · 1× · 1.25× · 1.5× | 1× |
| Lặp lại | ×1 · ×2 · ×3 · ×5 · ×10 | ×1 |
| Chờ sau câu | Tắt · Tay · 3s · 5s · 10s · 15s | Tắt |
| Hiện IPA | bật / tắt | tắt |

### Phát

- Phát câu từ `start_ms` tới `end_ms`, đủ số lần lặp rồi xử lý Chờ: Tắt → sang câu ngay · Tay → chờ bấm › · Ns → chờ N giây.
- Câu cuối xong → "Hết bài · Luyện lại từ đầu".
- Tô từ đang đọc (karaoke); tự cuộn giữ câu hiện tại ở giữa.
- Chạm câu → phát câu đó. Chạm từ → tra từ: IPA, 🔊, loại từ, nghĩa VI, **Lưu từ** (vào ôn tập, nguồn `shadowing`).
  - Không có trong `words` → AI `lookup_word`, cache theo từ + câu.
- Dịch: bài VOA có sẵn. Bài người dùng → nút **Dịch** → AI dịch cả bài (≤ 200 câu). Lỗi → "Dịch chưa được, thử lại".
- IPA sinh lúc nạp từ CMUdict.

### Ghi âm + chấm (tại máy)

- Tự dừng sau `min(30, ceil(độ dài câu × 1.5) + 1)` giây.
- Im lặng → "Không nghe được giọng nói — hãy ghi lại và nói rõ vào micro.", không gọi whisper.
- Whisper (`base`) → lời nói. Không lưu file ghi âm.
- So từng từ:
  - Chuẩn hoá: chữ thường, bỏ dấu câu, `5` → `five`.
  - Căn 2 câu bằng dãy con chung dài nhất. Từ khớp = **đúng**; chỗ đó nói từ khác = **sai**; còn lại = **thiếu**. Nói thừa không trừ.
  - % khớp = số từ đúng / số từ câu gốc.
- ≥ 80% "Tốt" · 50–79% "Khá" · < 50% "Thử lại".
- Lần đầu trong ngày 1 câu đạt ≥ 50% → +10 XP.
- Whisper không chạy → "Chưa chấm được: dịch vụ nhận giọng nói chưa chạy".

## Luồng

```mermaid
flowchart TD
  A(["▶ Nghe câu · lặp, chờ"]) --> B["🎤 Ghi âm"] --> C["Nói theo"] --> D["Chấm"] --> E{"Chọn"}
  E -->|Ghi lại| B
  E -->|Câu sau| A
```

## Mô tả

1. Thanh trên: ← · tên bài · "⚙ 1× · ×1" mở Tuỳ chọn.
2. Audio + thanh tiến độ cả bài.
3. "Câu n / N" + công tắc Bản dịch.
4. Lời cả bài, mỗi câu 1 dòng. Câu hiện tại: khung màu, chữ to, dòng IPA, dòng dịch.
5. Đáy: ↻ Nghe lại · ‹ · nút tròn (▶/⏸ hoặc 🎤) · › · chuyển "🎤 Ghi âm" ↔ "🎧 Nghe".
6. Cuối: Bài trước · Bài sau.

- Kết quả chấm: câu gốc tô màu (xanh đúng · đỏ sai · xám gạch thiếu), "Bạn nói: <lời nói>".
