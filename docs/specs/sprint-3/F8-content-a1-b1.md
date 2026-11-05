# F8 — Nội dung thật A1–B1

Thuộc: [Sprint 3](index.md). Nguồn, giấy phép: [content.md](../architecture/content.md).

## Mục tiêu

- Có nội dung thật A1–B1 để học ngay sau sprint.

## Logic

| Nội dung | Số lượng | Nguồn |
| --- | --- | --- |
| Từ | 5.021 từ A1–B1 | `content/vocab/a1-b1.jsonl`. Nghĩa VI + chủ đề do AI sinh theo lô ~50 từ, ghi file riêng; duyệt 100 từ trước khi nạp |
| Bộ từ | Tự sinh | Cấp × chủ đề, ≤ 50 từ/bộ |
| Collocations | 12 chủ đề × 20 cụm | Claude viết |
| Phrasal verbs | 8 tiểu từ × 10 cụm | Claude viết |
| Ý tưởng | 2 chủ đề × 8 ý | Claude viết |
| Ngữ pháp A1–A2 + Nền tảng | 22 chủ đề, đủ bài | Claude viết; mỗi bài 1 câu dùng cho Tìm lỗ hổng |
| Ngữ pháp Phát triển + Nâng cao | 18 chủ đề có tên; 1 bài mẫu mỗi tầng | Còn lại "Sắp có" (S8) |
| Chính tả | 30 bài × 8 câu (A1, A2, B1 mỗi cấp 10) | Câu Tatoeba hoặc Claude viết |

- Script ở `content/scripts/`: `import-vocab`, `gen-decks`, `import-grammar`, `import-dictation`. Chạy lại không tạo trùng.
- Mọi dòng có nguồn + giấy phép. Cài đặt → Giới thiệu ghi nguồn.

## Luồng

```mermaid
flowchart TD
  A["Sinh / viết nội dung"] --> B["Kiểm mẫu"]
  B -->|Đạt| C["Chạy script nạp"]
  B -->|Chưa đạt| A
  C --> D["(Project Nội dung)"] --> E(["Có trên web"])
```
