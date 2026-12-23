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
- [ ] PROD 390 px: bấm nút AI → toàn màn, không có ⇄, × đóng; 1440 px: vẫn mở 1 phần, ⇄ chạy. Đăng nhập bằng tài khoản thử `QA_TEST_*` trong `~/Downloads/env-20261223T040813Z-1-001/env/Exam Prep Web/prod-secrets.txt` (không in mật khẩu)
- [ ] Chụp 390 + 1440 vào `docs/specs/design/screenshots/tutor-mobile-full/`, ghi kết quả + link vào `### Kết quả`
