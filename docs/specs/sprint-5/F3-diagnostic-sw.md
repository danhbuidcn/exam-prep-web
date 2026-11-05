# F3 — Kiểm tra đầu vào Viết + Nói

Thuộc: [Sprint 5](index.md). Route: `/ielts/diagnostic/sw`, `/sw/run`, `/sw/result?id=`.

## Mục tiêu

- Có band khởi đầu Viết, Nói.

## Logic

- Cần S4 (màn Viết, Nói, chấm AI). Làm cuối cùng, sau S4; trước đó ẩn nút.
- Viết: 1 bài Task 2, không đồng hồ, tự lưu mỗi 10 giây. Dưới 50 từ → không cho nộp. Nộp → chấm ngay trong lúc làm Nói.
- Nói: P1 2 câu (tự dừng 30 giây) · P2 chuẩn bị 1:00, nói ≤ 2:00 · P3 1 câu (tự dừng 60 giây). Câu cuối xong → tự nộp → 1 job chấm. Chặn im lặng / < 5 từ.
- Bài lưu với `origin = 'diagnostic'`. Thoát giữa chừng: Viết đã nộp vẫn giữ.

## Luồng

```mermaid
flowchart TD
  A(["Giới thiệu"]) --> B["Viết Task 2"] --> C["Nộp · AI chấm"] --> D["Nói P1–3"] --> E["Tự nộp"] --> F["Kết quả"]
```

## Mô tả

- **Giới thiệu:** "1. Viết — 1 bài Task 2 (không đồng hồ)" · "2. Nói — Part 1, 2, 3 (ghi âm, AI chấm)" · "Khoảng 20–25 phút · dùng 2 lượt AI".
- **Làm bài:** "× Thoát bài thi" · "Phần 1/2 · Viết" · "Nộp phần thi". Viết: "x / 250 từ", "~40 phút: lập ý 5 · viết 30 · soát 5", "Dưới 250 từ sẽ bị giới hạn band".
- **Kết quả:** 2 thẻ Viết, Nói: band, 4 tiêu chí, "Sửa trước tiên", "N chỗ cần sửa" → trang nhận xét S4. Đang chấm → "Đang chấm…"; hết lượt → "Bài sẽ được chấm vào ngày mai".
