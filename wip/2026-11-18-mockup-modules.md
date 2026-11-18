# Mockup toàn project — các phân hệ (chạy song song)

Nhánh: mockup/full
Phụ thuộc: 2026-11-18-mockup-foundation.md

Luật chung mọi mục: chỉ sửa `js/screens/<module>.js` + `css/<module>.css` của mục mình và `docs/specs/design/screens/<module>.md`; không sửa `app.js`, `base.css`, `data.js` (thiếu gì → ghi vào Kết quả cho bước review). Bám spec sprint + quyết định trong `docs/decisions.md`; giao diện tiếng Việt, không chữ kỹ thuật, không chữ phụ thừa. Mỗi màn: 3 cỡ × sáng/tối, có trạng thái trống/lỗi khi spec nêu; bấm được từ Đường học/menu tới màn và quay về. Chụp ảnh bằng `tools/mockup-shots.mjs --module <module>`. Commit khi xong.

## Mục: S1 tài khoản
- [ ] Đăng nhập, đăng ký (tick đồng ý), quên mật khẩu, khảo sát đầu vào 10 bước, Cài đặt (học, AI, quản trị), Tài khoản (xoá tài khoản) — chuyển từ demo sprint-1, sửa cho khớp khung mới (`s1-account`)
- [ ] screens.md + ảnh

## Mục: S2 Đọc Nghe đề thi
- [ ] Đề thi thử (danh sách, lọc), làm Nghe, làm Đọc, Chế độ thi, kết quả (band + việc nên làm tiếp), Nhật ký lỗi, tính band — từ demo sprint-2 (`s2-tests`)
- [ ] screens.md + ảnh

## Mục: S3 Ngữ pháp Chính tả
- [ ] Ngữ pháp (chủ đề, bài, luyện, kiểm tra, lỗi sai), Chính tả — từ demo sprint-3; KHÔNG làm Từ vựng (file riêng) (`s3-grammar`)
- [ ] screens.md + ảnh

## Mục: S4 Viết Nói
- [ ] Chọn đề, Viết, kết quả 4 tiêu chí, viết lại, Nói Part 1–3 (ghi âm), kết quả Nói, Impromptu, danh sách nhận xét — từ demo sprint-4 (`s4-write-speak`)
- [ ] screens.md + ảnh

## Mục: S5 Kế hoạch Thống kê
- [ ] Kiểm tra đầu vào (R/L, S/W), kế hoạch sẵn sàng, Tổng quan, band dự đoán, kế hoạch tuần, độ thành thạo, thông báo, Thống kê — từ demo sprint-5, khớp Đường học F11 (`s5-plan-stats`)
- [ ] screens.md + ảnh

## Mục: S6 Luyện thêm (mới)
- [ ] Đọc spec `docs/specs/sprint-6/` (chưa có mockup): thư viện Shadowing, máy phát Shadowing, Phát âm, Gia sư AI, Bài học, Công cụ, Bài mẫu (`s6-practice`)
- [ ] Spec thiếu chi tiết → tự chốt theo design-system, ghi vào screens.md mục "Đã tự chốt"
- [ ] screens.md + ảnh

## Kết quả
