# F2 — VOA

Thuộc: [Sprint 8](index.md).

## Mục tiêu

- Kho bài VOA cho shadowing và chính tả.

## Logic

- `fetch-voa`: RSS 3 cấp + Let's Learn English 1–2 → trang bài → MP3 (`*_hq.mp3`), transcript, "Words in This Story", ngày, cấp.
- Bỏ bài ghi nguồn AP / Reuters / AFP; bỏ bài thiếu MP3 hoặc transcript.
- Crawl 1 lần vào `content/raw/voa/<id>/`; chạy lại bỏ qua bài đã có; cách ≥ 1 giây / lần gọi.
- Tách câu → `align-whisper` → thời điểm từng từ. Câu khớp chữ < 85% → bỏ câu, ghi báo cáo.
- Cấp: Beginning → A2 · Intermediate → B1 · Advanced → B2. `source = 'voa'`, `license = 'public-domain'`.
- Chính tả: câu 5–20 từ từ bài A2–B1 (dùng mốc giờ, không cắt file).
- Dịch VI từng câu: không làm sẵn; AI dịch khi người học bấm.
- **Đích:** local: mọi bài lọc được. Cloud: 300 bài (ưu tiên A2–B1, ≤ 6 phút), 1.000 câu chính tả.

## Luồng

```mermaid
flowchart TD
  A(["RSS"]) --> B["Trang bài"] --> C["Lọc"] --> D["Lưu raw"] --> E["Tách câu"] --> F["Căn giờ"] --> G["Nạp media + câu + chính tả"]
```
