# DB — Sprint 1

Thuộc: [F6](../F6-auth.md) · [Kiến trúc DB](../../architecture/database.md). Migration: `web/supabase/migrations/<ts>_foundation.sql`.

Mọi bảng: `id uuid pk default gen_random_uuid()`, `created_at timestamptz default now()`. Bảng người dùng có `user_id uuid not null references auth.users(id) on delete cascade`.

## `profiles` (pk `id` = `auth.users.id`)

| Cột | Kiểu | Mặc định / ràng buộc |
| --- | --- | --- |
| `display_name` | `text` | từ email lúc đăng ký |
| `program` | `text` | check `ielts \| toeic`, `'ielts'` |
| `ielts_module` | `text` | check `academic \| general`, `'academic'` |
| `purpose` | `text null` | check `study \| immigration \| work \| personal` |
| `exam_experience` | `text null` | check `first \| mock \| real` |
| `difficulties` | `text[]` | `'{}'` |
| `target_overall` | `numeric(2,1)` | `7.0` |
| `target_l/r/w/s` | `numeric(2,1)` | L, R = +0.5; W, S = −0.5 |
| `current_band` | `numeric(2,1) null` | |
| `exam_date` | `date null` | |
| `minutes_per_day` | `int` | `120`, check 15–240 |
| `days_per_week` | `int` | `7`, check 3–7 |
| `timezone` | `text` | `'Asia/Ho_Chi_Minh'` |
| `reminder_time` | `time` | `'20:00'` |
| `paused_until` | `date null` | |
| `locale` | `text` | check `vi \| en`, `'vi'` |
| `theme` | `text` | check `system \| light \| dark`, `'system'` |
| `send_audio_to_ai` | `boolean` | `false` |
| `toeic_target` | `int null` | |
| `toeic_exam_date` | `date null` | |
| `onboarded_at` | `timestamptz null` | đặt khi xong khảo sát |

## Bảng khác

| Bảng | Cột chính | Ghi chú |
| --- | --- | --- |
| `xp_events` | `user_id`, `kind`, `amount`, `ref null` | |
| `streaks` | `user_id` pk, `current`, `longest`, `last_day date null` | trigger tạo cùng `profiles` |
| `badges` | `user_id`, `code`, `earned_at` | unique (`user_id`, `code`) |
| `notifications` | `user_id`, `kind`, `title`, `body`, `link null`, `read_at null` | |
| `ai_jobs` | `user_id`, `kind`, `input jsonb`, `input_hash`, `status`, `attempts`, `next_run_at`, `last_error`, `result jsonb`, `finished_at` | `status` ∈ `pending · running · done · failed` |
| `ai_usage` | `day date`, `model`, `calls` | pk (`day`, `model`); chung hệ thống |
| `ai_cache` | `input_hash` pk, `kind`, `result jsonb` | chung hệ thống |
| `content_reports` | `user_id`, `ref`, `note`, `resolved` | |

## RLS

- Bật RLS mọi bảng. Bảng người dùng: `using / with check (user_id = auth.uid())`; `profiles`: `id = auth.uid()`.
- `ai_usage`, `ai_cache`: không policy cho người dùng; chỉ service key (worker).
- Không cho insert/delete `profiles` từ app — trigger tạo, xoá theo `auth.users`.

## Trigger

- `on auth.users insert` → insert `profiles` (`display_name` = phần trước `@` hoặc tên Google) + `streaks`.

## Test

- `web/src/lib/db/schema.int.test.ts` (chỉ chạy khi có `SUPABASE_SERVICE_ROLE_KEY`): tạo user thật qua admin API; mặc định `program = 'ielts'`, `minutes_per_day = 120`; `minutes_per_day: 300` → lỗi; 2 `badges` cùng mã → lỗi; user A không đọc / ghi dòng user B.
