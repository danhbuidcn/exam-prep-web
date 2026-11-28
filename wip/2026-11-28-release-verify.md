# Kiểm bản đã release (e2e + ảnh)

Nhánh: main.
Phụ thuộc: 2026-11-23-release-all.md

### Input
Q12 đã deploy PROD nhưng chưa chạy e2e, chưa chụp ảnh, review diff do chính tác giả làm.

### Output
e2e xanh trên stack local; ảnh 390/1440 các màn chính; danh sách lỗi và bản vá nếu có.

### Context
- Chỉ dùng DB local và tài khoản test local. PROD chỉ đọc: `/login`, `/api/v1/app-version`; KHÔNG tạo tài khoản hay ghi dữ liệu trên PROD, KHÔNG xoá biến Vercel.
- Lỗi cần sửa trên PROD: sửa trên main, commit nhỏ, ghi vào Kết quả; việc deploy lại do owner quyết.

### Plan
- [x] Chạy e2e hiện có + `tools/road-e2e.mjs` (stack Docker local, Q13)
- [x] Chụp ảnh luồng người mới và các màn chính vào `docs/reviews/2026-11-23-release/`
- [x] Đọc diff từ bản PROD trước tới nay (ngoài 5 migration): tìm lỗi Critical/Major; sửa
- [x] Smoke PROD không đăng nhập; ghi kết quả
## Kết quả
- e2e local (Docker, web :3002): `road7-e2e` 26 check xanh; `road-e2e` xanh sau khi sửa script theo route mới (đường học tầng nay ở `/ielts/plan/map`, `/ielts/plan` là Hôm nay). Ảnh: `docs/reviews/2026-11-23-release/road7`, `road`.
- Ảnh + kiểm màn: `tools/release-e2e.mjs` (khảo sát người mới → onboarding; Hôm nay, Lộ trình, từ vựng thư viện/từ/nhóm/gốc/ôn, phát âm, dashboard, Cài đặt, Tài khoản × 390/768/1440 × sáng/tối) → `docs/reviews/2026-11-23-release/screens/`: 222 check xanh sau khi sửa lỗi dưới.
- Lỗi Minor (console.error Base UI `nativeButton`) ở Cài đặt + Tài khoản: `Button render={<Link/>}` thiếu `nativeButton={false}` → đã sửa (account/page.tsx, settings-form.tsx). Không có Critical/Major.
- Review (diff từ trước Q12 tới nay, ngoài 5 migration): `npm test` 430/430 (core) + web 122 + api 69 + 45; `tsc` sạch; lint 0 lỗi (4 cảnh báo cũ). API `/ielts/*`, `/me/*`, `/ai/*` đều qua `requireAuth`; `road/items/:key/done` do người học tự đánh dấu (theo thiết kế, chỉ ảnh hưởng chính họ). Không có Critical/Major.
- Lưu ý test (không phải lỗi sản phẩm): `packages/core` `ws.int.test.ts` fail khi ngân sách AI hằng ngày (`ai_usage`, toàn cục) trong DB local dồn lên sau nhiều lần chạy e2e; xoá dòng hôm nay là xanh lại.
- Smoke PROD (https://exam-prep-one-phi.vercel.app, chỉ đọc, 2026-11-28): `/login` 200, `/api/v1/app-version` 200, `/api/v1/health` 200, `/ielts/plan` 307 → `/login?next=...`, `/api/v1/me` và `/api/v1/ielts/road/today` 401. Đạt.
- Bản vá: commit a6d5cf4 (road-e2e theo route mới) và d266e68 (nativeButton Cài đặt/Tài khoản, release-e2e). Cần owner deploy lại nếu muốn bản vá nativeButton lên PROD (chỉ cảnh báo console, Minor).
