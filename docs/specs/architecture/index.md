# Kiến trúc Exam Prep

Thuộc: [Spec tổng](../index.md) §3. Chi tiết nằm ở từng file bên dưới.

## Các file

| File | Nội dung |
| --- | --- |
| [database.md](database.md) | Mọi bảng, nhóm theo sprint thêm bảng đó; nguyên tắc lưu |
| [ai.md](ai.md) | `AiProvider`, hàng chờ `ai_jobs`, ngân sách, cache, JSON schema chấm |
| [speech.md](speech.md) | Ghi âm → whisper.cpp → số đo → Gemini; chặn im lặng; công tắc audio |
| [content.md](content.md) | Nguồn nội dung, giấy phép, quy trình nạp seed |

Đăng nhập + khảo sát đầu vào: [S1 F6](../sprint-1/F6-auth.md), [F7](../sprint-1/F7-onboarding-survey.md).

## Tổng quan hệ thống

Chạy trên máy cá nhân (1 người; thiết kế cho ~100 người, lên Supabase cloud cùng migration). Có đăng nhập Supabase Auth. Trình duyệt chỉ gọi Next.js; khoá service và Gemini nằm ở server.

```text
[Chrome]  ──server action / route handler──▶ [Next.js server  web/]  (middleware: chưa đăng nhập → /login)
                                               ├─ lib/auth    ──▶ Supabase Auth (:54321; mail xác nhận → Mailpit :54324)
                                               ├─ lib/db      ──▶ Supabase local (Postgres :54322, API :54321, Storage)
                                               ├─ lib/ai      ──▶ Gemini API  (ai_jobs · ai_usage · ai_cache)
                                               ├─ lib/speech  ──▶ whisper.cpp server (:8178)
                                               ├─ lib/scoring     quy đổi band, chấm R/L, so từng từ
                                               ├─ lib/plan        lộ trình, kế hoạch ngày, mastery
                                               ├─ lib/srs         FSRS (ts-fsrs)
                                               └─ lib/progress    XP, cấp, chuỗi, huy hiệu
[content/ scripts] ──▶ seed DB + audio Kokoro   (chạy tay, ngoài app)
[web/scripts/backup.sh] ──▶ BACKUP_DIR (pg_dump + storage)
```

| Thành phần | Vai trò | Không làm |
| --- | --- | --- |
| Next.js (App Router) | UI + server action + route handler; truy cập DB | Không giữ khoá ở client (`import 'server-only'`) |
| Supabase local | Auth + Postgres + Storage (audio, ảnh) trong Docker | Không bỏ RLS: mọi bảng `user_id = auth.uid()` |
| Gemini API | Chấm Viết/Nói, gia sư, sinh nội dung nhẹ — qua `AiProvider` | Không gọi thẳng từ UI, không chấm khi chưa lưu bài |
| whisper.cpp | Nhận giọng nói local, timestamp từng từ | Không chấm điểm |
| Script nội dung | Nhập từ vựng, VOA, đề, audio | Không chạy trong app |

## Các lớp trong web

```text
src/app/(app)/[program]/…   màn hình theo chương trình (ielts · toeic)
src/app/(auth)/             login · register · forgot-password
src/app/(app)/settings/     cài đặt (dùng chung)
src/app/(app)/onboarding/   khảo sát đầu vào
src/middleware.ts           chưa đăng nhập → /login; chưa khảo sát → /onboarding
src/app/api/ai/run          chạy ai_jobs đang chờ
src/components/shell|ui     khung + shadcn
src/lib/<module>/           logic thuần, có test (Vitest) — không import React
src/lib/db/server.ts        1 client service key, server-only
supabase/migrations/        mỗi sprint thêm bảng của nó
```

- Route chưa làm rơi vào `[program]/[[...slug]]` → trang "Sắp có"; sprint sau thêm route cụ thể, được ưu tiên.
- Logic nghiệp vụ nằm ở `lib/` (test không cần DB); server action chỉ ghép `lib/` + `repo`.
- Test tích hợp DB (`*.int.test.ts`) chỉ chạy khi có `SUPABASE_SERVICE_ROLE_KEY`.
