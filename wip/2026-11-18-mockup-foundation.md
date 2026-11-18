# Mockup toàn project — phần nền (khung app + component + menu màn)

Nhánh: mockup/full

## Input
Owner 2026-11-18: "tôi muốn bạn làm mock up đầy đủ cho toàn project". Thay cho bước 6 của [pull-mockup-review](2026-11-11-pull-mockup-review.md) (1 mockup chung). Phạm vi: IELTS, S1–S6 (TOEIC để sau theo quyết định 2026-11-11; S8 không có giao diện).

## Plan
- [x] Đọc `docs/decisions.md`, `docs/specs/design-system.md`, `common-rules.md`, 5 demo cũ (mới nhất: sprint-5, Đường học F11). Kết quả: khung app lấy từ demo sprint-5 (`app.css`, `app.js`); S1 (đăng nhập, khảo sát, Cài đặt) KHÔNG đem sang: để worker S1 làm lại trong `s1-account`.
- [x] Demo chung `docs/specs/design/demo/`: `index.html`, `css/base.css` (token), `js/app.js` (router hash, ô 3 máy, sáng/tối, menu "Màn" nhóm theo sprint), thêm `js/registry.js` (EP.register) + `js/ui.js` (component)
- [x] Mỗi phân hệ 1 cặp `js/screens/<module>.js` + `css/<module>.css` tự đăng ký; luật ở `docs/specs/design/README.md`
- [x] Khung app: menu bên (≥ 1024), tab dưới (< 1024), thanh XP/chuỗi (chân menu bên; hàng đầu nội dung ở tablet/điện thoại); khung màn làm bài chung `A.ui.examFrame` (thanh trên 1 hàng + hàng chuyển câu + "‹ Danh sách")
- [x] Component dùng chung trong `ui.js` + `base.css`: thẻ, chip, nút, ô nhập, seg, thẻ chọn, vòng tiến độ, band, đồng hồ, bảng số câu, hộp thoại, trống/lỗi/đang tải, toast, dòng cảnh báo; xem bằng màn `#/kit`. Dữ liệu mẫu chung `js/data.js`
- [x] Đường học (F11) chuyển thành `js/screens/road.js` + `css/road.css`, màn làm bài rút gọn dùng `examFrame`
- [x] File trống (tiêu đề + 1 màn "Đang làm") cho: s1-account, s2-tests, s3-grammar, s3-vocab, s4-write-speak, s5-plan-stats, s6-practice
- [x] `tools/mockup-shots.mjs` (Playwright): mọi màn trong registry × 3 cỡ × sáng/tối → `docs/specs/design/screenshots/`; báo tràn ngang + lỗi console + (--module, --only, --theme, --match)
- [x] `tools/check-tokens.sh` sạch (đã thêm thư mục demo chung + `js/screens`), ảnh khung app 3 cỡ × sáng/tối (module `kit`), commit

## Kết quả

**Đã làm**
- Demo chung: [index.html](../docs/specs/design/demo/index.html). Tổng 29 màn (kit 7, Đường học 17, 7 màn "Đang làm"); chạy `tools/mockup-shots.mjs` đủ 174 ảnh: 0 tràn ngang, 0 lỗi console. `tools/check-tokens.sh`: OK.
- Cách làm cho các worker sau: [README](../docs/specs/design/README.md) (luật đăng ký, ai được sửa file nào, lệnh kiểm tra).
- Ảnh khung app + component đã commit ở `docs/specs/design/screenshots/` (chỉ module `kit`, 42 ảnh). Ảnh của phân hệ khác do worker của phân hệ đó chụp (`--module <id>`).

**Quyết định tự đưa ra**
- Registry chung `EP.register` (route/act/overlay/after/streak/reset) thay cho `window.ROAD` + danh sách `EXT()`; `data-act="<prefix>:<tên>"` tự chuyển đến đúng phân hệ; link `<a data-act>` tự chặn điều hướng mặc định.
- Không đem S1 (đăng nhập, khảo sát, Cài đặt, Tài khoản) vào khung: demo chung mở thẳng vào app với người dùng mẫu `an@example.com`; "Đăng xuất" chỉ hiện toast nhắc phân hệ S1. Màn Cài đặt/Tài khoản dùng `route` trả `{sub:true}` để có hàng `‹ + tên` ở điện thoại.
- Chỉ IELTS (bỏ TOEIC, bỏ ô chọn chương trình; chip "IELTS" tĩnh ở logo).
- Thanh XP/chuỗi ở tablet/điện thoại là 1 hàng đầu nội dung (không dính) để không đè banner dính của Đường học; Đường học vẫn có chuỗi riêng ở thanh trên (hơi trùng, chấp nhận).
- Khung làm bài dùng cho cả màn làm bài rút gọn của Đường học (bỏ phụ thuộc `s2.css`).
- Demo cũ sprint-1..5 giữ nguyên để tham khảo, không xoá. `playwright-core` không có trong worktree: script đọc từ `$PW_CORE` khi thiếu.

**Còn lại**
- Ô chọn tự vẽ (dropdown / hộp thoại chọn), Ô giờ, Trình phát audio, Dải tab nhóm đã có nhưng không có mẫu trong `#/kit`: worker S1/S2 tự làm trong CSS riêng, người điều phối gom vào `ui.js` sau nếu ≥ 2 phân hệ dùng chung.
- Release cuối sprint theo `docs/release.md` do người điều phối làm (không thuộc phần nền).
