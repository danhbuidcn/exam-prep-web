# Sprint 1 — Nền móng

Thuộc: [Spec tổng](../index.md) · S1. Thiết kế gốc: [plan S1](../../superpowers/plans/2026-10-31-s1-foundation.md).

## Mục tiêu

- Chạy được web local: đăng ký / đăng nhập, khảo sát đầu vào, khung IELTS + TOEIC (sidebar, header, sáng/tối, VI/EN).
- Có Cài đặt, XP / cấp / chuỗi / huy hiệu, lớp AI (hàng chờ + ngân sách + cache), sao lưu.
- Mọi bảng có `user_id` + RLS `auth.uid()`; route chưa làm hiện "Sắp có".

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

**Không làm ở S1:** nội dung học (đề, từ vựng, ngữ pháp…), kiểm tra đầu vào R/L + S&W (S5), Google OAuth (khi lên mạng), thanh toán.

## Luồng tổng

```text
Mở web → middleware kiểm tra phiên
  ├─ chưa đăng nhập → /login ──▶ Đăng ký (mail xác nhận → Mailpit) ──▶ Đăng nhập
  ├─ đã đăng nhập, chưa khảo sát (onboarded_at null) → /onboarding → dashboard
  └─ đã khảo sát → /{program}/dashboard ("Sắp có")
Header: IELTS ⇄ TOEIC · chuỗi / XP / cấp · VI/EN · sáng/tối · Cài đặt
Cài đặt → sửa mục tiêu, nhắc, giao diện, AI, sao lưu · Đăng xuất
```

## Thiết kế

- [Màn hình](design/screens.md)
- [DB](design/db.md)
- [Mockup](design/mockups.html)
- [Design system](../design-system.md)

## Bạn chuẩn bị

1. Docker chạy được (Supabase local).
2. `GEMINI_API_KEY` từ Google AI Studio (không có vẫn chạy, AI báo "Chưa cấu hình AI").
3. Chrome.

## Xong khi (DoD)

- [ ] `npm test` xanh: `nav` (IELTS 16 mục, TOEIC 14, href đúng `/{program}/`, khoá không trùng), `sidebar` (nhãn VI, EN `Dashboard`, `aria-current="page"`).
- [ ] `schema.int.test`: user mới có `profiles` (trigger), `program = 'ielts'`, `minutes_per_day = 120`; update 300 → lỗi; 2 huy hiệu cùng mã → lỗi; RLS: user A không đọc / ghi dòng của user B.
- [ ] `profileUpdateSchema`: 90 hợp lệ; 10 và 300 báo "Thời gian học mỗi ngày phải từ 15 đến 240 phút"; ngày thi quá khứ báo "Ngày thi phải ở tương lai"; `target_overall: 6.3` bị từ chối; `exam_date: null` hợp lệ.
- [ ] Chưa đăng nhập vào `/ielts/dashboard` → về `/login`; đăng ký → mail xuất hiện ở Mailpit (:54324); đăng nhập xong lần đầu → `/onboarding`; xong khảo sát → dashboard.
- [ ] Khảo sát lưu đủ trường vào `profiles`, `onboarded_at` có giá trị; ngày thi quá khứ bị chặn.
- [ ] `/` chuyển tới `/ielts/dashboard` hiện "Sắp có"; đổi sang TOEIC → `/toeic/dashboard`; dưới 1024px sidebar thành sheet.
- [ ] XP: `levelFromXp(0).level = 1`, `levelFromXp(1551).level = 15`; chuỗi qua nửa đêm theo múi giờ hồ sơ (`uses profile timezone`: 01:30 VN → +1, cùng thời điểm `UTC` → giữ nguyên); cách 2 ngày → 1; `newlyEarned` trả `['streak_7']` khi đã có `streak_3`.
- [ ] AI: `runs no job without key` (job giữ `pending`); `respects daily limit` (trần 1, 2 job → 1 `done`, 1 `pending` tới 0h sáng VN); `cache hit does not count usage`; JSON sai → +1 phút; 5 lần lỗi → `failed`; hash không phụ thuộc thứ tự khoá.
- [ ] Cài đặt: phút `10` → lỗi đúng câu; đổi phút 90, tải lại vẫn 90; trạng thái AI và lượt hôm nay hiện đúng.
- [ ] `BACKUP_DIR=$(mktemp -d) bash web/scripts/backup.sh` → có `backup-*.tar.gz`, `latest.txt`, `tar tzf` thấy `db.sql`.
- [ ] `npm run build` thành công.
