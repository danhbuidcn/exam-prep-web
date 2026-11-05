# Bỏ text thừa trên giao diện demo

## Input
User: giao diện có quá nhiều text thừa. VD "Giờ nhắc" có dòng "Nhập giờ, ví dụ 20:30" → bỏ.
Nguồn: `docs/specs/sprint-1/design/demo/js/app.js` (hint = dòng chữ nhỏ dưới nhãn).

## Plan
Phần A — bỏ text thừa (`docs/specs/sprint-1/design/demo/js/app.js`, + khoá EN trong `data.js`)
- [x] (2026-11-05) Bỏ: "Nhập giờ, ví dụ 20:30" (367, 444, 640, 771), "Chưa có lịch thì để trống" (439–440), "Nghe/Đọc +0.5, Viết/Nói −0.5" (354), "Lượt mới vào 0 giờ mỗi ngày" (431), "Không bắt buộc" (599), "Đo lại trình độ để cập nhật lộ trình" (378), "Khoảng 2 giờ, làm 4 kỹ năng" (435)
- [x] Giữ nguyên: "Bản ghi có thể được Google dùng…" (quyền người dùng), "15–240", "3–7", "10–990", "Ít nhất 8 ký tự", "Giữ chuỗi ngày học khi nghỉ"
- [ ] Mở demo kiểm tra Cài đặt + Onboarding + Đăng ký (mới chạy `node --check` OK, chưa xem bằng mắt)

Phần B — đồng ý chấp thuận dữ liệu cá nhân (cần user duyệt hướng trước, xem "Cần bạn")
- [x] Tra luật: Luật Bảo vệ dữ liệu cá nhân 2025 (hiệu lực 01/01/2026) + Nghị định 13/2023 → ghi yêu cầu vào `docs/decisions.md` dạng đề xuất
- [x] Liệt kê dữ liệu app thu: email, hồ sơ, điểm, giọng nói gửi Google AI, bài viết gửi AI
- [x] Đề xuất màn: checkbox đồng ý khi đăng ký (không tick sẵn, link Chính sách), đồng ý riêng cho giọng nói, nút rút lại đồng ý + xoá dữ liệu trong Cài đặt
- [x] Thêm vào spec F6-auth / F2-settings + mockup demo sau khi duyệt

## Kết quả
- 2026-11-05: A xong, thêm theo yêu cầu: bỏ mô tả dưới tiêu đề mọi thẻ Cài đặt/Tài khoản và "10–990".
- B xong: demo có tick đồng ý ở Đăng ký, trang `#/terms` `#/privacy`, thẻ "Quyền của bạn" (tải dữ liệu, xoá tài khoản). Spec: F6, F2, screens, db-personal (bảng `consents`), decisions (ghi "đề xuất, chờ duyệt").
- Kiểm tra: `node --check` OK; Chrome headless thấy các màn mới. Chưa bấm thử tay.
- Còn: email liên hệ trong chính sách; người am hiểu pháp lý duyệt; migration `consents` làm khi code S1.
