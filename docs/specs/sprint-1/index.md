# Sprint 1 — Nền móng

Thuộc: [Spec tổng](../index.md) · S1.

## Mục tiêu

- Chạy được web: đăng ký, đăng nhập, khảo sát đầu vào, khung IELTS + TOEIC.
- Có Cài đặt, XP / chuỗi / huy hiệu, lớp AI, sao lưu.
- Mỗi người chỉ thấy dữ liệu của mình.

## Phạm vi

| Mã | Chức năng | Chi tiết |
| --- | --- | --- |
| F1 | Khung app + điều hướng | [F1-app-shell.md](F1-app-shell.md) |
| F2 | Cài đặt | [F2-settings.md](F2-settings.md) |
| F3 | XP, cấp, chuỗi, huy hiệu | [F3-progress-xp-streak.md](F3-progress-xp-streak.md) |
| F4 | Lớp AI | [F4-ai-layer.md](F4-ai-layer.md) |
| F5 | Sao lưu | [F5-backup.md](F5-backup.md) |
| F6 | Đăng nhập | [F6-auth.md](F6-auth.md) |
| F7 | Khảo sát đầu vào | [F7-onboarding-survey.md](F7-onboarding-survey.md) |

**Không làm ở S1:** nội dung học, kiểm tra đầu vào (S5), Google OAuth, thanh toán.

## Luồng tổng

```text
Mở web → kiểm tra phiên
  ├─ chưa đăng nhập → Đăng nhập / Đăng ký
  ├─ chưa khảo sát  → /onboarding → dashboard
  └─ đã khảo sát    → /{program}/dashboard ("Sắp có")
Header: IELTS ⇄ TOEIC · chuỗi / XP / cấp · VI/EN · sáng/tối · Cài đặt
```

## Thiết kế

- [Màn hình](design/screens.md)
- [DB](design/db.md)
- [Mockup](design/mockups.html)
- [Kế hoạch code](../../superpowers/plans/2026-10-31-s1-foundation.md)

## Bạn chuẩn bị

1. Docker.
2. `GEMINI_API_KEY` từ Google AI Studio (không có vẫn chạy, AI báo "Chưa cấu hình AI").

## Xong khi (DoD)

- [ ] `npm test` xanh: menu IELTS 16 mục, TOEIC 14 mục, link đúng `/{program}/`.
- [ ] User mới có `profiles`; `minutes_per_day = 300` → lỗi; 2 huy hiệu cùng mã → lỗi; user A không đọc/ghi dòng user B.
- [ ] Kiểm form: phút 10 hoặc 300 → lỗi; ngày thi quá khứ → lỗi; band 6.3 → lỗi.
- [ ] Chưa đăng nhập → `/login`; đăng ký → mail ở Mailpit; lần đầu → `/onboarding` → dashboard.
- [ ] Khảo sát lưu đủ trường, `onboarded_at` có giá trị.
- [ ] Đổi TOEIC → `/toeic/dashboard`; dưới 1024px menu thành sheet.
- [ ] XP: 0 XP = cấp 1, 1551 XP = cấp 15; chuỗi tính theo múi giờ hồ sơ.
- [ ] AI: không khoá → job chờ; hết lượt → job chờ tới hôm sau; cache không tính lượt; 5 lần lỗi → `failed`.
- [ ] Cài đặt: lưu 90 phút, tải lại vẫn 90.
- [ ] `bash web/scripts/backup.sh` → có file `backup-*.tar.gz` chứa `db.sql`.
- [ ] `npm run build` thành công.
