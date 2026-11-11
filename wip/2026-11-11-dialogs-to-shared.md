# Chuyển hộp thoại cũ + ô ngày khảo sát sang component dùng chung

Trạng thái: ✅ xong, đã deploy PROD + migration cloud

## Plan

### Input

- Owner đồng ý: các màn khác còn dùng `Dialog` kiểu cũ và ô ngày ở khảo sát đầu vào → chuyển sang component mới (`EditDialog`, `DatePicker`).

### Context

- Mockup S2 (`docs/specs/sprint-2/design/demo/js/s2.js`): mọi hộp thoại dùng `dlg()` = `.bsheet` "Đóng · tiêu đề", hàng nút `.s2dact` (Huỷ viền + nút chính/đỏ). Đổi lý do ở Nhật ký lỗi là dải chip ngay trong thẻ (`.s2chg`), không phải hộp thoại.
- Mockup khảo sát: `dateField('sv', …, { full: true, disabled })` (`sprint-4/.../app.js:777`).
- Dùng `Dialog` cũ: `mock-tests/test-card.tsx` (chọn phạm vi, làm lại), `(take)/…/taker.tsx` (nộp, ghi chú, xem tất cả, thoát), `error-log/reason-picker.tsx`.

### Plan (checklist)

- [x] 1. `edit-dialog.tsx`: thêm `DialogActions` (hàng nút) + `ConfirmDialog` (tiêu đề, nội dung, Huỷ + nút xác nhận chính/đỏ); `delete-account.tsx` dùng lại.
- [x] 2. `test-card.tsx`: chọn phạm vi → `EditDialog` + nút Huỷ / Bắt đầu; làm lại → `ConfirmDialog`.
- [x] 3. `taker.tsx`: nộp bài, thoát → `ConfirmDialog`; ghi chú, xem tất cả câu → `EditDialog`.
- [x] 4. `reason-picker.tsx`: dải chip lý do ngay dưới thẻ như mockup (bỏ hộp thoại).
- [x] 5. `wizard.tsx`: ô ngày thi → `DatePicker full` (thêm `disabled`).
- [x] 6. (yêu cầu thêm) Popover tài khoản ở menu bên không tự đóng khi chọn mục → đóng khi chọn, bấm ra ngoài, Esc, đổi trang.
- [x] 7. (yêu cầu thêm) Lượt chấm AI/ngày mặc định 80 như mockup: migration đổi default + cập nhật dòng đang là 8; `DEFAULT_USER_AI_LIMIT = 80`; sửa test + docs.
- [x] 8. (yêu cầu thêm) Bỏ chức năng Tạm dừng: bỏ ở Cài đặt web (2 bố cục) + mobile, action `pauseStudy`, chữ i18n, schema/repo; migration xoá cột `user_settings.paused_until`; sửa spec (F2, F5, F9, db-personal), mockup S4, ghi `docs/decisions.md`.
- [x] 9. Test, lint, tsc, build, e2e S2, chụp ảnh; đẩy migration lên cloud; commit + deploy PROD.

## Kết quả

- 2026-11-11 · `edit-dialog.tsx` thêm `DialogActions`, `ConfirmDialog`; dùng ở xoá tài khoản, Đề thi thử (chọn phạm vi, làm lại), màn làm bài (nộp, ghi chú, xem tất cả, thoát). Không còn chỗ nào dùng `Dialog` cũ ngoài `components/ui/dialog.tsx`.
- `Segmented` thêm `full`; dùng cho "Cách kiểm tra" ở hộp thoại chọn phạm vi.
- Nhật ký lỗi: "Đổi" mở dải chip lý do ngay trong thẻ (test mới `reason-picker.test.tsx`).
- Khảo sát bước 7: ô ngày dùng `DatePicker full` (thêm `disabled`); ô ngày trong lịch luôn tròn.
- Popover tài khoản: đóng khi chọn mục / bấm ra ngoài / Esc / đổi trang (test mới `sidebar-footer.test.tsx`).
- AI 80/ngày: migration `20261111000001_ai_limit_80_drop_pause.sql`, `DEFAULT_USER_AI_LIMIT = 80`; user mới có `ai_daily_limit = 80`, Cài đặt hiện "0 / 80".
- Bỏ Tạm dừng: web (2 bố cục, action, i18n, test), mobile, shared schema, core repo, cột DB; spec F2/F5/F9, db-personal, ai.md, mockup S4; ghi `docs/decisions.md`.
- Kiểm tra: test toàn repo qua (26 + 41 + 61 + 122 + 45); lint, tsc sạch; e2e S2 57/57 (lần chạy đầu hết thời gian chờ ở bước đếm câu sai, chạy lại qua).
- 2026-11-11 · Deploy PROD READY (https://exam-prep-one-phi.vercel.app). Sau đó `supabase db push --linked`: migration `20261111000001` đã chạy, cloud "up to date". Kiểm tra cloud: 1 profile, `ai_daily_limit = 80`; `user_settings` không còn `paused_until`; `/login`, `/api/v1/health` trả 200.
