# Mockup toàn project — phần nền (khung app + component + menu màn)

Nhánh: mockup/full

## Input
Owner 2026-11-18: "tôi muốn bạn làm mock up đầy đủ cho toàn project". Thay cho bước 6 của [pull-mockup-review](2026-11-11-pull-mockup-review.md) (1 mockup chung). Phạm vi: IELTS, S1–S6 (TOEIC để sau theo quyết định 2026-11-11; S8 không có giao diện).

## Plan
- [ ] Đọc `docs/decisions.md`, `docs/specs/design-system.md`, `common-rules.md`, 5 demo cũ `docs/specs/sprint-{1..5}/design/demo` (mới nhất: sprint-5, Đường học F11)
- [ ] Tạo 1 demo chung `docs/specs/design/demo/`: `index.html`, `css/base.css` (token từ design-system), `js/app.js` (router hash, ô chọn 3 máy 390/768/1440, sáng/tối, menu "Màn" liệt kê mọi màn theo sprint)
- [ ] Mỗi phân hệ 1 cặp file riêng `js/screens/<module>.js` + `css/<module>.css` tự đăng ký vào registry → các worker sau làm song song không đụng nhau. Viết luật đăng ký trong `docs/specs/design/README.md` (ngắn)
- [ ] Khung app: menu bên (máy tính/tablet), tab dưới (điện thoại), thanh XP/chuỗi ngày; khung màn làm bài chung (thanh trên 1 hàng + hàng chuyển câu + nút "‹ Danh sách")
- [ ] Component dùng chung: thẻ, chip, nút, ô nhập, hộp thoại, trống/lỗi/đang tải, toast; dữ liệu mẫu chung `js/data.js`
- [ ] Chuyển Đường học (F11) từ demo sprint-5 sang làm màn chính (`js/screens/road.js`)
- [ ] Tạo sẵn file trống (có tiêu đề + 1 màn "đang làm") cho: s1-account, s2-tests, s3-grammar, s3-vocab, s4-write-speak, s5-plan-stats, s6-practice
- [ ] Script chụp ảnh `tools/mockup-shots.mjs` (Playwright): mọi màn trong registry × 3 cỡ × sáng/tối → `docs/specs/design/screenshots/`; báo tràn ngang + lỗi console
- [ ] `tools/check-tokens.sh` sạch, ảnh khung app 3 cỡ × sáng/tối, commit

## Kết quả
