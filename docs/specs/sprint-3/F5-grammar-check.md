# F5 — Tìm lỗ hổng ngữ pháp

Thuộc: [Sprint 3](index.md). Route: `/{program}/grammar/check`, `/run`, `/result?id=`.

## Mục tiêu

- Biết mình hổng bài nào để học đúng chỗ.

## Logic

- Mỗi bài 1 câu trắc nghiệm. Chỉ hỏi bài đã có (bài "Sắp có" bỏ qua). Không hiện đúng/sai, chỉ có bản đồ ở cuối.
- Không cộng XP, không đổi tiến độ bài. Câu sai ở đây không vào Lỗi sai.
- Tầng bắt đầu: chưa có band hoặc < 4.0 → A1–A2; còn lại → Nền tảng.
- Tầng sau chỉ mở khi đúng ≥ 80% tầng trước.
- "Tôi không biết" tính là hổng.
- **Đã nắm** chủ đề = mọi bài đúng ở lần kiểm tra gần nhất.
- Mỗi câu lưu ngay; thoát vẫn làm tiếp được.

## Luồng

```mermaid
flowchart TD
  A(["Giới thiệu"]) --> B["Bắt đầu với tầng đầu"] --> C["Trả lời câu 1…N"]
  C --> D{"Xong tầng"}
  D -->|≥ 80%| E{"Chọn"}
  E -->|Tiếp tục| F["Tầng sau"] --> C
  E -->|Dừng| G["Bản đồ"]
  D -->|< 80%| G
  G --> H["Bắt đầu tại đây"] --> I["Bài học"]
```

## Mô tả

- **Giới thiệu:** "Mỗi bài học 1 câu hỏi. Không hiện đáp án, chỉ có bản đồ ở cuối." ~20 giây/câu.
- **Làm bài:** ✕ · "n/N" · dải 4 tầng · câu A–D · "Tôi không biết" · Tiếp.
- **Bản đồ:**
  - 4 ô: Cấp độ · Đúng x/N · Bài cần sửa · Chủ đề đã nắm.
  - "🎯 Bắt đầu tại đây" = bài hổng đầu tiên. Không còn → "Không còn lỗ hổng. Thử Luyện tập tổng hợp →".
  - Theo chủ đề: dãy chấm (xanh đúng, cam sai, xám chưa kiểm tra).
  - "Xem câu trả lời · N" (thu gọn).
