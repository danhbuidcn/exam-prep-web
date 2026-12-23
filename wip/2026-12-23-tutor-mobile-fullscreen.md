# Gia sư AI: trên điện thoại mở toàn màn hình luôn

## Input
Owner (2026-12-23): "trên mobile màn hình gia sư AI hiển thị full" → hỏi lại → "trên điện thoại mở toàn màn hình luôn".

## Context
- Nút AI chat nổi đã làm ở [ai-chat-launcher-code](2026-12-23-ai-chat-launcher-code.md): `apps/web/src/features/tutor/ui/tutor-panel.tsx`. Hiện tại điện thoại mở khung 1 phần (cao ~70%, cách mép 8 px) + nút ⇄ phóng to; nhớ trạng thái ở localStorage `s6.tutor.full`.
- Đổi: màn hẹp (cùng mốc "điện thoại" đang dùng trong file đó) → bấm nút AI mở toàn màn ngay; ẩn nút ⇄ trên điện thoại; × và Esc vẫn đóng. Máy tính/tablet giữ nguyên (1 phần ⇄ toàn màn, nhớ trạng thái).
- APK là WebView mở PROD → chỉ đổi web, không build APK.
- Chạy SAU release v0.7.0 (đang chạy). Không đụng nhánh/tag v0.7.0.
- Cỡ: S.

Deploy: có — sau khi merge: deploy web lên Vercel PROD (theo `docs/release.md` phần web, không bump version APK, không tạo tag).

Lịch: dev → qa

## Mục: Làm
Vai: dev
- [x] Điện thoại: mở toàn màn ngay, ẩn ⇄; máy tính giữ nguyên; cập nhật test `tutor-panel.test.tsx` (điện thoại mở toàn màn, máy tính mở 1 phần) + tsc + lint xanh
- [x] Deploy web PROD sau khi merge; ghi link deploy vào `### Kết quả`

### Kết quả
- `tutor-panel.tsx`: khung mặc định `inset-0` (toàn màn) trên điện thoại; từ `md` (≥768 px) giữ khung 1 phần + ⇄ (`hidden md:inline-flex`). Thêm 1 test; vitest 5/5, tsc, eslint, prettier xanh.
- Commit 178d047b đã push `main`. Deploy PROD: https://exam-prep-one-phi.vercel.app (exam-prep-pi0esdxbz-exam-prep11.vercel.app). Không build APK, không tag.
- Quyết định: dùng CSS (mốc `md`, như cũ) thay vì JS đo màn hình; chưa kiểm bằng trình duyệt thật, việc của mục Kiểm thử.
- Kinh nghiệm: không có gì mới. Đã dọn: không còn tiến trình nền.

## Mục: Kiểm thử
Vai: qa
Phụ thuộc: Làm
- [x] PROD 390 px: bấm nút AI → toàn màn, không có ⇄, × đóng; 1440 px: vẫn mở 1 phần, ⇄ chạy. Đăng nhập bằng tài khoản thử `QA_TEST_*` trong `~/Downloads/env-20261223T040813Z-1-001/env/Exam Prep Web/prod-secrets.txt` (không in mật khẩu)
- [x] Chụp 390 + 1440 vào `docs/specs/design/screenshots/tutor-mobile-full/`, ghi kết quả + link vào `### Kết quả`

### Kết quả
Đạt. Kiểm trên PROD https://exam-prep-one-phi.vercel.app (2026-12-23), tài khoản thử `QA_TEST_*` (mật khẩu không in ra).
- 390×844: bấm nút AI → khung gia sư phủ toàn màn (x=0, y=0, 390×844). Không có nút ⇄ (0 nút phóng to/thu nhỏ). Nút × đóng được; Esc đóng được.
- 1440×900: bấm nút AI → khung 1 phần (400×600, góc phải dưới). Nút "Phóng to khung chat" chạy: khung ra giữa, cao toàn màn, nút đổi thành biểu tượng thu nhỏ.
- Ảnh: [mobile-390-open](../docs/specs/design/screenshots/tutor-mobile-full/mobile-390-open.png), [desktop-1440-partial](../docs/specs/design/screenshots/tutor-mobile-full/desktop-1440-partial.png), [desktop-1440-full](../docs/specs/design/screenshots/tutor-mobile-full/desktop-1440-full.png).
- Quyết định tự chọn: tài khoản thử chưa làm onboarding → đi hết 10 bước (chọn đáp án đầu) để vào app. Dữ liệu chỉ nằm trong tài khoản thử. Chưa bấm thu nhỏ lại ở 1440 (nhãn nút thu nhỏ không khớp mẫu tìm; ảnh cho thấy biểu tượng thu nhỏ).
- Kinh nghiệm: tài khoản thử mới trên PROD bị chuyển vào onboarding; script đăng nhập nên viết file tạm trong thư mục repo (MCP chỉ đọc file trong repo) rồi xoá ngay.
- Đã dọn: đóng trình duyệt, xoá `.playwright-mcp/` và file đăng nhập tạm, xoá `/tmp/qa-tutor`.

### MR
Title: test(tutor): verify full-screen AI tutor on mobile in PROD

Summary
- QA of the AI tutor panel on PROD after commit 178d047b: at 390 px the panel opens full screen with no expand button; at 1440 px it opens as a 400×600 panel and the expand button works.
- Adds 3 screenshots in `docs/specs/design/screenshots/tutor-mobile-full/` and the QA result in `wip/2026-12-23-tutor-mobile-fullscreen.md`.

Impact
- Docs and screenshots only. No code change, no APK, no tag.

Note
- Tested manually with Playwright on https://exam-prep-one-phi.vercel.app using the QA test account: open, close with × and Esc at 390 px; open and expand at 1440 px.
