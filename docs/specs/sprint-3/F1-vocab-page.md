# F1 — Trang Từ vựng

Thuộc: [Sprint 3](index.md). Route: `/{program}/vocab?tab=…`. Luật chung: [common-rules.md](../common-rules.md).

## Mục tiêu

- Tìm và lưu từ, cụm từ, ý tưởng để học. 3 tab: **Thư viện** (công tắc Từ · Bộ từ) · **Cụm & ý tưởng** (công tắc Collocations · Phrasal verbs · Ý tưởng) · **Từ của tôi**. Route giữ 6 giá trị `?tab=` (lib, decks, colloc, phrasal, ideas, mine); công tắc con chỉ đổi giá trị đó.

## Logic

- **Thuộc:** mọi thẻ của mục đã ôn ổn định, hẹn ≥ 21 ngày. **Đang học:** có thẻ, chưa thuộc. **Mới:** chưa có thẻ.
- Từ thiếu cả nghĩa EN và VI → không hiện ở Thư viện, không vào phiên học. Từ tự thêm chưa có nghĩa: xem [F2](F2-my-words.md).
- **Thư viện:** xếp ABC, hiện 30 từ, nút "Xem thêm 30" cuối danh sách ([Xem thêm](../sprint-2/design/components.md#xem-thêm)). Tìm theo từ + biến thể, không phân biệt hoa/thường. Cấp chưa có từ → mờ "Sắp có". "Học 10" → lưu 10 từ đầu của bộ lọc rồi mở phiên học chỉ 10 từ đó. "Ngẫu nhiên 10" → như "Học 10" nhưng lấy 10 từ ngẫu nhiên chưa lưu trong bộ lọc.
- Bộ từ, Collocations, Phrasal verbs, Ý tưởng: hiện hết, không phân trang (mỗi danh sách dưới 100 mục).
- **Bộ từ:** tự sinh theo cấp × chủ đề, mỗi bộ ≤ 50 từ, từ thường gặp trước.
- **Phrasal verbs:** xếp theo độ thường gặp.

## Luồng

```mermaid
flowchart TD
  A(["Mở trang Từ vựng"]) --> B{"Chọn tab"}
  B -->|Thư viện| C["Tìm + lọc cấp, chủ đề"]
  B -->|Bộ từ| D["Chọn bộ từ"]
  B -->|Collocations, Phrasal, Ý tưởng| E["Chọn chủ đề"]
  C --> F{"Làm gì?"}
  D --> F
  E --> F
  F -->|Bấm bookmark| G["(Từ của tôi · F2)"]
  F -->|Học 10| H["Lưu 10 từ đầu"] --> I["Phiên học · F3"]
  A -->|Học từ mới / Bắt đầu ôn| I
  A -.->|Lỗi tải| R["Thử lại"] -.-> A
```

## Mô tả

- Đầu trang (mọi tab): "Từ vựng" + 1 dải **Hôm nay**: nút chính "Bắt đầu ôn (N)" (hoặc "Học từ mới (N)" khi N ôn = 0); 2 icon nhỏ ⚙ (cài đặt, F3) và (?) giải thích. Không có nút nào khác ở đầu trang.
- **Bộ lọc gấp sau nút "Lọc"** (Thư viện: cấp, chủ đề; các tab khác: lọc riêng của tab). Đang lọc → nút "Lọc · 2" + chip bỏ lọc. Ô tìm luôn hiện ở Thư viện.
- "Học 10" và "Ngẫu nhiên 10" nằm trong menu "⋯" cạnh nút Lọc, không phải 2 nút to.
- **Thẻ từ:** từ, CEFR, loại từ, IPA, nghe UK / US, định nghĩa EN, ví dụ, nghĩa VI, chủ đề, nút lưu.

| Tab | Có gì |
| --- | --- |
| Thư viện | Ô tìm; lọc cấp A1–C2 (có số từ); lọc 12 chủ đề; "Học 10 từ đang lọc" · "Ngẫu nhiên 10"; lưới 3 cột |
| Bộ từ | Lọc cấp; thẻ bộ: tên, số từ, tiến độ "x thuộc · x đang học · x mới", "Xem từ", "Học 10"; gợi ý "Bắt đầu với <bộ> — 10 từ mới" |
| Collocations | Thẻ chủ đề: tên, 3 từ khoá, số cụm, tiến độ. Thẻ cụm: cụm, nghĩa VI, ví dụ |
| Phrasal verbs | 3 loại: Tách được · Không tách được · Không tân ngữ. Xem theo tiểu từ hoặc chủ đề. Lọc **Dùng trong**: An toàn khi viết · Chỉ khi nói. Thẻ có nhãn xanh "Dùng được trong Task 2" hoặc vàng "Chỉ dùng khi nói — khi viết dùng <từ trang trọng>" |
| Từ của tôi | [F2](F2-my-words.md) |
| Ý tưởng | Thẻ chủ đề; lọc Writing Task 2 / Speaking Part 3; nhóm **Ủng hộ** / **Phản đối**. Thẻ ý: luận điểm, band, "Vì sao:", ví dụ, giải thích VI, "Viết lại theo ý tôi" (mở ô có sẵn luận điểm để sửa → Lưu vào Kho ý, không dùng AI). **Kho ý của tôi**: ô 600 ký tự + Lưu |

- Lỗi tải → "Thử lại".

## Ghi chú mockup chung (2026-11-19)

Demo chung [docs/specs/design/demo](../design/demo/index.html) mới vẽ lại phần **Nhóm từ** (học theo gốc/chủ đề/họ từ/collocation/đồng nghĩa, thẻ từ giải thích vì sao ra nghĩa). Các phần dưới đây của F1 **chưa vẽ lại trong demo chung**, làm ở bước code theo spec này (mockup cũ ở `sprint-3/design/demo` còn bản tham khảo): 4 tab Bộ từ · Collocations · Phrasal verbs · Ý tưởng, màn Thêm từ (nhập, tải file). 2 nhóm A2 còn ghi "Sắp có". Owner chốt khi duyệt: giữ 4 tab của F1 hay gộp vào Nhóm từ.
