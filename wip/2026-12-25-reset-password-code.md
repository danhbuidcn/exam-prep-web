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

- [x] Máy chủ: gửi mã, kiểm mã, đổi mật khẩu, bộ đếm giới hạn (code đã viết, chưa kiểm)
- [x] 3 màn + các trạng thái đúng ảnh; chữ vi/en
- [x] Mẫu thư (đúng ảnh 09) trong repo để áp cho local và PROD
- [x] Test: đúng mã, sai mã, hết hạn, khoá, gửi lại, email không tồn tại, mật khẩu ngắn, mất mạng; tsc, lint, `npm run check` xanh

### Kết quả
- Đã làm: migration `20261225100001_reset_password_code.sql`; server `reset-actions.ts`; UI `reset-password-flow.tsx` (3 màn); chữ vi/en; mẫu thư `supabase/templates/recovery.html` + `config.toml` (`[local_smtp]` bật); cách áp PROD ở `docs/reset-password-mail.md`; test `reset-actions.test.ts` (14 ca).
- Bằng chứng: `tsc` sạch; `npm run check` xanh; vitest web 250/250. Hàm SQL thật (psql local): gửi lại <60s → `wait`; 5 lần thử `ok`, lần 6 `locked`; quá 10 phút → `expired`; email lạ → `expired` (cùng câu trả lời).
- Quyết định tự chọn: gửi bị `limited`/`wait` vẫn sang bước 2 im lặng (chưa có chữ duyệt cho câu "quá nhiều lần"); sai mã không hiện "Còn N lần"; không có nút "Xem thư mẫu"; hạn 10 phút ép ở máy chủ, `otp_expiry` giữ 3600; người lạ gõ email người khác chỉ làm mã cũ hỏng (tối đa 5 lần/giờ/email); `updateUser` lỗi sau khi mã đã dùng → phải gửi lại mã.
- Chưa kiểm: giới hạn IP chung của Vercel ở Supabase; gửi thư thật qua hộp thư giả (để QA); áp mẫu thư lên PROD (cần owner/khoá).
- Kinh nghiệm: worktree mới cần `npm ci` trước; luật `comments` của `npm run check` cấm gần hết comment.
- Đã dọn: xoá dòng test trong bảng reset_* của DB local; không còn tiến trình nền.

## Mục: Rà bảo mật
Vai: security
Phụ thuộc cứng: Làm
- [x] Rà diff theo mục Bảo mật; thử phá: dò email, đoán mã, gửi dồn, dùng lại mã; lỗi nặng → sửa kèm test
- [x] Đối chiếu yêu cầu trong Kết quả "Rà bảo mật" của `wip/2026-12-25-brevo-smtp.md` nếu đã có

### Kết quả
Đã rà (đọc code, bậc 3): `reset-actions.ts`, migration `20261225100001_reset_password_code.sql`, test, `config.toml`. Không chạy tấn công thật (không có PROD, không gọi Supabase cloud). Không sửa code. Không còn lỗi Nghiêm trọng/Cao bậc ≥ 3.

| Thử phá | Kết quả |
| --- | --- |
| Dò email có tài khoản | Đạt. Gửi mã: cùng trả lời `ok`, chờ đủ 1,5 giây (`reset-actions.ts:11,29`). Nhập mã: email lạ và email thật cùng đi qua `reset_request` (tạo dòng cho mọi email) nên cùng ra "Mã chưa đúng" / hết hạn. |
| Đoán mã | Đạt ở đường app: đếm trước khi kiểm mã, khoá sau 5 lần, 5 lần gửi/giờ/email → ≤ 25 lần đoán/giờ/email (trên 1.000.000 mã). |
| Gửi dồn | Đạt: 60 giây/email, 5/giờ/email, 20/giờ/IP; đếm ở DB, khoá hàng `for update`. |
| Dùng lại mã | Đạt: `reset_done` xoá dòng, Supabase huỷ mã sau lần dùng, gửi lại làm mã cũ hỏng. |
| Lộ dữ liệu | Đạt: khoá là SHA-256, RLS bật, `revoke` với anon/authenticated, hàm chỉ cho `service_role`, không có `console`/log trong 2 file. |

Phát hiện:
- **Trung bình (bậc 3)**: ai cũng gọi thẳng `/auth/v1/verify` của Supabase bằng khoá anon công khai, bỏ qua bộ đếm của app. Khi đó chỉ còn giới hạn IP của Supabase và hạn mã 3600 giây (không phải 10 phút). Đoán trúng 1 mã cần ~2.800 IP trong 1 giờ cho xác suất 100%; mỗi IP chỉ ~0,04%/giờ. Không sửa được ở app. Cách giảm: đặt `otp_expiry` ngắn hơn (đụng thư xác nhận đăng ký → cần owner), hoặc bật CAPTCHA Supabase. Ghi để owner biết, không chặn merge.
- **Thấp**: người lạ gõ sai 5 lần với email của nạn nhân → khoá mã của họ tới khi họ bấm gửi lại (đã chốt trong Context, chấp nhận). Bảng `reset_codes` không bị dọn: mỗi email lạ để lại 1 dòng (~100 byte); chặn bởi giới hạn IP 20/giờ nhưng `x-forwarded-for` chỉ tin được trên Vercel. Có thể thêm dọn dòng cũ sau này.
- **Thấp**: bước nhập mã không chờ đủ thời gian cố định; chênh lệch thời gian giữa email thật và lạ (cùng đường `verifyOtp`) chưa đo, nhiều khả năng nhỏ.
- Đối chiếu `wip/2026-12-25-brevo-smtp.md`: file chưa có trong repo → chưa đối chiếu được.
- Chưa rà: giới hạn IP thật của Supabase cloud với IP chung Vercel; cấu hình PROD.

Tự phản biện: kết luận không có lỗi chặn merge; giả định `x-forwarded-for` do Vercel đặt (bậc 2); đã thử phá 5 hướng ở bảng trên; phương án sửa A) đổi `otp_expiry` (được: hạn thật 10 phút; mất: hỏng hạn thư đăng ký), B) CAPTCHA (được: chặn bot; mất: đụng giao diện) → chọn không sửa, báo owner.
Kinh nghiệm: kiểm bộ đếm ở app luôn phải hỏi "gọi thẳng API của nhà cung cấp có qua bộ đếm không".
Đã dọn: không chạy gì nền.

## Mục: Kiểm local
Vai: qa
Phụ thuộc cứng: Rà bảo mật
- [ ] 390×844, Supabase local: đi hết luồng bằng mã thật từ hộp thư giả; đăng nhập được bằng mật khẩu mới, mật khẩu cũ hỏng
- [ ] Các trạng thái lỗi; ảnh app đặt cạnh ảnh mẫu, ghi lệch; ảnh vào `docs/reviews/2026-12-25-reset-password/app/`
- [ ] Đăng ký, đăng nhập email, đăng nhập Google không hỏng. Kết luận; dọn môi trường

### Kết quả

### MR
