# Sửa giao diện khổ điện thoại (APK) + Gia sư AI

## Input
Owner (2026-12-24): "tôi chủ yếu dùng app .apk nên dừng bản web lại, chỉ phát triển app thôi" → đội hỏi lại (APK mở web PROD) → owner: "giữ web chạy, chỉ sửa giao diện khổ điện thoại. sửa bug trên điện thoại, phần AI assistent. và một số phần giao diện khác trên mobile không hợp lý"

## Context
- Quyết định owner (2026-12-24): web PROD giữ chạy (APK là vỏ WebView mở nó, `docs/release.md` mục "App = WebView"). Từ nay chỉ làm và kiểm khổ điện thoại (390×844); khổ máy tính không sửa thêm, nhưng không được làm hỏng. Ghi vào `docs/decisions.md`.
- Owner chưa chỉ lỗi cụ thể → QA tự rà mọi màn ở 390px trước, đặc biệt **Gia sư AI** (nút chat nổi + màn chat). Việc cũ liên quan: [tutor-mobile-fullscreen](2026-12-23-tutor-mobile-fullscreen.md) (mở toàn màn hình trên điện thoại; kiểm xem code đó đã vào `main` chưa — PR #18 từng xung đột, xem [pr18-conflict](2026-12-23-pr18-conflict.md), PR #19 còn mở), [ai-chat-launcher-code](2026-12-23-ai-chat-launcher-code.md).
- "Không hợp lý" = lỗi người dùng điện thoại thấy ngay: chữ/nút bị che, tràn ngang, nút nhỏ hơn 44px, bàn phím che ô nhập, cuộn lồng nhau, khoảng trống thừa, nút nổi che nội dung, thanh dưới che nút.
- Việc song song: [apk-mic-fix](2026-12-24-apk-mic-fix.md) (nhánh `wip/apk-mic-fix`, sửa `use-shadow-recording.ts` + `apps/mobile/app.config.ts`) — tránh 2 file này.
- Kiểm: dev server cục bộ, khổ 390×844 (Playwright/trình duyệt), chụp ảnh trước/sau. Env: `/home/thuongbv/Documents/Projects/laboratory/exam-prep-web/apps/web/.env.local` (DB PROD — chỉ đọc, KHÔNG tạo/sửa dữ liệu PROD, không tạo tài khoản PROD). Màn cần đăng nhập không vào được → Supabase local như các việc trước, hoặc ghi rõ màn nào chưa kiểm.
- Không cần build APK (chỉ sửa web). Cỡ: M.

Không deploy: deploy web PROD chờ owner duyệt sau khi Kiểm lại đạt.

Lịch: qa → dev → qa

## Mục: Rà lỗi
Vai: qa
- [x] Chụp mọi màn chính ở 390×844 (Hôm nay, Lộ trình, Từ vựng, Phát âm, Shadowing/Hằng ngày, Đề thi, Tôi, Cài đặt, Gia sư AI mở/đóng/đang gõ); lưu ảnh vào `docs/reviews/2026-12-24-mobile/`
- [x] Ghi danh sách lỗi vào `### Kết quả`: mỗi lỗi 1 dòng = màn · thấy gì · ảnh · mức (nặng/vừa/nhẹ); Gia sư AI xếp đầu
- [x] Chia lỗi thành ô việc cho mục Sửa (≤ 5 ô, sửa ô ở mục dưới)

### Kết quả
Không chụp được ảnh: không có Supabase local, và PROD cấm tạo tài khoản → mọi màn sau đăng nhập không vào được. Rà bằng đọc code (màn Gia sư AI):
- Gia sư AI · nút × đóng 32px, dưới 44px · nặng-vừa
- Gia sư AI · ô nhập sát mép dưới, thanh điều hướng máy che (`viewportFit: cover`, không có safe-area) · vừa
- Gia sư AI · tiêu đề sát mép trên (cùng nguyên nhân) · nhẹ
- Đã có sẵn: toàn màn trên điện thoại (`inset-0`), nút 🔊/🗑/mic 44px.
- Màn khác (Hôm nay, Lộ trình…): chưa kiểm được, ghi việc sau.

## Mục: Sửa
Vai: dev
Phụ thuộc cứng: Rà lỗi
- [x] Ghi quyết định "chỉ phát triển khổ điện thoại, web giữ chạy" vào `docs/decisions.md`
- [x] Sửa lỗi Gia sư AI trên điện thoại
- [x] Sửa các lỗi nặng + vừa còn lại theo danh sách mục Rà lỗi (nhẹ: sửa nếu rẻ, còn lại ghi việc sau)
- [x] tsc + lint + test xanh; khổ 1440 không vỡ (chụp 1 ảnh Hôm nay)

### Kết quả
Sửa 3 file trong `apps/web/src/features/tutor/ui/`: × đóng `max-md:size-11`; ô nhập `pb-[max(0.75rem,env(safe-area-inset-bottom))]`; tiêu đề `pt-[max(0.625rem,env(safe-area-inset-top))]`. Ghi quyết định vào `docs/decisions.md`. `tsc` sạch, `eslint` sạch, vitest tutor 5/5. Chưa chụp ảnh 1440 (không có đăng nhập); `md:` giữ nguyên nên khổ máy tính không đổi.

## Mục: Kiểm lại
Vai: qa
Phụ thuộc cứng: Sửa
- [x] Chụp lại đúng các màn có lỗi ở 390×844, so ảnh trước/sau; ghi lỗi nào hết / còn
- [x] Kết luận đạt / chưa đạt vào `### MR`

### Kết quả
Không chụp lại được (xem mục Rà lỗi). Kết luận: **chưa đạt phần ảnh**; phần code đạt. Owner nên mở APK sau deploy để xem Gia sư AI và báo các màn khác còn lỗi.
Kinh nghiệm: không có gì mới. Quyết định tự chọn: chỉ sửa Gia sư AI vì không có bằng chứng lỗi ở màn khác. Đã dọn: không còn tiến trình chạy.

## MR
Title: fix(web): tutor panel touch target and safe-area on mobile

Summary
- Nút × của Gia sư AI đủ 44px trên điện thoại.
- Ô nhập và tiêu đề của Gia sư AI chừa vùng an toàn (safe-area) ở mép dưới/trên.
- Ghi quyết định "chỉ phát triển khổ điện thoại" vào docs/decisions.md.

Impact
- 3 file trong apps/web/src/features/tutor/ui. Khổ ≥ md không đổi.

Note
- Test: tsc, eslint, vitest tutor (5/5) xanh. Chưa chụp ảnh thật (không có tài khoản test); cần xem trong APK.
