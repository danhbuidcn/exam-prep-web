# Quên mật khẩu trong app: mã 6 số gửi qua email

Nhánh: wip/reset-password-code

## Input
Owner (2026-12-25): "duyệt mẫu, rút gọn chữ báo sai mã, làm luôn đi".

Owner duyệt: 2026-12-25 10:15 "duyệt mẫu, rút gọn chữ báo sai mã, làm luôn đi" — mẫu `docs/reviews/2026-12-25-reset-password/`; chữ báo sai mã chỉ còn "Mã chưa đúng."

## Context
- Làm ĐÚNG 8 ảnh màn + thư mẫu ở `docs/reviews/2026-12-25-reset-password/README.md` (mockup: `docs/specs/design/demo/js/screens/s1-account.js`). Không đưa vào app: thanh đen demo, nút "Xem thư mẫu". Không thêm/bớt gì khác trên giao diện. Bản tiếng Anh dịch sát nghĩa.
- Code hiện có: `apps/web/src/features/auth/api/auth-actions.ts` (`requestPasswordReset`, `changePassword`), `apps/web/src/_pages/account/auth/ui/{forgot-password-page,auth-form}.tsx`, `packages/i18n/src/{vi,en}/auth.ts`, route `apps/web/app/(auth)/forgot`. PROD đang `APP_ONLY=1`: mọi bước chạy trong app, thư không có link.
- Cách làm: `resetPasswordForEmail` gửi mã → `verifyOtp({type:'recovery'})` → `updateUser({password})`. Kiểm mật khẩu hợp lệ TRƯỚC khi dùng mã (mã chỉ dùng 1 lần). Xong → đăng xuất các phiên khác, giữ phiên này, vào app.
- Bảo mật (đội tự chốt, phần security rà lại):
  - Câu trả lời và thời gian phản hồi như nhau dù email có tài khoản hay không, kể cả ở bước nhập mã.
  - Hạn 10 phút, dùng 1 lần, gửi lại thì mã cũ hỏng. Khoá sau 5 lần sai mỗi lần gửi; gửi lại cách 60 giây; chặn gửi dồn dập theo email và theo IP. Đếm ở MÁY CHỦ, không tin trình duyệt. Người lạ gõ email của ai đó không được làm hỏng tài khoản của người đó.
  - Lưu ý: Supabase giới hạn theo IP, mà gọi từ server action thì mọi người chung IP của Vercel → kiểm, tránh 1 người làm cả app bị khoá.
  - Hạn mã ở Supabase dùng chung cho thư xác nhận đăng ký: kiểm trước, không làm hỏng đăng ký (nếu đụng thì giữ hạn chung và ép 10 phút ở máy chủ của app).
  - Không ghi email/mã/mật khẩu ra log.
- Cần bảng đếm → migration nhỏ nhất, RLS đóng hết với client. Không thêm thư viện.
- Thử local bằng hộp thư giả của Supabase local (`supabase/config.toml` `[local_smtp]`), không gửi thư thật. Không mở máy ảo.
- Cỡ: M.

Lịch: dev → security → qa

## Mục: Làm
Vai: dev

### Handoff
2026-12-25: code viết xong, CHƯA chạy được (worktree không có `node_modules`: chạy `npm ci` hoặc trỏ tới bản có sẵn, rồi `npx tsc`, lint, test).
- Đã viết: migration `supabase/migrations/20261225100001_reset_password_code.sql` (đã áp vào DB local `supabase_db_web`; 3 hàm `reset_request/attempt/done`, bảng đóng RLS); 3 hàm thêm vào `packages/shared/src/db-types.ts` (tay); server `apps/web/src/features/auth/api/reset-actions.ts` (`requestResetCode`, `resetPassword`; đã xoá `requestPasswordReset` + test cũ); UI `apps/web/src/_pages/account/auth/ui/reset-password-flow.tsx` (3 màn; `AuthShell` tách từ `auth-form.tsx`); khoá chữ vi/en trong `packages/i18n/src/{vi,en}/auth.ts` (bỏ `sendResetLink`, `infoResetSent`).
- Còn làm: (1) tsc/lint/prettier/`npm run check` sửa lỗi; kiểm `buttonVariants` ở `<Link>`, `bg-warning/10`; kiểm i18n-keys.test (khoá không dùng). (2) Mẫu thư `supabase/templates/recovery.html` (đúng ảnh 09: tiêu đề "Mã đặt lại mật khẩu Exam Prep", "Mã của bạn: {{ slice .Token 0 3 }} {{ slice .Token 3 6 }}", không link) + `[auth.email.template.recovery]` trong `supabase/config.toml` + bật `[local_smtp] enabled = true`; ghi cách áp cho PROD (Management API `mailer_templates_recovery_content`, `mailer_subjects_recovery`) vào docs. (3) Test vitest `reset-actions.test.ts`: đúng mã, sai mã, hết hạn, khoá, gửi lại (wait), email không tồn tại (cùng câu trả lời), mật khẩu ngắn/không khớp (không gọi `reset_attempt`), lỗi mạng (throw). (4) Thử hàm SQL thật qua `docker exec supabase_db_web psql` (60 giây, 5 sai, 10 phút).
- Cần ghi trong Kết quả: bước gửi bị `limited`/`wait` vẫn sang bước 2 im lặng (không có chữ duyệt cho câu "quá nhiều lần": cần owner duyệt chữ mới); sai mã không hiện "Còn N lần" (owner rút gọn); không có nút "Xem thư mẫu" (Context); Supabase giới hạn IP chung của Vercel: chưa kiểm; hạn 10 phút ép ở máy chủ, `otp_expiry` giữ 3600 chung với đăng ký; người lạ gõ email người khác chỉ làm mã cũ hỏng (tối đa 5 lần/giờ/email); `updateUser` lỗi sau khi mã đã dùng (vd mật khẩu trùng cũ) → phải gửi lại mã.

- [ ] Máy chủ: gửi mã, kiểm mã, đổi mật khẩu, bộ đếm giới hạn (code đã viết, chưa kiểm)
- [ ] 3 màn + các trạng thái đúng ảnh; chữ vi/en
- [ ] Mẫu thư (đúng ảnh 09) trong repo để áp cho local và PROD
- [ ] Test: đúng mã, sai mã, hết hạn, khoá, gửi lại, email không tồn tại, mật khẩu ngắn, mất mạng; tsc, lint, `npm run check` xanh

### Kết quả

## Mục: Rà bảo mật
Vai: security
Phụ thuộc cứng: Làm
- [ ] Rà diff theo mục Bảo mật; thử phá: dò email, đoán mã, gửi dồn, dùng lại mã; lỗi nặng → sửa kèm test
- [ ] Đối chiếu yêu cầu trong Kết quả "Rà bảo mật" của `wip/2026-12-25-brevo-smtp.md` nếu đã có

### Kết quả

## Mục: Kiểm local
Vai: qa
Phụ thuộc cứng: Rà bảo mật
- [ ] 390×844, Supabase local: đi hết luồng bằng mã thật từ hộp thư giả; đăng nhập được bằng mật khẩu mới, mật khẩu cũ hỏng
- [ ] Các trạng thái lỗi; ảnh app đặt cạnh ảnh mẫu, ghi lệch; ảnh vào `docs/reviews/2026-12-25-reset-password/app/`
- [ ] Đăng ký, đăng nhập email, đăng nhập Google không hỏng. Kết luận; dọn môi trường

### Kết quả

### MR
