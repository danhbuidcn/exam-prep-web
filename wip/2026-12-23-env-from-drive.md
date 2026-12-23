# Lấy env từ Google Drive về máy (Chrome "Văn Thượng")

## Input
Owner (2026-12-23): "dùng playwright truy cập trực tiếp vào browser "Văn Thượng" để lấy env tương ứng. https://drive.google.com/drive/u/0/folders/16GFYOLHnn-DgPKulQ2SklJpZPpNU17z9"
Owner nhắc lại (2026-12-23): "tôi bảo bạn dùng playwright ngầm truy cập "Văn Thượng" browser lấy env theo link driver tôi gửi mà ?"

## Context
- Cách vào: chế độ C trong `/home/thuongbv/Documents/AI_coordinator/playbook/tools.md` § Đăng nhập sẵn — owner đóng Chrome, Playwright mở thẳng profile thật `~/.config/google-chrome` + `--profile-directory=Profile 6` ("Văn Thượng"), `channel: 'chrome'`, headless. Không đăng nhập lại, không chép profile ra chỗ khác, xong đóng trình duyệt ngay.
- Trước khi mở: `pgrep -x chrome` phải trống (Chrome đang mở thì profile bị khoá). Còn chạy → chờ, kiểm lại mỗi 2 phút, tối đa 60 phút; quá hạn → dừng, ghi "Chrome chưa đóng".
- Playwright: repo có sẵn (tools e2e dùng). Worktree thiếu `node_modules` → `npm i playwright-core` trong `/tmp/<thư mục riêng>`, xoá khi xong.
- File đích: `apps/web/.env.local`, `apps/mobile/.env` (đối chiếu tên biến với `apps/web/.env.example`, `apps/mobile/.env.example`). Drive có nhiều file (dev/prod) → đặt theo tên; file lạ → `~/Downloads/exam-prep-env/` và liệt kê tên.
- Đặt file vào THƯ MỤC CHÍNH `/home/thuongbv/Documents/Projects/laboratory/exam-prep-web/` (không phải worktree), vì các worker sau dùng env ở đó.
- Bí mật: không in giá trị ra log, chat, `## Kết quả` — chỉ ghi tên file, tên biến thiếu/thừa. Không commit; kiểm `git check-ignore` từng file.
- Ghi URL folder Drive + tên file vào `/home/thuongbv/Documents/AI_coordinator/projects/exam-prep-web/profile.md` (git bỏ qua).
- Cỡ: S. Không sửa code.

## Mục: Lấy env
Vai: devops
- [ ] Chờ Chrome đóng; mở folder Drive bằng profile Văn Thượng (headless), liệt kê file
- [ ] Tải file env, đặt đúng chỗ trong thư mục chính, `git check-ignore` + so tên biến với `.env.example`
- [ ] Ghi URL Drive + tên file vào profile.md của coordinator; đóng trình duyệt, xoá thư mục tạm

## Kết quả
