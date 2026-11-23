# Mockup thật (5/5): kiểm tra tổng + review chéo

Nhánh: mockup/real
Tài khoản: miichi

## Input
Owner (2026-11-23): xem [plan 1](2026-11-23-mockup-real-engine.md). Chạy sau plan 3 và 4.

## Context
Worker khác tài khoản với người làm plan 3 (personal), review cả plan 3 và 4. Không sửa trừ Critical/Major (theo [decisions](../docs/decisions.md): lỗi Critical/Important sửa trước khi làm tiếp).

## Plan
- [x] Chạy trọn 1 "ngày học" bằng playwright: khảo sát → Đường học → 1 nhóm từ → 1 bài Ngữ pháp → 1 bài Đọc → Chính tả → Viết → Tổng quan; "Sang ngày mai" → từ ôn xuất hiện, chuỗi +1; ghi lại mọi chỗ gãy
- [x] Quét 3 cỡ × sáng/tối mọi màn (tràn ngang, console, vùng bấm ≥ 44 px, `check-tokens.sh`); xem ảnh các màn có dữ liệu thật dài (từ dài, đề dài, tên tiếng Việt dài)
- [x] Đối chiếu số liệu: số nhóm/từ/đề trên màn = số trong `content/`; điểm thô → band đúng bảng
- [x] Viết `docs/reviews/2026-11-23-mockup-real-review.md` (Critical/Major/Minor, ảnh bằng chứng); sửa Critical/Major; ghi vào `docs/decisions.md` 1 dòng: mockup chạy bằng dữ liệu thật + `engine.js`
- [x] Commit
## Kết quả
- **Đã làm:** [demo-flow-day.mjs](../tools/demo-flow-day.mjs) (cả ngày học trong 1 phiên, xanh, 0 gãy), [mockup-audit.mjs](../tools/mockup-audit.mjs) (vùng bấm 44 px), quét `mockup-shots` đủ 477 màn × 3 cỡ × sáng/tối (2862 ảnh: 0 tràn ngang, 0 lỗi console), `check-tokens` OK, đối chiếu số liệu và bảng band, ảnh dữ liệu dài. Báo cáo: [mockup-real-review](../docs/reviews/2026-11-23-mockup-real-review.md). Dòng quyết định đã thêm vào [decisions](../docs/decisions.md).
- **Kết quả review:** 0 Critical, 0 Major, 7 Minor (vùng bấm nhỏ, chữ "Sang ngày mai" lộ ra người học, nút ôn bật khi 0 từ, nút chat che ô tìm, tên lưu 2 chỗ, Nghe chưa audio, General Reading < 12 điểm gộp).
- **Quyết định:** không sửa Minor (theo plan); chỉ sửa 6 link tài liệu hỏng tồn đọng từ plan 2 để `check-doc-links` xanh. Ảnh quét đầy đủ không đưa vào git (chỉ 3 ảnh bằng chứng). Đúng-sai band: engine đúng bảng công khai (bảng nhớ ban đầu của tôi sai ở Listening 10 điểm, đã đối chiếu lại).
- **Còn lại:** 7 Minor trong báo cáo cho owner chọn có sửa không. Chạy tool cần `PW_CORE=<playwright-core>`.
