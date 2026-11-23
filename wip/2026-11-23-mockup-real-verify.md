# Mockup thật (5/5): kiểm tra tổng + review chéo

Nhánh: mockup/real
Tài khoản: miichi

## Input
Owner (2026-11-23): xem [plan 1](2026-11-23-mockup-real-engine.md). Chạy sau plan 3 và 4.

## Context
Worker khác tài khoản với người làm plan 3 (personal), review cả plan 3 và 4. Không sửa trừ Critical/Major (theo [decisions](../docs/decisions.md): lỗi Critical/Important sửa trước khi làm tiếp).

## Plan
- [ ] Chạy trọn 1 "ngày học" bằng playwright: khảo sát → Đường học → 1 nhóm từ → 1 bài Ngữ pháp → 1 bài Đọc → Chính tả → Viết → Tổng quan; "Sang ngày mai" → từ ôn xuất hiện, chuỗi +1; ghi lại mọi chỗ gãy
- [ ] Quét 3 cỡ × sáng/tối mọi màn (tràn ngang, console, vùng bấm ≥ 44 px, `check-tokens.sh`); xem ảnh các màn có dữ liệu thật dài (từ dài, đề dài, tên tiếng Việt dài)
- [ ] Không còn tham chiếu tới demo/ảnh theo sprint (`tools/check-doc-links.mjs` xanh); mockup chỉ có 1 nơi `docs/specs/design/`
- [ ] Đối chiếu số liệu: số nhóm/từ/đề trên màn = số trong `content/`; điểm thô → band đúng bảng
- [ ] Viết `docs/reviews/2026-11-23-mockup-real-review.md` (Critical/Major/Minor, ảnh bằng chứng); sửa Critical/Major; ghi vào `docs/decisions.md` 1 dòng: mockup chạy bằng dữ liệu thật + `engine.js`
- [ ] Commit
## Kết quả
