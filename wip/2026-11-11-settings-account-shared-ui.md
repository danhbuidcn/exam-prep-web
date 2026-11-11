# Màn Tài khoản + Cài đặt theo mockup, tách component dùng chung

Trạng thái: ✅ xong, đã deploy PROD (commit a22154a)
Tạo: 2026-11-11

## Plan

### Input

- Owner: "xử lý 2 màn tài khoản và cài đặt. tạo component dùng chung cho các component".
- Hiểu là: cả 2 màn giống mockup S4 ở 3 cỡ máy (gồm bản điện thoại dạng danh sách + hộp thoại), các khối giao diện lặp lại tách thành component dùng chung.

### Context

- Mockup: `docs/specs/sprint-4/design/demo/js/app.js` (`settingsPage`, `settingsList`, `editSheet`, `accountPage`), CSS `css/app.css` (`.card`, `.row`, `.lcard`, `.lrow`, `.bsheet`). Ảnh mockup tự chụp: `/tmp/mock-shots`.
- Việc trước: [2026-11-11-settings-ui-vs-mockup.md](2026-11-11-settings-ui-vs-mockup.md) (đã có `Picker`, `DatePicker`).
- Điện thoại (<768px) theo mockup: mỗi hàng mở hộp thoại giữa màn; bấm "Xong" / chọn mục là lưu ngay (không có nút Lưu chung).

### Output

- Component dùng chung trong `apps/web/src/components/ui/`: `SectionCard` + `SettingRow`, `Segmented`, `ListGroup` + `ListRow`, `EditDialog`, `Picker` (+ danh sách dùng lại trong hộp thoại), `DatePicker` (+ kiểu nằm trong hộp thoại).
- Cài đặt + Tài khoản dùng các component trên; giống mockup ở 1440/768/390, sáng/tối.

### Plan (checklist)

- [x] 1. Tạo component dùng chung (`section-card.tsx`, `segmented.tsx`, `list-group.tsx`, `edit-dialog.tsx`); `Picker` tách `OptionList`; `DatePicker` thêm kiểu `inline`.
- [x] 2. Cài đặt máy tính/tablet: dùng component chung (bỏ Card/Row/Segmented viết riêng trong file).
- [x] 3. Cài đặt điện thoại: danh sách nhóm + hộp thoại sửa (số, giờ, ngày, band từng kỹ năng với nút −/+) + hộp thoại chọn; lưu ngay.
- [x] 4. Tài khoản máy tính/tablet: thẻ "Email và mật khẩu" (ô mật khẩu rộng, "Hiện mật khẩu", nút "Lưu mật khẩu" bên phải), thẻ "Quyền của bạn" (nút "Xem ›", nút xoá viền đỏ).
- [x] 5. Tài khoản điện thoại: avatar + tên + email, nhóm Đăng nhập (Đổi mật khẩu mở hộp thoại), nhóm Quyền của bạn, thẻ Xoá tài khoản.
- [x] 6. Test (cập nhật + thêm), lint, tsc, build; chụp 3 cỡ × sáng/tối, so với mockup.

## Kết quả

- 2026-11-11 · Component dùng chung mới (`apps/web/src/components/ui/`): `section-card.tsx` (SectionCard, SettingRow, PageTitle), `segmented.tsx`, `list-group.tsx` (ListGroup, ListRow), `edit-dialog.tsx`, `avatar.tsx`; `picker.tsx` thêm OptionList + PickerDialog; `date-picker.tsx` thêm kiểu `full`, xuất `dmy`; `button.tsx` thêm cỡ `form` (48px) + kiểu `card`, `dangerOutline`.
- Bỏ code lặp: Card/Row/Segmented riêng trong Cài đặt, ô tạm dừng tự viết, `ProgramSwitch` (xoá, thay bằng Segmented), avatar viết tay trong `sidebar-footer.tsx`, hộp thoại xoá tài khoản kiểu cũ. Danh sách lựa chọn (band, múi giờ, giao diện…) gom ở `settings/options.ts`, 2 bố cục dùng chung.
- Cài đặt điện thoại: `settings-list.tsx` (sửa trong hộp thoại, lưu ngay, lỗi hiện trong hộp thoại). Tài khoản: `page.tsx`, `password-form.tsx` (dùng cho cả thẻ và hộp thoại), `password-row.tsx`, `delete-account.tsx`.
- Kiểm tra: lint + tsc sạch, 58/58 test (thêm 3 test bản điện thoại). Chụp 2 màn × 3 cỡ × sáng/tối ở `/tmp/sa-shots` (thêm hộp thoại chọn, lịch, band kỹ năng, mật khẩu): không lỗi console, không tràn ngang; so với mockup `/tmp/mock-shots` khớp bố cục.
- Chưa làm: các màn khác (Đề thi thử, Nhật ký lỗi…) còn dùng `Dialog` kiểu cũ; ô ngày ở khảo sát đầu vào chưa dùng `DatePicker`.
