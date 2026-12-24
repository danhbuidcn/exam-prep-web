# Giao diện khổ điện thoại, đợt 2: rà + sửa mọi màn sau đăng nhập

Phụ thuộc: 2026-12-24-apk-0.7.2-rebuild.md

## Input
Owner (2026-12-24): "giữ web chạy, chỉ sửa giao diện khổ điện thoại. sửa bug trên điện thoại, phần AI assistent. và một số phần giao diện khác trên mobile không hợp lý"

## Context
- Đợt 1 ([mobile-ui-fixes](2026-12-24-mobile-ui-fixes.md), commit `18381190` trên `main`): chỉ sửa Gia sư AI (nút × 44px, vùng an toàn trên/dưới); không rà được màn nào khác vì không đăng nhập được. Quyết định "chỉ khổ điện thoại, web giữ chạy" đã ghi `docs/decisions.md`.
- Cách đăng nhập: chạy Supabase local bằng `docker compose up -d` (README dòng ~41: API :54421, DB :54422, app :3002), nạp migration + `supabase/seed.sql`, tạo 1 tài khoản thử TRÊN LOCAL. KHÔNG tạo/sửa dữ liệu hay tài khoản PROD. Env local: chép `apps/web/.env.example` → `.env.local` trong worktree, trỏ Supabase local (không dùng khoá PROD). Nội dung bài học thiếu → nạp bằng script seed trong `content/scripts/` (xem `docs/release.md` dòng ~16) vào DB local.
- RAM máy ít (≈ 2–3 GiB trống): tắt stack docker khi xong (`docker compose down`), không để chạy nền.
- "Không hợp lý" = lỗi người dùng điện thoại thấy ngay: chữ/nút bị che, tràn ngang, nút < 44px, bàn phím che ô nhập, cuộn lồng nhau, khoảng trống thừa, nút nổi che nội dung, thanh dưới che nút.
- Khổ 1440 không sửa thêm nhưng không được vỡ.
- Không deploy (chờ owner duyệt). Cỡ: M.

Lịch: devops → qa → dev → qa

## Mục: Dựng môi trường thử
Vai: devops
- [x] `docker compose up -d`, nạp migration + seed + nội dung vào DB local, tạo tài khoản thử local; dev server :3002 đăng nhập được
- [x] Ghi các bước + tài khoản thử (chỉ local) vào `### Kết quả` để QA dùng lại

### Kết quả
Môi trường chạy: web http://127.0.0.1:3002, Supabase local :54421 (DB :54422). Đã đăng nhập thật bằng trình duyệt: `/login` → `/`.
- Tài khoản thử (chỉ local): `owner@example.com` / `examprep123` (từ `supabase/seed.sql`, đã onboard). Còn `qa-me@example.test` từ lần trước.
- Nội dung: volume DB local đã có sẵn từ trước, không cần nạp lại (words 8848, word_groups 1032, grammar_lessons 89, dictation 84, pronunciation 498, speaking_prompts 41, tests 21).
- Các bước đã làm:
  1. `docker compose up supabase` (áp migration + seed).
  2. Tạo `apps/web/.env.local` (git bỏ qua) từ `.env.example`: khoá anon/service lấy từ `docker compose run --rm supabase npx supabase status -o env` (khoá local mặc định), `AI_KEYS_SECRET`/`CRON_TOKEN` giả, bỏ token PROD. Không có khoá PROD.
  3. Chạy web KHÔNG dùng Turbopack: `docker compose up -d web` lỗi 500 ở `/login` vì `apps/web/app/favicon.ico` là PNG RGB (Turbopack đòi RGBA). Dùng file ghi đè ngoài repo: `docker compose -f docker-compose.yml -f /tmp/ep-override/web.yml up -d web` (file đó chạy `npm run dev -w apps/web -- -H 127.0.0.1 -p 3002`). Không sửa repo. Bản build/APK dùng webpack nên không ảnh hưởng.
- Quyết định tự chọn: giữ stack đang chạy cho QA (QA cần ngay). Mục cuối (hoặc QA khi xong) phải tắt: `docker compose -f docker-compose.yml -f /tmp/ep-override/web.yml down` rồi `docker compose run --rm supabase npx supabase stop`. RAM trống chỉ ≈ 3 GiB.
- Gợi ý (chưa làm): đổi `favicon.ico` sang RGBA nếu muốn dùng Turbopack.
- Kinh nghiệm: không có gì mới.
- Đã dọn: đóng trình duyệt, xoá `.playwright-mcp`; stack docker cố ý để chạy (xem trên).

## Mục: Rà lỗi
Vai: qa
Phụ thuộc cứng: Dựng môi trường thử
- [ ] Chụp ở 390×844 mọi màn: Hôm nay, Lộ trình, Từ vựng, Ngữ pháp, Phát âm, Shadowing/Hằng ngày, Chủ đề, Đề thi, Nói, Tôi, Cài đặt, Gia sư AI (mở/đóng/đang gõ có bàn phím); ảnh vào `docs/reviews/2026-12-24-mobile/`
- [ ] Danh sách lỗi trong `### Kết quả`: mỗi lỗi 1 dòng = màn · thấy gì · ảnh · mức (nặng/vừa/nhẹ); Gia sư AI đầu tiên
- [ ] Chia lỗi thành ô việc ở mục Sửa (≤ 5 ô; sửa ô có sẵn)

### Kết quả

## Mục: Sửa
Vai: dev
Phụ thuộc cứng: Rà lỗi
- [ ] Sửa lỗi nặng
- [ ] Sửa lỗi vừa (nhẹ: sửa nếu rẻ, còn lại ghi việc sau)
- [ ] tsc + lint + test xanh; chụp Hôm nay ở 1440 không vỡ

### Kết quả

## Mục: Kiểm lại
Vai: qa
Phụ thuộc cứng: Sửa
- [ ] Chụp lại đúng các màn có lỗi ở 390×844, so trước/sau; ghi lỗi nào hết / còn
- [ ] Kết luận đạt / chưa đạt; `docker compose down`

### MR
