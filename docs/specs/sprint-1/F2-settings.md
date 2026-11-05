# F2 — Cài đặt

Thuộc: [Sprint 1](index.md).

## Mục tiêu

- 1 trang sửa mục tiêu IELTS, mục tiêu TOEIC (tách riêng), nhắc nhở, giao diện, AI. Màn Tài khoản riêng cho email, mật khẩu.

## Logic

| Trường | Luật | Báo lỗi |
| --- | --- | --- |
| Phút/ngày | 15–240 | Thời gian học mỗi ngày phải từ 15 đến 240 phút |
| Ngày thi | Trống hoặc từ hôm nay | Ngày thi phải ở tương lai |
| Band mục tiêu | 4.0–9.0, bước 0.5 | — |
| Điểm TOEIC | 10–990 | — |
| Ngày/tuần | 3–7 | — |
| Giờ nhắc | `HH:MM`, 08:00–22:00 | Giờ nhắc phải từ 08:00 đến 22:00 |

- Tạm dừng 1 / 7 / 30 ngày → `paused_until = hôm nay + N`.
- Mật khẩu mới: ít nhất 8 ký tự, nhập lại phải khớp.

## Luồng

```mermaid
flowchart TD
  A(["/settings"]) --> B["Sửa"] --> C["Lưu"]
  C --> D{"Hợp lệ?"}
  D -->|Đúng| E["Lưu · Đã lưu"]
  D -->|Sai| F["Lỗi dưới ô, không lưu"] -.-> B
```

## Mô tả

| Mục | Nội dung |
| --- | --- |
| Mục tiêu IELTS | Band tổng, band 4 kỹ năng, Academic/General, ngày thi IELTS (`ielts_profiles`) |
| Mục tiêu TOEIC | Điểm mục tiêu 10–990, ngày thi TOEIC (`toeic_profiles`) |
| Học tập & nhắc nhở | Phút/ngày, ngày/tuần (chung IELTS + TOEIC), múi giờ, giờ nhắc, tạm dừng (`user_settings`) |
| Giao diện | Sáng / Tối / Hệ thống · VI / EN |
| AI | Lượt chấm AI hôm nay, công tắc gửi giọng nói (= đồng ý giọng nói; bật/tắt ghi vào `consents`, tắt = rút lại đồng ý) |
| Làm lại kiểm tra đầu vào | Nút "Làm lại" (bài kiểm tra làm ở S5) |

- **Tài khoản** là màn riêng `/account`: Email, đổi mật khẩu, Đăng xuất. Mở từ menu ảnh đại diện ở header. Đăng xuất chỉ ở menu ảnh đại diện.
- Thẻ **Quyền của bạn** ở `/account`: xem Điều khoản, xem Chính sách bảo mật, **Xoá tài khoản** (hộp thoại xác nhận "Xoá vĩnh viễn" / "Huỷ", xoá `auth.users` kéo theo mọi bảng người dùng và file giọng nói).
- Không có chữ phụ giải thích dưới tiêu đề thẻ hay ví dụ định dạng ô nhập (xem [decisions.md](../../decisions.md)). Giới hạn nhập báo bằng lỗi khi sai.
