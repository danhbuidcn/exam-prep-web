# F3 — XP, cấp, chuỗi, huy hiệu

Thuộc: [Sprint 1](index.md).

## Mục tiêu

- Có hệ thống động lực dùng chung: mọi sprint gọi `awardXp` khi người học hoàn thành việc.

## Logic

- XP theo loại việc (`lib/progress/xp.ts`):

| Loại | XP | Loại | XP |
| --- | --- | --- | --- |
| `listening_drill` | 10 | `grammar_correct` | 10 |
| `reading_drill` | 15 | `shadow_sentence` | 10 |
| `listening_full` | 40 | `toeic_writing` | 50 |
| `reading_full` | 55 | `toeic_correct` | 10 |
| `rewrite_fixed` | 10 | `dictation_sentence` | 10 |
| `rewrite_spoken` | 20 | `vocab_session` | 25 |
| `writing_submit` | 20 | `speaking_submit` | 20 |
| `lesson_done` | 30 | `toeic_speaking` | 50 |

- Thêm 2026-11-02, code ở sprint tương ứng: `writing_submit`, `speaking_submit` (S4 — mỗi lần nộp bài Viết/Nói, tính chuỗi ngày dù AI chưa chấm) · `lesson_done` (S6) · `toeic_speaking` (S7 — mỗi lần chấm Nói TOEIC xong).

- Cấp: `level = floor(sqrt(total / 7)) + 1`, tối đa 99 (1551 XP → cấp 15). `levelFromXp` trả `{ level, current, next }`.
- Chuỗi `nextStreak(s, now, timezone)`: cùng ngày (theo múi giờ hồ sơ) → giữ; hôm trước → +1; cách ≥ 2 ngày → 1; `longest = max`.
- Huy hiệu: `streak_3/7/14/30/60/100` · `level_5/10/25/50` · `cards_100/500/1000` · `first_test` · `target_reached`. `newlyEarned(state, owned)` chỉ trả mã chưa có.
- `awardXp(kind, ref?)`: ghi `xp_events` → cập nhật `streaks` → thêm `badges` + 1 `notifications` mỗi huy hiệu → trả `{ total, level, newBadges }`. Có huy hiệu mới → toast.
- `getProgressSummary()` → `{ xp, level, streak }` cho header.

## Luồng

```text
Hoàn thành việc → awardXp
  → xp_events + streak (múi giờ hồ sơ) → huy hiệu mới? → notification + toast
Header đọc getProgressSummary mỗi lần tải trang
```

## Mô tả

- Header: 🔥 chuỗi · ✦ XP · chip "Cấp n".
- Toast huy hiệu: [mockup #8](design/mockups.html).
- Bảng: `xp_events`, `streaks`, `badges`, `notifications` — [design/db.md](design/db.md).
