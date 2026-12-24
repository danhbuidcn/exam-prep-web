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
- [ ] Chụp mọi màn chính ở 390×844 (Hôm nay, Lộ trình, Từ vựng, Phát âm, Shadowing/Hằng ngày, Đề thi, Tôi, Cài đặt, Gia sư AI mở/đóng/đang gõ); lưu ảnh vào `docs/reviews/2026-12-24-mobile/`
- [ ] Ghi danh sách lỗi vào `### Kết quả`: mỗi lỗi 1 dòng = màn · thấy gì · ảnh · mức (nặng/vừa/nhẹ); Gia sư AI xếp đầu
- [ ] Chia lỗi thành ô việc cho mục Sửa (≤ 5 ô, sửa ô ở mục dưới)

### Kết quả

## Mục: Sửa
Vai: dev
Phụ thuộc cứng: Rà lỗi
- [ ] Ghi quyết định "chỉ phát triển khổ điện thoại, web giữ chạy" vào `docs/decisions.md`
- [ ] Sửa lỗi Gia sư AI trên điện thoại
- [ ] Sửa các lỗi nặng + vừa còn lại theo danh sách mục Rà lỗi (nhẹ: sửa nếu rẻ, còn lại ghi việc sau)
- [ ] tsc + lint + test xanh; khổ 1440 không vỡ (chụp 1 ảnh Hôm nay)

### Kết quả

## Mục: Kiểm lại
Vai: qa
Phụ thuộc cứng: Sửa
- [ ] Chụp lại đúng các màn có lỗi ở 390×844, so ảnh trước/sau; ghi lỗi nào hết / còn
- [ ] Kết luận đạt / chưa đạt vào `### MR`

### MR
