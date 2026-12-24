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
- [ ] `docker compose up -d`, nạp migration + seed + nội dung vào DB local, tạo tài khoản thử local; dev server :3002 đăng nhập được
- [ ] Ghi các bước + tài khoản thử (chỉ local) vào `### Kết quả` để QA dùng lại

### Kết quả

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
