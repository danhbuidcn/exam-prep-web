# Review mockup toàn project (worker khác, chỉ review)

Nhánh: mockup/full
Phụ thuộc: 2026-11-18-mockup-modules.md, 2026-11-18-mockup-vocab.md

## Input
Owner 2026-11-18: "làm xong thì giao worker khác review lại".

## Plan
- [x] Chạy `tools/mockup-shots.mjs` cho toàn bộ; xem ảnh từng màn 3 cỡ × sáng/tối
  - Kết quả: 411 màn × 6 = 2466 ảnh vào thư mục tạm (không commit), `mockup-shots: OK` (0 tràn ngang, 0 lỗi console). Xem ảnh ghép: mọi phân hệ ở điện thoại sáng; máy tính sáng của Đường học/S5/Từ vựng; tablet tối của Từ vựng/S2. Ảnh còn lại chỉ quét tự động.
- [x] Đối chiếu từng màn với spec sprint + `docs/decisions.md` + design-system: thiếu màn/trạng thái, vỡ bố cục, tràn ngang, chữ kỹ thuật/tiếng Anh thừa, chữ phụ thừa, không bấm được tới hoặc không quay về, lệch giữa các phân hệ (nút, thẻ, khoảng cách)
  - Kết quả: script quét 1233 lượt (màn × cỡ), bấm thử 701 loại nút, bấm từng nút "Bắt đầu" của Đường học, thử đổi EN. Tìm được 2 Critical, 9 Major, 9 Minor (xem review).
- [x] Màn Từ vựng: có thật sự giải thích nghĩa + học theo nhóm như yêu cầu owner và ý tưởng video không
  - Kết quả: có (khối "Cấu tạo và vì sao ra nghĩa này", phiên nhóm, gốc -pend-); còn thiếu tab/màn của F1–F3 (M6).
- [x] Gom các "thiếu gì" mà worker phân hệ ghi lại
  - Kết quả: bảng gom trong review; 1 đề xuất bị bác (mục menu "Gia sư AI", trái spec S1 F1).
- [x] Viết `docs/reviews/2026-11-18-full-mockup-review.md`: bảng Critical / Major / Minor (màn, ảnh, lỗi, cách sửa). KHÔNG sửa mockup
  - Kết quả: [review](../docs/reviews/2026-11-18-full-mockup-review.md) + 8 ảnh bằng chứng trong `docs/reviews/2026-11-18-full-mockup-review/`.
- [x] Commit

## Kết quả

- **Làm:** review toàn bộ mockup, không sửa mockup. File: [docs/reviews/2026-11-18-full-mockup-review.md](../docs/reviews/2026-11-18-full-mockup-review.md).
- **Tìm được:** 2 Critical (C1: Đọc/Nghe/Kiểm tra chặng từ Đường học không quay về — S2 bắt route trước road; C2: nút "Thoát" của màn Nói không làm gì, không thoát được bài Nói), 9 Major (Ngữ pháp/Chính tả từ Đường học mở màn giả, đăng xuất hiện chữ "Demo…", chữ "demo" lộ ra, nhãn tab Đề thi thử lệch giữa S2/S4, vùng bấm < 44px, Từ vựng chưa vẽ đủ F1–F3, EN dịch dở, nút Nộp bài xuống hàng ở 768, thiếu nút gia sư ở S4), 9 Minor.
- **Quyết định tự đưa ra:** (1) không xem từng ảnh của 2466 ảnh: xem ảnh ghép + quét tự động; (2) bác đề xuất thêm mục menu "Gia sư AI" của worker S6 vì spec S1 F1 ghi chỉ có nút nổi; (3) `.soon` trong link-checker là nhầm (chip "Sắp có" của S3 grammar trùng lớp) nên không tính là link chết; (4) kết quả bấm thử "không đổi" ở nút chọn đang chọn sẵn / số câu không tính là lỗi.
- **Còn lại:** bước sửa ở [wip/2026-11-18-mockup-review-fixes.md](2026-11-18-mockup-review-fixes.md). Ảnh tối ở tablet/máy tính của S1, S3 grammar, S4, S5, S6 chưa xem từng ảnh. Owner cần chốt M6 (4 tab F1) và M7 (EN: dịch đủ hay tạm bỏ công tắc).
