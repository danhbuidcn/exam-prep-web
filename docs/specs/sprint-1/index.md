# Sprint 1 — Nền móng

Thuộc: [Spec tổng](../index.md) · S1.

## Mục tiêu

- Chạy được web: đăng ký, đăng nhập, khảo sát đầu vào, khung IELTS + TOEIC.
- Có Cài đặt, XP / chuỗi / huy hiệu, lớp AI.
- Mỗi người chỉ thấy dữ liệu của mình.

## Phạm vi

| Mã | Chức năng | Chi tiết |
| --- | --- | --- |
| F1 | Khung app + điều hướng | [F1-app-shell.md](F1-app-shell.md) |
| F2 | Cài đặt | [F2-settings.md](F2-settings.md) |
| F3 | XP, cấp, chuỗi, huy hiệu | [F3-progress-xp-streak.md](F3-progress-xp-streak.md) |
| F4 | Lớp AI | [F4-ai-layer.md](F4-ai-layer.md) |
| F6 | Đăng nhập | [F6-auth.md](F6-auth.md) |
| F7 | Khảo sát đầu vào | [F7-onboarding-survey.md](F7-onboarding-survey.md) |

**Không làm ở S1:** nội dung học, kiểm tra đầu vào (S5), Google OAuth, thanh toán.

## Luồng tổng

### Vào web

```mermaid
flowchart TD
  A(["Mở web"]) --> B{"Kiểm tra phiên"}
  B -->|"Chưa đăng nhập"| C["Đăng nhập / Đăng ký"]
  B -->|"Chưa khảo sát"| D["/onboarding"]
  B -->|"Đã khảo sát"| E["Dashboard · Sắp có"]
  C --> D --> E
```


## Thiết kế

- [Màn hình](design/screens.md)
- DB: [Cá nhân](../architecture/db-personal.md) · [Nội dung](../architecture/db-content.md)
- [Mockup bấm được](../design/demo/index.html) (demo chung, [mục lục màn](../design/screens.md)); demo cũ `design/demo` thay bởi `docs/specs/design/demo`, chưa xoá

## Bạn chuẩn bị

1. Docker.
2. `GEMINI_API_KEY` từ Google AI Studio (không có vẫn chạy, AI báo "Chưa cấu hình AI").

## Xong khi (DoD)

- [x] `npm test` xanh: menu IELTS 8 mục, TOEIC 7 mục ([F1](F1-app-shell.md)); `navFor` vẫn liệt kê đủ 16 / 14 trang (cho trang "Sắp có" và app mobile), link đúng `/{program}/`.
- [x] User mới có `profiles`; `minutes_per_day = 300` → lỗi; 2 huy hiệu cùng mã → lỗi; user A không đọc/ghi dòng user B.
- [x] Kiểm form: phút 10 hoặc 300 → lỗi; ngày thi quá khứ → lỗi; band 6.3 → lỗi.
- [ ] Chưa đăng nhập → `/login`; đăng ký → mail ở Mailpit; lần đầu → `/onboarding` → dashboard.
- [x] Khảo sát lưu đủ trường, `onboarded_at` có giá trị.
- [ ] Đổi TOEIC → `/toeic/dashboard`; dưới 1024px menu thành sheet.
- [x] XP: 0 XP = cấp 1, 1551 XP = cấp 15; chuỗi tính theo múi giờ hồ sơ.
- [x] AI: không khoá → job chờ; hết lượt → job chờ tới hôm sau; cache không tính lượt; 5 lần lỗi → `failed`.
- [x] Cài đặt: lưu 90 phút, tải lại vẫn 90.
- [x] `npm run build` thành công.

- [ ] Release cuối sprint: làm theo [release.md](../../release.md) (`scripts/release.sh <version> <versionCode>`).
