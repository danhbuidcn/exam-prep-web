# Kiến trúc Exam Prep

Thuộc: [Spec tổng](../index.md) §3. Chi tiết nằm ở từng file bên dưới.

## Các file

| File | Nội dung |
| --- | --- |
| [database.md](database.md) | Mọi bảng, nhóm theo sprint thêm bảng đó; nguyên tắc lưu |
| [ai.md](ai.md) | `AiProvider`, hàng chờ `ai_jobs`, ngân sách, cache, JSON schema chấm |
| [speech.md](speech.md) | Thiết kế nhận diện giọng nói; chưa có module runtime trong `web/src/lib/` |
| [content.md](content.md) | Nguồn nội dung và quy trình nạp; phần lớn pipeline còn là kế hoạch |

Đăng nhập + khảo sát đầu vào: [S1 F6](../sprint-1/F6-auth.md), [F7](../sprint-1/F7-onboarding-survey.md).

## Sơ đồ

[Mở sơ đồ kiến trúc đích cho website public](exam-prep.html) · [Nguồn sơ đồ](exam-prep.architecture.json).

Sơ đồ mô tả bản publish: domain HTTPS → Vercel (Web + API) → Supabase Cloud. Docker và Supabase local chỉ là môi trường phát triển.

## Runtime hiện tại

Ứng dụng hiện là **một Next.js app**, chưa tách thành frontend và API service riêng. Next.js chạy trong container `web` ở cổng `3002`; Supabase local chạy bằng các container riêng.

| Phần | Mã đang có | Trách nhiệm |
| --- | --- | --- |
| FE | `web/src/app/`, `web/src/components/` | App Router, auth form, khung điều hướng IELTS/TOEIC và giao diện dùng chung |
| BE trong Next.js | Server Actions, Route Handlers, `web/src/middleware.ts` | Xác thực request, thực hiện thao tác phía server; hiện có auth actions và `/api/ai/run` |
| Logic / data access | `web/src/lib/` | Profile, XP/tiến độ, AI jobs; `userDb()` dùng session, `db()` dùng service key cho worker |
| DB / Auth | `web/supabase/migrations/` + Supabase local | PostgreSQL, Supabase Auth, RLS; schema được mở rộng bằng migration |
| Dịch vụ ngoài | Gemini API | Được gọi bởi AI provider ở server, không gọi trực tiếp từ trình duyệt |

```text
Trình duyệt
    → Next.js middleware xác thực session
    → React page / Server Action / Route Handler
    → src/lib: kiểm tra dữ liệu, xử lý logic, gọi Supabase
    → Supabase Auth / PostgreSQL (RLS) / Storage
```

### Luồng đang có

1. Request vào middleware; middleware kiểm tra session bằng Supabase Auth. Chưa đăng nhập thì chuyển sang `/login`.
2. Đăng ký tạo user trong Auth; migration trigger tạo `profiles` và `streaks`. `userDb()` dùng cookie session và anon key, nên chính sách RLS giới hạn dữ liệu theo user.
3. `/` đọc profile: điều hướng tới `/{program}/dashboard` nếu đã khảo sát, nếu chưa thì `/onboarding`. **Trang onboarding chưa được triển khai**, nên nhánh này hiện chưa hoàn chỉnh.
4. Route IELTS/TOEIC chưa có màn học cụ thể đều rơi vào catch-all “Sắp có”.
5. Nền AI đã có: server tạo `ai_jobs`, kiểm tra cache/hạn mức, worker xử lý job qua `AiProvider` rồi ghi kết quả/cache. `/api/ai/run` là route chạy worker; chưa có màn học nào nối vào luồng này.

### Ranh giới bảo mật và dữ liệu

- Trình duyệt không nhận Gemini key hay Supabase service-role key.
- Đọc/ghi profile và tiến độ dùng `userDb()` trong [session.ts](../../../web/src/lib/db/session.ts); RLS áp dụng theo phiên người dùng.
- AI worker dùng `db()` trong [server.ts](../../../web/src/lib/db/server.ts) để truy cập hàng đợi, cache và hạn mức; đây là code server-only.
- Migrations hiện nằm ở `web/supabase/migrations/`. Tài liệu `database.md` mô tả schema theo các sprint, nên không phải mọi bảng trong đó đã được tạo.

### Đích tách FE/API

Theo quyết định owner và [kế hoạch S1](../../superpowers/plans/2026-10-31-s1-foundation.md), dự kiến chuyển sang `apps/web` + `apps/api` (Hono) + `packages/core` + `packages/shared`; web và app điện thoại sau này dùng chung API. Đây là **kiến trúc tương lai**, chưa phải cấu trúc code hiện tại. Các màn onboarding, học tập, nhận diện giọng nói và pipeline nạp nội dung cũng đang ở spec/kế hoạch, chưa nên đọc như tính năng đã chạy.
