# DB — Sprint 1

Thuộc: [Sprint 1](../index.md). Mọi bảng S1 thuộc project **Cá nhân** ([two-projects.md](../../architecture/two-projects.md)). Migration: `web/supabase/migrations/2026103100000*.sql`.

Quy tắc chung:

- Code đọc/ghi hồ sơ qua `lib/profile/repo.ts`: gộp `profiles`, `user_settings`, `ielts_profiles`, `toeic_profiles` thành 1 object.
- Mọi bảng có `created_at timestamptz` (mặc định `now()`); không ghi lại ở dưới.
- Bảng người dùng có `user_id uuid` → `profiles.id`, xoá theo user.
- RLS bật mọi bảng. Người dùng chỉ đọc/ghi dòng của mình. `ai_usage`, `ai_cache`: chỉ server (service key).

## `auth.users` (Supabase Auth)

Lưu email + mật khẩu. Supabase tự quản lý, app không đọc/ghi trực tiếp.

| Cột chính | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `uuid` PK | = `profiles.id` |
| `email` | `text` | Email đăng nhập |
| `encrypted_password` | `text` | Mật khẩu đã mã hoá (bcrypt), không lưu bản gốc |
| `email_confirmed_at` | `timestamptz null` | null = chưa xác nhận email |

## `profiles`

1 dòng / người dùng. Trigger tạo khi đăng ký.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `uuid` PK | = `auth.users.id` |
| `display_name` | `text null` | Mặc định: phần trước `@` của email |
| `program` | `text` | Đang học `ielts` · `toeic`; mặc định `ielts` |
| `onboarded_at` | `timestamptz null` | Đặt khi xong khảo sát |
| `ai_daily_limit` | `int` | Lượt AI/ngày của người này; mặc định `8`; người dùng không tự sửa được |

## `user_settings`

Cài đặt chung. 1 dòng / người dùng, trigger tạo khi đăng ký.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `user_id` | `uuid` PK | |
| `locale` | `text` | `vi` · `en`; mặc định `vi` |
| `theme` | `text` | `system` · `light` · `dark`; mặc định `system` |
| `timezone` | `text` | Mặc định `Asia/Ho_Chi_Minh` |
| `reminder_time` | `time null` | Giờ nhắc; mặc định `20:00` |
| `paused_until` | `date null` | Tạm dừng tới ngày |
| `send_audio_to_ai` | `boolean` | Mặc định `false` |

## `ielts_profiles`

Mục tiêu và lịch học IELTS. 1 dòng / người dùng, trigger tạo khi đăng ký.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `user_id` | `uuid` PK | |
| `module` | `text` | `academic` · `general`; mặc định `academic` |
| `purpose` | `text null` | `study` · `immigration` · `work` · `personal` — chưa migrate |
| `exam_experience` | `text null` | `first` · `mock` · `real` — chưa migrate |
| `difficulties` | `text[]` | Mặc định `{}` — chưa migrate |
| `target_overall` | `numeric(2,1) null` | Band mục tiêu; mặc định `7.0` |
| `target_l`, `target_r`, `target_w`, `target_s` | `numeric(2,1) null` | Band mục tiêu từng kỹ năng |
| `current_band` | `numeric(2,1) null` | Band hiện tại |
| `exam_date` | `date null` | Ngày thi |
| `minutes_per_day` | `int` | 15–240; mặc định `120` |
| `days_per_week` | `int` | 3–7; mặc định `7` |

## `toeic_profiles`

Mục tiêu TOEIC. 1 dòng / người dùng, trigger tạo khi đăng ký. S7 thêm cột ([database.md](../../architecture/database.md)).

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `user_id` | `uuid` PK | |
| `target_score` | `int null` | 10–990 |
| `exam_date` | `date null` | Ngày thi |

## `xp_events`

Mỗi lần được cộng XP.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `user_id` | `uuid` | |
| `kind` | `text` | Loại việc, vd `vocab_session` |
| `amount` | `int` | Số XP |
| `ref` | `text null` | Id việc liên quan |

## `streaks`

1 dòng / người dùng. Trigger tạo khi đăng ký.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `user_id` | `uuid` PK | |
| `current` | `int` | Chuỗi hiện tại; mặc định `0` |
| `longest` | `int` | Chuỗi dài nhất; mặc định `0` |
| `last_day` | `date null` | Ngày học gần nhất |

## `badges`

Huy hiệu đã nhận. Mỗi mã 1 lần / người.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `user_id` | `uuid` | |
| `code` | `text` | Mã huy hiệu, vd `streak_7`; unique cùng `user_id` |
| `earned_at` | `timestamptz` | Mặc định `now()` |

## `notifications`

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `user_id` | `uuid` | |
| `kind` | `text` | Loại thông báo |
| `title` | `text` | |
| `body` | `text` | |
| `link` | `text null` | Bấm vào thì mở |
| `read_at` | `timestamptz null` | null = chưa đọc |

## `ai_jobs`

Hàng chờ việc AI ([ai.md](../../architecture/ai.md)).

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `user_id` | `uuid` | |
| `kind` | `text` | Loại việc, vd `grade_writing` |
| `input` | `jsonb` | Đầu vào |
| `input_hash` | `text` | Khoá cache |
| `status` | `text` | `pending` · `running` · `done` · `failed`; mặc định `pending` |
| `attempts` | `int` | Số lần lỗi; mặc định `0` |
| `next_run_at` | `timestamptz` | Chạy lại từ lúc này |
| `started_at` | `timestamptz null` | |
| `finished_at` | `timestamptz null` | |
| `last_error` | `text null` | |
| `result` | `jsonb null` | Kết quả |

## `ai_usage`

Số lượt AI đã dùng mỗi ngày, chung cả hệ thống.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `day` | `date` | PK cùng `model` |
| `model` | `text` | |
| `calls` | `int` | Mặc định `0` |

## `ai_cache`

Kết quả AI đã có, dùng lại không tốn lượt.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `input_hash` | `text` PK | |
| `kind` | `text` | |
| `result` | `jsonb` | |

## `content_reports`

Người học báo nội dung sai.

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `user_id` | `uuid` | |
| `content_ref` | `text` | Id nội dung bị báo, bên project Nội dung (không phải FK) |
| `note` | `text` | |
| `resolved` | `boolean` | Mặc định `false` |

## Trigger

- Đăng ký (`auth.users` insert) → tạo `profiles`, `user_settings`, `ielts_profiles`, `toeic_profiles`, `streaks`.
- Sửa `profiles` từ app → chặn đổi `ai_daily_limit`.

## Test

- `web/src/lib/db/schema.int.test.ts`: user mới có đủ 4 bảng hồ sơ; `minutes_per_day = 300` → lỗi; 2 huy hiệu cùng mã → lỗi; user A không đọc/ghi dòng user B.
