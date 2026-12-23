# Mockup: "Thêm key" mở dạng pop up

## Input
Owner (2026-12-23), góp ý trên mockup [model-picker-mockup](2026-12-23-model-picker-mockup.md): "Thêm key => cho hiển thị dạng pop up". Mọi thay đổi giao diện: mockup + ảnh cho owner xem trước, `ok` mới sửa code.

## Context
- Mockup hiện tại: form thêm key nằm ngay trong trang Cài đặt › API key (`docs/specs/design/demo/index.html#/settings?tab=keys`, `&form=pick|manual|old`). Ảnh: `docs/specs/design/screenshots/ai-keys-v2/`.
- Đổi: nút "Thêm key" mở pop up (hộp thoại nổi). Trong pop up giữ nguyên các ô: loại (Gemini/OpenAI/Claude/Khác), key, model (danh sách + "Nhập tay…"), địa chỉ (chỉ "Khác"). Nút Lưu / Huỷ; đóng bằng ×, Esc, bấm nền.
- Đội đề xuất (Designer tự quyết, ghi lý do): máy tính = hộp giữa màn rộng ~480 px; điện thoại 390 px = tấm trượt từ dưới lên (bottom sheet), nút Lưu luôn thấy khi bàn phím mở. "Đổi model" dùng cùng kiểu pop up cho đồng bộ. Đủ 5 key → nút "Thêm key" mờ + dòng "Tối đa 5 key".
- Xem có component pop up sẵn trong mockup/app chưa (`docs/specs/design/components.md`), dùng lại nếu có.
- KHÔNG sửa code app, KHÔNG deploy. Cỡ: S.

## Mục: Mockup
Vai: designer
- [ ] Sửa mockup: "Thêm key" + "Đổi model" mở pop up (máy tính: hộp giữa; điện thoại: tấm trượt dưới), trạng thái lỗi (key trống, địa chỉ không https), đủ 5 key
- [ ] Chụp ảnh 1440/768/390 px sáng + tối vào `docs/specs/design/screenshots/ai-keys-v3/` (đóng, mở chọn sẵn, mở nhập tay, lỗi, đủ 5 key)
- [ ] Ghi bảng trước/sau trong `## Kết quả`, mỗi ảnh chính kèm link `https://github.com/danhbuidcn/exam-prep-web/blob/main/<đường dẫn>`

## Kết quả
