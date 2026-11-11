# Trang Cài đặt web lệch mockup

Trạng thái: ✅ xong, đã deploy PROD (commit a22154a)
Tạo: 2026-11-11

## Plan

### Input

- Owner gửi 4 ảnh mockup (thẻ có icon, ô chọn tự vẽ, lịch tự vẽ) + 4 ảnh web thật (thẻ không icon, `<select>` và `<input type="date">` của trình duyệt). Yêu cầu: web giống mockup 100%.

### Context

- Mockup: `docs/specs/sprint-4/design/demo/js/app.js` (`settingsPage`, `card`, `row`, `pickBtn`, `dateField`, `calendar`), CSS `css/app.css`.
- Web: `apps/web/src/app/(app)/settings/settings-form.tsx`.
- Múi giờ: DB lưu tên IANA (`Asia/Ho_Chi_Minh`); mockup chỉ hiện 5 nhãn `(GMT+7) Hà Nội`… → giữ giá trị IANA, đổi nhãn.

### Plan (checklist)

- [x] 1. Thẻ: icon 36px nền xanh nhạt + tiêu đề 18px, padding 20/24, bóng nhẹ như `.card/.chead`.
- [x] 2. Hàng: padding 16, ô nhập cao 48, rộng 96 (số) / 136 (giờ), như `.row/.inp`.
- [x] 3. Ô chọn tự vẽ (`Picker`): nút + danh sách thả xuống có dấu ✓, dùng cho Band, 4 kỹ năng, Múi giờ.
- [x] 4. Múi giờ: 5 lựa chọn như mockup, nhãn `(GMT+7) Hà Nội`… (i18n VI/EN).
- [x] 5. Ô ngày tự vẽ (`DatePicker`): `dd/mm/yyyy` + icon lịch, bảng lịch T2–CN, ngày quá khứ mờ, hôm nay viền xanh, chân "Hôm nay · Xoá", bấm tiêu đề → chọn tháng.
- [x] 6. Band từng kỹ năng: lưới 4 cột dưới nhãn (điện thoại 2 cột); thanh lưu không còn dải nền dính đáy.
- [x] 7. Lint + test + chụp ảnh sáng/tối 1440/768/390 so với mockup.

## Kết quả

- 2026-11-11: thêm [picker.tsx](../apps/web/src/components/ui/picker.tsx) (ô chọn thả xuống) và [date-picker.tsx](../apps/web/src/components/ui/date-picker.tsx) (lịch tự vẽ); sửa [settings-form.tsx](../apps/web/src/app/(app)/settings/settings-form.tsx); thêm chữ VI/EN ở `i18n.ts`.
- Thêm: dòng "Có thay đổi chưa lưu" cạnh nút Lưu (như mockup); ô trống hiện "—".
- Kiểm tra: lint + tsc sạch, 55 test qua (thêm 1 test chọn múi giờ + ngày). Chụp 1440/768/390 × sáng/tối ở `/tmp/settings-shots`: không tràn ngang, không lỗi console.
- Chưa làm: bản điện thoại của mockup là danh sách + hộp thoại (`settingsList`), web vẫn dùng bố cục thẻ. Ô ngày ở khảo sát đầu vào (`onboarding/wizard.tsx`) vẫn là ô của trình duyệt.
