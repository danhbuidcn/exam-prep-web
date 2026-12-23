# Google hiện "Exam Prep" khi đăng nhập (xác minh thương hiệu OAuth)

## Input
Owner (2026-12-23), gửi ảnh màn đăng nhập Google trên điện thoại: "Tiếp tục tới lhgpruivqpxfnmqixtoc.supabase.co" — "lỗi, hiển thị tên không xác định khi đăng nhập bằng google thay vì Exam prep". Chọn **A** (xin Google xác minh tên app, miễn phí) và "bạn tự làm giúp tôi" → đội tự làm cả phần trên Google Cloud.

## Context
- Không phải lỗi code: Google hiện tên miền nơi nhận kết quả đăng nhập (Supabase). Muốn hiện tên app → Google Cloud › OAuth consent screen (Branding): tên "Exam Prep", logo, trang chủ, chính sách, điều khoản, authorized domain; rồi gửi Google duyệt brand verification.
- PROD: `https://exam-prep-one-phi.vercel.app`. Kiểm 2026-12-23: `/privacy` 200, `/terms` 200, `/` → 307 sang `/login` (Google hay từ chối trang chủ phải đăng nhập mới xem được).
- Tên miền `vercel.app` của app: chứng minh sở hữu bằng Google Search Console (thuộc tính URL-prefix, thẻ meta `google-site-verification`).
- Tài khoản Google: dùng Chrome profile "Văn Thượng" (`~/.config/google-chrome/Profile 6`), cách C ở `AI_coordinator/playbook/tools.md` — chỉ khi Chrome đã đóng; không chép profile đi nơi khác. Tìm project Google Cloud chứa OAuth client mà Supabase đang dùng (client ID trong Supabase › Auth › Providers › Google hoặc env). Không thấy project trong tài khoản này → dừng, ghi rõ, báo PM.
- Mọi thay đổi giao diện: mockup + ảnh cho owner xem trước, `ok` mới sửa code (`AI_coordinator/projects/exam-prep-web/taste.md`).
- KHÔNG đổi OAuth client ID/secret, KHÔNG đổi redirect URI, KHÔNG xoá gì trong Google Cloud. Không in secret ra log/wip.
- Không deploy trước release v0.7.0 ([release-v0.7.0](2026-12-23-release-v0.7.0.md)): main đang có tính năng chờ `db push`.
- Cỡ: M.

Lịch: ba → designer → (owner duyệt) → dev → devops → qa

## Mục: Chuẩn bị
Vai: ba
- [x] Liệt kê yêu cầu brand verification hiện hành của Google (nguồn chính thức, ghi link): trang chủ công khai mô tả app, link chính sách trên trang chủ, chính sách nói rõ dùng dữ liệu Google, logo 120×120, authorized domain đã xác minh, scope dùng
- [x] So với app hiện tại (`/`, `/privacy`, `/terms`, scope đang xin): thiếu gì, sửa gì; ghi bảng vào `### Kết quả`
- [x] Viết đoạn chữ cho trang giới thiệu công khai (vi + en): Exam Prep là gì, dùng Google đăng nhập để làm gì, link chính sách/điều khoản

### Kết quả
Nguồn (đọc 2026-12-23): https://support.google.com/cloud/answer/13464321 · https://support.google.com/cloud/answer/15549049

**Yêu cầu của Google → app hiện tại**

| Yêu cầu Google | Hiện tại | Việc cần làm |
| --- | --- | --- |
| Trang chủ công khai, mô tả chức năng app, KHÔNG chỉ là trang đăng nhập | `/` → 307 sang `/login` | Dev: `/` công khai cho người chưa đăng nhập (đoạn chữ bên dưới) |
| Trang chủ có link chính sách, trùng link trên consent screen | Chưa có | Dev: link `/privacy` + `/terms` trên `/`; devops điền cùng URL |
| Chính sách cùng domain, nêu rõ cách dùng dữ liệu Google | `/privacy` 200, cùng domain; chỉ nhắc Google cho AI chấm bài (`packages/i18n/src/vi/legal/privacy.ts:46-57`), KHÔNG nhắc dữ liệu Google Sign-In | Dev: thêm mục "Đăng nhập bằng Google" (vi + en): chỉ lấy email, tên, ảnh đại diện; dùng để tạo/nhận ra tài khoản; không bán, không chia sẻ, không dùng quảng cáo; tuân thủ Limited Use |
| Domain đã xác minh (Search Console) | Chưa | Devops: thẻ meta `google-site-verification` (đã có trong plan) |
| Logo ≤ 1 MB, JPG/PNG/BMP, vuông, khuyên 120×120 | Có `public/icon-192.png`, `icon-512.png` | Designer: xuất PNG 120×120 |
| Tên app "Exam Prep" khác thương hiệu Google | Đạt | — |
| Scope | `signInWithOAuth` không truyền scope → mặc định Supabase = openid, email, profile (`auth-actions.ts:52`) | Không cần xác minh scope nhạy cảm. Không thêm scope |

Google nói xét thương hiệu thường vài phút; sau khi "Ready to publish" phải bấm Publish branding trong 7 ngày, nếu không thành "Need to re-verify". Trang Google không liệt kê openid/email/profile là scope không nhạy cảm (chỉ nói cách làm cho scope nhạy cảm) → suy ra từ việc app không xin scope nào khác.

**Giả định:** Supabase mặc định chỉ xin openid/email/profile (hoàn tác: devops đối chiếu ở Google Cloud › Data Access).

**Đoạn chữ trang giới thiệu công khai**

vi — Tiêu đề: "Exam Prep — luyện thi IELTS và TOEIC"
"Exam Prep giúp bạn luyện thi IELTS và TOEIC: làm đề thử theo thời gian thật, luyện nghe – nói – đọc – viết, chấm điểm và nhận xét bằng AI, theo dõi tiến bộ mỗi ngày. Dùng được trên điện thoại và máy tính."
"Đăng nhập bằng Google: bạn có thể dùng tài khoản Google để vào nhanh. Exam Prep chỉ nhận email, tên và ảnh đại diện của bạn, dùng để tạo và nhận ra tài khoản. Chúng tôi không bán hay chia sẻ dữ liệu này."
Nút: "Đăng nhập". Chân trang: "Chính sách quyền riêng tư" (`/privacy`) · "Điều khoản sử dụng" (`/terms`).

en — Title: "Exam Prep — IELTS and TOEIC practice"
"Exam Prep helps you prepare for IELTS and TOEIC: take timed practice tests, train listening, speaking, reading and writing, get AI scoring and feedback, and track your progress every day. Works on phone and desktop."
"Sign in with Google: you can use your Google account to get in quickly. Exam Prep only receives your email, name and profile picture, and uses them to create and recognize your account. We do not sell or share this data."
Button: "Sign in". Footer: "Privacy Policy" (`/privacy`) · "Terms of Service" (`/terms`).

**Quyết định tự chọn:** tên chỉ "Exam Prep" (theo owner); không thêm scope; câu Google Sign-In trên trang chủ lặp lại ý của chính sách (chính sách là nguồn chính).
**Kinh nghiệm:** trang chủ chỉ có nút đăng nhập bị Google từ chối; cần mô tả chức năng + link chính sách trên cùng domain.
**Đã dọn:** không có gì để dọn.

## Mục: Mockup
Vai: designer
Phụ thuộc: Chuẩn bị
- [x] Mockup trang chủ công khai cho người chưa đăng nhập (`/`: giới thiệu ngắn + nút Đăng nhập + link chính sách/điều khoản; đã đăng nhập vẫn vào app như cũ); logo PNG 120×120 từ icon hiện có
- [x] Chụp 390/1440 sáng + tối vào `docs/specs/design/screenshots/public-home-v1/`; link GitHub ảnh chính (điện thoại trước) vào `### Kết quả`. DỪNG chờ owner duyệt.

### Kết quả
Mockup HTML: [index.html](../docs/specs/design/public-home-v1/index.html) (thêm `?theme=dark` để xem tối). Logo: [logo-120.png](../docs/specs/design/public-home-v1/logo-120.png), 120×120 PNG, thu nhỏ từ `apps/web/public/icon-512.png` (không vẽ lại).

Ảnh (sau khi merge vào main):
- Điện thoại sáng: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/public-home-v1/home-mobile-light.png
- Điện thoại tối: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/public-home-v1/home-mobile-dark.png
- Máy tính sáng: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/public-home-v1/home-desktop-light.png
- Máy tính tối: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/public-home-v1/home-desktop-dark.png

Bố cục (từ trên xuống): thanh đầu (logo + "Exam Prep" + nút Đăng nhập) → tiêu đề "Exam Prep — luyện thi IELTS và TOEIC" → đoạn mô tả → nút Đăng nhập + "Chưa có tài khoản? Đăng ký miễn phí" → 4 thẻ kỹ năng (Nghe/Nói/Đọc/Viết) → khung "Đăng nhập bằng Google" (email, tên, ảnh; không bán/chia sẻ) → chân trang link `/privacy`, `/terms`.
Chữ lấy đúng đoạn vi trong mục Chuẩn bị. Màu, bo góc, font lấy từ `apps/web/app/globals.css` (nền #FAF8F5/#1B1A1E, nút #5BBE98). Không thêm hình trang trí.
Đo: nút và link chân trang cao ≥ 44 px (nút nhỏ ở thanh đầu 40 px); chữ thân 15–19 px; không tràn ngang ở 390 px.
Đã đăng nhập: `/` vẫn vào app như cũ (dev giữ chuyển hướng cho người có phiên). Bản nhỏ trong mockup này không vẽ lại màn đó.

**Quyết định tự chọn:** 1 trang cuộn, không ảnh minh hoạ, không có mục giá/đánh giá (chưa có số liệu thật). Dòng "Đăng ký miễn phí" dựa trên việc signup đang mở (xem open-signup-google); dev bỏ nếu `/signup` không còn công khai. Phần mô tả 4 kỹ năng (mỗi thẻ 1 câu ngắn) là chữ mới do designer viết, BA nên đọc lại.
**Kinh nghiệm:** chụp mockup HTML bằng `google-chrome --headless=new --screenshot` là đủ, không cần Playwright; ảnh điện thoại phải để cao ≥ 1180 px mới thấy chân trang.
**Đã dọn:** không còn tiến trình Chrome; không có thư mục tạm cần xoá (chỉ `/tmp/ph-icon.png`).

### MR
Title: docs(design): public home page mockup for Google brand verification

Summary
- Adds an HTML mockup of the public home page (`/` for signed-out visitors) in `docs/specs/design/public-home-v1/`, with a 120×120 PNG logo resized from `icon-512.png`.
- Adds 4 screenshots (390 px and 1440 px, light and dark) in `docs/specs/design/screenshots/public-home-v1/`.
- Updates the plan `wip/2026-12-23-google-brand-verify.md` (Mockup section) and sets its row in `wip/index.md` to done.

Impact
- Docs and design files only. No app code, no env, no deploy.
- Unblocks the dev step "Làm" once the owner approves the mockup.

Note
- Tested by opening the HTML in headless Chrome at 390 and 1440 px, light and dark; checked the screenshots by eye for overflow and footer links.
- Dev must keep the redirect to the app for signed-in users and add the Google Sign-In section to `/privacy`.

Owner (2026-12-23): "ok, làm theo mẫu trang chủ" → mockup [public-home-v1](../docs/specs/design/public-home-v1/index.html) đã duyệt.

## Mục: Làm
Vai: dev
Phụ thuộc cứng: Mockup
- [ ] Trang chủ công khai đúng mockup (chỉ cho người chưa đăng nhập trên web; đã đăng nhập → vào app như cũ; trong APK người chưa đăng nhập vẫn tới thẳng `/login`); thêm mục "Đăng nhập bằng Google" vào `/privacy` vi + en theo bảng ở Chuẩn bị; logo `logo-120.png`; thẻ meta `google-site-verification` đọc từ env `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` (không có env → không in thẻ); sửa chính sách nếu Chuẩn bị yêu cầu
- [ ] Test + tsc + lint xanh; thêm tên env vào `.env.example`

## Mục: Google Cloud
Vai: devops
Phụ thuộc cứng: Làm, 2026-12-23-release-v0.7.0.md
- Chrome của owner đang mở (profile khoá) → KHÔNG đóng hộ; dừng, ghi "cần owner đóng Chrome" vào `### Kết quả`, báo PM.
- [ ] Search Console: thêm thuộc tính URL-prefix PROD, lấy mã meta, đặt `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` trên Vercel (Production), deploy lại, bấm Xác minh
- [ ] Google Cloud › OAuth consent screen › Branding: tên "Exam Prep", logo 120×120, trang chủ, chính sách, điều khoản, authorized domain; email hỗ trợ giữ như cũ; gửi xác minh thương hiệu
- [ ] Ghi vào `### Kết quả`: project Google Cloud nào, trạng thái duyệt, ngày gửi, ảnh màn đã điền (che email)

## Mục: Kiểm thử
Vai: qa
Phụ thuộc: Google Cloud
- [ ] PROD: `/` xem được khi chưa đăng nhập; đã đăng nhập vẫn vào app; `/privacy`, `/terms` 200; thẻ meta có trên `/`
- [ ] Ghi trạng thái duyệt của Google; đã duyệt → chụp màn đăng nhập Google hiện "Exam Prep"; chưa duyệt → ghi ngày gửi, PM theo dõi
